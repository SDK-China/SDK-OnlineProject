// ==========================================
// 开单执行器：分组 → 逐包提交（按间隔）→ 写名单
// ------------------------------------------------------------
// 配置管理和录入人员两处共用这一份：
//   · 分组口径只有一处（同一个接待人的几个人拼一张单）
//   · 节奏只有一处（PACKET_INTERVAL_MS，与自动续期一致）
//   · 中断语义只有一处（客户端断开就不再发后面的单）
// ⚠️ 千万别在路由里各写一份循环：一旦两边节奏/分组不一致，
//    同一个区间会在两个入口发出不同结构的单。
// ==========================================
const { LOC_CONFIGS } = require('../config/FactoryEntryReport');
const feSvc = require('./FactoryEntryReport');
const configStore = require('./ConfigStore');
const { dateToStartTs, PACKET_INTERVAL_MS } = require('./OpenRange');
const { delay } = require('../../../lib/utils');

// 某个人真正会被使用的接待人配置（与 buildPayload 的分组口径一致）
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

const nameOf = (loc, idBase64) => {
    const f = ((LOC_CONFIGS[loc] || {}).personDb || {})[idBase64] || [];
    const nf = f.find(x => x.label === '姓名');
    return nf && nf.fieldData ? String(nf.fieldData.value) : idBase64;
};

// 按接待人分组：一个接待人一组，组内多人才拼一张单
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

// 只算不发：给"这次会出几张单"的预估用
const planOf = (loc, ids, dates) => {
    const groups = groupByReceptionist(loc, ids);
    return {
        groups: groups.map(g => ({
            recId: g.recId,
            recName: g.recName,
            count: g.ids.length,
            names: g.ids.map(id => nameOf(loc, id))
        })),
        days: dates.length,
        total: groups.length * dates.length
    };
};

const emit = (fn, ev) => {
    if (typeof fn !== 'function') return;
    try { fn(ev); } catch (e) { /* 推送失败不该影响发包 */ }
};

// 真正执行。opts:
//   loc / ids / dates / enableRenew
//   onEvent(ev)   实时事件：plan / sending / packet
//   shouldStop()  返回 true 就停在当前这张之后（客户端断开时用）
//   intervalMs    覆盖默认间隔（测试用）
const runOpen = async (opts) => {
    const { loc, ids, dates, enableRenew } = opts;
    const intervalMs = (opts.intervalMs === undefined) ? PACKET_INTERVAL_MS : opts.intervalMs;
    const onEvent = opts.onEvent;
    const shouldStop = opts.shouldStop;

    const cfg = LOC_CONFIGS[loc];
    if (!cfg) throw new Error('厂区不存在');

    // ⛔ 开单前必须 force 水合：分组和报文里的接待人都来自这里，
    //    用 15 秒缓存可能拿别的实例刚改过的旧绑定，把单开成别人的单
    await configStore.hydrate(LOC_CONFIGS, { force: true });

    const groups = groupByReceptionist(loc, ids);
    const steps = [];
    for (const g of groups) for (const date of dates) steps.push({ g, date });
    const total = steps.length;

    emit(onEvent, {
        type: 'plan', total, days: dates.length,
        groups: groups.map(g => ({
            recId: g.recId, recName: g.recName, count: g.ids.length,
            names: g.ids.map(id => nameOf(loc, id))
        }))
    });

    const packets = [];
    let stopped = false;

    for (let i = 0; i < steps.length; i++) {
        if (shouldStop && shouldStop()) { stopped = true; break; }
        const { g, date } = steps[i];
        const names = g.ids.map(id => nameOf(loc, id));

        emit(onEvent, {
            type: 'sending', i: i + 1, total, date,
            recId: g.recId, recName: g.recName, count: g.ids.length, names
        });

        let one = { success: false, msg: '', formInstId: '' };
        try {
            const { fullPostBody } = cfg.buildPayload(g.ids, dateToStartTs(date), cfg, g.conf);
            const r = await feSvc.submitApplication({
                targetDate: date,
                people: names.join('、'),
                encodedBody: fullPostBody
            }, cfg);
            one.success = !!(r && r.success !== false);
            one.msg = one.success ? '' : ((r && r.msg) || '提交被拒绝');
            one.formInstId = one.success ? (r.id || '') : '';
        } catch (e) {
            one.msg = e.message;
        }

        packets.push({
            i: i + 1, date, recId: g.recId, recName: g.recName,
            count: g.ids.length, names, success: one.success, msg: one.msg
        });
        emit(onEvent, {
            type: 'packet', i: i + 1, total, date,
            recId: g.recId, recName: g.recName, count: g.ids.length, names,
            success: one.success, msg: one.msg, formInstId: one.formInstId
        });
        console.log("   [开单] " + loc + " / " + g.recName + " / " + date + " / " + names.join('、')
            + " → " + (one.success ? '成功' : '失败 ' + one.msg));

        if (i < steps.length - 1 && !(shouldStop && shouldStop())) await delay(intervalMs);
    }

    // 按组分聚合（保持原有返回结构，前端结果卡片不用改）
    const byGroup = new Map();
    for (const g of groups) {
        byGroup.set(g.recId, {
            recId: g.recId, recName: g.recName, count: g.ids.length,
            names: g.ids.map(id => nameOf(loc, id)),
            ids: g.ids.slice(),
            days: [], okDays: 0, totalDays: dates.length, success: false, msg: ''
        });
    }
    for (const p of packets) {
        const one = byGroup.get(p.recId);
        if (!one) continue;
        one.days.push({ date: p.date, success: p.success, msg: p.msg });
        if (p.success) one.okDays++;
    }
    const groupList = [...byGroup.values()].map(one => {
        one.success = one.okDays > 0;
        if (!one.success) {
            one.msg = (one.days.find(d => !d.success) || {}).msg || '提交失败';
        } else if (one.okDays < one.totalDays) {
            const bad = one.days.filter(d => !d.success).map(d => d.date);
            one.msg = bad.length ? (bad.join('、') + ' 没开成') : '部分日期未执行';
        }
        return one;
    });

    // 开成的人：默认进访客通；勾了续期才写续期名单
    const openedIds = [...new Set(groupList.filter(g => g.success).flatMap(g => g.ids))];
    let vqCount = 0, renewCount = 0;
    if (openedIds.length) {
        try { vqCount = (await configStore.addPeopleToVq(loc, openedIds)).length; }
        catch (e) { console.warn("   [开单] 写访客通名单失败：" + e.message); }
        if (enableRenew) {
            try { renewCount = (await configStore.addPeopleToRenew(loc, openedIds)).length; }
            catch (e) { console.warn("   [开单] 写续期名单失败：" + e.message); }
        }
    }

    const okCount = packets.filter(p => p.success).length;
    const successCount = groupList.filter(g => g.success).length;

    return {
        groups: groupList,
        successCount,
        failCount: groupList.length - successCount,
        packets: { total: packets.length, ok: okCount, fail: packets.length - okCount },
        vqCount,
        renewCount,
        renewEnabled: enableRenew === true,
        stopped,
        from: dates[0],
        to: dates[dates.length - 1],
        days: dates.length
    };
};

module.exports = { runOpen, planOf, groupByReceptionist, nameOf, resolveConf };
