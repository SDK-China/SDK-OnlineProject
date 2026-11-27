// 访客通：路由接口（纯前后端分离：后端只出 JSON，前端自行渲染）
const express = require('express');
const CONFIGS = require('../config/VisitorApprovalQuery');
const configStore = require('../service/ConfigStore');
const { getBeijingDayId, getBeijingTimeStr, getFormattedDate, getHeaders, fetchPersonData } = require('../service/VisitorApprovalQuery');

const router = express.Router();

// 访客通代码(厂区) → 配置管理里的厂区键
const VQ_LOC = { A08: 'PengDing', Q01: 'LiDing' };

// 🌟 访客通名单以数据库为准（FeVq，配置管理页的「是否查询」开关）
//    与「是否续期」完全无关：续期开关不影响这里，这里也不影响出单
//    库里读不到时回退到代码里的名单，保证服务照常
const getVqIds = async (qLoc) => {
    const pLoc = VQ_LOC[qLoc];
    if (pLoc) {
        try {
            const ids = await configStore.loadVqList(pLoc);
            if (Array.isArray(ids) && ids.length) return ids;
        } catch (e) {
            console.warn('   [访客通] 读取库名单失败，回退代码名单：' + e.message);
        }
    }
    const cfg = CONFIGS[qLoc];
    return (cfg && Array.isArray(cfg.visitorIdNos)) ? cfg.visitorIdNos.slice() : [];
};

// 厂区配置接口：供前端静态页面获取 [鹏鼎 A08] / [礼鼎 Q01] 的 title + 人员列表
router.get('/visitor-config', async (req, res) => {
    try {
        const configs = {};
        for (const qLoc of Object.keys(CONFIGS)) {
            configs[qLoc] = { title: CONFIGS[qLoc].title, ids: await getVqIds(qLoc) };
        }
        res.json(configs);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// 卡片数据 API：返回纯 JSON（人员完整数据），前端自行拼卡片 HTML
router.get('/visitor-card-data', async (req, res) => {
    try {
        const encodedId = req.query.id;
        const loc = req.query.loc || 'A08';
        const config = CONFIGS[loc] || CONFIGS['A08'];

        if (!encodedId) return res.json({ success: false, person: null });
        const id = Buffer.from(encodedId, 'base64').toString('utf-8');
        const headers = getHeaders();
        const todayDayId = getBeijingDayId(new Date().getTime());
        const person = await fetchPersonData(id, headers, todayDayId, config.regPerson, config.acToken);
        res.json({ success: person.success, person });
    } catch (e) {
        res.json({ success: false, person: null, error: e.message });
    }
});

// 微信文本版接口 (向下兼容)
router.get('/visitor-status-Wechat', async (req, res) => {
    const loc = req.query.loc || 'A08';
    const config = CONFIGS[loc] || CONFIGS['A08'];
    const headers = getHeaders();
    const todayDayId = getBeijingDayId(new Date().getTime());
    let outputLines = [`[${loc}] 🕒 ${getBeijingTimeStr()}`];

    try {
        const vqIds = await getVqIds(loc);
        const decodedIds = vqIds.map(encoded => Buffer.from(encoded, 'base64').toString('utf-8'));
        const promises = decodedIds.map(id => fetchPersonData(id, headers, todayDayId, config.regPerson, config.acToken));
        const results = await Promise.all(promises);

        results.sort((a, b) => (b.globalStatus.hasActive ? 1 : 0) - (a.globalStatus.hasActive ? 1 : 0));

        results.forEach(p => {
            if (!p.success) { outputLines.push(`\n❌ ${p.idTail} 失败`); return; }
            if (p.approverGroups.length === 0) outputLines.push(`\n👤 ${p.name}\n⚪ 无记录`);
            else {
                outputLines.push(`\n👤 ${p.name}`);
                p.approverGroups.forEach(g => {
                    if (g.priorityList.length > 0) {
                        g.priorityList.forEach(i => {
                            let icon = '🔵';
                            if (i._type === 'PENDING') icon = '🟡';
                            else if (i._type === 'ACTIVE') icon = '🟢';
                            else if (i._type === 'REJECTED') icon = '🔴';
                            outputLines.push(`${icon} [${g.approver}] ${getFormattedDate(i._displayStart)}-${getFormattedDate(i._displayEnd)}`);
                        });
                    }
                });
            }
        });
        res.header('Content-Type', 'text/plain; charset=utf-8');
        res.send(outputLines.join('\n'));
    } catch (e) { res.status(500).send('Error'); }
});

// 网页入口：重定向到静态前端页面
router.get('/visitor-status', (req, res) => {
    res.redirect('/FactoryEntry/Query/visitor.html');
});

module.exports = router;
