// ==========================================
// 配置存储层：把接待人 / 人员绑定 / 续期开关收进 Redis
// ------------------------------------------------------------
// 设计原则（务必遵守）：
//   1. 数据库是"覆盖层"，不是"唯一源"。库里有就用库，库里没有保留代码里的值
//      —— 这样即使 Redis 挂了、或者只迁移了一半，系统照常按原样跑
//   2. 配置类数据一律不设过期时间（绝不能用带 ex 的写法）
//   3. hydrate 只覆盖 locConfig.receptionists / customReceptionists，
//      不碰 personDb —— 报文里的字段数组必须保持原样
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
const mgetJson = async (keyBuilder, ids) => {
    const out = {};
    if (!Array.isArray(ids) || ids.length === 0) return out;
    try {
        const vals = await redis.mget(...ids.map(keyBuilder));
        for (let i = 0; i < ids.length; i++) {
            const v = vals[i];
            if (v === null || v === undefined) continue;
            try { out[ids[i]] = typeof v === 'string' ? JSON.parse(v) : v; } catch (e) { /* 单条坏了跳过 */ }
        }
    } catch (e) {
        console.warn('   [ConfigStore] 批量读取失败：' + e.message);
    }
    return out;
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
const loadReceptionists = async (loc) => {
    const ids = await redis.smembers(K.recIndex(loc)).catch(() => []);
    return mgetJson((id) => K.rec(loc, id), Array.isArray(ids) ? ids : []);
};

// 读某厂区的全部人员绑定（base64 证件号 → 绑定配置）
const loadBindings = async (loc) => {
    const ids = await redis.smembers(K.bindIndex(loc)).catch(() => []);
    return mgetJson((id) => K.bind(loc, id), Array.isArray(ids) ? ids : []);
};

// 读某厂区的全部人员字段数组（base64 证件号 → 原始字段数组）
// 这是报文里"人员信息"表格的数据源，必须与代码里的一模一样
const loadPersons = async (loc) => {
    const ids = await redis.smembers(K.personIndex(loc)).catch(() => []);
    const map = await mgetJson((id) => K.person(loc, id), Array.isArray(ids) ? ids : []);

    // ⛔ 顺序不能丢：报文里"人员信息"表格的顺序 = personDb 的键顺序。
    //    smembers 返回无序，必须按 FePersonOrder 重排，否则报文会变。
    const raw = await redis.get(K.personOrder(loc)).catch(() => null);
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
};

// 彻底删除一个人（人员字段 + 绑定 + 开关状态 + 索引）
const removePerson = async (loc, idBase64) => {
    await redis.del(K.person(loc, idBase64));
    await redis.del(K.bind(loc, idBase64));
    await redis.srem(K.personIndex(loc), idBase64);
    await redis.srem(K.bindIndex(loc), idBase64);
    await redis.srem(K.enabled(loc), idBase64);
    await redis.srem(K.disabled(loc), idBase64);
    // 从「是否查询」顺序表里移除，否则顺序表会留下已删的人
    {
        const qOrder = await readOrder(K.queryOrder(loc));
        const qNext = qOrder.filter(x => x !== idBase64);
        if (qNext.length !== qOrder.length) await redis.set(K.queryOrder(loc), JSON.stringify(qNext));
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
};

// 显式保存人员顺序（迁移时用）
const savePersonOrder = async (loc, ids) => {
    const arr = Array.isArray(ids) ? ids : [];
    await redis.set(K.personOrder(loc), JSON.stringify(arr));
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
};

// 迁移/批量设置：把某厂区「是否查询」的名单整体写成指定内容（保序）
const saveQueryList = async (loc, ids) => {
    const arr = (Array.isArray(ids) ? ids : []).filter(x => typeof x === 'string' && x);
    const uniq = [...new Set(arr)];
    await redis.del(K.enabled(loc));
    if (uniq.length) await redis.sadd(K.enabled(loc), ...uniq);
    await redis.set(K.queryOrder(loc), JSON.stringify(uniq));
    await redis.del(K.disabled(loc));   // 停用集合废弃，清空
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
};

// 迁移/批量设置：整体写入某厂区访客通名单（保序）
const saveVqList = async (loc, ids) => {
    const arr = (Array.isArray(ids) ? ids : []).filter(x => typeof x === 'string' && x);
    const uniq = [...new Set(arr)];
    await redis.del(K.vq(loc));
    if (uniq.length) await redis.sadd(K.vq(loc), ...uniq);
    await redis.set(K.vqOrder(loc), JSON.stringify(uniq));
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
};

// 迁移/批量设置：整体写入某厂区「是否续期」名单
const saveRenewList = async (loc, ids) => {
    const arr = [...new Set((Array.isArray(ids) ? ids : []).filter(x => typeof x === 'string' && x))];
    await redis.del(K.renew(loc));
    if (arr.length) await redis.sadd(K.renew(loc), ...arr);
    return arr;
};

// 把库里的配置覆盖到内存里的 LOC_CONFIGS
// 库里什么都没有时，LOC_CONFIGS 保持原样（等价于改动前）
// 水合结果短时缓存：hydrate 是幂等的（同样的值反复覆盖），
// 缓存只为省掉 Upstash 每次约 500ms 的往返；写操作请传 { force: true }
let hydrateCache = { at: 0, result: null };
// ⚠️ 已废弃：以前用来记录「代码里原本的查询名单」。
//    现在 visitorIdNos 完全由 FeEnabled 决定，代码里那份已清空，这里保持空 Map 只为兼容旧引用
const baseVisitorNos = new Map();

const hydrate = async (locConfigs, opts = {}) => {
    const ttl = (opts && opts.ttl !== undefined) ? opts.ttl : 15000;
    if (!opts.force && hydrateCache.result && (Date.now() - hydrateCache.at) < ttl) {
        return hydrateCache.result;
    }
    if (!locConfigs) return { recs: 0, binds: 0, persons: 0, toggled: 0 };
    let recs = 0, binds = 0, persons = 0, toggled = 0;
    for (const locKey of Object.keys(locConfigs)) {
        const loc = locConfigs[locKey];
        if (!loc || typeof loc !== 'object') continue;

        try {
            // ⚡ 三类数据并行取，别串行等（每次 Redis 往返约 500ms）
            const [rmap, bmap, pmap, renewList] = await Promise.all([
                loadReceptionists(locKey),
                loadBindings(locKey),
                loadPersons(locKey),
                loadRenewOrdered(locKey)
            ]);

            if (Object.keys(rmap).length) {
                loc.receptionists = Object.assign({}, loc.receptionists || {}, rmap);
                recs += Object.keys(rmap).length;
            }
            if (Object.keys(bmap).length) {
                loc.customReceptionists = Object.assign({}, loc.customReceptionists || {}, bmap);
                binds += Object.keys(bmap).length;
            }
            if (Object.keys(pmap).length) {
                loc.personDb = Object.assign({}, loc.personDb || {}, pmap);
                persons += Object.keys(pmap).length;
            }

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
    hydrateCache = { at: Date.now(), result };
    return result;
};

// 写：接待人
const saveReceptionist = async (loc, id, data) => {
    await redis.set(K.rec(loc, id), JSON.stringify(data));   // 不设 ex
    await redis.sadd(K.recIndex(loc), id);
};
const removeReceptionist = async (loc, id) => {
    await redis.del(K.rec(loc, id));
    await redis.srem(K.recIndex(loc), id);
};

// 写：人员绑定
const saveBinding = async (loc, id, data) => {
    await redis.set(K.bind(loc, id), JSON.stringify(data));
    await redis.sadd(K.bindIndex(loc), id);
};
const removeBinding = async (loc, id) => {
    await redis.del(K.bind(loc, id));
    await redis.srem(K.bindIndex(loc), id);
};

// 迁移状态
const getMeta = () => readJson(K.meta, null);
const setMeta = (data) => redis.set(K.meta, JSON.stringify(data));

module.exports = {
    redis, K,
    loadReceptionists, loadBindings, loadPersons, hydrate,
    saveReceptionist, removeReceptionist,
    saveBinding, removeBinding,
    savePerson,
    loadEnabled, loadDisabled, setPersonEnabled, savePersonOrder, removePerson, findReceptionist, getPerson,
    loadQueryList, saveQueryList,
    loadVqList, setPersonVq, saveVqList,
    loadRenewList, loadRenewOrdered, setPersonRenew, saveRenewList,
    baseVisitorNos,
    getMeta, setMeta
};
