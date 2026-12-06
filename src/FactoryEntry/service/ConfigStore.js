// ==========================================
// 配置存储层：把接待人 / 人员绑定 / 续期开关收进 Redis
// ------------------------------------------------------------
// 设计原则（务必遵守）：
//   1. 数据库是"覆盖层"，不是"唯一源"。库里有就用库，库里没有保留代码里的值
//      —— 这样即使 Redis 挂了、或者只迁移了一半，系统照常按原样跑
//   2. 配置类数据一律不设过期时间（绝不能用带 ex 的写法）
//   3. hydrate 只决定"哪几个人 / 哪些接待人在表里"，字段数组本身原样搬运，
//      报文里的人员字段不会被改写
//   4. 水合每次都从"代码底稿"重新拼，绝不能在上次水合过的对象上再盖一层
//      —— 那样"库里删掉的人"会永远留在内存里（删除无效的老 bug）
// ==========================================
const { Redis } = require('@upstash/redis');
require('../../../lib/env');

const redis = new Redis({
    url: process.env.NewYzk_KV_REST_API_URL,
    token: process.env.NewYzk_KV_REST_API_TOKEN
});

const K = {
    rec: (loc, id) => `FeRec:${loc}:${id}`,
    recIndex: (loc) => `FeRecIndex:${loc}`,
    bind: (loc, id) => `FeBind:${loc}:${id}`,
    bindIndex: (loc) => `FeBindIndex:${loc}`,
    person: (loc, id) => `FePerson:${loc}:${id}`,
    personIndex: (loc) => `FePersonIndex:${loc}`,
    // 人员原始顺序（报文里人员表格的顺序），用 JSON 数组存
    personOrder: (loc) => `FePersonOrder:${loc}`,
    // 🌟 是否查询（是否参与续期点名）：FeEnabled 是唯一真相
    //    FeQueryOrder 存同一个名单的顺序 —— 查询顺序决定出单计划顺序，不能丢
    //    FeDisabled 已废弃（只有"不在 FeEnabled 里"才是关闭），迁移后清空，代码不再写它
    enabled: (loc) => `FeEnabled:${loc}`,
    queryOrder: (loc) => `FeQueryOrder:${loc}`,
    // 🌟 访客通查询名单：谁出现在「访客通」查询页面上（手动查看用）
    //    与自动续期的点名（FeEnabled）完全独立，互不影响
    vq: (loc) => `FeVq:${loc}`,
    vqOrder: (loc) => `FeVqOrder:${loc}`,
    // ⚠️ 已废弃：是否续期现在直接用 FeEnabled（自动续期点名）表示
    renew: (loc) => `FeRenew:${loc}`,
    disabled: (loc) => `FeDisabled:${loc}`,
    // 🌟 删除墓碑：光从库里删不够 —— 代码里写死的人/接待人/绑定删不掉，
    //    下一次水合又会从代码底稿里复活。删过谁必须单独记一笔。
    del: {
        person: (loc) => `FeDelPerson:${loc}`,
        rec: (loc) => `FeDelRec:${loc}`,
        bind: (loc) => `FeDelBind:${loc}`
    },
    // 🌟 配置版本号：任何写操作都把它改成当前时间。
    //    线上是 Vercel 多实例，每个实例内存里各有一份 LOC_CONFIGS；
    //    A 实例删了人，B 实例还得知道"数据变了"才会重新水合，
    //    否则 B 会拿 15 秒的缓存继续显示被删掉的人（看起来又像没删掉）。
    stamp: (loc) => `FeStamp:${loc}`,
    meta: 'FeMeta'
};

const readJson = async (key, fallback) => {
    try {
        const v = await redis.get(key);
        if (v === null || v === undefined) return fallback;
        return typeof v === 'string' ? JSON.parse(v) : v;
    } catch (e) {
        console.warn('   [ConfigStore] 读取 ' + key + ' 失败：' + e.message);
        return fallback;
    }
};

// ⚡ 批量取值：一次 MGET 拿完，避免逐个 key 往返（逐个读 63 人要 37 秒，批量只要 1 秒级）
// strict=true：读失败直接抛错（给 hydrate 用）
//   —— 水合时"读不到"必须和"库里没有"分开：读不到就整体跳过这次水合，
//      绝不能让一次网络抖动把内存里的人员清空（报文会缺人）
const mgetJson = async (keyBuilder, ids, strict) => {
    const out = {};
    if (!Array.isArray(ids) || ids.length === 0) return out;
    let vals;
    try {
        vals = await redis.mget(...ids.map(keyBuilder));
    } catch (e) {
        if (strict) throw e;
        console.warn('   [ConfigStore] 批量读取失败：' + e.message);
        return out;
    }
    for (let i = 0; i < ids.length; i++) {
        const v = vals[i];
        if (v === null || v === undefined) continue;
        try { out[ids[i]] = typeof v === 'string' ? JSON.parse(v) : v; } catch (e) { /* 单条坏了跳过 */ }
    }
    return out;
};

// 任何写操作之后叫一次：让所有实例知道"这份配置变了"
const bumpStamp = (loc) => {
    // 加随机尾巴：同一毫秒里连着改两次，也要能分辨出"变了"
    const v = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    return redis.set(K.stamp(loc), v).catch(() => 0);
};

// 读某个集合（删除墓碑）。strict：读失败抛错，不能把"读不到"当成"没删过"
const loadSet = async (key, strict) => {
    let arr;
    try {
        arr = await redis.smembers(key);
    } catch (e) {
        if (strict) throw e;
        console.warn('   [ConfigStore] 读集合 ' + key + ' 失败：' + e.message);
        return new Set();
    }
    return new Set(Array.isArray(arr) ? arr : []);
};

// 直接读单个人（不再全量水合）
const getPerson = async (loc, id) => {
    const v = await redis.get(K.person(loc, id)).catch(() => null);
    return (v && Array.isArray(v)) ? v : null;
};

// 按工号直接查接待人（不用全量水合，1~2 次请求就够）
const findReceptionist = async (id) => {
    if (!id) return null;
    const locs = ['PengDing', 'LiDing'];
    const vals = await mgetJson((loc) => K.rec(loc, id), locs);
    for (let i = 0; i < locs.length; i++) {
        const v = vals[locs[i]];
        if (v && typeof v === 'object') return { loc: locs[i], info: v };
    }
    return null;
};

// 读某厂区的全部接待人（工号 → 配置）
const loadReceptionists = async (loc, strict) => {
    const ids = strict ? await redis.smembers(K.recIndex(loc)) : await redis.smembers(K.recIndex(loc)).catch(() => []);
    return mgetJson((id) => K.rec(loc, id), Array.isArray(ids) ? ids : [], strict);
};

// 读某厂区的全部人员绑定（base64 证件号 → 绑定配置）
const loadBindings = async (loc, strict) => {
    const ids = strict ? await redis.smembers(K.bindIndex(loc)) : await redis.smembers(K.bindIndex(loc)).catch(() => []);
    return mgetJson((id) => K.bind(loc, id), Array.isArray(ids) ? ids : [], strict);
};

// 读某厂区的全部人员字段数组（base64 证件号 → 原始字段数组）
// 这是报文里"人员信息"表格的数据源，必须与代码里的一模一样
const loadPersons = async (loc, strict) => {
    const ids = strict ? await redis.smembers(K.personIndex(loc)) : await redis.smembers(K.personIndex(loc)).catch(() => []);
    const map = await mgetJson((id) => K.person(loc, id), Array.isArray(ids) ? ids : [], strict);

    // ⛔ 顺序不能丢：报文里"人员信息"表格的顺序 = personDb 的键顺序。
    //    smembers 返回无序，必须按 FePersonOrder 重排，否则报文会变。
    const raw = strict ? await redis.get(K.personOrder(loc)) : await redis.get(K.personOrder(loc)).catch(() => null);
    let order = [];
    if (Array.isArray(raw)) {
        order = raw;
    } else if (typeof raw === 'string' && raw) {
        try {
            const parsed = JSON.parse(raw);
            order = Array.isArray(parsed) ? parsed : String(raw).split(',');
        } catch (e) {
            order = String(raw).split(',');
        }
    }

    const out = {};
    for (const id of order) {
        if (Array.isArray(map[id])) out[id] = map[id];
    }
    // 顺序表里没有的（新增人员）追加在后面
    for (const id of Object.keys(map)) {
        if (!out[id] && Array.isArray(map[id])) out[id] = map[id];
    }
    return out;
};

// 写某个人的人员字段数组
const savePerson = async (loc, id, fields) => {
    const existed = await redis.sismember(K.personIndex(loc), id).catch(() => 0);
    await redis.set(K.person(loc, id), JSON.stringify(fields));   // 不设 ex
    await redis.sadd(K.personIndex(loc), id);
    // 重新录进来的人，要把他从"删过"的名单里放出来，否则永远不显示
    await redis.srem(K.del.person(loc), id).catch(() => 0);

    // 新增人员时追加到顺序表末尾，保证报文里的人员顺序稳定
    if (!existed) {
        const raw = await redis.get(K.personOrder(loc)).catch(() => null);
        let order = [];
        if (Array.isArray(raw)) order = raw;
        else if (typeof raw === 'string' && raw) {
            try { const p = JSON.parse(raw); order = Array.isArray(p) ? p : String(raw).split(','); }
            catch (e) { order = String(raw).split(','); }
        }
        if (!order.includes(id)) {
            order.push(id);
            await redis.set(K.personOrder(loc), JSON.stringify(order));
        }
    }
    await bumpStamp(loc);
};

// 彻底删除一个人（人员字段 + 绑定 + 开关状态 + 索引 + 所有名单）
const removePerson = async (loc, idBase64) => {
    await redis.del(K.person(loc, idBase64));
    await redis.del(K.bind(loc, idBase64));
    await redis.srem(K.personIndex(loc), idBase64);
    await redis.srem(K.bindIndex(loc), idBase64);
    await redis.srem(K.enabled(loc), idBase64);
    await redis.srem(K.disabled(loc), idBase64);
    // 访客通查询名单 / 自动续期名单也要摘掉，否则人删了名单里还挂着
    await redis.srem(K.vq(loc), idBase64);
    await redis.srem(K.renew(loc), idBase64);
    // 🌟 记墓碑：这个人是被"删掉"的，不是"没配过" —— 水合时不许从代码底稿复活
    await redis.sadd(K.del.person(loc), idBase64);
    // 从「是否查询」顺序表里移除，否则顺序表会留下已删的人
    {
        const qOrder = await readOrder(K.queryOrder(loc));
        const qNext = qOrder.filter(x => x !== idBase64);
        if (qNext.length !== qOrder.length) await redis.set(K.queryOrder(loc), JSON.stringify(qNext));
    }
    // 访客通查询顺序表同理
    {
        const vOrder = await readOrder(K.vqOrder(loc));
        const vNext = vOrder.filter(x => x !== idBase64);
        if (vNext.length !== vOrder.length) await redis.set(K.vqOrder(loc), JSON.stringify(vNext));
    }
    // 从顺序表里移除
    const raw = await redis.get(K.personOrder(loc)).catch(() => null);
    let order = [];
    if (Array.isArray(raw)) order = raw;
    else if (typeof raw === 'string' && raw) {
        try { const p = JSON.parse(raw); order = Array.isArray(p) ? p : String(raw).split(','); }
        catch (e) { order = String(raw).split(','); }
    }
    const next = order.filter(x => x !== idBase64);
    if (next.length !== order.length) await redis.set(K.personOrder(loc), JSON.stringify(next));
    await bumpStamp(loc);
};

// 从某个厂区移除「人员配置」，但保留接待人绑定 —— 硬约束：接待人配置一个字都不动
// ------------------------------------------------------------
// 只删 FePerson / 索引 / 顺序 / 三个名单，不碰 FeBind、FeBindIndex、FeRec。
// 所以以后把这个人加回同一厂区，他的「由谁接」还是原来那位接待人。
// 删到最后一条厂区时，这个人在系统里就没有人员配置了（等于删除），
// 但绑定仍然保留（不展示、不参与出单）。
const removePersonFromLoc = async (loc, idBase64) => {
    await redis.del(K.person(loc, idBase64));
    await redis.srem(K.personIndex(loc), idBase64);
    await redis.srem(K.enabled(loc), idBase64);
    await redis.srem(K.disabled(loc), idBase64);
    await redis.srem(K.vq(loc), idBase64);
    await redis.srem(K.renew(loc), idBase64);

    // 三个顺序表都要摘掉，否则会留下「已删的人」的空洞
    const dropFromOrder = async (key) => {
        const order = await readOrder(key);
        const next = order.filter(x => x !== idBase64);
        if (next.length !== order.length) await redis.set(key, JSON.stringify(next));
    };
    await Promise.all([
        dropFromOrder(K.personOrder(loc)),
        dropFromOrder(K.queryOrder(loc)),
        dropFromOrder(K.vqOrder(loc))
    ]);

    // 记墓碑：就算这个人原本写在代码底稿里，也不许下次水合又复活
    await redis.sadd(K.del.person(loc), idBase64);
    await bumpStamp(loc);
};

// 显式保存人员顺序（迁移时用）
const savePersonOrder = async (loc, ids) => {
    const arr = Array.isArray(ids) ? ids : [];
    await redis.set(K.personOrder(loc), JSON.stringify(arr));
    await bumpStamp(loc);
};

// 读某厂区「查询已开启」的人（Set，仅用于集合判断；要顺序请用 loadQueryList）
const loadEnabled = async (loc) => {
    const arr = await redis.smembers(K.enabled(loc)).catch(() => []);
    return new Set(Array.isArray(arr) ? arr : []);
};
// ⚠️ 已废弃：现在只有"不在 FeEnabled 里"才算关闭。保留只为迁移时读旧数据
const loadDisabled = async (loc) => {
    const arr = await redis.smembers(K.disabled(loc)).catch(() => []);
    return new Set(Array.isArray(arr) ? arr : []);
};

// 读顺序表（JSON 数组；兼容历史被存成逗号串的情况）
const readOrder = async (key) => {
    const raw = await redis.get(key).catch(() => null);
    if (Array.isArray(raw)) return raw;
    if (typeof raw === 'string' && raw) {
        try { const p = JSON.parse(raw); return Array.isArray(p) ? p : String(raw).split(','); }
        catch (e) { return String(raw).split(','); }
    }
    return [];
};

// 🌟 读某厂区「是否查询」的完整名单，按 FeQueryOrder 保序
//    查询顺序 = 出单计划顺序（calculatePlan 按 statusMap 的键顺序遍历），必须稳定
const loadQueryList = async (loc) => {
    const arr = await redis.smembers(K.enabled(loc)).catch(() => []);
    const set = new Set(Array.isArray(arr) ? arr : []);
    if (set.size === 0) return [];
    const order = await readOrder(K.queryOrder(loc));
    const out = [];
    const seen = new Set();
    for (const id of order) {
        if (set.has(id) && !seen.has(id)) { out.push(id); seen.add(id); }
    }
    for (const id of set) {                 // 顺序表里漏掉的（历史数据）补在末尾
        if (!seen.has(id)) { out.push(id); seen.add(id); }
    }
    return out;
};

// 设置某个人「是否查询」：on=true 开启，on=false 关闭
// 开启 = 进 FeEnabled + 追加到顺序表末尾；关闭 = 从两者移出
const setPersonEnabled = async (loc, idBase64, on) => {
    const order = await readOrder(K.queryOrder(loc));
    if (on) {
        await redis.sadd(K.enabled(loc), idBase64);
        if (!order.includes(idBase64)) {
            order.push(idBase64);
            await redis.set(K.queryOrder(loc), JSON.stringify(order));
        }
    } else {
        await redis.srem(K.enabled(loc), idBase64);
        const next = order.filter(x => x !== idBase64);
        if (next.length !== order.length) {
            await redis.set(K.queryOrder(loc), JSON.stringify(next));
        }
    }
    // 旧的停用集合不再参与判断，顺手清掉这一条，避免残留误导
    await redis.srem(K.disabled(loc), idBase64);
    await bumpStamp(loc);
};

// 迁移/批量设置：把某厂区「是否查询」的名单整体写成指定内容（保序）
const saveQueryList = async (loc, ids) => {
    const arr = (Array.isArray(ids) ? ids : []).filter(x => typeof x === 'string' && x);
    const uniq = [...new Set(arr)];
    await redis.del(K.enabled(loc));
    if (uniq.length) await redis.sadd(K.enabled(loc), ...uniq);
    await redis.set(K.queryOrder(loc), JSON.stringify(uniq));
    await redis.del(K.disabled(loc));   // 停用集合废弃，清空
    await bumpStamp(loc);
    return uniq;
};

// ==========================================
// 访客通查询名单（FeVq）—— 独立于自动续期
// ==========================================
const loadVqList = async (loc) => {
    const arr = await redis.smembers(K.vq(loc)).catch(() => []);
    const set = new Set(Array.isArray(arr) ? arr : []);
    if (set.size === 0) return [];
    const order = await readOrder(K.vqOrder(loc));
    const out = [];
    const seen = new Set();
    for (const id of order) if (set.has(id) && !seen.has(id)) { out.push(id); seen.add(id); }
    for (const id of set) if (!seen.has(id)) { out.push(id); seen.add(id); }
    return out;
};

const setPersonVq = async (loc, idBase64, on) => {
    const order = await readOrder(K.vqOrder(loc));
    if (on) {
        await redis.sadd(K.vq(loc), idBase64);
        if (!order.includes(idBase64)) {
            order.push(idBase64);
            await redis.set(K.vqOrder(loc), JSON.stringify(order));
        }
    } else {
        await redis.srem(K.vq(loc), idBase64);
        const next = order.filter(x => x !== idBase64);
        if (next.length !== order.length) await redis.set(K.vqOrder(loc), JSON.stringify(next));
    }
    await bumpStamp(loc);
};

// 🌟 批量把人加进某个名单：一次 sadd（原子），只追加、不重写整个集合。
//    开单后要给一批人同时开访客通，逐人 setPersonVq 是 N×(读序+sadd+写序+stamp)
//    ≈ 每人 4 次往返，60 人能把 Vercel 的超时预算吃掉一半。
const addIdsToSet = async (setKey, orderKey, ids) => {
    const uniq = [...new Set((Array.isArray(ids) ? ids : []).filter(x => typeof x === 'string' && x))];
    if (!uniq.length) return [];
    await redis.sadd(setKey, ...uniq);
    const order = await readOrder(orderKey);
    const add = uniq.filter(x => !order.includes(x));
    if (add.length) await redis.set(orderKey, JSON.stringify(order.concat(add)));
    return uniq;
};
const removePeopleFromVq = async (loc, ids) => {
    const uniq = [...new Set((Array.isArray(ids) ? ids : []).filter(x => typeof x === 'string' && x))];
    if (!uniq.length) return 0;
    await redis.srem(K.vq(loc), ...uniq);
    const order = await readOrder(K.vqOrder(loc));
    const next = order.filter(x => !uniq.includes(x));
    if (next.length !== order.length) await redis.set(K.vqOrder(loc), JSON.stringify(next));
    await bumpStamp(loc);
    return uniq.length;
};
const addPeopleToVq = async (loc, ids) => {
    const done = await addIdsToSet(K.vq(loc), K.vqOrder(loc), ids);
    if (done.length) await bumpStamp(loc);
    return done;
};
const addPeopleToRenew = async (loc, ids) => {
    const done = await addIdsToSet(K.renew(loc), K.queryOrder(loc), ids);
    if (done.length) await bumpStamp(loc);
    return done;
};

// 迁移/批量设置：整体写入某厂区访客通名单（保序）
const saveVqList = async (loc, ids) => {
    const arr = (Array.isArray(ids) ? ids : []).filter(x => typeof x === 'string' && x);
    const uniq = [...new Set(arr)];
    await redis.del(K.vq(loc));
    if (uniq.length) await redis.sadd(K.vq(loc), ...uniq);
    await redis.set(K.vqOrder(loc), JSON.stringify(uniq));
    await bumpStamp(loc);
    return uniq;
};

// 🌟 读某厂区「是否续期」名单（Set）。默认跟查询名单一致，可单独关掉某个人
const loadRenewList = async (loc) => {
    const arr = await redis.smembers(K.renew(loc)).catch(() => []);
    return new Set(Array.isArray(arr) ? arr : []);
};

// 🌟 自动续期名单（保序）：FeRenew 里的人，按 FeQueryOrder 的顺序排
//    自动续期真正用的就是这份 —— 与访客通查询（FeVq）完全无关
const loadRenewOrdered = async (loc) => {
    const arr = await redis.smembers(K.renew(loc)).catch(() => []);
    const set = new Set(Array.isArray(arr) ? arr : []);
    if (set.size === 0) return [];
    const order = await readOrder(K.queryOrder(loc));
    const out = [];
    const seen = new Set();
    for (const id of order) if (set.has(id) && !seen.has(id)) { out.push(id); seen.add(id); }
    for (const id of set) if (!seen.has(id)) { out.push(id); seen.add(id); }
    return out;
};

// 设置某个人「是否续期」：on=true 出单，false 只查不续
const setPersonRenew = async (loc, idBase64, on) => {
    if (on) await redis.sadd(K.renew(loc), idBase64);
    else await redis.srem(K.renew(loc), idBase64);
    await bumpStamp(loc);
};

// 迁移/批量设置：整体写入某厂区「是否续期」名单
const saveRenewList = async (loc, ids) => {
    const arr = [...new Set((Array.isArray(ids) ? ids : []).filter(x => typeof x === 'string' && x))];
    await redis.del(K.renew(loc));
    if (arr.length) await redis.sadd(K.renew(loc), ...arr);
    await bumpStamp(loc);
    return arr;
};

// ==========================================
// 水合：代码底稿 + 库里的覆盖层 − 删过的
// ------------------------------------------------------------
// ⚠️ 绝对不能写成 Object.assign({}, 上一次水合后的对象, 库里的)。
//    内存里的 LOC_CONFIGS 就是代码配置对象本身，上一次水合已经把库里的
//    人写进去了；这时库里删掉某人，再 assign 一次也删不掉他 —— 键还在。
//    表现就是：提示"已删除"，刷新后人还在（内存里那具壳永远活着）。
//    所以每次都从"代码底稿"重新拼，删除才会真的生效。
// ==========================================

// 每个厂区的代码原始底稿（首次水合前拍快照，之后只读）。
// 用 WeakMap 挂在 loc 对象上：热重载换了新对象自然重新拍，不会拿旧快照。
const PRISTINE = new WeakMap();
const deepCopy = (v) => JSON.parse(JSON.stringify(v && typeof v === 'object' ? v : {}));
const pristineOf = (loc) => {
    let p = PRISTINE.get(loc);
    if (!p) {
        p = {
            receptionists: deepCopy(loc.receptionists),
            customReceptionists: deepCopy(loc.customReceptionists),
            personDb: deepCopy(loc.personDb)
        };
        PRISTINE.set(loc, p);
    }
    return p;
};

// 底稿 → 去掉删过的 → 盖上库里的
// 键顺序与原来的 Object.assign 完全一致：先底稿顺序，库里新增的追加在后面
// —— 报文里人员表格的顺序就是 personDb 的键顺序，这个顺序一个字都不能变
const overlay = (base, db, deleted) => {
    const out = {};
    for (const id of Object.keys(base)) {
        if (!deleted.has(id)) out[id] = db[id] || base[id];
    }
    for (const id of Object.keys(db)) {
        if (!deleted.has(id) && !out[id]) out[id] = db[id];
    }
    return out;
};

// 水合结果短时缓存：hydrate 是幂等的（同样的值反复覆盖），
// 缓存只为省掉 Upstash 每次约 500ms 的往返；写操作请传 { force: true }
let hydrateCache = { at: 0, result: null, stamps: null };

// 读各厂区的配置版本号。读不到就返回 null（按"变了"处理：
// 宁可多水合一次，也别把旧数据当成新的）
const readStamps = async (locKeys) => {
    if (!locKeys.length) return {};
    try {
        const vals = await redis.mget(...locKeys.map(K.stamp));
        const out = {};
        locKeys.forEach((k, i) => { out[k] = (vals && vals[i] != null) ? String(vals[i]) : ''; });
        return out;
    } catch (e) {
        return null;
    }
};
// ⚠️ 已废弃：以前用来记录「代码里原本的查询名单」。
//    现在 visitorIdNos 完全由 FeEnabled 决定，代码里那份已清空，这里保持空 Map 只为兼容旧引用
const baseVisitorNos = new Map();

const hydrate = async (locConfigs, opts = {}) => {
    const ttl = (opts && opts.ttl !== undefined) ? opts.ttl : 15000;
    if (!locConfigs) return { recs: 0, binds: 0, persons: 0, toggled: 0 };
    const locKeys = Object.keys(locConfigs).filter(k => locConfigs[k] && typeof locConfigs[k] === 'object');

    let stamps = null;
    if (!opts.force && hydrateCache.result && (Date.now() - hydrateCache.at) < ttl) {
        // 缓存没过期，还要确认"这段时间里没人改过配置"。
        // 线上是多实例：这台机器缓存里的旧数据，可能是别的机器已经改过的
        stamps = await readStamps(locKeys);
        const same = stamps && hydrateCache.stamps
            && locKeys.every(k => (stamps[k] || '') === (hydrateCache.stamps[k] || ''));
        if (same) return hydrateCache.result;
    }

    // 先读版本号再读数据：这中间要是有人改，下一次会看到新版本号重来一遍
    if (!stamps) stamps = await readStamps(locKeys);
    if (!stamps) stamps = {};

    let recs = 0, binds = 0, persons = 0, toggled = 0;
    for (const locKey of Object.keys(locConfigs)) {
        const loc = locConfigs[locKey];
        if (!loc || typeof loc !== 'object') continue;

        try {
            // ⚡ 三类数据并行取，别串行等（每次 Redis 往返约 500ms）
            //    这三类走严格读：库读不到就抛错、本次跳过，
            //    绝不能让一次网络抖动把内存里的人员清空（报文会缺人）
            const [rmap, bmap, pmap, renewList, delRec, delBind, delPerson] = await Promise.all([
                loadReceptionists(locKey, true),
                loadBindings(locKey, true),
                loadPersons(locKey, true),
                loadRenewOrdered(locKey),
                loadSet(K.del.rec(locKey), true),
                loadSet(K.del.bind(locKey), true),
                loadSet(K.del.person(locKey), true)
            ]);

            const base = pristineOf(loc);
            loc.receptionists = overlay(base.receptionists, rmap, delRec);
            loc.customReceptionists = overlay(base.customReceptionists, bmap, delBind);
            loc.personDb = overlay(base.personDb, pmap, delPerson);

            recs += Object.keys(rmap).length;
            binds += Object.keys(bmap).length;
            persons += Object.keys(pmap).length;

            // 🌟 自动续期的点名名单 = FeRenew（按 FeQueryOrder 保序）
            //    注意：这和「访客通查询」是两回事，访客通名单走 FeVq，互不影响
            if (loc.query) {
                loc.query.visitorIdNos = renewList;
                toggled += renewList.length;
            }
        } catch (e) {
            console.warn('   [ConfigStore] hydrate ' + locKey + ' 失败，保留代码配置：' + e.message);
        }
    }
    const result = { recs, binds, persons, toggled };
    hydrateCache = { at: Date.now(), result, stamps };
    return result;
};

// 写：接待人
const saveReceptionist = async (loc, id, data) => {
    await redis.set(K.rec(loc, id), JSON.stringify(data));   // 不设 ex
    await redis.sadd(K.recIndex(loc), id);
    await redis.srem(K.del.rec(loc), id).catch(() => 0);      // 重新配上的不算删过
    await bumpStamp(loc);
};
const removeReceptionist = async (loc, id) => {
    await redis.del(K.rec(loc, id));
    await redis.srem(K.recIndex(loc), id);
    await redis.sadd(K.del.rec(loc), id);                     // 墓碑：代码里写死的也不许复活
    await bumpStamp(loc);
};

// 写：人员绑定
const saveBinding = async (loc, id, data) => {
    await redis.set(K.bind(loc, id), JSON.stringify(data));
    await redis.sadd(K.bindIndex(loc), id);
    await redis.srem(K.del.bind(loc), id).catch(() => 0);
    await bumpStamp(loc);
};
const removeBinding = async (loc, id) => {
    await redis.del(K.bind(loc, id));
    await redis.srem(K.bindIndex(loc), id);
    await redis.sadd(K.del.bind(loc), id);                    // "回到大部队"必须真的回到
    await bumpStamp(loc);
};

// 迁移状态
const getMeta = () => readJson(K.meta, null);
const setMeta = (data) => redis.set(K.meta, JSON.stringify(data));

// 读某厂区的删除墓碑（迁移脚本 / 排查用）：删过的人不能再被代码底稿复活
const loadDeletions = async (loc) => ({
    person: await loadSet(K.del.person(loc)),
    rec: await loadSet(K.del.rec(loc)),
    bind: await loadSet(K.del.bind(loc))
});

module.exports = {
    redis, K,
    loadReceptionists, loadBindings, loadPersons, hydrate, loadDeletions,
    saveReceptionist, removeReceptionist,
    saveBinding, removeBinding,
    savePerson,
    loadEnabled, loadDisabled, setPersonEnabled, savePersonOrder, removePerson, removePersonFromLoc, findReceptionist, getPerson,
    loadQueryList, saveQueryList,
    loadVqList, setPersonVq, saveVqList, addPeopleToVq, addPeopleToRenew, removePeopleFromVq,
    loadRenewList, loadRenewOrdered, setPersonRenew, saveRenewList,
    baseVisitorNos,
    getMeta, setMeta
};
