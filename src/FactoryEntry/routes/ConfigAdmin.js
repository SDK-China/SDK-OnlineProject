// ==========================================
// 配置管理：人员 / 接待人 的查看与编辑
// 数据源：Redis（FePerson / FeRec / FeBind / FeEnabled / FeDisabled）
// 写操作后一律 force 水合，保证页面和下一次自动续期看到的是最新值
// ==========================================
const express = require('express');
const { Redis } = require('@upstash/redis');
require('../../../lib/env');

const router = express.Router();
const { LOC_CONFIGS } = require('../config/FactoryEntryReport');
const configStore = require('../service/ConfigStore');
const feSvc = require('../service/FactoryEntryReport');

const redis = new Redis({
    url: process.env.NewYzk_KV_REST_API_URL,
    token: process.env.NewYzk_KV_REST_API_TOKEN
});

// 🔐 管理密码：与 Debug 发包同一套（后端硬校验，前端绕不过去）
const ADMIN_PWD = '123123';
const requirePwd = (req, res, next) => {
    const pwd = (req.body && req.body.pwd) || req.query.pwd;
    if (pwd !== ADMIN_PWD) {
        return res.status(401).json({ ok: false, code: 'NO_AUTH', msg: '密码错误' });
    }
    next();
};

// 北京时间今天零点
const todayStartTs = () => {
    const d = new Date(Date.now() + 28800000);
    d.setUTCHours(0, 0, 0, 0);
    return d.getTime() - 28800000;
};

// 'YYYY-MM-DD'（北京时间）→ 当天零点时间戳。非法日期（2026-02-30 这种）返回 NaN
const dateToStartTs = (dateStr) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''))) return NaN;
    const ts = Date.parse(dateStr + 'T00:00:00+08:00');
    if (!Number.isFinite(ts)) return NaN;
    // 回读比对：Date.parse 会把 2026-02-30 悄悄挪成 3 月 2 日，必须拦住
    if (new Date(ts + 28800000).toISOString().slice(0, 10) !== dateStr) return NaN;
    return ts;
};
const tsToDate = (ts) => new Date(ts + 28800000).toISOString().slice(0, 10);
// 开单日期允许范围：今天 ~ 今天+30 天
const OPEN_MAX_DAYS = 30;

// 统一的开单日期校验：返回 null 表示通过，否则返回 { status, msg }
const checkOpenDate = (raw) => {
    const openDate = String(raw || '').trim();
    if (!openDate) return { status: 400, msg: '开启自动续期必须先选一天开单，请选择日期' };
    const ts = dateToStartTs(openDate);
    if (!Number.isFinite(ts)) return { status: 400, msg: '日期不合法：' + openDate };
    const todayTs = todayStartTs();
    if (ts < todayTs) return { status: 400, msg: '只能选今天或之后的日期（今天 ' + tsToDate(todayTs) + '）' };
    if (ts > todayTs + OPEN_MAX_DAYS * 86400000) {
        return { status: 400, msg: '日期最多选到今天之后 ' + OPEN_MAX_DAYS + ' 天（最晚 ' + tsToDate(todayTs + OPEN_MAX_DAYS * 86400000) + '）' };
    }
    return null;
};

// 取某人用于生成单的接待人配置
const resolveConf = (loc, idBase64) => {
    const cfg = LOC_CONFIGS[loc];
    if (!cfg) return null;
    const confs = feSvc.normalizeCustomReceptionists((cfg.customReceptionists || {})[idBase64]);
    if (!confs.length) return null;
    const raw = confs[0];
    const info = (cfg.receptionists || {})[raw.receptionistId] || {};
    return Object.assign({}, raw, {
        receptionistName: info.receptionistName || "",
        receptionDepartment: info.receptionDepartment,
        receptionistPhone: info.receptionistPhone,
        visitReason: info.visitReason,
        renewThreshold: info.renewThreshold,
        renewDays: info.renewDays,
        keepNormal: false
    });
};

const pickField = (fields, matcher) => {
    const f = (fields || []).find(x => matcher(String(x.label || '')));
    return f && f.fieldData && f.fieldData.value !== undefined ? String(f.fieldData.value) : "";
};

// 🔐 查看人员档案的二次密码：与「删除日志」同一个（521520）
//    和页面登录密码（ADMIN_PWD）是两码事，查看档案必须单独再验一次
const INFO_PWD = '521520';

// 附件地址补全：相对路径按域名规则补成完整地址
//   /o/xxx  → 宜搭主站；其他（dingplus 等）→ 文件服务
const O_HOST = 'https://iw68lh.aliwork.com';
const FILE_HOST = 'https://dingtalk.avaryholding.com:8443';
const fullUrl = (u) => {
    const s = String(u || '');
    if (!s) return '';
    if (/^https?:/i.test(s)) return s;
    const host = s.startsWith('/o/') ? O_HOST : FILE_HOST;
    return host + (s.startsWith('/') ? s : '/' + s);
};

// 读操作走缓存；写操作后 force
const hydrateNow = async (force) => {
    try { return await configStore.hydrate(LOC_CONFIGS, force === undefined ? {} : { force }); }
    catch (e) { console.warn("   [配置管理] 水合失败：" + e.message); return null; }
};

// ---------- 登录校验 ----------
router.post('/api/login', express.json(), (req, res) => {
    const pwd = (req.body && req.body.pwd) || '';
    if (pwd !== ADMIN_PWD) {
        return res.status(401).json({ ok: false, msg: '密码错误' });
    }
    res.json({ ok: true });
});

// ---------- 总览 ----------
router.get('/api/overview', async (req, res) => {
    try {
        await hydrateNow(false);
        const locs = {};

        for (const locKey of Object.keys(LOC_CONFIGS)) {
            const loc = LOC_CONFIGS[locKey];
            if (!loc || typeof loc !== 'object') continue;

            const binding = (loc.customReceptionists && typeof loc.customReceptionists === 'object') ? loc.customReceptionists : {};
            const recs = (loc.receptionists && typeof loc.receptionists === 'object') ? loc.receptionists : {};
            // 🌟 两个完全独立的开关：
            //    queryEnabled = 访客通查询名单（FeVq）：这个人出现在访客通查询页面上
            //    renewEnabled = 自动续期名单（FeRenew）：到期了自动给他出单
            const vqSet = new Set(await configStore.loadVqList(locKey));
            const renewSet = await configStore.loadRenewList(locKey);

            const people = [];
            for (const idBase64 of Object.keys(loc.personDb || {})) {
                const fields = loc.personDb[idBase64];
                const b = binding[idBase64] || null;

                // 🌟 每个人「由谁接」——可以是一个，也可以是多个
                // 兼容三种历史写法：receptionistId、receptionists[]、receptionistIds[]
                const assigned = [];
                if (b) {
                    if (b.receptionistId) assigned.push(b.receptionistId);
                    if (Array.isArray(b.receptionists)) assigned.push(...b.receptionists);
                    if (Array.isArray(b.receptionistIds)) assigned.push(...b.receptionistIds);
                    // 🌟 关键：keepNormal 不为 false 时，其实还保留了"大部队"那条轨迹，
                    // 而大部队的接待人就是 normalReceptionistId —— 必须一起算进"由谁接"
                    if (b.keepNormal !== false && loc.normalReceptionistId) {
                        assigned.push(loc.normalReceptionistId);
                    }
                }
                const uniq = [...new Set(assigned.filter(Boolean))];

                people.push({
                    idBase64,
                    idNo: pickField(fields, l => l.includes('证件号码')),
                    name: pickField(fields, l => l === '姓名'),
                    // 由谁接（详情）
                    assigned: uniq.map(rid => {
                        const r = recs[rid] || {};
                        return {
                            id: rid,
                            name: r.receptionistName || rid,
                            dept: r.receptionDepartment || "",
                            reason: r.visitReason || "",
                            threshold: (r.renewThreshold !== undefined && r.renewThreshold !== null) ? r.renewThreshold : loc.renewThreshold,
                            days: (r.renewDays !== undefined && r.renewDays !== null) ? r.renewDays : loc.renewDays,
                            known: !!recs[rid]
                        };
                    }),
                    assignedIds: uniq,
                    // 没有指定任何接待人 = 当前不会为他出单
                    unspecified: uniq.length === 0,
                    // 🌟 两个独立开关，默认都关
                    queryEnabled: vqSet.has(idBase64),      // 访客通查询页里显示他
                    renewEnabled: renewSet.has(idBase64),   // 到期自动给他出单
                    enabled: vqSet.has(idBase64)            // 兼容旧字段
                });
            }

            const receptionists = Object.keys(recs).map(id => {
                const r = recs[id] || {};
                return {
                    id,
                    name: r.receptionistName || "",
                    dept: r.receptionDepartment || r.receptionistDepartment || "",
                    phone: r.receptionistPhone || "",
                    reason: r.visitReason || "",
                    threshold: r.renewThreshold,
                    days: r.renewDays,
                    // 带人数 = 实际会为他出单的人数（只看自动续期开关，访客通查询与出单无关）
                    peopleCount: people.filter(p => p.assignedIds.includes(id) && p.renewEnabled).length,
                    peopleTotal: people.filter(p => p.assignedIds.includes(id)).length
                };
            });

            locs[locKey] = {
                key: locKey,
                title: loc.title || locKey,
                enabled: loc.enabled !== false,
                renewThreshold: loc.renewThreshold,
                renewDays: loc.renewDays,
                receptionists,
                people
            };
        }
        res.json({ ok: true, locs });
    } catch (e) {
        console.error("   [配置总览] 失败：" + e.message);
        res.status(500).json({ ok: false, msg: e.message });
    }
});

// ==========================================
// 开启自动续期 = 必须先开单
// 分组规则与自动续期完全一致：[目标日期 + 接待人] 一个包
//   → 同一接待人的几个人拼在同一张单里；不同接待人分开开单
// ==========================================
const openOrdersFor = async (loc, ids, openDate) => {
    const cfg = LOC_CONFIGS[loc];
    const ts = dateToStartTs(openDate);

    await hydrateNow(false);   // 确保接待人绑定是最新的

    // 1) 按接待人分组
    const groups = new Map();
    for (const idBase64 of ids) {
        const conf = resolveConf(loc, idBase64);
        const recId = (conf && conf.receptionistId) ? conf.receptionistId : '__NORMAL__';
        if (!groups.has(recId)) {
            const info = (cfg.receptionists || {})[recId] || {};
            groups.set(recId, {
                recId,
                recName: conf ? (conf.receptionistName || recId) : (info.receptionistName || '常规大部队'),
                conf,
                ids: []
            });
        }
        groups.get(recId).ids.push(idBase64);
    }

    const nameOf = (idBase64) => {
        const f = (cfg.personDb[idBase64] || []).find(x => x.label === '姓名');
        return f && f.fieldData ? String(f.fieldData.value) : idBase64;
    };

    // 2) 逐组发包（顺序提交，别同时打宜搭）
    const results = [];
    for (const g of groups.values()) {
        const names = g.ids.map(nameOf);
        const one = { recId: g.recId, recName: g.recName, count: g.ids.length, names, success: false, msg: '' };
        try {
            const { fullPostBody } = cfg.buildPayload(g.ids, ts, cfg, g.conf);
            const r = await feSvc.submitApplication({
                targetDate: openDate,
                people: names.join('、'),
                encodedBody: fullPostBody
            }, cfg);
            one.success = !!(r && r.success !== false);
            one.msg = (r && r.msg) || (one.success ? '已提交' : '提交被拒绝');
        } catch (e) {
            one.success = false;
            one.msg = e.message;
        }
        // 这一单开成了，这组人才算开启续期
        if (one.success) {
            for (const idBase64 of g.ids) await configStore.setPersonRenew(loc, idBase64, true);
        }
        console.log("   [配置管理] 开单 " + loc + " / 接待人 " + g.recName + " / " + names.join('、')
            + " → " + openDate + " : " + (one.success ? '成功' : '失败 ' + one.msg));
        results.push(one);
    }

    await hydrateNow(true);
    const successCount = results.filter(r => r.success).length;
    const failCount = results.length - successCount;
    return { groups: results, successCount, failCount };
};

// ---------- 开关 ----------
// kind=query → 访客通查询名单（FeVq），只改名单，永不发包
// kind=renew → 自动续期名单（FeRenew）
//   ⛔ 开启续期必须同时开一单：必须带 openDate，开单成功才写入名单
//   关闭续期不发包
router.post('/api/toggle', express.json(), requirePwd, async (req, res) => {
    try {
        const loc = String((req.body && req.body.loc) || '');
        const idBase64 = String((req.body && req.body.idBase64) || '').trim();
        const enabled = !!(req.body && req.body.enabled);
        const kind = String((req.body && req.body.kind) || 'query');

        if (!LOC_CONFIGS[loc]) return res.status(400).json({ ok: false, msg: '厂区不存在' });
        if (!idBase64) return res.status(400).json({ ok: false, msg: '缺少证件号' });
        if (kind !== 'query' && kind !== 'renew') return res.status(400).json({ ok: false, msg: 'kind 只能是 query 或 renew' });

        // ===== 开启自动续期：必须先开一单，开不成就不让开 =====
        if (kind === 'renew' && enabled) {
            const bad = checkOpenDate(req.body && req.body.openDate);
            if (bad) return res.status(bad.status).json({ ok: false, code: 'BAD_OPEN_DATE', msg: bad.msg });

            const out = await openOrdersFor(loc, [idBase64], String(req.body.openDate).trim());
            if (!out.successCount) {
                return res.json({ ok: false, code: 'OPEN_FAILED', msg: '开单失败，未开启自动续期：' + (out.groups[0] && out.groups[0].msg) });
            }
            return res.json({ ok: true, loc, idBase64, kind, enabled: true, openDate: String(req.body.openDate).trim(), groups: out.groups });
        }

        // ===== 其余情况：只改名单，不发任何包 =====
        if (kind === 'renew') {
            await configStore.setPersonRenew(loc, idBase64, false);   // 关闭自动续期
        } else {
            await configStore.setPersonVq(loc, idBase64, enabled);    // 访客通查询名单
        }
        await hydrateNow(true);
        res.json({ ok: true, loc, idBase64, kind, enabled });
    } catch (e) {
        console.error("   [配置管理] 切换失败：" + e.message);
        res.status(500).json({ ok: false, msg: e.message });
    }
});

// ---------- 批量：几个人一起开单并开启续期 ----------
// 入参：{ pwd, loc, idBase64s: [...], openDate }
router.post('/api/renew/batch', express.json(), requirePwd, async (req, res) => {
    try {
        const loc = String((req.body && req.body.loc) || '');
        const raw = Array.isArray(req.body && req.body.idBase64s) ? req.body.idBase64s : [];
        const ids = [...new Set(raw.map(x => String(x || '').trim()).filter(Boolean))];

        if (!LOC_CONFIGS[loc]) return res.status(400).json({ ok: false, msg: '厂区不存在' });
        if (!ids.length) return res.status(400).json({ ok: false, msg: '请先勾选要开启的人' });
        if (ids.length > 60) return res.status(400).json({ ok: false, msg: '一次最多 60 人' });
        const missing = ids.filter(id => !LOC_CONFIGS[loc].personDb[id]);
        if (missing.length) return res.status(404).json({ ok: false, msg: '有 ' + missing.length + ' 个人不在库里，请刷新页面重试' });

        const bad = checkOpenDate(req.body && req.body.openDate);
        if (bad) return res.status(bad.status).json({ ok: false, code: 'BAD_OPEN_DATE', msg: bad.msg });
        const openDate = String(req.body.openDate).trim();

        const out = await openOrdersFor(loc, ids, openDate);
        const allFail = out.successCount === 0;
        res.json({
            ok: !allFail,
            loc,
            openDate,
            total: ids.length,
            successCount: out.successCount,
            failCount: out.failCount,
            groups: out.groups,
            msg: allFail ? '全部开单失败，没有开启任何人' : (out.failCount ? '部分成功' : '全部成功')
        });
    } catch (e) {
        console.error("   [配置管理] 批量开单失败：" + e.message);
        res.status(500).json({ ok: false, msg: e.message });
    }
});

// ---------- 单个人：指定接待人 / 改事由 ----------
// 注意：一旦给某人指定了接待人，他就从"跟随大部队"变成"专属单"，
// 报文里的接待人字段会被指定值覆写 —— 这是行为变更，不是纯配置
router.post('/api/person', express.json(), requirePwd, async (req, res) => {
    try {
        const loc = String((req.body && req.body.loc) || '');
        const idBase64 = String((req.body && req.body.idBase64) || '').trim();
        const patch = (req.body && req.body.patch) || {};

        if (!LOC_CONFIGS[loc]) return res.status(400).json({ ok: false, msg: '厂区不存在' });
        if (!idBase64) return res.status(400).json({ ok: false, msg: '缺少证件号' });
        if (!LOC_CONFIGS[loc].personDb[idBase64]) return res.status(404).json({ ok: false, msg: '人员不存在' });

        await hydrateNow(true);
        const cur = (LOC_CONFIGS[loc].customReceptionists || {})[idBase64] || {};
        const next = Object.assign({}, cur);

        if (patch.receptionistId !== undefined) {
            const rid = String(patch.receptionistId || '').trim();
            if (rid && !(LOC_CONFIGS[loc].receptionists || {})[rid]) {
                return res.status(400).json({ ok: false, msg: '接待人不存在：' + rid });
            }
            if (rid) next.receptionistId = rid;
            else delete next.receptionistId;
        }
        // 事由归接待人管，人员绑定里不再写事由
        delete next.visitReason;
        if (next.keepNormal === undefined) next.keepNormal = true;

        // 没有指定接待人 → 视为回到"跟随大部队"
        if (!next.receptionistId) {
            await configStore.removeBinding(loc, idBase64);
        } else {
            await configStore.saveBinding(loc, idBase64, next);
        }
        await hydrateNow(true);

        console.log("   [配置管理] 更新人员 " + loc + "/" + idBase64);
        res.json({ ok: true, loc, idBase64, data: next });
    } catch (e) {
        console.error("   [配置管理] 更新人员失败：" + e.message);
        res.status(500).json({ ok: false, msg: e.message });
    }
});

// ---------- 查看某人的完整档案（要密码，纯读，不写任何数据） ----------
// 入参：{ pwd: 页面登录密码, pwdInfo: 查看密码(521520), loc, idBase64 }
router.post('/api/person/info', express.json(), requirePwd, async (req, res) => {
    try {
        const pwdInfo = String((req.body && req.body.pwdInfo) || '');
        if (pwdInfo !== INFO_PWD) {
            return res.status(401).json({ ok: false, code: 'BAD_INFO_PWD', msg: '密码错误，看不了档案' });
        }

        const locKey = String((req.body && req.body.loc) || '');
        const idBase64 = String((req.body && req.body.idBase64) || '').trim();
        const cfg = LOC_CONFIGS[locKey];
        if (!cfg) return res.status(400).json({ ok: false, msg: '厂区不存在' });
        if (!idBase64) return res.status(400).json({ ok: false, msg: '缺少证件号' });

        await hydrateNow(false);
        const fields = (cfg.personDb || {})[idBase64];
        if (!Array.isArray(fields)) return res.status(404).json({ ok: false, msg: '人员不存在' });

        // 这个人到底是"库里的"还是"代码里的"——直接查一次单人键最准
        const fromDb = !!(await configStore.getPerson(locKey, idBase64));

        const pick = (m) => {
            const f = fields.find(x => m(String(x.label || '')));
            return f && f.fieldData && f.fieldData.value !== undefined ? String(f.fieldData.value) : '';
        };
        const fileList = (v) => (Array.isArray(v) ? v : []).map(it => {
            const vv = (it && typeof it === 'object') ? it : {};
            return {
                name: String(vv.name || vv.fileName || '未命名'),
                href: fullUrl(vv.url || vv.downloadUrl || vv.imgURL || ''),
                preview: fullUrl(vv.previewUrl || vv.imgURL || vv.url || '')
            };
        }).filter(x => x.href || x.preview);
        // 标签按「包含」匹配，别写死等号：两厂区的写法不完全一样
        // （例：鹏鼎写「身份证照片」，礼鼎写「证件照片」）
        const filesOf = (m) => {
            const f = fields.find(x => m(String(x.label || '')));
            return f && f.fieldData && Array.isArray(f.fieldData.value) ? fileList(f.fieldData.value) : [];
        };

        // 逐字段可读视图，顺序与报文里的人员表格完全一致
        const view = fields.map(x => {
            const v = x.fieldData && x.fieldData.value;
            const isArr = Array.isArray(v);
            let shown;
            if (isArr) shown = '[' + v.length + ' 个文件]';
            else if (v === undefined || v === null) shown = '';
            else shown = String(v);
            return {
                label: String(x.label || '(无标签)'),
                component: String(x.componentName || ''),
                value: shown.length > 200 ? shown.slice(0, 200) + '…' : shown,
                files: isArr ? fileList(v) : []
            };
        });

        // 由谁接（与总览同一套算法）
        const bind = (cfg.customReceptionists || {})[idBase64] || null;
        const assignedIds = [];
        if (bind) {
            if (bind.receptionistId) assignedIds.push(bind.receptionistId);
            if (Array.isArray(bind.receptionists)) assignedIds.push(...bind.receptionists);
            if (Array.isArray(bind.receptionistIds)) assignedIds.push(...bind.receptionistIds);
            if (bind.keepNormal !== false && cfg.normalReceptionistId) assignedIds.push(cfg.normalReceptionistId);
        }
        const recs = cfg.receptionists || {};
        const assigned = [...new Set(assignedIds.filter(Boolean))].map(rid => {
            const r = recs[rid] || {};
            return {
                id: rid,
                name: r.receptionistName || rid,
                dept: r.receptionDepartment || '',
                phone: r.receptionistPhone || '',
                reason: r.visitReason || '',
                threshold: (r.renewThreshold !== undefined && r.renewThreshold !== null) ? r.renewThreshold : cfg.renewThreshold,
                days: (r.renewDays !== undefined && r.renewDays !== null) ? r.renewDays : cfg.renewDays
            };
        });

        const vqSet = new Set(await configStore.loadVqList(locKey));
        const renewSet = await configStore.loadRenewList(locKey);

        res.json({
            ok: true,
            loc: locKey,
            locTitle: cfg.title || locKey,
            idBase64,
            name: pick(l => l === '姓名'),
            idType: pick(l => l.includes('有效身份证件')),
            idNo: pick(l => l.includes('证件号码')),
            phone: pick(l => l === '联系方式'),
            areaCode: pick(l => l === '区号'),
            queryEnabled: vqSet.has(idBase64),
            renewEnabled: renewSet.has(idBase64),
            assigned,
            files: {
                photo: filesOf(l => l.includes('免冠照片')),
                idCard: filesOf(l => l.includes('证件照片') || l.includes('身份证照片')),
                social: filesOf(l => l.includes('社保') || l.includes('在职证明')),
                other: filesOf(l => l.includes('其他附件'))
            },
            fields: view,
            fromDb
        });
    } catch (e) {
        console.error("   [配置管理] 查档案失败：" + e.message);
        res.status(500).json({ ok: false, msg: e.message });
    }
});

// ---------- 设置某人「由谁接」（可多个，整组替换） ----------
// 一旦指定，这个人的单就按这些接待人分别生成，且不再保留"大部队"那一单
router.post('/api/person/receptionists', express.json(), requirePwd, async (req, res) => {
    try {
        const loc = String((req.body && req.body.loc) || '');
        const idBase64 = String((req.body && req.body.idBase64) || '').trim();
        const list = Array.isArray(req.body && req.body.receptionists) ? req.body.receptionists : null;

        if (!LOC_CONFIGS[loc]) return res.status(400).json({ ok: false, msg: '厂区不存在' });
        if (!idBase64) return res.status(400).json({ ok: false, msg: '缺少证件号' });
        if (!list) return res.status(400).json({ ok: false, msg: '缺少接待人列表' });

        await hydrateNow(true);
        const pool = LOC_CONFIGS[loc].receptionists || {};
        for (const rid of list) {
            if (!pool[rid]) return res.status(400).json({ ok: false, msg: '接待人不存在：' + rid });
        }

        const uniq = [...new Set(list.map(x => String(x || '').trim()).filter(Boolean))];

        if (uniq.length === 0) {
            // 一个都没指定 → 删掉绑定（此人当前不出单）
            await configStore.removeBinding(loc, idBase64);
        } else {
            await configStore.saveBinding(loc, idBase64, {
                receptionistId: uniq[0],
                receptionists: uniq.slice(1),
                // 不保留大部队单：只按指定的接待人出单
                keepNormal: false
            });
        }
        await hydrateNow(true);
        console.log("   [配置管理] " + loc + "/" + idBase64 + " 由谁接 → [" + uniq.join(', ') + "]");
        res.json({ ok: true, loc, idBase64, receptionists: uniq });
    } catch (e) {
        console.error("   [配置管理] 设置接待人失败：" + e.message);
        res.status(500).json({ ok: false, msg: e.message });
    }
});

// ---------- 彻底删除某个人（防止传错人） ----------
router.post('/api/person/delete', express.json(), requirePwd, async (req, res) => {
    try {
        const loc = String((req.body && req.body.loc) || '');
        const idBase64 = String((req.body && req.body.idBase64) || '').trim();
        if (!LOC_CONFIGS[loc]) return res.status(400).json({ ok: false, msg: '厂区不存在' });
        if (!idBase64) return res.status(400).json({ ok: false, msg: '缺少证件号' });

        await hydrateNow(true);
        const fields = (LOC_CONFIGS[loc].personDb || {})[idBase64];
        if (!fields) return res.status(404).json({ ok: false, msg: '人员不存在' });
        const nm = (() => { const f = fields.find(x => x.label === '姓名'); return f && f.fieldData ? String(f.fieldData.value) : idBase64; })();

        await configStore.removePerson(loc, idBase64);
        await hydrateNow(true);
        // 写完回读：删没删掉要看结果，不能写完就回一句"已删除"糊弄人
        if (((LOC_CONFIGS[loc] || {}).personDb || {})[idBase64]) {
            return res.status(500).json({
                ok: false,
                msg: '删除没有生效：这个人还在内存配置里，请重试一次（若反复失败，是数据库写入没成功）'
            });
        }
        console.log("   [配置管理] 删除人员 " + loc + "/" + nm);
        res.json({ ok: true, loc, idBase64, name: nm });
    } catch (e) {
        console.error("   [配置管理] 删除失败：" + e.message);
        res.status(500).json({ ok: false, msg: e.message });
    }
});

// ---------- 删除接待人（有人员绑定则拒绝） ----------
router.post('/api/receptionist/delete', express.json(), requirePwd, async (req, res) => {
    try {
        const loc = String((req.body && req.body.loc) || '');
        const id = String((req.body && req.body.id) || '').trim();
        if (!LOC_CONFIGS[loc]) return res.status(400).json({ ok: false, msg: '厂区不存在' });
        if (!id) return res.status(400).json({ ok: false, msg: '缺少接待人工号' });

        await hydrateNow(true);
        const cfg = LOC_CONFIGS[loc];
        const rec = (cfg.receptionists || {})[id];
        if (!rec) return res.status(404).json({ ok: false, msg: '接待人不存在：' + id });

        // 还有人挂在他名下就不能删，否则那些人的单会失去接待人信息
        const bound = Object.keys(cfg.personDb || {}).filter(pid => {
            const b = (cfg.customReceptionists || {})[pid];
            if (!b) return false;
            const list = [b.receptionistId, ...(b.receptionists || [])].filter(Boolean);
            return list.includes(id);
        });
        if (bound.length) {
            const names = bound.slice(0, 5).map(pid => {
                const f = (cfg.personDb[pid] || []).find(x => x.label === '姓名');
                return f && f.fieldData ? String(f.fieldData.value) : pid;
            });
            return res.status(400).json({
                ok: false,
                msg: '还有 ' + bound.length + ' 个人挂在他名下（' + names.join('、') + (bound.length > 5 ? ' 等' : '') + '），请先给他们换接待人再删'
            });
        }

        await configStore.removeReceptionist(loc, id);
        await hydrateNow(true);
        // 同上：回读确认，删不掉就报错，别骗人
        if (((LOC_CONFIGS[loc] || {}).receptionists || {})[id]) {
            return res.status(500).json({
                ok: false,
                msg: '删除没有生效：这位接待人还在内存配置里，请重试一次（若反复失败，是数据库写入没成功）'
            });
        }
        console.log("   [配置管理] 删除接待人 " + loc + "/" + id + "（" + (rec.receptionistName || '') + "）");
        res.json({ ok: true, loc, id, name: rec.receptionistName || id });
    } catch (e) {
        console.error("   [配置管理] 删除接待人失败：" + e.message);
        res.status(500).json({ ok: false, msg: e.message });
    }
});

// ---------- 回到大部队 ----------
router.post('/api/person/reset', express.json(), requirePwd, async (req, res) => {
    try {
        const loc = String((req.body && req.body.loc) || '');
        const idBase64 = String((req.body && req.body.idBase64) || '').trim();
        if (!LOC_CONFIGS[loc]) return res.status(400).json({ ok: false, msg: '厂区不存在' });
        await configStore.removeBinding(loc, idBase64);
        await hydrateNow(true);
        res.json({ ok: true, loc, idBase64 });
    } catch (e) {
        res.status(500).json({ ok: false, msg: e.message });
    }
});

// ---------- 接待人：改信息 / 改规则 ----------
router.post('/api/receptionist', express.json(), requirePwd, async (req, res) => {
    try {
        const loc = String((req.body && req.body.loc) || '');
        const id = String((req.body && req.body.id) || '').trim();
        const patch = (req.body && req.body.patch) || {};

        if (!LOC_CONFIGS[loc]) return res.status(400).json({ ok: false, msg: '厂区不存在' });
        if (!id) return res.status(400).json({ ok: false, msg: '缺少接待人工号' });

        await hydrateNow(true);
        const cur = (LOC_CONFIGS[loc].receptionists || {})[id];
        if (!cur) return res.status(404).json({ ok: false, msg: '接待人不存在：' + id });

        const ALLOW = ['receptionistName', 'receptionDepartment', 'receptionistPhone', 'visitReason', 'renewThreshold', 'renewDays'];
        const next = Object.assign({}, cur);
        for (const k of ALLOW) if (patch[k] !== undefined) next[k] = patch[k];

        if (next.renewThreshold !== undefined) {
            const v = parseInt(next.renewThreshold, 10);
            next.renewThreshold = Number.isFinite(v) && v >= 0 ? v : 0;
        }
        if (next.renewDays !== undefined) {
            const v = parseInt(next.renewDays, 10);
            next.renewDays = Number.isFinite(v) && v >= 1 ? v : 1;
        }

        const clean = {};
        for (const k of ALLOW) if (next[k] !== undefined) clean[k] = next[k];

        await configStore.saveReceptionist(loc, id, clean);
        await hydrateNow(true);
        console.log("   [配置管理] 更新接待人 " + loc + "/" + id);
        res.json({ ok: true, loc, id, data: clean });
    } catch (e) {
        console.error("   [配置管理] 更新接待人失败：" + e.message);
        res.status(500).json({ ok: false, msg: e.message });
    }
});

module.exports = router;