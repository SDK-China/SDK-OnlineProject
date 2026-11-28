// 「人员配置生成器」路由：上传证件 / 生成 PERSON_DB 代码
// 🔒 本路由不包含任何「提交申请」入口
const express = require('express');
const router = express.Router();
const svc = require('../service/PersonConfigBuilder');
const CFG = require('../config/PersonConfigBuilder');

// ===== 存库相关 =====
const { LOC_CONFIGS } = require('../config/FactoryEntryReport');
const configStore = require('../service/ConfigStore');
const feSvc = require('../service/FactoryEntryReport');

const ADMIN_PWD = '123123';

// 开单日期区间的解析与校验：与配置管理共用 service/OpenRange
const { todayStartTs, dateToStartTs, tsToDate, buildDateRange } = require('../service/OpenRange');

// 从配置里取某人的接待人（用于生成单）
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

// 上传一个附件
router.post('/attach', express.raw({ type: () => true, limit: '25mb' }), async (req, res) => {
    try {
        const fileName = String(req.query.name || "").trim();
        const contentType = String(req.query.type || "application/octet-stream");
        if (!fileName) return res.status(400).json({ ok: false, msg: "缺少文件名" });
        if (!req.body || !req.body.length) return res.status(400).json({ ok: false, msg: "没有收到文件内容" });
        const item = await svc.uploadAttachment(fileName, req.body, contentType);
        res.json({ ok: true, item: item });
    } catch (e) {
        console.error("   [附件上传] 失败：" + e.message);
        res.status(500).json({ ok: false, msg: e.message });
    }
});

router.get('/config', (req, res) => {
    res.json({
        ok: true,
        idTypes: Object.keys(CFG.idTypes),
        areaCode: CFG.areaCode,
        limits: CFG.limits,
        imageServiceUrl: CFG.imageServiceUrl,
        fields: CFG.fields
    });
});

router.get('/receptionist', async (req, res) => {
    try {
        // 不再全量水合：lookupReceptionist 内部直接按工号读库，快得多
        const r = await svc.lookupReceptionist(req.query.id);
        res.json(Object.assign({ ok: true }, r));
    } catch (e) {
        res.status(500).json({ ok: false, msg: e.message });
    }
});

// ==========================================
// 📄 文件代取：/o/xxx 这类附件需要登录态，浏览器直连会 403
//    服务端带上宜搭会话 cookie 去取，再回传给页面（图片/PDF 都能看）
// ==========================================
router.get('/file', async (req, res) => {
    try {
        let raw = String(req.query.url || '');
        if (!raw) return res.status(400).send('缺少 url');

        // 兼容相对路径（/o/xxx 这种），补成完整地址
        const O_HOST = 'https://iw68lh.aliwork.com';
        const FILE_HOST = 'https://dingtalk.avaryholding.com:8443';
        if (!/^https?:/i.test(raw)) {
            const host = raw.startsWith('/o/') ? O_HOST : FILE_HOST;
            raw = host + (raw.startsWith('/') ? raw : '/' + raw);
        }

        // ⛔ 白名单：只允许取公司自己的地址，防 SSRF
        const ALLOW_HOSTS = ['dingtalk.avaryholding.com:8443', 'dingtalk.avaryholding.com', 'iw68lh.aliwork.com'];
        let target;
        try { target = new URL(raw); } catch (e) { return res.status(400).send('url 不合法'); }
        if (!ALLOW_HOSTS.includes(target.host)) return res.status(403).send('不允许的地址');
        if (!/^https?:$/.test(target.protocol)) return res.status(403).send('不允许的协议');

        const axios = require('axios');
        const sess = await svc.getSession();
        const r = await axios.get(target.toString(), {
            responseType: 'arraybuffer',
            timeout: 30000,
            validateStatus: () => true,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
                'Cookie': sess.cookie,
                'Referer': 'https://iw68lh.aliwork.com/',
                'Accept': '*/*'
            }
        });

        if (r.status !== 200) {
            return res.status(r.status).send('取文件失败（HTTP ' + r.status + '）');
        }

        const ct = String(r.headers['content-type'] || 'application/octet-stream');

        // ⚠️ /o/xxx 不是文件本体，而是「臻鼎科技」前端页面（Vue SPA），
        //    服务端拿不到文件流。这种情况直接跳到原地址，由浏览器带登录态打开。
        if (/text\/html/i.test(ct)) {
            return res.redirect(target.toString());
        }

        res.setHeader('Content-Type', ct);
        res.setHeader('Cache-Control', 'private, max-age=300');
        res.setHeader('Content-Disposition', 'inline');
        res.send(Buffer.from(r.data));
    } catch (e) {
        console.error("   [文件代取] 失败：" + e.message);
        res.status(500).send('取文件失败：' + e.message);
    }
});

// 某厂区的接待人列表（供下拉选择）
router.get('/receptionists', async (req, res) => {
    try {
        const loc = String(req.query.loc || '').trim();
        if (!LOC_CONFIGS[loc]) return res.status(400).json({ ok: false, msg: '厂区不存在' });
        const map = await configStore.loadReceptionists(loc);
        const list = Object.keys(map).map(id => {
            const r = map[id] || {};
            return {
                id,
                name: r.receptionistName || id,
                dept: r.receptionDepartment || '',
                phone: r.receptionistPhone || '',
                reason: r.visitReason || '',
                threshold: r.renewThreshold,
                days: r.renewDays
            };
        }).sort((a, b) => String(a.name).localeCompare(String(b.name), 'zh'));
        res.json({ ok: true, loc, list });
    } catch (e) {
        res.status(500).json({ ok: false, msg: e.message });
    }
});

router.post('/face-check', async (req, res) => {
    try {
        const r = await svc.checkFace(req.body && req.body.picUrl);
        res.json(r);
    } catch (e) {
        console.error("   [人脸校验] 失败：" + e.message);
        res.status(500).json({ ok: false, code: 0, msg: e.message });
    }
});

router.post('/build', async (req, res) => {
    try {
        const result = await svc.buildEntry(req.body || {});
        res.json(Object.assign({ ok: true }, result));
    } catch (e) {
        res.status(400).json({ ok: false, msg: e.message });
    }
});

// ==========================================
// 📥 配置代码 → 配置信息（反向导入）
// 支持粘贴 PERSON_DB 的单条条目，解析成字段数组 + 摘要
// ==========================================
router.post('/parse-code', express.json(), async (req, res) => {
    try {
        const raw = String((req.body && req.body.code) || '').trim();
        if (!raw) return res.status(400).json({ ok: false, msg: '请粘贴配置代码' });

        // ⛔ 只允许配置字面量
        //    注意：不能简单匹配单词 —— 图片 URL 里就有 "&process=image/resize"。
        //    只认"调用形式"，例如 require( / process. / eval( / new Function
        const DANGER = /(\brequire\s*\(|\bprocess\s*\.|\bimport\s*\(|\beval\s*\(|\bnew\s+Function\b|\bFunction\s*\(|\bfetch\s*\(|\bxmlHttpRequest\b|\baxios\s*\.|\bglobal\s*\.|\bthis\s*\.)/i;
        const dm = DANGER.exec(raw);
        if (dm) {
            return res.status(400).json({ ok: false, msg: '代码里含有不允许的内容（' + dm[0] + '），只能粘贴纯配置字面量' });
        }

        // 1) 找 key（"xxx": [ 或 "xxx":[...）
        let key = '';
        const km = /"([A-Za-z0-9+/=]{4,})"\s*:\s*\[/.exec(raw);
        if (km) key = km[1];

        // 2) 取出那个数组（大括号配对）
        let arrText = '';
        if (km) {
            const open = raw.indexOf('[', km.index);
            let depth = 0;
            for (let i = open; i < raw.length; i++) {
                if (raw[i] === '[') depth++;
                else if (raw[i] === ']') { depth--; if (depth === 0) { arrText = raw.slice(open, i + 1); break; } }
            }
        }
        if (!arrText) {
            // 也允许直接粘数组
            const open = raw.indexOf('[');
            if (open >= 0) {
                let depth = 0;
                for (let i = open; i < raw.length; i++) {
                    if (raw[i] === '[') depth++;
                    else if (raw[i] === ']') { depth--; if (depth === 0) { arrText = raw.slice(open, i + 1); break; } }
                }
            }
        }
        if (!arrText) return res.status(400).json({ ok: false, msg: '没找到 [...] 字段数组，请确认粘贴的是 PERSON_DB 条目' });

        // 3) 求值（decode 供 decode("...") 用）
        const decodeFn = (s) => Buffer.from(String(s), 'base64').toString('utf8');
        let entry;
        try {
            entry = new Function('decode', 'return ' + arrText + ';')(decodeFn);
        } catch (e) {
            return res.status(400).json({ ok: false, msg: '代码解析失败（格式不对）：' + e.message });
        }
        if (!Array.isArray(entry) || !entry.length) return res.status(400).json({ ok: false, msg: '解析结果不是字段数组' });

        // 解析结果必须是纯数据（不能夹带函数）
        const isPlain = (v, d) => {
            d = d || 0;
            if (d > 8) return true;
            if (v === null) return true;
            const t = typeof v;
            if (t === 'string' || t === 'number' || t === 'boolean') return true;
            if (Array.isArray(v)) return v.every(x => isPlain(x, d + 1));
            if (t === 'object') return Object.keys(v).every(k => isPlain(v[k], d + 1));
            return false;
        };
        if (!isPlain(entry)) {
            return res.status(400).json({ ok: false, msg: '解析结果里含有非数据内容（函数/特殊对象），已拒绝' });
        }

        // 4) 摘要
        const pick = (lbl) => {
            const hit = entry.find(x => String(x.label || '') === lbl);
            return hit && hit.fieldData && hit.fieldData.value !== undefined ? String(hit.fieldData.value) : '';
        };
        const idNo = pick('证件号码');
        const name = pick('姓名');
        const phone = pick('联系方式');
        const idType = pick('有效身份证件');

        // 5) key 对不上就按证件号重算
        const calcKey = idNo ? Buffer.from(idNo, 'utf8').toString('base64') : '';
        if (!key && calcKey) key = calcKey;

        // 6) 逐字段的可读视图（文件类带上可点击地址）
        const view = entry.map(x => {
            const v = x.fieldData && x.fieldData.value;
            let shown;
            let files = [];
            if (Array.isArray(v)) {
                shown = '[' + v.length + ' 个文件]';
                // 附件里的地址可能是相对路径（/o/xxx），补成完整地址才能点开
                // ⛔ 两个域名不能混：
                //   /o/xxx            → 宜搭主站 iw68lh.aliwork.com（实测直接返回 image/jpeg）
                //   其他（dingplus 等）→ 文件服务 dingtalk.avaryholding.com:8443
                const O_HOST = 'https://iw68lh.aliwork.com';
                const FILE_HOST = 'https://dingtalk.avaryholding.com:8443';
                const full = (u) => {
                    const s = String(u || '');
                    if (!s) return '';
                    if (/^https?:/i.test(s)) return s;
                    const host = s.startsWith('/o/') ? O_HOST : FILE_HOST;
                    return host + (s.startsWith('/') ? s : '/' + s);
                };
                files = v.map(it => ({
                    name: String(it.name || it.fileName || '(未命名)'),
                    url: full(it.url || it.downloadUrl || it.imgURL || ''),
                    previewUrl: full(it.previewUrl || it.imgURL || it.url || ''),
                    type: String(it.fieldType || '')
                })).filter(it => it.url || it.previewUrl);
            } else if (v === undefined || v === null) shown = '';
            else shown = String(v);
            return {
                label: String(x.label || '(无标签)'),
                component: String(x.componentName || ''),
                value: shown.length > 120 ? shown.slice(0, 120) + '…' : shown,
                files: files
            };
        });

        res.json({
            ok: true,
            key,
            keyMatchesIdNo: !calcKey || key === calcKey,
            name, idNo, phone, idType,
            fieldCount: entry.length,
            fields: view,
            entry: entry
        });
    } catch (e) {
        res.status(500).json({ ok: false, msg: e.message });
    }
});

// ==========================================
// 🔍 保存前比对：这个人/这个接待人是不是已经在库里
// ==========================================
router.post('/check', express.json(), async (req, res) => {
    try {
        const body = req.body || {};
        const loc = String(body.loc || '').trim();
        const idNo = String(body.idNo || '').trim();
        const recId = String(body.receptionistId || '').trim();
        if (!LOC_CONFIGS[loc]) return res.status(400).json({ ok: false, msg: '厂区不存在' });

        const cfgTitle = (LOC_CONFIGS[loc] && LOC_CONFIGS[loc].title) || loc;
        const key = idNo ? Buffer.from(idNo, 'utf8').toString('base64') : '';
        const issues = [];

        // ⚡ 直读单条，不做全量水合（之前要 5 秒）
        const [person, recFound, vqList, renewSet] = await Promise.all([
            key ? configStore.getPerson(loc, key) : Promise.resolve(null),
            recId ? configStore.findReceptionist(recId) : Promise.resolve(null),
            key ? configStore.loadVqList(loc) : Promise.resolve([]),
            key ? configStore.loadRenewList(loc) : Promise.resolve(new Set())
        ]);
        const renewNow = key ? renewSet.has(key) : false;
        const vqNow = key ? (Array.isArray(vqList) && vqList.includes(key)) : false;

        let personExists = false, personName = '';
        if (person) {
            personExists = true;
            const nf = person.find(x => x.label === '姓名');
            personName = nf && nf.fieldData ? String(nf.fieldData.value) : '';
            issues.push('该证件号已存在于「' + cfgTitle + '」，保存会覆盖原有资料' + (personName ? '（' + personName + '）' : ''));
        }

        let recExists = false, recInfo = null, recSource = '';
        if (recId) {
            if (recFound) {
                recExists = true;
                recInfo = {
                    receptionistName: recFound.info.receptionistName || '',
                    receptionDepartment: recFound.info.receptionDepartment || '',
                    receptionistPhone: recFound.info.receptionistPhone || '',
                    visitReason: recFound.info.visitReason || ''
                };
                recSource = 'local';
            } else {
                try {
                    const looked = await svc.lookupReceptionist(recId);
                    if (looked && looked.found) {
                        recInfo = looked.info || null;
                        recSource = 'company';
                        issues.push('接待人工号 ' + recId + ' 在公司员工信息里存在，但还没进本厂区配置，保存时会新建');
                    } else {
                        issues.push('查不到接待人工号 ' + recId + '，无法保存（请确认工号）');
                    }
                } catch (e) {
                    issues.push('查不到接待人工号 ' + recId + '，无法保存（请确认工号）');
                }
            }
        }

        if (personExists) {
            issues.push('当前状态：自动续期 ' + (renewNow ? '已开启' : '未开启') + ' · 访客通 ' + (vqNow ? '已开启' : '未开启'));
        }

        res.json({
            ok: true,
            loc,
            personExists: personExists,
            personName: personName,
            // 覆盖保存时，界面用这两个值把「参与自动续期」预填成他现在的真实状态，
            // 避免"默认不勾"顺手把老员工的续期关掉
            renewEnabled: renewNow,
            vqEnabled: vqNow,
            recExists: recExists,
            recSource: recSource,
            recInfo: recInfo,
            canSave: !!recInfo,
            issues: issues
        });
    } catch (e) {
        res.status(500).json({ ok: false, msg: e.message });
    }
});

// ==========================================
// 👤 单独保存接待人（不关联任何人员）
// ==========================================
router.post('/save-receptionist', express.json(), async (req, res) => {
    try {
        const body = req.body || {};
        if (body.pwd !== ADMIN_PWD) return res.status(401).json({ ok: false, msg: '密码错误' });

        const loc = String(body.loc || '').trim();
        if (!LOC_CONFIGS[loc]) return res.status(400).json({ ok: false, msg: '请选择厂区' });

        const recId = String(body.receptionistId || '').trim();
        if (!recId) return res.status(400).json({ ok: false, msg: '请填写接待人工号' });

        await configStore.hydrate(LOC_CONFIGS);
        const pool = LOC_CONFIGS[loc].receptionists || {};
        const existed = !!pool[recId];

        // 基础信息：库里已有就用库里的，否则去公司员工信息查
        let baseInfo = existed ? Object.assign({}, pool[recId]) : null;
        if (!baseInfo) {
            const looked = await svc.lookupReceptionist(recId);
            if (!looked || !looked.found) {
                return res.status(400).json({ ok: false, msg: '查不到接待人工号 ' + recId + '（公司员工信息里没有）' });
            }
            const info = looked.info || {};
            baseInfo = {
                receptionistName: info.receptionistName || info.name || '',
                receptionDepartment: info.receptionDepartment || info.dept || '',
                receptionistPhone: info.receptionistPhone || info.phone || '',
                visitReason: '',
                renewThreshold: 2,
                renewDays: 7
            };
        }

        // 页面上手填的字段优先覆盖
        const patch = body.patch || {};
        const ALLOW = ['receptionistName', 'receptionDepartment', 'receptionistPhone', 'visitReason', 'renewThreshold', 'renewDays'];
        for (const k of ALLOW) {
            if (patch[k] !== undefined && String(patch[k]).trim() !== '') baseInfo[k] = patch[k];
        }
        const t = parseInt(baseInfo.renewThreshold, 10);
        baseInfo.renewThreshold = Number.isFinite(t) && t >= 0 ? t : 2;
        const d = parseInt(baseInfo.renewDays, 10);
        baseInfo.renewDays = Number.isFinite(d) && d >= 1 ? d : 7;

        const clean = {};
        for (const k of ALLOW) if (baseInfo[k] !== undefined) clean[k] = baseInfo[k];

        await configStore.saveReceptionist(loc, recId, clean);
        await configStore.hydrate(LOC_CONFIGS, { force: true });

        console.log("   [生成器] 接待人单独入库 " + loc + "/" + recId + (existed ? '（更新）' : '（新建）'));
        res.json({ ok: true, loc, id: recId, existed, data: clean });
    } catch (e) {
        console.error("   [生成器] 接待人入库失败：" + e.message);
        res.status(500).json({ ok: false, msg: e.message });
    }
});

// ==========================================
// 🌟 保存到数据库（人员 + 接待人 + 绑定 + 开启 + 今日开单）
// ==========================================
router.post('/save', express.json(), async (req, res) => {
    const body = req.body || {};
    try {
        if (body.pwd !== ADMIN_PWD) return res.status(401).json({ ok: false, msg: '密码错误' });

        const loc = String(body.loc || '').trim();
        if (!LOC_CONFIGS[loc]) return res.status(400).json({ ok: false, msg: '请选择厂区' });

        const payload = body.payload || {};
        const recIdRaw = String(body.receptionistId || '').trim();
        // ⛔ 「参与自动续期」默认不开：只有显式 enable === true 才写续期名单。
        //    以前写成 body.enable !== false，等于"不传就是开"，界面一勾开单就把人塞进续期，
        //    第二天夜里就开始自动出单 —— 这正是要杜绝的隐式开启。
        const enable = body.enable === true;

        // 开单区间：新前端传 openRange:{from,to}（逐天各一张单）
        //          老前端传 openToday:true 当作「只开今天」
        let openDates = [];
        if (body.openRange) {
            // 传了区间却没给开始日期：明确报错，别静默当成"不开单"
            if (!body.openRange.from) {
                return res.status(400).json({ ok: false, code: 'BAD_OPEN_DATE', msg: '开单区间缺少开始日期' });
            }
            try { openDates = buildDateRange(body.openRange.from, body.openRange.to || body.openRange.from); }
            catch (e) { return res.status(400).json({ ok: false, code: 'BAD_OPEN_DATE', msg: e.message }); }
        } else if (body.openToday === true) {
            openDates = [tsToDate(todayStartTs())];
        }

        if (!recIdRaw) return res.status(400).json({ ok: false, msg: '请指定接待人工号（每个人必须有接待人）' });

        // 1) 人员字段数组：可以直接传解析好的 entry（反向导入），也可以走表单生成
        let built;
        if (Array.isArray(body.entry) && body.entry.length) {
            const k = String(body.key || '').trim();
            if (!k) throw new Error('缺少人员键（证件号 Base64）');
            built = {
                key: k,
                name: String(body.name || '').trim(),
                entry: body.entry,
                warnings: []
            };
            if (!built.name) {
                const nf = body.entry.find(x => x.label === '姓名');
                built.name = nf && nf.fieldData ? String(nf.fieldData.value) : k;
            }
        } else {
            built = await svc.buildEntry(payload);
        }
        const key = built.key;
        if (!built.entry || !built.entry.length) throw new Error('人员字段生成失败');

        // 2) 接待人不存在则先入库
        await configStore.hydrate(LOC_CONFIGS, { force: true });
        let recCreated = false;
        let recInfo = (LOC_CONFIGS[loc].receptionists || {})[recIdRaw];
        if (!recInfo) {
            const looked = await svc.lookupReceptionist(recIdRaw);
            if (!looked || !looked.found) {
                return res.status(400).json({ ok: false, msg: '查不到接待人工号 ' + recIdRaw + '（公司员工信息里没有）' });
            }
            const info = looked.info || {};
            recInfo = {
                receptionistName: info.receptionistName || info.name || '',
                receptionDepartment: info.receptionDepartment || info.dept || '',
                receptionistPhone: info.receptionistPhone || info.phone || '',
                visitReason: info.visitReason || '',
                renewThreshold: 2,
                renewDays: 7
            };
            await configStore.saveReceptionist(loc, recIdRaw, recInfo);
            recCreated = true;
        }

        // 3) 人员入库（先看是不是覆盖已有的人）
        const existedBefore = !!(LOC_CONFIGS[loc].personDb || {})[key];
        if (existedBefore && !body.allowOverwrite) {
            return res.status(409).json({
                ok: false,
                code: 'OVERWRITE_NOT_ALLOWED',
                msg: '该证件号已存在（覆盖会丢失原有资料），需要显式允许覆盖',
                existed: true
            });
        }
        await configStore.savePerson(loc, key, built.entry);

        // 4) 绑定接待人（不保留大部队单）
        await configStore.saveBinding(loc, key, {
            receptionistId: recIdRaw,
            receptionists: [],
            keepNormal: false
        });

        // 5) 两个名单
        //    ⛔ 只勾「同时生成入厂申请」绝不会顺带开自动续期：
        //       续期只认 enable=true；开单只负责把失败风险降到最低 + 开访客通
        await configStore.setPersonRenew(loc, key, enable);
        if (enable) await configStore.addPeopleToVq(loc, [key]);

        await configStore.hydrate(LOC_CONFIGS, { force: true });

        // 6) 开单：区间内每天各一张（只开一天就是一张）
        //    开成的人自动进访客通名单 —— 刚开出来的单本来就该能在访客通查到
        const openResult = {
            submitted: false, from: '', to: '', days: 0,
            dates: [], okDays: 0, totalDays: 0, reason: '未勾选'
        };
        if (openDates.length) {
            const cfg = LOC_CONFIGS[loc];
            const conf = resolveConf(loc, key);
            openResult.submitted = true;
            openResult.reason = '';
            openResult.from = openDates[0];
            openResult.to = openDates[openDates.length - 1];
            openResult.days = openDates.length;
            openResult.totalDays = openDates.length;

            for (const date of openDates) {
                let one = { date, success: false, msg: '' };
                try {
                    const { fullPostBody } = cfg.buildPayload([key], dateToStartTs(date), cfg, conf);
                    const r = await feSvc.submitApplication({
                        targetDate: date,
                        people: built.name,
                        encodedBody: fullPostBody
                    }, cfg);
                    one.success = !!(r && r.success !== false);
                    one.msg = one.success ? '' : ((r && r.msg) || '提交被拒绝');
                } catch (e) {
                    one.msg = e.message;
                }
                if (one.success) openResult.okDays++;
                openResult.dates.push(one);
                console.log("   [生成器] 开单 " + loc + " / " + built.name + " → " + date
                    + " : " + (one.success ? '成功' : '失败 ' + one.msg));
            }

            if (openResult.okDays > 0) {
                await configStore.addPeopleToVq(loc, [key]);
                await configStore.hydrate(LOC_CONFIGS, { force: true });
            }
        }

        let todayAlias = { submitted: false, reason: openResult.reason };
        if (openResult.submitted) {
            todayAlias = {
                submitted: true,
                date: openResult.from,
                success: openResult.okDays > 0,
                msg: openResult.okDays === openResult.totalDays
                    ? '已提交'
                    : (openResult.dates.find(d => !d.success) || {}).msg || '提交失败'
            };
        }

        res.json({
            ok: true,
            loc,
            key,
            name: built.name,
            overwritten: existedBefore,
            receptionist: { id: recIdRaw, name: recInfo.receptionistName || '', created: recCreated },
            enabled: enable,
            renewEnabled: enable,
            vqEnabled: enable || openResult.okDays > 0,
            open: openResult,
            today: todayAlias,
            warnings: built.warnings || []
        });
    } catch (e) {
        console.error("   [生成器] 保存失败：" + e.message);
        res.status(500).json({ ok: false, msg: e.message });
    }
});

module.exports = router;