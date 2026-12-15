// 日志控制台前端逻辑（纯前后端分离 + Bootstrap 界面）
let allLogs = [];
let selectedLogs = new Set();
let LOG_PWD = '';   // 只放在内存里：刷新页面就要重新输入

// HTML 转义：IP / User-Agent 这些都来自请求头，属于外部可控内容，
// 直接塞进 innerHTML 会形成存储型 XSS，这里必须转义后再渲染。
function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
}

// ---------- 新增日志（页面访问 / 功能操作）的痕迹展示与自动分析 ----------
const DETAIL_LABELS = {
    loc: '厂区标识', locTitle: '厂区', idBase64: '人员键', name: '姓名', kind: '操作项', enabled: '目标状态',
    receptionists: '接待人', people: '涉及人员', ids: '涉及人员', from: '开始日期', to: '结束日期',
    enableRenew: '同时开启续期', recId: '指定接待人', recName: '接待人姓名', receptionistId: '接待人工号',
    receptionistName: '接待人', patch: '修改内容', allowOverwrite: '允许覆盖', importEntry: '导入方式',
    count: '数量', types: '类型分布', key: '人员键', id: '编号', fromTitle: '来源厂区', target: '目标厂区',
    targetTitle: '目标厂区', chars: '代码长度', idType: '证件类型', path: '接口路径', keys: '字段名'
};

function fmtDetailValue(v) {
    if (v === null || v === undefined || v === '') return '—';
    if (Array.isArray(v)) {
        if (!v.length) return '（空）';
        if (v.every(function (x) { return x && typeof x === 'object' && !Array.isArray(x); })) {
            return v.map(function (x) {
                if (x.name && x.idBase64) return x.name + '（' + x.idBase64 + '）';
                if (x.name && x.id) return x.name + '（' + x.id + '）';
                return Object.keys(x).map(function (k) { return (DETAIL_LABELS[k] || k) + '=' + fmtDetailValue(x[k]); }).join('，');
            }).join('、');
        }
        return v.map(fmtDetailValue).join('、');
    }
    if (typeof v === 'object') {
        return Object.keys(v).map(function (k) { return (DETAIL_LABELS[k] || k) + '=' + fmtDetailValue(v[k]); }).join('，');
    }
    if (typeof v === 'boolean') return v ? '是' : '否';
    return String(v);
}

function traceItem(label, value, wide) {
    if (value === null || value === undefined || value === '') return '';
    return '<div class="trace-item' + (wide ? ' wide' : '') + '"><div class="trace-k">' + escHtml(label) + '</div><div class="trace-v">' + escHtml(value) + '</div></div>';
}

function operatorTraceItems(op, at) {
    const o = op || {};
    let h = '';
    h += traceItem('设备', o.device || '');
    h += traceItem('系统', o.os || '');
    h += traceItem('浏览器', o.browser || '');
    h += traceItem('IP', o.ip || '');
    h += traceItem('访客标识', o.clientId || '');
    h += traceItem('来源页面', o.referer || '直接访问 / 无来源页', true);
    h += traceItem('请求路径', o.method && o.path ? (o.method + ' ' + o.path) : (o.path || ''), true);
    h += traceItem('User-Agent', o.ua || '', true);
    h += traceItem('记录时间', formatLogTime({ time: at || o.at || '' }));
    return h;
}

function formatTraceLog(log) {
    const d = log.data || {};
    const op = log.operator || {};
    const isAccess = log.action === '页面访问';
    const feature = d.feature || (isAccess ? '页面访问' : '功能操作');
    const result = !isAccess ? (d.result || null) : null;
    let banner = '<div class="trace-banner"><span class="trace-icon">' + (isAccess ? '📄' : '🧩') + '</span><div class="flex-grow-1">'
        + '<div class="trace-title">' + escHtml(isAccess ? (d.pageTitle || log.location || '页面访问') : feature)
        + (!isAccess && result ? ' <span class="result-chip ' + (result.ok === false ? 'bad' : (result.msg === '已发起' ? 'plain' : 'ok')) + '">'
            + (result.ok === false ? '失败' : (result.msg === '已发起' ? '已发起' : '成功')) + '</span>' : '')
        + '</div><div class="trace-sub">' + escHtml(log.summary || '') + '</div></div></div>';

    let items = '';
    if (isAccess) {
        items += traceItem('页面', d.pageTitle || log.location || '');
        items += traceItem('页面键', d.page || '');
        items += traceItem('访问路径', d.path || op.path || '', true);
        if (d.query) items += traceItem('查询参数', JSON.stringify(d.query), true);
        items += traceItem('来源页面', d.referer || op.referer || '直接访问 / 无来源页', true);
    } else {
        const detail = d.detail || {};
        Object.keys(detail).forEach(function (k) {
            const label = DETAIL_LABELS[k] || k;
            items += traceItem(label, fmtDetailValue(detail[k]), (k === 'people' || k === 'receptionists' || k === 'patch' || k === 'types'));
        });
        if (result) {
            const okText = result.ok === false ? ('失败' + (result.msg ? '：' + result.msg : '')) : (result.msg === '已发起' ? '已发起（流式执行）' : '成功');
            items += traceItem('执行结果', okText, true);
        }
    }
    items += operatorTraceItems(op, op.at || log.time);
    return '<div class="trace-wrap">' + banner + '<div class="trace-kv">' + items + '</div></div>';
}

function parseLogTs(log) {
    const raw = String((log && log.time) || '');
    const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})_(\d{2})-(\d{2})-(\d{2})/);
    if (!m) return 0;
    return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) - 28800000;
}

function logSearchText(log) {
    const op = log.operator || {};
    const d = log.data || {};
    return [
        log.action, log.location, log.summary, d.feature, d.page, d.pageTitle,
        d.detail ? JSON.stringify(d.detail) : '', d.result ? JSON.stringify(d.result) : '',
        op.ip, op.ua, op.browser, op.os, op.device, op.clientId, op.path, op.referer, op.at
    ].join(' ').toLowerCase();
}

function operatorLine(log) {
    const op = log.operator || null;
    if (!op) return '';
    const chips = [];
    if (op.type === 'system') chips.push('系统自动');
    else {
        if (op.device) chips.push(op.device);
        if (op.browser) chips.push(op.browser + (op.os ? ' · ' + op.os : ''));
        else if (op.ua) chips.push(String(op.ua).slice(0, 34));
    }
    if (op.ip) chips.push('IP ' + op.ip);
    if (op.clientId) chips.push('访客 ' + String(op.clientId).slice(0, 8));
    if (op.referer) {
        let r = op.referer;
        try { const u = new URL(r, location.origin); r = u.pathname + (u.search || ''); } catch (e) {}
        chips.push('来源 ' + String(r).slice(0, 46));
    }
    if (!chips.length) return '';
    return '<div class="op-meta">' + chips.map(function (c) { return '<span class="op-chip">' + escHtml(c) + '</span>'; }).join('') + '</div>';
}

function locationLabel(log) {
    if (log.action === '页面访问') return '📄 ' + escHtml(log.location || '页面');
    if (log.action === '功能操作') {
        const d = log.data || {};
        const lt = (d.detail && (d.detail.locTitle || d.detail.targetTitle)) || '';
        return lt ? ('🏢 ' + escHtml(lt)) : ('🧩 ' + escHtml(d.feature || '功能操作'));
    }
    return '🏢 ' + escHtml(log.location || '');
}

// 选日期开单 / 录入人员后开单 也是真实提交，只是没有旧日志里的 packetType 字段
function effectivePacketType(log) {
    if (log && log.packetType) return log.packetType;
    const d = (log && log.data) || {};
    const openFeature = log && log.action === '功能操作' && (d.feature === '选日期开单' || d.feature === '录入人员后开单');
    if (openFeature && !(d.result && d.result.ok === false)) return 'real';
    return null;
}

function rankBars(map, limit) {
    const entries = Array.from(map.entries()).sort(function (a, b) { return b[1] - a[1]; }).slice(0, limit || 6);
    if (!entries.length) return '<div class="rank-empty">暂无记录</div>';
    const max = entries[0][1] || 1;
    return entries.map(function (e) {
        const pct = Math.max(4, Math.round(e[1] / max * 100));
        return '<div class="rank-row"><span class="rank-name" title="' + escHtml(e[0]) + '">' + escHtml(e[0]) + '</span>'
            + '<span class="rank-bar"><i style="width:' + pct + '%"></i></span><span class="rank-n">' + e[1] + '</span></div>';
    }).join('');
}

function renderAnalysis() {
    const panel = document.getElementById('analysisPanel');
    if (!panel) return;
    const logs = Array.isArray(allLogs) ? allLogs : [];
    const total = logs.length;
    const today = getTodayStr();
    const todayLogs = logs.filter(function (l) { return getLogDate(l) === today; });
    const accessLogs = logs.filter(function (l) { return l.action === '页面访问'; });
    const actionLogs = logs.filter(function (l) { return l.action === '功能操作'; });
    const realLogs = logs.filter(function (l) { return effectivePacketType(l) === 'real'; });
    const realOpenLogs = logs.filter(function (l) { return l.action === '功能操作' && l.data && (l.data.feature === '选日期开单' || l.data.feature === '录入人员后开单') && !(l.data.result && l.data.result.ok === false); });
    const simLogs = logs.filter(function (l) { return effectivePacketType(l) === 'simulated'; });
    const failedActions = actionLogs.filter(function (l) { return l.data && l.data.result && l.data.result.ok === false; });
    const failedLogins = actionLogs.filter(function (l) { return l.data && (l.data.feature === '登录配置管理' || l.data.feature === '登录日志') && l.data.result && l.data.result.ok === false; });
    const actors = new Set();
    logs.forEach(function (l) { const op = l.operator || {}; if (op.clientId) actors.add('c:' + op.clientId); else if (op.ip) actors.add('ip:' + op.ip); });
    const pageMap = new Map();
    accessLogs.forEach(function (l) { const k = l.location || '未知页面'; pageMap.set(k, (pageMap.get(k) || 0) + 1); });
    const featureMap = new Map();
    logs.forEach(function (l) {
        if (l.action === '页面访问') return;
        const f = (l.data && l.data.feature) || l.action || '未知';
        featureMap.set(f, (featureMap.get(f) || 0) + 1);
    });
    const insights = [];
    insights.push({ level: 'info', title: '活跃概况', detail: '当前共 ' + total + ' 条记录，今日新增 ' + todayLogs.length + ' 条；页面访问 ' + accessLogs.length + ' 次、功能操作 ' + actionLogs.length + ' 次，独立访客 ' + actors.size + ' 位（按访客标识/IP 估算）。' });
    if (realLogs.length) {
        const last = realLogs.slice().sort(function (a, b) { return parseLogTs(b) - parseLogTs(a); })[0];
        const op = (last && last.operator) || {};
        insights.push({ level: 'warn', title: '真实发包', detail: '检测到 ' + realLogs.length + ' 条真实发包记录' + (realOpenLogs.length ? '（其中开单操作 ' + realOpenLogs.length + ' 次）' : '') + '；最近一次：' + formatLogTime(last) + ' · ' + (last.location || '') + ' · ' + (op.ip || '未知IP') + '。若并非本人操作请立即核查。' });
    }
    if (simLogs.length) {
        insights.push({ level: 'info', title: '模拟发包', detail: '有 ' + simLogs.length + ' 条模拟/干跑记录（未真实提交）。' });
    }
    if (failedLogins.length) {
        const last = failedLogins.slice().sort(function (a, b) { return parseLogTs(b) - parseLogTs(a); })[0];
        const op = (last && last.operator) || {};
        insights.push({ level: failedLogins.length >= 3 ? 'danger' : 'warn', title: '登录失败', detail: '配置管理/日志查看登录失败 ' + failedLogins.length + ' 次；最近一次：' + formatLogTime(last) + ' · ' + (op.ip || '未知IP') + (op.browser ? ' · ' + op.browser : '') + '。连续失败需注意是否有人在试密码。' });
    }
    if (failedActions.length) {
        const last = failedActions.slice().sort(function (a, b) { return parseLogTs(b) - parseLogTs(a); })[0];
        const msg = (last && last.data && last.data.result && last.data.result.msg) || '';
        insights.push({ level: 'warn', title: '失败操作', detail: '共有 ' + failedActions.length + ' 次功能操作失败；最近一次：' + formatLogTime(last) + ' · ' + ((last.data && last.data.feature) || '操作') + (msg ? '（' + msg + '）' : '') + '。' });
    }
    // 10 分钟内同一访客/同一 IP 的操作密度
    const actorEvents = new Map();
    logs.forEach(function (l) {
        const op = l.operator || {};
        const key = op.clientId || op.ip;
        const ts = parseLogTs(l);
        if (!key || !ts) return;
        if (!actorEvents.has(key)) actorEvents.set(key, []);
        actorEvents.get(key).push(ts);
    });
    const bursts = [];
    actorEvents.forEach(function (arr, key) {
        arr.sort(function (a, b) { return a - b; });
        let j = 0, best = 0, bestStart = 0;
        for (let i = 0; i < arr.length; i++) {
            while (arr[i] - arr[j] > 600000) j++;
            if (i - j + 1 > best) { best = i - j + 1; bestStart = arr[j]; }
        }
        if (best >= 20) bursts.push({ key: key, count: best, start: bestStart });
    });
    bursts.sort(function (a, b) { return b.count - a.count; }).slice(0, 3).forEach(function (b) {
        const t = new Date(b.start + 28800000).toISOString().replace('T', ' ').slice(0, 16);
        insights.push({ level: 'warn', title: '短时间内频繁操作', detail: '访客 ' + String(b.key).slice(0, 12) + ' 在 10 分钟内产生 ' + b.count + ' 条记录（从 ' + t + ' 开始），请确认是否为本人连续操作。' });
    });
    const sensitiveSet = new Set(['调整接待人', '删除人员', '删除接待人', '增加厂区配置', '移除厂区配置', '修改接待人信息', '修改人员绑定', '重置接待人绑定', '关闭访客通', '清空日志', '删除日志', '保存人员配置', '保存接待人']);
    const sensitive = actionLogs.filter(function (l) { return l.data && sensitiveSet.has(l.data.feature); });
    if (sensitive.length) {
        const byFeature = new Map();
        sensitive.forEach(function (l) { const f = l.data.feature; byFeature.set(f, (byFeature.get(f) || 0) + 1); });
        const summary = Array.from(byFeature.entries()).map(function (e) { return e[0] + '×' + e[1]; }).join('、');
        insights.push({ level: 'info', title: '配置/敏感操作', detail: '共 ' + sensitive.length + ' 次：' + summary + '。' });
    }
    let nightCount = 0;
    logs.forEach(function (l) { const ts = parseLogTs(l); if (!ts) return; const h = new Date(ts + 28800000).getUTCHours(); if (h >= 23 || h < 6) nightCount++; });
    if (nightCount > 0) insights.push({ level: 'info', title: '深夜记录', detail: '23:00–06:00 之间有 ' + nightCount + ' 条访问/操作记录。' });
    const order = { danger: 0, warn: 1, info: 2 };
    insights.sort(function (a, b) { return order[a.level] - order[b.level]; });
    const metric = function (label, value, tone) {
        return '<div class="analysis-metric' + (tone ? ' ' + tone : '') + '"><div class="k">' + escHtml(label) + '</div><div class="v">' + escHtml(value) + '</div></div>';
    };
    const now = new Date(Date.now() + 28800000).toISOString().slice(11, 19);
    panel.innerHTML = '<div class="analysis-head"><div><span class="analysis-title">自动分析</span>'
        + '<span class="analysis-sub">基于当前已加载的 ' + total + ' 条日志（保留最近 30 天）· 规则即时分析 · ' + now + '</span></div>'
        + '<button type="button" class="btn btn-sm btn-light" onclick="renderAnalysis()">重新分析</button></div>'
        + '<div class="analysis-metrics">' + metric('总记录', total) + metric('今日', todayLogs.length) + metric('页面访问', accessLogs.length) + metric('功能操作', actionLogs.length) + metric('独立访客', actors.size) + metric('真实发包', realLogs.length, realLogs.length ? 'danger' : '') + metric('失败操作', failedActions.length, failedActions.length ? 'warn' : '') + '</div>'
        + '<div class="analysis-cols"><div class="analysis-col"><h4>页面访问排行</h4>' + rankBars(pageMap, 6) + '</div><div class="analysis-col"><h4>功能使用排行</h4>' + rankBars(featureMap, 6) + '</div></div>'
        + '<div class="analysis-insights">' + insights.map(function (i) {
            return '<div class="insight ' + i.level + '"><span class="insight-dot"></span><div><b>' + escHtml(i.title) + '</b>' + escHtml(i.detail) + '</div></div>';
        }).join('') + '</div>';
}


function toggleLogSelect(e, key) {
    e.stopPropagation();
    if (e.target.checked) selectedLogs.add(key);
    else selectedLogs.delete(key);
    updateBulkActionBar();
    const checkboxes = document.querySelectorAll('.log-checkbox');
    const allChecked = Array.from(checkboxes).every(cb => cb.checked);
    document.getElementById('selectAllCb').checked = (checkboxes.length > 0 && allChecked);
}

function selectAllFiltered(e) {
    const isChecked = e.target.checked;
    const checkboxes = document.querySelectorAll('.log-checkbox');
    checkboxes.forEach(cb => {
        cb.checked = isChecked;
        if (isChecked) selectedLogs.add(cb.value);
        else selectedLogs.delete(cb.value);
    });
    updateBulkActionBar();
}

function updateBulkActionBar() {
    const count = selectedLogs.size;
    const bar = document.getElementById('bulkActionBar');
    const countTxt = document.getElementById('bulkCount');
    if (count > 0) {
        countTxt.innerText = count;
        bar.classList.add('show');
    } else {
        bar.classList.remove('show');
    }
}

async function deleteSingle(event, key) {
    event.stopPropagation();
    const pwd = prompt("⚠️ 即将永久删除此条记录，不可恢复！\n\n请输入确认密码：");
    if (!pwd) return;
    try {
        const res = await fetch('/FactoryEntry/Log/api/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pwd: pwd, keys: [key] })
        });
        const json = await res.json();
        if (json.success) {
            selectedLogs.delete(key);
            allLogs = allLogs.filter(log => log.key !== key);
            updateBulkActionBar();
            renderLogs();
        } else { alert(json.msg); }
    } catch (e) { alert('网络异常'); }
}

async function deleteSelected() {
    if (selectedLogs.size === 0) return;
    const pwd = prompt(`⚠️ 危险操作！即将会把您勾选的 ${selectedLogs.size} 条记录灰飞烟灭！\n\n请输入确认密码：`);
    if (!pwd) return;
    try {
        const res = await fetch('/FactoryEntry/Log/api/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pwd: pwd, keys: Array.from(selectedLogs) })
        });
        const json = await res.json();
        alert(json.msg);
        if (json.success) {
            const deletedKeys = Array.from(selectedLogs);
            allLogs = allLogs.filter(log => !deletedKeys.includes(log.key));
            selectedLogs.clear();
            document.getElementById('selectAllCb').checked = false;
            updateBulkActionBar();
            renderLogs();
        }
    } catch (e) { alert('网络异常'); }
}

// 按北京时间取“今天”，避免凌晨 0–8 点把今日日志判成昨天
function getTodayStr() { return new Date(Date.now() + 28800000).toISOString().split('T')[0]; }

// 时间美化：2026-10-06_06-56-04 → 2026-10-06 06:56:04（顺带兼容末尾随机数）
function formatLogTime(log) {
    let raw = log && log.time;
    if (!raw && log && log.key) {
        raw = (String(log.key).split(':')[3] || '').replace(/_\d+$/, '');
    }
    raw = String(raw || '').trim();
    if (!raw) return '未知时间';
    const parts = raw.split('_');
    const datePart = parts[0];
    const timePart = (parts[1] || '').replace(/_\d+$/, '');
    return timePart ? datePart + ' ' + timePart.replace(/-/g, ':') : datePart;
}

// 发包徽章：真实发包（红·呼吸脉冲） / 模拟发包（琥珀·静止圆点）
function packetBadgeHtml(type) {
    if (type === 'real') {
        return '<span class="packet-badge packet-badge-real" title="此条日志包含真实发送出去的发包报文"><span class="packet-dot"></span>检测到真实发包</span>';
    }
    if (type === 'simulated') {
        return '<span class="packet-badge packet-badge-sim" title="此条日志包含模拟/预览发包报文，并未真实发出"><span class="packet-dot"></span>检测到模拟发包</span>';
    }
    return '';
}

// 取日志日期（用于今日/历史过滤），缺 time 时回退到 key 里的时间戳
function getLogDate(log) {
    const raw = (log && log.time) || (log && log.key ? String(log.key).split(':')[3] : '');
    return String(raw || '').split('_')[0];
}

async function doLogLogin() {
    const inp = document.getElementById('logGatePwd');
    const btn = document.getElementById('logGateBtn');
    const err = document.getElementById('logGateErr');
    const pwd = (inp && inp.value) || '';
    if (!pwd) { if (err) err.textContent = '请输入密码'; return; }
    if (err) err.textContent = '';
    btn.disabled = true; btn.textContent = '验证中…';
    try {
        const r = await fetch('/FactoryEntry/Log/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pwd: pwd })
        });
        const j = await r.json().catch(function () { return null; });
        if (!r.ok || !j || !j.ok) throw new Error((j && j.msg) || '密码错误');
        LOG_PWD = pwd;
        document.getElementById('logGate').style.display = 'none';
        document.getElementById('logMain').style.display = '';
        fetchLogs();
    } catch (e) {
        if (err) err.textContent = e.message || '密码错误';
        if (inp) { inp.value = ''; inp.focus(); }
    } finally {
        btn.disabled = false; btn.textContent = '进入';
    }
}

async function fetchLogs() {
    if (!LOG_PWD) return;
    const container = document.getElementById('logContainer');
    container.innerHTML = `
        <div class="card border-0">
            <div class="card-body text-center py-5">
                <div class="text-primary fw-bold mb-3" id="loadingTitle">⚖️ 正在探测数据库并智能称重分包...</div>
                <div class="progress mb-2" style="height:12px">
                    <div class="progress-bar" id="loadingBar" style="width: 0%"></div>
                </div>
                <div class="text-muted small font-monospace" id="loadingSub">正在构建极速下载通道</div>
            </div>
        </div>`;
    try {
        const planRes = await fetch('/FactoryEntry/Log/api/log-plan', { headers: { 'X-Log-Pwd': LOG_PWD } });
        const planData = await planRes.json();
        if (!planData.success) throw new Error(planData.msg || '没有权限读取日志');
        const chunks = planData.chunks;
        if (chunks.length === 0) {
            allLogs = [];
            renderLogs();
            return;
        }
        const titleEl = document.getElementById('loadingTitle');
        const barEl = document.getElementById('loadingBar');
        const subEl = document.getElementById('loadingSub');
        titleEl.innerText = `📦 系统已将数据智能切分为 ${chunks.length} 个极限体积包，开始拉取...`;
        allLogs = [];
        let completedChunks = 0;
        const fetchPromises = chunks.map(async (chunk) => {
            const batchRes = await fetch('/FactoryEntry/Log/api/log-batch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-Log-Pwd': LOG_PWD },
                body: JSON.stringify({ keys: chunk })
            });
            const batchData = await batchRes.json();
            completedChunks++;
            const percent = Math.round((completedChunks / chunks.length) * 100);
            barEl.style.width = percent + '%';
            subEl.innerText = `⚡ 并发极速拉取: 已就位 [${completedChunks} / ${chunks.length}] - 进度 ${percent}%`;
            if (batchData.success) return batchData.data;
            else { console.error("某批次拉取失败:", batchData.msg); return []; }
        });
        const results = await Promise.all(fetchPromises);
        results.forEach(dataArray => { allLogs.push(...dataArray); });
        subEl.innerText = "✅ 数据 100% 拉取完毕，正在渲染界面...";
        setTimeout(() => { renderLogs(); }, 300);
    } catch (e) {
        container.innerHTML = `<div class="alert alert-danger">❌ 加载失败: ${e.message}</div>`;
        const ap = document.getElementById('analysisPanel');
        if (ap) ap.innerHTML = '<div class="analysis-loading">日志加载失败，暂时无法自动分析</div>';
    }
}

function formatPayload(log) {
    if (log.action === '页面访问' || log.action === '功能操作') return formatTraceLog(log);
    const data = log.data;
    if (!data) return '<div class="text-muted small fst-italic">该日志不包含详细数据体</div>';

    const renderPeopleWithBadge = (peopleStr) => {
        if (!peopleStr) return '未知';
        let badge = '';
        let name = peopleStr;
        if (peopleStr.indexOf('(🚀 独立专单') > -1) {
            const match = peopleStr.match(/\(🚀 独立专单 -> 接待人: (.*?)\)/);
            if (match) {
                badge = '<span class="people-badge people-badge-custom">🎯 专属接待: ' + match[1] + '</span>';
                name = peopleStr.replace(/\(🚀 独立专单 -> 接待人: .*?\)/, '').trim();
            }
        } else if (peopleStr.indexOf('(🏢 常规大部队拼车)') > -1) {
            badge = '<span class="people-badge people-badge-normal">🏢 大部队拼车</span>';
            name = peopleStr.replace(/\(🏢 常规大部队拼车\)/, '').trim();
        }
        return '<span class="text-light">' + name + '</span> ' + badge;
    };

    try {
        if (log.action === 'UI生成') {
            if (!Array.isArray(data)) throw new Error('Data is not an array');
            let html = '<div class="d-flex flex-column gap-3">';
            data.forEach((req, i) => {
                html += `
                <div class="code-block">
                    <div class="d-flex align-items-center gap-3 mb-2 pb-2 border-bottom border-secondary">
                        <span class="badge bg-primary">📦 数据包 ${i + 1}</span>
                        <span class="text-light small">📅 ${req.targetDate || '未知'}</span>
                    </div>
                    <div class="small mb-2 d-flex align-items-center flex-wrap">
                        <span class="me-1 text-secondary">👥</span> ${renderPeopleWithBadge(req.people)}
                    </div>
                    <div class="row g-3">
                        <div class="col-12 col-lg-6">
                            <div class="code-block">
                                <div class="code-block-head">
                                    <span class="small text-warning font-monospace">Encoded Body (最终发包)</span>
                                    <button onclick="copyRaw(event, '${encodeURIComponent(req.encodedBody || '')}')" class="btn btn-sm btn-outline-light">复制</button>
                                </div>
                                <div class="code-block-body">${req.encodedBody || '无数据'}</div>
                            </div>
                        </div>
                        <div class="col-12 col-lg-6">
                            <div class="code-block">
                                <div class="code-block-head">
                                    <span class="small text-success font-monospace">Raw JSON (明文结构)</span>
                                    <button onclick="copyRaw(event, '${encodeURIComponent(req.rawJson || '')}')" class="btn btn-sm btn-outline-light">复制</button>
                                </div>
                                <div class="code-block-body" style="white-space:pre">${req.rawJson || '无数据'}</div>
                            </div>
                        </div>
                    </div>
                </div>`;
            });
            return html + '</div>';
        }

        if (log.action === '手动发送') {
            const req = data.requestPayload || {};
            const res = data.responseResult || {};
            const isSuccess = res.success;
            return `
            <div class="d-flex flex-column gap-3">
                <div class="row g-3">
                    <div class="col-12 col-md-6">
                        <div class="code-block p-3">
                            <div class="text-secondary small mb-2 text-uppercase">📤 提交请求</div>
                            <div class="text-light small mb-2">📅 ${req.targetDate || '未知'}</div>
                            <div class="small d-flex align-items-center flex-wrap">
                                <span class="me-1 text-secondary">👥</span> ${renderPeopleWithBadge(req.people)}
                            </div>
                        </div>
                    </div>
                    <div class="col-12 col-md-6">
                        <div class="p-3 rounded border ${isSuccess ? 'bg-success bg-opacity-10 border-success' : 'bg-danger bg-opacity-10 border-danger'}">
                            <div class="${isSuccess ? 'text-success' : 'text-danger'} small mb-2 text-uppercase">📥 接口响应</div>
                            <div class="text-light small mb-1">${isSuccess ? '✅ 请求成功' : '❌ 请求失败'}</div>
                            <div class="${isSuccess ? 'text-success' : 'text-danger'} small font-monospace">${isSuccess ? '实例ID: ' + res.id : '原因: ' + (res.msg || '未知')}</div>
                        </div>
                    </div>
                </div>
                <div class="code-block">
                    <div class="code-block-head">
                        <span class="small text-warning font-monospace">Encoded Body (当时发的包)</span>
                        <button onclick="copyRaw(event, '${encodeURIComponent(req.encodedBody || '')}')" class="btn btn-sm btn-outline-light">复制</button>
                    </div>
                    <div class="code-block-body">${req.encodedBody || '无数据'}</div>
                </div>
            </div>`;
        }

        if (log.action === '自动续期') {
            const report = data.textReport || '无文本报告';
            const details = data.actionDetails || [];
            let detailsHtml = '';
            if (details.length > 0) {
                let listStr = '';
                for (let j = 0; j < details.length; j++) {
                    let d = details[j];
                    let rawJson = d.payload && d.payload.rawJson ? d.payload.rawJson : '无明文数据';
                    let encoded = d.payload && d.payload.encodedBody ? d.payload.encodedBody : '无真正发包数据';
                    let icon = d.success ? '✅' : '❌';
                    let color = d.success ? 'text-success' : 'text-danger';
                    listStr += '<details class="code-block mb-2">' +
                        '<summary class="d-flex justify-content-between align-items-center px-3 py-2 small text-light" style="cursor:pointer">' +
                            '<div class="d-flex align-items-center gap-2">' +
                                '<span class="' + color + ' fw-bold">' + icon + '</span>' +
                                '<span class="badge bg-dark">' + d.loc + '</span>' +
                                '<span>' + d.date + '</span>' +
                                '<span class="text-secondary">|</span>' +
                                '<span>' + renderPeopleWithBadge(d.people) + '</span>' +
                            '</div>' +
                            '<span class="text-secondary">查看双重底包 ▼</span>' +
                        '</summary>' +
                        '<div class="row g-3 p-3 border-top border-secondary">' +
                            '<div class="col-12 col-lg-6">' +
                                '<div class="code-block">' +
                                    '<div class="code-block-head"><span class="small text-warning font-monospace">Encoded Body (真正发出去的数据)</span><button onclick="copyRaw(event, \'' + encodeURIComponent(encoded) + '\')" class="btn btn-sm btn-outline-light">复制</button></div>' +
                                    '<div class="code-block-body">' + encoded + '</div>' +
                                '</div>' +
                            '</div>' +
                            '<div class="col-12 col-lg-6">' +
                                '<div class="code-block">' +
                                    '<div class="code-block-head"><span class="small text-success font-monospace">Raw JSON (原始明文结构)</span><button onclick="copyRaw(event, \'' + encodeURIComponent(rawJson) + '\')" class="btn btn-sm btn-outline-light">复制</button></div>' +
                                    '<div class="code-block-body" style="white-space:pre">' + rawJson + '</div>' +
                                '</div>' +
                            '</div>' +
                        '</div>' +
                    '</details>';
                }
                detailsHtml = '<div class="mt-3 border-top border-secondary pt-3">' +
                    '<div class="text-secondary small mb-2 fw-bold">📦 底层发包数据切片 (' + details.length + '个):</div>' +
                    '<div class="d-flex flex-column gap-2">' + listStr + '</div></div>';
            }
            return `
            <div class="log-terminal">
                <div class="text-secondary small mb-2 font-monospace d-flex justify-content-between align-items-center">
                    <span>[Cron Job Console Output]</span>
                    <button onclick="copyRaw(event, '${encodeURIComponent(report)}')" class="btn btn-sm btn-outline-light">复制文本</button>
                </div>
                <div class="log-terminal-report">${report}</div>
                ${detailsHtml}
            </div>`;
        }

        return `<pre class="code-block-body"><code class="language-json">${JSON.stringify(data, null, 2)}</code></pre>`;
    } catch (e) {
        return `<pre class="code-block-body"><code class="language-json">${JSON.stringify(data, null, 2)}</code></pre>`;
    }
}

function renderLogs() {
    renderAnalysis();
    const container = document.getElementById('logContainer');
    const timeFilter = document.getElementById('timeFilter').value;
    const actionFilter = document.getElementById('actionFilter').value;
    const searchTxt = document.getElementById('searchInput').value.toLowerCase();
    const todayStr = getTodayStr();

    const filtered = allLogs.filter(log => {
        const logDate = getLogDate(log);
        if (timeFilter === 'today' && logDate !== todayStr) return false;
        if (timeFilter === 'history' && logDate === todayStr) return false;
        if (actionFilter !== 'all' && log.action !== actionFilter) return false;
        if (searchTxt && !logSearchText(log).includes(searchTxt)) return false;
        return true;
    });

    document.getElementById('logCount').innerText = filtered.length;

    if (filtered.length === 0) {
        container.innerHTML = '<div class="text-center text-muted py-5 bg-white rounded border border-dashed">没有找到对应的日志记录哦</div>';
        return;
    }

    container.innerHTML = filtered.map((log, i) => {
        let badgeClass = "log-badge bg-secondary text-white";
        if (log.action === "自动续期") badgeClass = "log-badge log-badge-auto";
        if (log.action === "UI生成") badgeClass = "log-badge log-badge-ui";
        if (log.action === "手动发送") badgeClass = "log-badge log-badge-manual";
        if (log.action === "页面访问") badgeClass = "log-badge log-badge-access";
        if (log.action === "功能操作") badgeClass = "log-badge log-badge-action";

        // 操作人信息（老日志没有这个字段，就不显示）
        const opLine = operatorLine(log);

        let resultChip = '';
        if (log.action === '功能操作' && log.data && log.data.result) {
            const r = log.data.result;
            const ok = r.ok !== false;
            const started = r.msg === '已发起';
            resultChip = '<span class="result-chip ' + (ok ? (started ? 'plain' : 'ok') : 'bad') + '">'
                + (ok ? (started ? '已发起' : '成功') : '失败') + '</span>';
        }
        const keyAttr = encodeURIComponent(String(log.key || '')).replace(/'/g, '%27');

        return `
        <div class="card shadow-sm border overflow-hidden position-relative">
            <div class="card-body py-3 d-flex align-items-start gap-3 log-card" onclick="toggleDetails(${i})">
                <div class="flex-shrink-0 pt-1" onclick="event.stopPropagation()">
                    <input type="checkbox" class="form-check-input log-checkbox" value="${escHtml(log.key)}" ${selectedLogs.has(log.key) ? 'checked' : ''} onclick="toggleLogSelect(event, decodeURIComponent('${keyAttr}'))">
                </div>
                <div class="flex-grow-1 min-width-0">
                    <div class="d-flex align-items-center gap-2 flex-wrap mb-1">
                        <span class="${badgeClass}">${escHtml(log.action)}</span>
                        <span class="fw-bold text-dark small">${locationLabel(log)}</span>
                        <span class="font-monospace small text-muted bg-light px-2 py-0 rounded border">🕒 ${formatLogTime(log)}</span>
                        ${packetBadgeHtml(effectivePacketType(log))}
                        ${resultChip}
                    </div>
                    <div class="text-secondary small text-truncate" title="${escHtml(log.summary || '')}">${escHtml(log.summary || '')}</div>
                    ${opLine}
                </div>
                <button onclick="deleteSingle(event, decodeURIComponent('${keyAttr}'))" class="btn btn-sm btn-light text-danger position-absolute top-0 end-0 m-2" title="删除此记录">🗑️</button>
            </div>
            <div id="details-${i}" class="log-details bg-dark border-top">
                <div class="d-flex gap-3 px-3 pt-2 border-bottom border-secondary bg-dark">
                    <button class="btn btn-link btn-sm text-secondary tab-btn active" onclick="switchView(event, ${i}, 'pretty')">✨ 智能排版视图</button>
                    <button class="btn btn-link btn-sm text-secondary tab-btn" onclick="switchView(event, ${i}, 'raw')">⚙️ 原始 JSON 树</button>
                </div>
                <div class="p-3">
                    <div id="view-pretty-${i}">${formatPayload(log)}</div>
                    <div id="view-raw-${i}" class="d-none position-relative">
                        <button onclick="copyRaw(event, '${encodeURIComponent(JSON.stringify(log.data, null, 2)).replace(/'/g, '%27')}')" class="btn btn-sm btn-outline-light position-absolute top-0 end-0 m-2">复制整树</button>
                        <pre class="code-block-body"><code class="language-json">${escHtml(JSON.stringify(log.data, null, 2))}</code></pre>
                    </div>
                </div>
            </div>
        </div>`;
    }).join('');
}

function toggleDetails(index) {
    const detailsBox = document.getElementById('details-' + index);
    detailsBox.classList.toggle('open');
    if (detailsBox.classList.contains('open') && !detailsBox.dataset.highlighted) {
        detailsBox.querySelectorAll('.language-json').forEach(el => {
            setTimeout(() => hljs.highlightElement(el), 10);
        });
        detailsBox.dataset.highlighted = "true";
    }
}

function switchView(event, index, type) {
    const detailsContainer = document.getElementById('details-' + index);
    detailsContainer.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active', 'text-primary'));
    event.target.classList.add('active', 'text-primary');
    detailsContainer.querySelector('#view-pretty-' + index).classList.toggle('d-none', type !== 'pretty');
    const rawView = detailsContainer.querySelector('#view-raw-' + index);
    rawView.classList.toggle('d-none', type !== 'raw');
    if (type === 'raw' && !rawView.dataset.highlighted) {
        rawView.querySelectorAll('.language-json').forEach(el => hljs.highlightElement(el));
        rawView.dataset.highlighted = "true";
    }
}

function copyRaw(event, encodedStr) {
    event.stopPropagation();
    const code = decodeURIComponent(encodedStr);
    navigator.clipboard.writeText(code).then(() => {
        const btn = event.target;
        const oldTxt = btn.innerText;
        btn.innerText = '✅ 已复制';
        btn.classList.add('btn-success');
        setTimeout(() => {
            btn.innerText = oldTxt;
            btn.classList.remove('btn-success');
        }, 2000);
    });
}

async function clearLogs() {
    const pwd = prompt("⚠️ 危险操作！\n即将删除数据库中所有的日志记录，此操作不可逆！\n\n请输入确认密码：");
    if (!pwd) return;
    try {
        const res = await fetch('/FactoryEntry/Log/api/clear', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pwd }) });
        const json = await res.json();
        alert(json.msg);
        if (json.success) fetchLogs();
    } catch (e) { alert('网络异常'); }
}

// 进入页面先停在口令门，验证通过后才加载日志
