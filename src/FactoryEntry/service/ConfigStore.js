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
    // 参与续期状态：enabled = 额外启用（原本不在查询名单里的人），disabled = 停用
    enabled: (loc) => `FeEnabled:${loc}`,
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

// 读某厂区的"额外启用"与"停用"名单
const loadEnabled = async (loc) => {
    const arr = await redis.smembers(K.enabled(loc)).catch(() => []);
    return new Set(Array.isArray(arr) ? arr : []);
};
const loadDisabled = async (loc) => {
    const arr = await redis.smembers(K.disabled(loc)).catch(() => []);
    return new Set(Array.isArray(arr) ? arr : []);
};

// 设置某个人的参与状态
// on=true  → 从 disabled 移除；若他本来不在查询名单里，再加进 enabled
// on=false → 从 enabled 移除；加进 disabled
const setPersonEnabled = async (loc, idBase64, on, inBaseList) => {
    if (on) {
        await redis.srem(K.disabled(loc), idBase64);
        if (!inBaseList) await redis.sadd(K.enabled(loc), idBase64);
    } else {
        await redis.srem(K.enabled(loc), idBase64);
        await redis.sadd(K.disabled(loc), idBase64);
    }
};

// 把库里的配置覆盖到内存里的 LOC_CONFIGS
// 库里什么都没有时，LOC_CONFIGS 保持原样（等价于改动前）
// 水合结果短时缓存：hydrate 是幂等的（同样的值反复覆盖），
// 缓存只为省掉 Upstash 每次约 500ms 的往返；写操作请传 { force: true }
let hydrateCache = { at: 0, result: null };
// 记录每个厂区「代码里原本的查询名单」，避免反复合并造成累积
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
            const [rmap, bmap, pmap, extra, off] = await Promise.all([
                loadReceptionists(locKey),
                loadBindings(locKey),
                loadPersons(locKey),
                loadEnabled(locKey),
                loadDisabled(locKey)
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

            // 🌟 参与续期名单 = (代码原名单 ∪ 额外启用) − 停用
            // 这样"原本不在名单里的人"也能在界面上开启后真正参与查询
            if (loc.query && Array.isArray(loc.query.visitorIdNos)) {
                if (!baseVisitorNos.has(locKey)) {
                    baseVisitorNos.set(locKey, loc.query.visitorIdNos.slice());
                }
                const baseList = baseVisitorNos.get(locKey);
                const merged = new Set([...baseList, ...extra]);
                for (const id of off) merged.delete(id);
                loc.query.visitorIdNos = [...merged];
                toggled += (extra.size + off.size);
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
    baseVisitorNos,
    getMeta, setMeta
};
