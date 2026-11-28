// ==========================================
// 开单日期区间（三个开单入口共用这一份，别在路由里各写一套）
// ------------------------------------------------------------
// 入口：
//   1) 录入人员 → 保存时「同时生成入厂申请」
//   2) 配置管理 → 单人开关「自动续期」
//   3) 配置管理 → 选日期开单（批量）
// 全都要走 buildDateRange()，否则「能选到哪天 / 一次最多几天」会各说各话。
//
// ⚠️ 历史坑：Date.parse('2026-02-30T00:00:00+08:00') 不会报错，
//    它会悄悄挪成 3 月 2 日。所以解析后必须回读比对，否则用户以为开的是 2/30。
// ==========================================

// 北京时间今天零点
const todayStartTs = () => {
    const d = new Date(Date.now() + 28800000);
    d.setUTCHours(0, 0, 0, 0);
    return d.getTime() - 28800000;
};

// 'YYYY-MM-DD'（北京时间）→ 当天零点时间戳。非法日期返回 NaN
const dateToStartTs = (dateStr) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''))) return NaN;
    const ts = Date.parse(dateStr + 'T00:00:00+08:00');
    if (!Number.isFinite(ts)) return NaN;
    if (new Date(ts + 28800000).toISOString().slice(0, 10) !== dateStr) return NaN;
    return ts;
};

const tsToDate = (ts) => new Date(ts + 28800000).toISOString().slice(0, 10);

const OPEN_MAX_DAYS = 30;        // 最远能选到「今天 + 30 天」
const RANGE_MAX_DAYS = 31;       // 一次最多连开 31 天
const RANGE_MAX_PACKETS = 120;   // 一次最多 120 张单（组数 × 天数）

// 把 from~to 展开成逐天的 'YYYY-MM-DD' 数组；不合法直接抛错（中文原因，能原样显示给用户）
const buildDateRange = (from, to) => {
    const f = String(from || '').trim();
    const t = String(to || f).trim();
    if (!f) throw new Error('没有选择开单日期');

    const a = dateToStartTs(f);
    if (!Number.isFinite(a)) throw new Error('开始日期不合法：' + f);
    const b = dateToStartTs(t);
    if (!Number.isFinite(b)) throw new Error('结束日期不合法：' + t);

    const todayTs = todayStartTs();
    const maxTs = todayTs + OPEN_MAX_DAYS * 86400000;

    if (a < todayTs) throw new Error('开始日期不能早于今天（' + tsToDate(todayTs) + '）');
    if (b < a) throw new Error('结束日期不能早于开始日期');
    if (b > maxTs) throw new Error('最远只能选到 ' + tsToDate(maxTs) + '（今天 +' + OPEN_MAX_DAYS + ' 天）');

    const days = Math.round((b - a) / 86400000) + 1;
    if (days > RANGE_MAX_DAYS) throw new Error('一次最多连开 ' + RANGE_MAX_DAYS + ' 天');

    const out = [];
    for (let i = 0; i < days; i++) out.push(tsToDate(a + i * 86400000));
    return out;
};

module.exports = {
    todayStartTs, dateToStartTs, tsToDate, buildDateRange,
    OPEN_MAX_DAYS, RANGE_MAX_DAYS, RANGE_MAX_PACKETS
};
