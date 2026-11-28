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
// 日期区间的解析/校验（开单三个入口共用一份，见 service/OpenRange）
const { todayStartTs, dateToStartTs, tsToDate, buildDateRange, RANGE_MAX_PACKETS } = require('../service/OpenRange');
const { decode, getBeijingDayId, delay } = require('../../../lib/utils');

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

// 日期解析 / 区间展开 / 越界校验 → service/OpenRange（三个开单入口共用）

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
// 开单：按接待人分组，逐天提交
// ------------------------------------------------------------
// 分组口径与自动续期 calculatePlan 完全一致：[一个接待人] 一组
//   → 同一接待人的几个人拼在同一张单里；不同接待人分开开单
// 日期是一段区间：选了 9/1~9/7 就是每天一张，代表这 7 天都有人进厂
// ==========================================
const groupByReceptionist = (loc, ids) => {
    const cfg = LOC_CONFIGS[loc];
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
    return [...groups.values()];
};

const nameOfPerson = (loc, idBase64) => {
    const f = ((LOC_CONFIGS[loc] || {}).personDb || {})[idBase64] || [];
    const nf = f.find(x => x.label === '姓名');
    return nf && nf.fieldData ? String(nf.fieldData.value) : idBase64;
};

// 真正开单。dates = ['YYYY-MM-DD', ...]
//   opts.enableRenew === true → 开成的人同时写进「自动续期」名单
//   ⛔ 无论勾不勾续期，开成的人都默认进「访客通」名单：
//      刚开出来的单本来就该能在访客通上查到，这是同一个动作的两面。
const openOrdersFor = async (loc, ids, dates, opts = {}) => {
    const cfg = LOC_CONFIGS[loc];
    const enableRenew = opts.enableRenew === true;

    // ⛔ 这里必须 force：分组依据是"这个人由谁接"，报文的接待人字段也来自它。
    //    用 15 秒的缓存，可能拿别的实例刚改过的旧绑定，把单开成别人的单。
    await hydrateNow(true);

    const groups = groupByReceptionist(loc, ids);
    const results = [];
    let packetOk = 0, packetFail = 0;

    for (const g of groups) {
        const names = g.ids.map(id => nameOfPerson(loc, id));
        const one = {
            recId: g.recId, recName: g.recName, count: g.ids.length, names,
            // ⚠️ 必须把 ids 带上：后面"哪些人开成了"就是靠这个数组算的。
            //    曾经漏掉它 → flatMap 拿到 undefined → 名单一条都没写，
            //    界面上却显示"开单成功"，属于最坏的那种假成功。
            ids: g.ids.slice(),
            days: [], okDays: 0, totalDays: dates.length, success: false, msg: ''
        };
        for (const date of dates) {
            const ts = dateToStartTs(date);
            try {
                const { fullPostBody } = cfg.buildPayload(g.ids, ts, cfg, g.conf);
                const r = await feSvc.submitApplication({
                    targetDate: date,
                    people: names.join('、'),
                    encodedBody: fullPostBody
                }, cfg);
                const ok = !!(r && r.success !== false);
                one.days.push({ date, success: ok, msg: ok ? '' : ((r && r.msg) || '提交被拒绝') });
                if (ok) { one.okDays++; packetOk++; } else { packetFail++; }
            } catch (e) {
                one.days.push({ date, success: false, msg: e.message });
                packetFail++;
            }
        }
        one.success = one.okDays > 0;
        if (!one.success) {
            one.msg = (one.days.find(d => !d.success) || {}).msg || '提交失败';
        } else if (one.okDays < one.totalDays) {
            one.msg = one.days.filter(d => !d.success).map(d => d.date).join('、') + ' 没开成';
        }
        results.push(one);
        console.log("   [配置管理] 开单 " + loc + " / " + g.recName + " / " + names.join('、')
            + " → " + dates[0] + (dates.length > 1 ? ('~' + dates[dates.length - 1]) : '')
            + " 成功 " + one.okDays + "/" + one.totalDays + " 天");
    }

    // 开成的人：默认开访客通；勾了续期才写续期名单
    const openedIds = [...new Set(results.filter(g => g.success).flatMap(g => g.ids))];
    let vqCount = 0, renewCount = 0;
    if (openedIds.length) {
        try { vqCount = (await configStore.addPeopleToVq(loc, openedIds)).length; }
        catch (e) { console.warn("   [配置管理] 写访客通名单失败：" + e.message); }
        if (enableRenew) {
            try { renewCount = (await configStore.addPeopleToRenew(loc, openedIds)).length; }
            catch (e) { console.warn("   [配置管理] 写续期名单失败：" + e.message); }
        }
    }

    await hydrateNow(true);
    const successCount = results.filter(r => r.success).length;
    return {
        groups: results,
        successCount,
        failCount: results.length - successCount,
        packets: { total: packetOk + packetFail, ok: packetOk, fail: packetFail },
        vqCount,
        renewCount,
        renewEnabled: enableRenew
    };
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
        // 单选一天；开成后：这个人同时进访客通 + 自动续期名单
        if (kind === 'renew' && enabled) {
            let dates;
            try { dates = buildDateRange(req.body && req.body.openDate, req.body && req.body.openDate); }
            catch (e) { return res.status(400).json({ ok: false, code: 'BAD_OPEN_DATE', msg: e.message }); }

            const out = await openOrdersFor(loc, [idBase64], dates, { enableRenew: true });
            if (!out.successCount) {
                return res.json({ ok: false, code: 'OPEN_FAILED', msg: '开单失败，未开启自动续期：' + (out.groups[0] && out.groups[0].msg) });
            }
            return res.json({
                ok: true, loc, idBase64, kind, enabled: true,
                openDate: dates[0], groups: out.groups,
                packets: out.packets, vqCount: out.vqCount, renewCount: out.renewCount
            });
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

// ---------- 预估：这次开单会生成几张单（只算不发，弹层里实时显示） ----------
// 前端不做分组推算 —— 分组规则只有后端一份，界面上的数字必须等于真正会发出去的单数
router.post('/api/renew/plan', express.json(), requirePwd, async (req, res) => {
    try {
        const loc = String((req.body && req.body.loc) || '');
        const raw = Array.isArray(req.body && req.body.idBase64s) ? req.body.idBase64s : [];
        const ids = [...new Set(raw.map(x => String(x || '').trim()).filter(Boolean))];

        if (!LOC_CONFIGS[loc]) return res.status(400).json({ ok: false, msg: '厂区不存在' });
        if (!ids.length) return res.status(400).json({ ok: false, msg: '请先勾选要开单的人' });
        if (ids.length > 60) return res.status(400).json({ ok: false, msg: '一次最多 60 人' });
        const missing = ids.filter(id => !LOC_CONFIGS[loc].personDb[id]);
        if (missing.length) return res.status(400).json({ ok: false, msg: '有 ' + missing.length + ' 个人不在库里，请刷新页面重试' });

        let dates;
        try {
            dates = buildDateRange(
                (req.body && (req.body.from || req.body.openDate)),
                (req.body && req.body.to) || (req.body && (req.body.from || req.body.openDate))
            );
        } catch (e) { return res.status(400).json({ ok: false, msg: e.message }); }

        await hydrateNow(false);
        const groups = groupByReceptionist(loc, ids);
        const packets = groups.length * dates.length;
        if (packets > RANGE_MAX_PACKETS) {
            return res.status(400).json({
                ok: false,
                code: 'TOO_MANY_PACKETS',
                msg: '这次要开 ' + packets + ' 张单（' + groups.length + ' 组 × ' + dates.length + ' 天），超过一次最多 ' + RANGE_MAX_PACKETS + ' 张，请缩小日期范围或分几次'
            });
        }

        res.json({
            ok: true, loc,
            from: dates[0], to: dates[dates.length - 1], days: dates.length,
            people: ids.length,
            groups: groups.map(g => ({ recId: g.recId, recName: g.recName, count: g.ids.length, names: g.ids.map(id => nameOfPerson(loc, id)) })),
            packets
        });
    } catch (e) {
        console.error("   [配置管理] 预估失败：" + e.message);
        res.status(500).json({ ok: false, msg: e.message });
    }
});

// ---------- 批量：选一段日期开单，可选同时开启自动续期 ----------
// 入参：{ pwd, loc, idBase64s: [...], from, to, enableRenew }
//   兼容老入参 openDate（= 只开那一天）
// 规则：
//   · 开成的人一律进「访客通」名单
//   · enableRenew=true 时，开成的人才进「自动续期」名单
router.post('/api/renew/batch', express.json(), requirePwd, async (req, res) => {
    try {
        const body = req.body || {};
        const loc = String(body.loc || '');
        const raw = Array.isArray(body.idBase64s) ? body.idBase64s : [];
        const ids = [...new Set(raw.map(x => String(x || '').trim()).filter(Boolean))];

        if (!LOC_CONFIGS[loc]) return res.status(400).json({ ok: false, msg: '厂区不存在' });
        if (!ids.length) return res.status(400).json({ ok: false, msg: '请先勾选要开单的人' });
        if (ids.length > 60) return res.status(400).json({ ok: false, msg: '一次最多 60 人' });
        const missing = ids.filter(id => !LOC_CONFIGS[loc].personDb[id]);
        if (missing.length) return res.status(404).json({ ok: false, msg: '有 ' + missing.length + ' 个人不在库里，请刷新页面重试' });

        let dates;
        try {
            dates = buildDateRange(body.from || body.openDate, body.to || body.from || body.openDate);
        } catch (e) {
            return res.status(400).json({ ok: false, code: 'BAD_OPEN_DATE', msg: e.message });
        }

        await hydrateNow(false);
        const groupCount = groupByReceptionist(loc, ids).length;
        const packets = groupCount * dates.length;
        if (packets > RANGE_MAX_PACKETS) {
            return res.status(400).json({
                ok: false,
                code: 'TOO_MANY_PACKETS',
                msg: '这次要开 ' + packets + ' 张单（' + groupCount + ' 组 × ' + dates.length + ' 天），超过一次最多 ' + RANGE_MAX_PACKETS + ' 张，请缩小日期范围或分几次'
            });
        }

        const enableRenew = body.enableRenew === true;
        const out = await openOrdersFor(loc, ids, dates, { enableRenew });
        const allFail = out.successCount === 0;

        res.json({
            ok: !allFail,
            loc,
            from: dates[0],
            to: dates[dates.length - 1],
            days: dates.length,
            enableRenew,
            total: ids.length,
            successCount: out.successCount,
            failCount: out.failCount,
            packets: out.packets,
            vqCount: out.vqCount,
            renewCount: out.renewCount,
            groups: out.groups,
            msg: allFail
                ? '全部开单失败，没有开启任何人'
                : (out.failCount ? '部分成功' : '全部成功')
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

// ==========================================
// 访客通体检：查每个人「到期时间」，找出谁的访客通已经不用开了
// ------------------------------------------------------------
// 用的是「报备调试」同一条查询接口（只读）：
//   不生成单据、不调用提交接口、不改任何名单、不改任何开关。
// 判定口径（就这么三条，别再加玄学）：
//   1) 有效记录 = flowStatus ≠ 3（已拒绝的不算有效期）
//   2) 到期日 = 所有有效记录里最大的 dateEnd / rangeEnd
//   3) 已过期 且 没开自动续期  → 现在去访客通上什么都看不到，建议关掉
//      从没有过任何记录，也没开自动续期 → 同理
// ==========================================
const AUDIT_CONCURRENCY = 6;    // 同时打几个查询；太大宜搭会掐
const AUDIT_MAX_PEOPLE = 80;

router.post('/api/vq/audit', express.json(), requirePwd, async (req, res) => {
    try {
        const loc = String((req.body && req.body.loc) || '');
        const cfg = LOC_CONFIGS[loc];
        if (!cfg) return res.status(400).json({ ok: false, msg: '厂区不存在' });
        if (!cfg.query || !cfg.query.queryUrl) return res.status(400).json({ ok: false, msg: '这个厂区没有配置查询接口' });

        await hydrateNow(false);
        const vqIds = await configStore.loadVqList(loc);
        const renewSet = await configStore.loadRenewList(loc);

        // 名单里的人可能已经被删了（删人时摘了名单，但历史数据未必干净）——单独标出来
        const orphanIds = vqIds.filter(id => !cfg.personDb[id]);
        const ids = vqIds.filter(id => !!cfg.personDb[id]);
        if (ids.length > AUDIT_MAX_PEOPLE) {
            return res.status(400).json({ ok: false, msg: '访客通名单里有 ' + ids.length + ' 人，超过一次体检上限 ' + AUDIT_MAX_PEOPLE + ' 人' });
        }

        const todayId = getBeijingDayId(Date.now());
        const rows = [];
        let failed = 0;

        for (let i = 0; i < ids.length; i += AUDIT_CONCURRENCY) {
            const batch = ids.slice(i, i + AUDIT_CONCURRENCY);
            const got = await Promise.all(batch.map(async (idBase64) => {
                const rawId = decode(idBase64);
                const r = await feSvc.checkSingleStatus(rawId, cfg.query);
                return { idBase64, r };
            }));

            for (const g of got) {
                const base = {
                    idBase64: g.idBase64,
                    name: nameOfPerson(loc, g.idBase64),
                    renewEnabled: renewSet.has(g.idBase64)
                };
                if (!g.r || !g.r.success) {
                    failed++;
                    rows.push(Object.assign(base, {
                        state: 'error', stateText: '查询失败（可能是令牌过期或网络问题）',
                        lastDate: '', daysLeft: null, suggest: false
                    }));
                    continue;
                }
                let maxEnd = 0;
                for (const x of (g.r.records || [])) {
                    if (String(x.flowStatus) === '3') continue;
                    const end = parseInt(x.dateEnd || x.rangeEnd);
                    if (Number.isFinite(end) && end > maxEnd) maxEnd = end;
                }
                if (!maxEnd) {
                    rows.push(Object.assign(base, {
                        state: 'no-record', stateText: '从来没有过入厂记录',
                        lastDate: '无记录', daysLeft: null,
                        suggest: !base.renewEnabled
                    }));
                    continue;
                }
                const daysLeft = getBeijingDayId(maxEnd) - todayId;
                rows.push(Object.assign(base, {
                    state: daysLeft < 0 ? 'expired' : 'active',
                    stateText: daysLeft < 0 ? ('已过期 ' + Math.abs(daysLeft) + ' 天') : ('还剩 ' + daysLeft + ' 天'),
                    lastDate: tsToDate(maxEnd),
                    daysLeft,
                    suggest: daysLeft < 0 && !base.renewEnabled
                }));
            }
            if (i + AUDIT_CONCURRENCY < ids.length) await delay(120);
        }

        // 名单里有、库里已经没有的人：直接建议清掉
        for (const idBase64 of orphanIds) {
            rows.push({
                idBase64, name: '(已删除的人)', renewEnabled: false,
                state: 'orphan', stateText: '这个人已经从库里删了，但访客通名单里还留着',
                lastDate: '', daysLeft: null, suggest: true
            });
        }

        const rank = { orphan: 0, 'no-record': 1, expired: 2, active: 3, error: 4 };
        rows.sort((a, b) =>
            (Number(b.suggest) - Number(a.suggest))
            || ((rank[a.state] === undefined ? 9 : rank[a.state]) - (rank[b.state] === undefined ? 9 : rank[b.state]))
            || String(a.name).localeCompare(String(b.name), 'zh')
        );

        res.json({
            ok: true,
            loc,
            locTitle: cfg.title || loc,
            checkedAt: new Date(Date.now() + 28800000).toISOString().slice(0, 19).replace('T', ' '),
            total: rows.length,
            failed,
            suggestCount: rows.filter(r => r.suggest).length,
            rows
        });
    } catch (e) {
        console.error("   [配置管理] 访客通体检失败：" + e.message);
        res.status(500).json({ ok: false, msg: e.message });
    }
});

// ---------- 体检结果 → 一键关闭这些人的访客通 ----------
// 只改名单，不发包。名单顺序表一并清理，免得留下空洞
router.post('/api/vq/batch-off', express.json(), requirePwd, async (req, res) => {
    try {
        const loc = String((req.body && req.body.loc) || '');
        const raw = Array.isArray(req.body && req.body.idBase64s) ? req.body.idBase64s : [];
        const ids = [...new Set(raw.map(x => String(x || '').trim()).filter(Boolean))];
        if (!LOC_CONFIGS[loc]) return res.status(400).json({ ok: false, msg: '厂区不存在' });
        if (!ids.length) return res.status(400).json({ ok: false, msg: '没有选中任何人' });
        if (ids.length > 100) return res.status(400).json({ ok: false, msg: '一次最多 100 人' });

        const count = await configStore.removePeopleFromVq(loc, ids);
        await hydrateNow(true);
        console.log("   [配置管理] 访客通体检关闭 " + loc + " 共 " + count + " 人");
        res.json({ ok: true, loc, count, ids });
    } catch (e) {
        console.error("   [配置管理] 批量关闭访客通失败：" + e.message);
        res.status(500).json({ ok: false, msg: e.message });
    }
});

module.exports = router;