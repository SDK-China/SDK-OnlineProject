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
            // 「是否查询」= 是否在 FeEnabled 里（水合后就是 visitorIdNos，纯库驱动）
            const inList = new Set((loc.query && Array.isArray(loc.query.visitorIdNos)) ? loc.query.visitorIdNos : []);
            // 「是否续期」= 是否在 FeRenew 里（查到了要不要真出单），与查询是两个独立开关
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
                    queryEnabled: inList.has(idBase64),     // 查不查他的访客状态
                    renewEnabled: renewSet.has(idBase64),   // 查到要到期了，给不给他出单
                    enabled: inList.has(idBase64)           // 兼容旧字段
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
                    // 带人数 = 实际会为他出单的人数（查询+续期都开、且挂了这个接待人）
                    peopleCount: people.filter(p => p.assignedIds.includes(id) && p.queryEnabled && p.renewEnabled).length,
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

// ---------- 开关：是否查询（每个人独立，存 FeEnabled） ----------
router.post('/api/toggle', express.json(), requirePwd, async (req, res) => {
    try {
        const loc = String((req.body && req.body.loc) || '');
        const idBase64 = String((req.body && req.body.idBase64) || '').trim();
        const enabled = !!(req.body && req.body.enabled);
        // kind: query = 是否查询（默认，兼容旧调用）；renew = 是否续期
        const kind = String((req.body && req.body.kind) || 'query');

        if (!LOC_CONFIGS[loc]) return res.status(400).json({ ok: false, msg: '厂区不存在' });
        if (!idBase64) return res.status(400).json({ ok: false, msg: '缺少证件号' });
        if (kind !== 'query' && kind !== 'renew') return res.status(400).json({ ok: false, msg: 'kind 只能是 query 或 renew' });

        if (kind === 'renew') {
            await configStore.setPersonRenew(loc, idBase64, enabled);
        } else {
            await configStore.setPersonEnabled(loc, idBase64, enabled);
        }
        await hydrateNow(true);

        // 🌟 只有「开启查询」时才考虑开今日单；续期开关绝不触发任何发包
        let today = { submitted: false, reason: '未勾选' };
        if (kind === 'query' && enabled && req.body && req.body.openToday) {
            try {
                const cfg = LOC_CONFIGS[loc];
                const ts = todayStartTs();
                const conf = resolveConf(loc, idBase64);
                const { fullPostBody } = cfg.buildPayload([idBase64], ts, cfg, conf);
                const dateStr = new Date(ts + 28800000).toISOString().slice(0, 10);
                const nameField = (cfg.personDb[idBase64] || []).find(x => x.label === '姓名');
                const nm = nameField && nameField.fieldData ? String(nameField.fieldData.value) : idBase64;
                const r = await feSvc.submitApplication({ targetDate: dateStr, people: nm, encodedBody: fullPostBody }, cfg);
                today = { submitted: true, date: dateStr, success: !!(r && r.success), msg: (r && r.msg) || '已提交' };
                console.log("   [配置管理] 开启并开今日单 " + loc + "/" + nm + " → " + (today.success ? '成功' : today.msg));
            } catch (e) {
                today = { submitted: true, success: false, msg: e.message };
                console.error("   [配置管理] 今日开单失败：" + e.message);
            }
        }

        res.json({ ok: true, loc, idBase64, kind, enabled, today });
    } catch (e) {
        console.error("   [配置管理] 切换失败：" + e.message);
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
