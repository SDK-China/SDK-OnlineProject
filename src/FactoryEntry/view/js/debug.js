// 入厂报备 Debug 面板前端逻辑（纯前后端分离：fetch JSON，自行渲染）
const API_BASE = '/FactoryEntry/Report';

// 手机端软切换离开本页时：立刻停掉「一键发送全部」的后续队列
window.__feStop = false;
window.__feAbort = null;
window.__feCleanup = function () {
    window.__feStop = true;
    if (window.__feAbort) { try { window.__feAbort.abort(); } catch (e) {} }
};

let locs = [];
const loadedLocs = {};

// 渲染请求包列表（由后端 renderRequests 迁移而来）
function renderRequests(requests, loc) {
    if (requests.length === 0) return '<div class="empty-state">无需发送数据包</div>';
    return requests.map((req) => `
    <div class="request-item">
        <details>
            <summary class="req-header">
                <span class="req-date">${req.targetDate}</span>
                <span class="req-people">${req.people}</span>
            </summary>
            <div class="code-section">
                <div class="code-toolbar">
                    <div class="code-tabs">
                        <button class="tab-btn active" onclick="switchTab(this, 0)">Raw JSON</button>
                        <button class="tab-btn" onclick="switchTab(this, 1)">Encoded Body</button>
                    </div>
                    <button class="send-btn batch-send-btn" data-loc="${loc}" data-date="${req.targetDate}" data-people="${req.people}" data-encoded="${encodeURIComponent(req.encodedBody).replace(/'/g, "%27")}" onclick="sendPayload(event, '${loc}', '${req.targetDate}', '${req.people}', '${encodeURIComponent(req.encodedBody).replace(/'/g, "%27")}')">发送此包</button>
                </div>
                <div class="code-content active">
                    <button class="copy-btn" onclick="copyText(this, '${encodeURIComponent(req.rawJson).replace(/'/g, "%27")}')">复制</button>
                    <pre class="code-json">${req.rawJson}</pre>
                </div>
                <div class="code-content">
                    <button class="copy-btn" onclick="copyText(this, '${encodeURIComponent(req.encodedBody).replace(/'/g, "%27")}')">复制</button>
                    <pre class="code-body">${req.encodedBody}</pre>
                </div>
            </div>
        </details>
    </div>`).join('');
}

// 渲染 debug-content 的 JSON 数据成完整面板（由后端 HTML 模板迁移而来）
function renderDebugContent(data) {
    const loc = data.loc;
    const title = data.title;
    const stats = data.stats;
    const safetyCheck = data.safetyCheck;
    const realPlan = data.realPlan;
    const pendingPlan = data.pendingPlan;
    const simulatedPlan = data.simulatedPlan;
    const personList = data.personList;

    const safetyBadge = safetyCheck.safe
        ? '<span class="pill ok">安全 · Ready</span>'
        : '<span class="pill bad">熔断 · BLOCKED</span>';

    let realQueueHTML = '';
    if (safetyCheck.safe) {
        realQueueHTML = `<div class="queue-head"><h3>待发送队列</h3><span class="count">${realPlan.requests.length} 个包</span></div>${renderRequests(realPlan.requests, loc)}`;
    } else {
        realQueueHTML = `<div class="blocked-overlay"><div class="blocked-title">队列已被安全拦截</div><div class="blocked-sub">${safetyCheck.reason}<br>本次执行<b>绝对不会</b>发送任何请求。</div></div>`;
    }

    const personCheckboxes = personList.map(p => {
        const star = p.hasCustom ? '<span class="star" title="有专属续期规则">★</span>' : '';
        const offTag = p.isActive ? '' : '<span class="off-tag">停用</span>';
        return `<label class="person-chip${p.isActive ? '' : ' off'}"><input type="checkbox" class="person-cb-${loc}" value="${p.base64Id}" ${p.isActive ? 'checked' : ''}>${p.name}${star}${offTag}</label>`;
    }).join('');

    return `
        <div class="page-head">
            <h1 class="page-title">${title}厂区 · 自动续期调试</h1>
            ${safetyBadge}
        </div>

        ${!safetyCheck.safe ? `<div class="error-banner">${safetyCheck.reason}</div>` : ''}

        <section class="panel">
            <h2><span>实时状态</span><span class="meta">推演至 ${realPlan.targetDate}</span></h2>
            <div class="stat-grid">
                <div class="stat-item"><div class="stat-val">${stats.total}</div>总查询人数</div>
                <div class="stat-item"><div class="stat-val ok">${stats.success}</div>接口成功</div>
                <div class="stat-item"><div class="stat-val bad">${stats.error}</div>接口报错</div>
                <div class="stat-item"><div class="stat-val">${stats.noData}</div>查询无记录</div>
            </div>
            <div class="table-wrapper">
                <table class="person-table">
                    <thead><tr><th>姓名</th><th>接待人 / 有效期止 / 状态 / 规则</th></tr></thead>
                    <tbody>
                        ${(realPlan.summaryByPerson || realPlan.summary || []).map(p => {
                            const tracks = p.tracks || [{ recName: p.recName || '-', lastDate: p.lastDate, status: p.status, class: p.class, ruleText: p.ruleText || '' }];
                            return `<tr>
                            <td><strong>${p.name}</strong><br><span class="id-mask">${p.idMask}</span></td>
                            <td>${tracks.map(t => `<div class="track-line">
                                <span class="track-rec">${t.recName || '未指定'}</span>
                                <span class="track-date">${t.lastDate}</span>
                                <span class="status-badge ${t.class}">${t.status}</span>
                                <span class="track-rule">${t.ruleText || ''}</span>
                            </div>`).join('')}</td>
                        </tr>`;
                        }).join('')}
                    </tbody>
                </table>
            </div>
            ${realQueueHTML}
        </section>

        <section class="panel">
            <h2><span>自定义报文生成器</span></h2>
            <p class="panel-desc">自由选择人员和日期，生成特定组合的提交报文，用于测试或手动发送。</p>
            <div class="gen-form">
                <div class="form-row date-row">
                    <span class="form-label">起止日期</span>
                    <input type="date" id="customStartDate-${loc}">
                    <span class="form-sep">至</span>
                    <input type="date" id="customEndDate-${loc}">
                </div>
                <div class="person-field">
                    <div class="form-row">
                        <span class="form-label">选择人员</span>
                        <button type="button" class="ghost-btn" onclick="selectAllPersons('${loc}')">全选</button>
                        <button type="button" class="ghost-btn" onclick="invertPersons('${loc}')">反选</button>
                    </div>
                    <div class="person-picker">${personCheckboxes}</div>
                </div>
                <div class="form-row">
                    <button class="primary-btn" onclick="generateCustom('${loc}')">生成报文</button>
                </div>
            </div>
            <div id="customResult-${loc}" class="custom-result" style="display:none;"></div>
        </section>

        <section class="panel is-warn">
            <h2><span>「审核中」单据一键扫描与重推</span><span class="pill warn">零额外请求</span></h2>
            <p class="panel-desc">针对部分单据卡在 <code>flowStatus === '1'</code>（审核中）未同步通过的问题，系统在拉取底层数据时已零额外开销地过滤出全部待办人员，并按「到访时间 + 接待人规则」压缩为最少数量的数据包。</p>
            <div class="notice">
                <div class="notice-line">
                    <span>内存扫描发现 <b>${pendingPlan.totalPendingCount}</b> 人次处于审核中，整合为 <b>${pendingPlan.requests.length}</b> 个数据包</span>
                    <button onclick="togglePendingBox('${loc}')" id="btn-toggle-pending-${loc}" class="ghost-btn">⚡ 一键生成并展开整合包 (${pendingPlan.requests.length})</button>
                </div>
            </div>
            <div id="pending-box-${loc}" class="pending-box" style="display: none;">
                ${pendingPlan.requests.length > 0 ? `<div class="batch-row"><button onclick="sendAllBatch(this, '${loc}')" class="send-btn batch-send-btn-pending">一键重推全部审核中数据包 (${pendingPlan.requests.length})</button></div>${renderRequests(pendingPlan.requests, loc)}` : `<div class="empty-state ok">当前该厂区所有有效名单中，没有滞留在「审核中」状态的单据。</div>`}
            </div>
        </section>

        <section class="panel">
            <details class="sim-box">
                <summary>
                    <span>全员无记录模拟（Force Sync）</span>
                    <span class="sim-count">${simulatedPlan.requests.length} 个包</span>
                </summary>
                <p class="panel-desc">假设数据库清空，系统将从「今天」开始生成完整对齐计划；此区域仅为逻辑验证，不受熔断影响。</p>
                ${renderRequests(simulatedPlan.requests, loc)}
            </details>
        </section>
    `;
}

// 异步加载某厂区的数据，填充骨架
async function loadLocData(loc) {
    if (loadedLocs[loc]) return;
    const container = document.getElementById('content-' + loc);
    try {
        const res = await fetch(API_BASE + '/debug-content?loc=' + loc);
        const data = await res.json();
        if (data.error) {
            container.innerHTML = '<div class="error-banner" style="margin-top:10px;">❌ 加载失败: ' + data.error + '</div>';
        } else {
            container.innerHTML = renderDebugContent(data);
            loadedLocs[loc] = true;
        }
    } catch (err) {
        container.innerHTML = '<div class="error-banner" style="margin-top:10px;">❌ 网络请求异常: ' + err.message + '</div>';
    }
}

function switchLoc(loc, btn) {
    document.querySelectorAll('.loc-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.loc-tab').forEach(el => el.classList.remove('active'));
    document.getElementById('content-' + loc).classList.add('active');
    btn.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    loadLocData(loc);
}

function copyText(btn, text) {
    navigator.clipboard.writeText(decodeURIComponent(text)).then(() => {
        const original = btn.innerText; btn.innerText = 'Copied!'; setTimeout(() => btn.innerText = original, 2000);
    });
}

function switchTab(btn, index) {
    const parent = btn.closest('.code-section');
    parent.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    parent.querySelectorAll('.code-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    parent.querySelectorAll('.code-content')[index].classList.add('active');
}

function togglePendingBox(loc) {
    const box = document.getElementById('pending-box-' + loc);
    const btn = document.getElementById('btn-toggle-pending-' + loc);
    if (!btn.dataset.label) btn.dataset.label = btn.innerHTML;
    const open = box.style.display === 'none';
    box.style.display = open ? 'block' : 'none';
    btn.innerHTML = open ? '收起整合包' : btn.dataset.label;
    btn.classList.toggle('is-open', open);
}

function selectAllPersons(loc) {
    document.querySelectorAll('.person-cb-' + loc).forEach(cb => cb.checked = true);
}

function invertPersons(loc) {
    document.querySelectorAll('.person-cb-' + loc).forEach(cb => cb.checked = !cb.checked);
}

async function generateCustom(loc) {
    const startInput = document.getElementById('customStartDate-' + loc).value;
    let endInput = document.getElementById('customEndDate-' + loc).value;
    if (!startInput) return alert('至少需要选择一个开始日期哦！');
    let isSingleDay = false;
    if (!endInput) { endInput = startInput; isSingleDay = true; }
    const startTs = new Date(startInput + 'T00:00:00+08:00').getTime();
    const endTs = new Date(endInput + 'T00:00:00+08:00').getTime();
    if (startTs > endTs) return alert('结束日期不能早于开始日期哦！');
    const cbs = document.querySelectorAll('.person-cb-' + loc + ':checked');
    const ids = Array.from(cbs).map(cb => cb.value);
    if (ids.length === 0) return alert('请至少选择一个人');
    const btn = document.querySelector('#content-' + loc + ' button[onclick^="generateCustom"]');
    const oldText = btn.innerText;
    btn.innerText = "数据生成中...";
    try {
        const res = await fetch(API_BASE + '/generate-payload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ loc, ids, startTs, endTs })
        });
        const data = await res.json();
        if (data.error) {
            alert(data.error);
        } else {
            const resultDiv = document.getElementById('customResult-' + loc);
            let html = '';
            if (data.requests.length > 0) {
                html += '<div class="batch-bar"><div class="batch-text"><b>报文就绪</b><span>共生成 ' + data.requests.length + ' 个数据包</span></div><button onclick="sendAllBatch(this, \'' + loc + '\')" class="send-btn">一键发送全部</button></div>';
            }
            html += renderRequests(data.requests, loc);
            resultDiv.innerHTML = html;
            if (isSingleDay) {
                resultDiv.insertAdjacentHTML('afterbegin', '<div class="note">未选择结束日期，已按单日（1 天）生成报文</div>');
            }
            resultDiv.querySelectorAll('details').forEach(d => d.open = true);
            resultDiv.style.display = 'block';
        }
    } catch (err) {
        alert("网络错误：" + err.message);
    } finally {
        btn.innerText = oldText;
    }
}

async function sendAllBatch(mainBtn, loc) {
    // 修复：让它能正确识别当前按钮究竟是在“自定义区域”还是“审核中区域”
const container = mainBtn.closest('#pending-box-' + loc) || mainBtn.closest('#customResult-' + loc) || mainBtn.closest('.panel');
    const btns = Array.from(container.querySelectorAll('.batch-send-btn, .send-btn'));
    if (btns.length === 0) return alert('当前面板下没有找到可发送的数据包');
    const pwd = prompt("⚠️ 批量发送确认\n即将为您自动发送这 " + btns.length + " 个数据包。\n为了防止触发风控，每个请求之间会强制间隔 5 秒。\n\n请输入操作密码：");
    if (!pwd) return;
    window.__feStop = false;
    if (window.__feAbort) { try { window.__feAbort.abort(); } catch (e) {} }
    const batchAc = new AbortController();
    window.__feAbort = batchAc;
    mainBtn.innerText = "🚀 队列自动发送中...";
    mainBtn.disabled = true;
    mainBtn.style.opacity = "0.7";
    for (let i = 0; i < btns.length; i++) {
        if (window.__feStop) break;
        const b = btns[i];
        if (b.innerText.includes("✅")) continue;
        b.innerText = "发送中...";
        b.style.background = "linear-gradient(135deg, #f59e0b, #d97706)";
        try {
            const res = await fetch(API_BASE + '/manual-send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                signal: batchAc.signal,
                body: JSON.stringify({
                    loc: b.getAttribute('data-loc'),
                    targetDate: b.getAttribute('data-date'),
                    people: b.getAttribute('data-people'),
                    encodedBody: decodeURIComponent(b.getAttribute('data-encoded')),
                    pwd: pwd
                })
            });
            const data = await res.json();
            if (data.success) { b.innerText = "✅ 成功"; b.style.background = "linear-gradient(135deg, #10b981, #059669)"; }
            else { b.innerText = "❌ 失败: " + data.msg; b.style.background = "linear-gradient(135deg, #ef4444, #dc2626)"; }
        } catch (e) { b.innerText = "❌ 网络异常"; b.style.background = "linear-gradient(135deg, #ef4444, #dc2626)"; }
        await new Promise(r => setTimeout(r, 5000));
        if (window.__feStop) break;
    }
    if (window.__feStop) return;
    mainBtn.innerText = "✅ 批量发送完成";
    mainBtn.style.background = "linear-gradient(135deg, #10b981, #059669)";
    mainBtn.style.opacity = "1";
}

async function sendPayload(event, loc, targetDate, people, encodedBodyURI) {
    event.preventDefault();
    event.stopPropagation();
    const pwd = prompt("⚠️ 危险操作确认\n即将为 [" + loc + "] 的 [" + people + "] 提交 [" + targetDate + "] 的入厂申请。\n\n请输入操作密码：");
    if (!pwd) return;
    const btn = event.target;
    const originalText = btn.innerText;
    btn.innerText = "正在发送中...";
    btn.style.background = "linear-gradient(135deg, #f59e0b, #d97706)";
    btn.disabled = true;
    try {
        const res = await fetch(API_BASE + '/manual-send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ loc, targetDate, people, encodedBody: decodeURIComponent(encodedBodyURI), pwd })
        });
        const data = await res.json();
        if (data.success) {
            alert("✅ 发送成功！\n实例ID: " + data.id);
            btn.innerText = "已发送成功";
            btn.style.background = "linear-gradient(135deg, #10b981, #059669)";
        } else {
            alert("❌ 发送失败！\n原因: " + data.msg);
            btn.innerText = originalText;
            btn.style.background = "linear-gradient(135deg, #ef4444, #dc2626)";
            btn.disabled = false;
        }
    } catch (e) {
        alert("❌ 网络异常: " + e.message);
        btn.innerText = originalText;
        btn.style.background = "linear-gradient(135deg, #ef4444, #dc2626)";
        btn.disabled = false;
    }
}

// 初始化：拉取厂区列表，渲染 tab 和骨架
window.onload = async () => {
    locs = await fetch(API_BASE + '/config').then(r => r.json());
    if (locs.length === 0) { document.getElementById('contents').innerHTML = '没有开启的厂区配置'; return; }

    document.getElementById('tabs').innerHTML = locs.map((l, i) =>
        `<button class="tab loc-tab ${i === 0 ? 'active' : ''}" onclick="switchLoc('${l.loc}', this)">🏢 ${l.title}</button>`
    ).join('');

    document.getElementById('contents').innerHTML = locs.map((l, i) =>
        `<div id="content-${l.loc}" class="loc-content ${i === 0 ? 'active' : ''}"><div class="loading-box"><div class="loading-dot"></div><div class="loading-title">正在拉取 ${l.title} 厂区数据…</div><div class="loading-sub">按名单人数，通常需要几秒</div></div></div>`
    ).join('');

    loadLocData(locs[0].loc);
};
