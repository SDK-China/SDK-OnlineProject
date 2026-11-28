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

// ==========================================
// 发包节奏（与「报备调试 / 自动续期」保持一致）
// ------------------------------------------------------------
// 自动续期那边是每包之间 await delay(5000)：宜搭对连续提交很敏感，
// 挤在一起容易被判重或直接拒绝，所以这里用同一套间隔。
// FE_PACKET_INTERVAL_MS 只给本地联调/测试用（生产别动，默认 5000）。
// ==========================================
const PACKET_INTERVAL_MS = (() => {
    const raw = parseInt(process.env.FE_PACKET_INTERVAL_MS, 10);
    return Number.isFinite(raw) && raw >= 0 ? raw : 5000;
})();

// 一次最多发几张：Vercel 单请求上限 300 秒，
// (N-1)×间隔 + N×往返 必须留出收尾余量。
// 40 张 ≈ 195 秒 + 约 36 秒往返 ≈ 4 分钟内。
const MAX_PACKETS_PER_RUN = 40;
const AVG_RTT_MS = 900;

// 预计耗时（秒），给界面显示"还要多久"
const estimateSeconds = (n) => (n <= 0 ? 0 : Math.round(((n - 1) * PACKET_INTERVAL_MS + n * AVG_RTT_MS) / 1000));

module.exports = {
    todayStartTs, dateToStartTs, tsToDate, buildDateRange,
    OPEN_MAX_DAYS, RANGE_MAX_DAYS, RANGE_MAX_PACKETS,
    PACKET_INTERVAL_MS, MAX_PACKETS_PER_RUN, estimateSeconds
};
