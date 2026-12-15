// ==========================================
// 访问 / 功能操作 审计日志
// ------------------------------------------------------------
// 写入 Redis 的键与旧日志完全同一前缀：FactoryLog:<类型>:<位置>:<时间>_<随机>
//   · 旧日志类型：UI生成 / 手动发送 / 自动续期（保持原样）
//   · 新日志类型：页面访问 / 功能操作（本文件负责）
// 每条包含 time / action / location / summary / operator / data，
// operator 里额外记录：clientId（首次访问种下的匿名访客标识）、device/
// browser/os、IP、来源页面、请求路径、服务端实例。
// 写入失败只打警告，绝不影响正常业务请求。
// ==========================================
const os = require('os');
const crypto = require('crypto');
const { Redis } = require('@upstash/redis');
require('../../../lib/env');

const redis = new Redis({
    url: process.env.NewYzk_KV_REST_API_URL,
    token: process.env.NewYzk_KV_REST_API_TOKEN
});

// 与旧日志一致：保留 30 天
const LOG_TTL_SECONDS = 2592000;

const bjTimeStr = (ms) => new Date((ms || Date.now()) + 28800000).toISOString()
    .replace('T', '_').replace(/:/g, '-').replace(/\..+/, '');

const pickClientIp = (req) => {
    if (!req) return '';
    const h = req.headers || {};
    const rawXff = Array.isArray(h['x-forwarded-for']) ? h['x-forwarded-for'][0] : String(h['x-forwarded-for'] || '');
    const first = rawXff.split(',')[0];
    return String(first || h['x-real-ip'] || (req.socket && req.socket.remoteAddress) || '').trim();
};

// 简单 UA 解析：不引第三方依赖，覆盖手机常用浏览器
const parseUA = (ua) => {
    const s = String(ua || '');
    const lower = s.toLowerCase();
    let osName = '未知系统';
    if (/harmonyos/.test(lower)) osName = 'HarmonyOS';
    else if (/android/.test(lower)) {
        const m = s.match(/Android\s+([\d.]+)/i);
        osName = 'Android' + (m ? ' ' + m[1] : '');
    } else if (/iphone|ipad|ipod/.test(lower)) osName = 'iOS';
    else if (/windows/.test(lower)) osName = 'Windows';
    else if (/mac os x|macintosh/.test(lower)) osName = 'macOS';
    else if (/linux/.test(lower)) osName = 'Linux';

    let browser = '未知浏览器';
    let m;
    if ((m = s.match(/Via\/([\d.]+)/i))) browser = 'Via ' + m[1];
    else if ((m = s.match(/Quark\/([\d.]+)/i))) browser = '夸克 ' + m[1];
    else if ((m = s.match(/MicroMessenger\/([\d.]+)/i))) browser = '微信 ' + m[1];
    else if ((m = s.match(/QQBrowser\/([\d.]+)/i))) browser = 'QQ浏览器 ' + m[1];
    else if ((m = s.match(/Edg(?:e|A|iOS)?\/([\d.]+)/i))) browser = 'Edge ' + m[1];
    else if ((m = s.match(/MiuiBrowser\/([\d.]+)/i))) browser = '小米浏览器 ' + m[1];
    else if ((m = s.match(/(?:Chrome|CriOS)\/([\d.]+)/i))) browser = 'Chrome ' + m[1];
    else if ((m = s.match(/(?:Firefox|FxiOS)\/([\d.]+)/i))) browser = 'Firefox ' + m[1];
    else if ((m = s.match(/Version\/([\d.]+).*Safari/i))) browser = 'Safari ' + m[1];
    else if (/safari/i.test(lower)) browser = 'Safari';

    const isTablet = /ipad|tablet/i.test(lower) && !/mobile/i.test(lower);
    const isMobile = !isTablet && /mobile|iphone|ipod|android.*mobile|windows phone/i.test(lower);
    const device = isTablet ? '平板' : (isMobile ? '手机' : '电脑');
    return {
        device: device,
        browser: browser,
        os: osName,
        mobile: device !== '电脑',
        viaBrowser: /Via\//i.test(s),
        wechat: /MicroMessenger/i.test(s)
    };
};

const cookieClientId = (req) => {
    if (!req) return '';
    if (req.feClientId) return req.feClientId;
    const raw = String((req.headers && req.headers.cookie) || '');
    const m = raw.match(/(?:^|;\s*)fe_uid=([A-Za-z0-9_-]{8,64})/);
    return m ? m[1] : '';
};

// 给每个浏览器种一个匿名访客标识（不是登录身份，只用于串起同一个人的访问痕迹）
const ensureClientId = (req, res) => {
    let id = cookieClientId(req);
    if (!id) {
        id = crypto.randomBytes(12).toString('hex');
        if (res && !res.headersSent) {
            const cookie = 'fe_uid=' + id + '; Path=/; Max-Age=31536000; SameSite=Lax';
            const prev = res.getHeader('Set-Cookie');
            res.setHeader('Set-Cookie', prev ? [].concat(prev, cookie) : cookie);
        }
    }
    req.feClientId = id;
    return id;
};

const buildOperatorMeta = (req, clientId) => {
    const meta = {
        at: bjTimeStr(Date.now()),
        type: req ? 'http' : 'system',
        ip: '',
        ua: '',
        referer: '',
        method: '',
        path: '',
        clientId: clientId || '',
        device: '',
        browser: '',
        os: '',
        mobile: false,
        server: {
            host: (() => { try { return os.hostname(); } catch (e) { return ''; } })(),
            region: process.env.VERCEL_REGION || '',
            env: process.env.VERCEL_ENV || process.env.NODE_ENV || ''
        }
    };
    if (req) {
        meta.ip = pickClientIp(req);
        meta.ua = String((req.headers && req.headers['user-agent']) || '').slice(0, 400);
        meta.referer = String((req.headers && req.headers['referer']) || '').slice(0, 400);
        meta.method = req.method || '';
        meta.path = String(req.originalUrl || req.url || '').slice(0, 400);
        meta.clientId = clientId || cookieClientId(req);
        const parsed = parseUA(meta.ua);
        meta.device = parsed.device;
        meta.browser = parsed.browser;
        meta.os = parsed.os;
        meta.mobile = parsed.mobile;
        meta.viaBrowser = parsed.viaBrowser;
        meta.wechat = parsed.wechat;
    }
    return meta;
};

const writeLog = async (actionType, location, summary, data, opts) => {
    try {
        const options = opts || {};
        const timeStr = options.timeStr || bjTimeStr();
        const key = options.stableKey || ('FactoryLog:' + actionType + ':' + (location || 'GLOBAL') + ':' + timeStr + '_' + Math.floor(Math.random() * 100000));
        const record = {
            time: timeStr,
            action: actionType,
            location: location,
            summary: summary,
            operator: options.operator || buildOperatorMeta(null),
            data: data
        };
        await redis.set(key, JSON.stringify(record), { ex: options.ttl || LOG_TTL_SECONDS });
        return key;
    } catch (e) {
        console.warn('   [审计日志] 写入失败：' + e.message);
        return null;
    }
};

// 页面清单（只记录真正的页面访问，静态资源/接口不记）
const PAGES = {
    '/': { key: 'home', title: '首页' },
    '/index.html': { key: 'home', title: '首页' },
    '/FactoryEntry/Report/debug.html': { key: 'debug', title: '报备调试' },
    '/FactoryEntry/Report/auto.html': { key: 'auto', title: '自动续期' },
    '/FactoryEntry/Query/visitor.html': { key: 'visitor', title: '访客通' },
    '/FactoryEntry/Log/log.html': { key: 'log', title: '日志' },
    '/FactoryEntry/Builder/builder.html': { key: 'builder', title: '录入人员' },
    '/FactoryEntry/Admin/admin.html': { key: 'admin', title: '配置管理' }
};

// 预取请求不要记成“访问”，否则手机端后台预取会把所有页面都刷一遍访问记录
const isPrefetchRequest = (req) => {
    const h = (req && req.headers) || {};
    const purpose = String(h['sec-purpose'] || h['purpose'] || h['x-moz'] || h['x-purpose'] || '').toLowerCase();
    if (purpose.includes('prefetch') || purpose.includes('prerender')) return true;
    const mode = String(h['sec-fetch-mode'] || '').toLowerCase();
    if (mode && mode !== 'navigate') return true;
    const dest = String(h['sec-fetch-dest'] || '').toLowerCase();
    if (dest && dest !== 'document' && dest !== 'iframe') return true;
    return false;
};

const locTitle = (loc) => {
    if (!loc) return '全部厂区';
    try {
        const { LOC_CONFIGS } = require('../config/FactoryEntryReport');
        return (LOC_CONFIGS[loc] && LOC_CONFIGS[loc].title) || loc;
    } catch (e) { return loc; }
};

const safeNameOf = (loc, idBase64) => {
    try {
        const { LOC_CONFIGS } = require('../config/FactoryEntryReport');
        const cfg = LOC_CONFIGS[loc] || {};
        const fields = (cfg.personDb || {})[idBase64];
        if (Array.isArray(fields)) {
            const f = fields.find(x => x && x.label === '姓名');
            if (f && f.fieldData && f.fieldData.value) return String(f.fieldData.value);
        }
    } catch (e) {}
    return String(idBase64 || '未知人员');
};

const safeRecName = (loc, id) => {
    try {
        const { LOC_CONFIGS } = require('../config/FactoryEntryReport');
        const r = (((LOC_CONFIGS[loc] || {}).receptionists) || {})[id];
        if (r && r.receptionistName) return String(r.receptionistName);
    } catch (e) {}
    return String(id || '未知接待人');
};

const str = (v, max) => String(v == null ? '' : v).slice(0, max || 160);
const arr = (v) => Array.isArray(v) ? v : [];
const listPeople = (loc, ids) => arr(ids).filter(Boolean).map(id => ({ idBase64: id, name: safeNameOf(loc, id) }));
const listRecs = (loc, ids) => arr(ids).filter(Boolean).map(id => ({ id: id, name: safeRecName(loc, id) }));
const cleanPatch = (patch) => {
    const out = {};
    const allow = ['receptionistName', 'receptionistDepartment', 'receptionistPhone', 'visitReason', 'renewThreshold', 'renewDays', 'receptionistId', 'keepNormal'];
    if (patch && typeof patch === 'object') {
        allow.forEach(k => { if (patch[k] !== undefined) out[k] = patch[k]; });
    }
    return out;
};

// POST 接口 → 功能操作描述（只记录关键字段，绝不记录密码/大报文）
const ACTION_ROUTES = {
    '/FactoryEntry/Admin/api/login': (b) => ({
        feature: '登录配置管理', location: '配置管理',
        summary: '登录配置管理', detail: {}
    }),
    '/FactoryEntry/Admin/api/toggle': (b) => {
        const loc = str(b.loc, 40), id = str(b.idBase64, 200), name = safeNameOf(loc, id);
        const kind = b.kind === 'renew' ? '自动续期' : '访客通查询';
        return {
            feature: b.kind === 'renew' ? '切换自动续期' : '切换访客通查询',
            location: loc || 'ALL',
            summary: (b.enabled ? '开启' : '关闭') + '「' + name + '」的' + kind,
            detail: { loc: loc, locTitle: locTitle(loc), idBase64: id, name: name, kind: b.kind || 'query', enabled: !!b.enabled }
        };
    },
    '/FactoryEntry/Admin/api/renew/batch': (b) => {
        const loc = str(b.loc, 40);
        const people = listPeople(loc, b.idBase64s);
        const range = str(b.from, 20) + ((b.to && b.to !== b.from) ? ' ~ ' + str(b.to, 20) : '');
        return {
            feature: '选日期开单', location: loc || 'ALL', stream: true,
            summary: '选日期开单：' + locTitle(loc) + ' ' + people.length + ' 人，' + range + (b.enableRenew ? '（同时开启自动续期）' : '') + (b.recId ? '（指定接待人：' + safeRecName(loc, b.recId) + '）' : ''),
            detail: { loc: loc, locTitle: locTitle(loc), people: people, from: str(b.from, 20), to: str(b.to, 20), enableRenew: !!b.enableRenew, recId: b.recId || '', recName: b.recId ? safeRecName(loc, b.recId) : '' }
        };
    },
    '/FactoryEntry/Admin/api/person': (b) => {
        const loc = str(b.loc, 40), id = str(b.idBase64, 200), name = safeNameOf(loc, id);
        const patch = cleanPatch(b.patch);
        return {
            feature: '修改人员绑定', location: loc || 'ALL',
            summary: '修改人员绑定：' + name + '（' + locTitle(loc) + '）',
            detail: { loc: loc, idBase64: id, name: name, patch: patch }
        };
    },
    '/FactoryEntry/Admin/api/person/info': (b) => {
        const loc = str(b.loc, 40), id = str(b.idBase64, 200), name = safeNameOf(loc, id);
        return {
            feature: '查看人员档案', location: loc || 'ALL',
            summary: '查看人员完整档案：' + name + '（' + locTitle(loc) + '）',
            detail: { loc: loc, idBase64: id, name: name }
        };
    },
    '/FactoryEntry/Admin/api/person/receptionists': (b) => {
        const loc = str(b.loc, 40), id = str(b.idBase64, 200), name = safeNameOf(loc, id);
        const recs = listRecs(loc, b.receptionists);
        return {
            feature: '调整接待人', location: loc || 'ALL',
            summary: '调整「' + name + '」的接待人 → ' + (recs.length ? recs.map(r => r.name).join('、') : '清空'),
            detail: { loc: loc, idBase64: id, name: name, receptionists: recs }
        };
    },
    '/FactoryEntry/Admin/api/person/delete': (b) => {
        const loc = str(b.loc, 40), id = str(b.idBase64, 200), name = safeNameOf(loc, id);
        return {
            feature: '删除人员', location: loc || 'ALL',
            summary: '删除人员配置：' + name + '（' + locTitle(loc) + '）',
            detail: { loc: loc, idBase64: id, name: name }
        };
    },
    '/FactoryEntry/Admin/api/receptionist/delete': (b) => {
        const loc = str(b.loc, 40), id = str(b.id, 80);
        return {
            feature: '删除接待人', location: loc || 'ALL',
            summary: '删除接待人：' + safeRecName(loc, id) + '（' + locTitle(loc) + '）',
            detail: { loc: loc, id: id, name: safeRecName(loc, id) }
        };
    },
    '/FactoryEntry/Admin/api/person/reset': (b) => {
        const loc = str(b.loc, 40), id = str(b.idBase64, 200), name = safeNameOf(loc, id);
        return {
            feature: '重置接待人绑定', location: loc || 'ALL',
            summary: '把「' + name + '」重置回大部队接待人（' + locTitle(loc) + '）',
            detail: { loc: loc, idBase64: id, name: name }
        };
    },
    '/FactoryEntry/Admin/api/person/locations/add': (b) => {
        const from = str(b.loc, 40), to = str(b.target, 40), id = str(b.idBase64, 200), name = safeNameOf(from, id);
        return {
            feature: '增加厂区配置', location: to || 'ALL',
            summary: '把「' + name + '」的人员配置从' + locTitle(from) + '复制到' + locTitle(to),
            detail: { from: from, target: to, fromTitle: locTitle(from), targetTitle: locTitle(to), idBase64: id, name: name }
        };
    },
    '/FactoryEntry/Admin/api/person/locations/remove': (b) => {
        const loc = str(b.loc, 40), id = str(b.idBase64, 200), name = safeNameOf(loc, id);
        return {
            feature: '移除厂区配置', location: loc || 'ALL',
            summary: '从' + locTitle(loc) + '移除「' + name + '」的人员配置',
            detail: { loc: loc, locTitle: locTitle(loc), idBase64: id, name: name }
        };
    },
    '/FactoryEntry/Admin/api/receptionist': (b) => {
        const loc = str(b.loc, 40), id = str(b.id, 80), patch = cleanPatch(b.patch);
        return {
            feature: '修改接待人信息', location: loc || 'ALL',
            summary: '修改接待人「' + safeRecName(loc, id) + '」的' + (Object.keys(patch).length ? Object.keys(patch).join('、') : '信息'),
            detail: { loc: loc, id: id, name: safeRecName(loc, id), patch: patch }
        };
    },
    '/FactoryEntry/Admin/api/vq/audit': (b) => ({
        feature: '访客通体检', location: str(b.loc, 40) || 'ALL',
        summary: '执行访客通体检：' + locTitle(b.loc),
        detail: { loc: str(b.loc, 40), locTitle: locTitle(b.loc) }
    }),
    '/FactoryEntry/Admin/api/vq/batch-off': (b) => {
        const loc = str(b.loc, 40); const people = listPeople(loc, b.idBase64s);
        return {
            feature: '关闭访客通', location: loc || 'ALL',
            summary: '关闭 ' + people.length + ' 人的访客通（' + locTitle(loc) + '）',
            detail: { loc: loc, locTitle: locTitle(loc), people: people }
        };
    },
    '/FactoryEntry/Builder/save': (b) => {
        const loc = str(b.loc, 40);
        const name = str((b.payload && b.payload.name) || b.name, 80) || '未命名人员';
        const recId = str(b.receptionistId, 80);
        return {
            feature: '保存人员配置', location: loc || 'ALL',
            summary: '保存人员「' + name + '」→ ' + locTitle(loc) + '，接待人 ' + (recId ? safeRecName(loc, recId) + '（' + recId + '）' : '未指定') + (b.enable === true ? '，加入自动续期' : (b.enable === false ? '，移出自动续期' : '')),
            detail: { loc: loc, locTitle: locTitle(loc), name: name, receptionistId: recId, receptionistName: recNameOrId(loc, recId), enable: b.enable, allowOverwrite: !!b.allowOverwrite, importEntry: Array.isArray(b.entry) }
        };
    },
    '/FactoryEntry/Builder/open-range': (b) => {
        const loc = str(b.loc, 40), key = str(b.key, 200), name = safeNameOf(loc, key);
        const range = str(b.from, 20) + ((b.to && b.to !== b.from) ? ' ~ ' + str(b.to, 20) : '');
        return {
            feature: '录入人员后开单', location: loc || 'ALL', stream: true,
            summary: '录入人员后开单：' + name + '（' + locTitle(loc) + '），' + range,
            detail: { loc: loc, locTitle: locTitle(loc), key: key, name: name, from: str(b.from, 20), to: str(b.to, 20) }
        };
    },
    '/FactoryEntry/Builder/save-receptionist': (b) => {
        const loc = str(b.loc, 40), recId = str(b.receptionistId, 80), patch = cleanPatch(b.patch);
        return {
            feature: '保存接待人', location: loc || 'ALL',
            summary: '保存接待人「' + ((patch.receptionistName && String(patch.receptionistName)) || safeRecName(loc, recId)) + '」→ ' + locTitle(loc),
            detail: { loc: loc, id: recId, patch: patch }
        };
    },
    '/FactoryEntry/Builder/parse-code': (b) => ({
        feature: '解析配置代码', location: '录入人员',
        summary: '解析人员配置代码（' + String((b && b.code) || '').length + ' 字符）',
        detail: { chars: String((b && b.code) || '').length }
    }),
    '/FactoryEntry/Builder/build': (b) => ({
        feature: '生成人员配置代码', location: '录入人员',
        summary: '生成人员配置代码' + (b && b.name ? '：' + str(b.name, 80) : ''),
        detail: { name: str((b && b.name) || '', 80), idType: str((b && b.idType) || '', 40), receptionistId: str((b && b.receptionistId) || '', 80) }
    }),
    '/FactoryEntry/Log/api/clear': () => ({
        feature: '清空日志', location: '日志',
        summary: '清空全部日志记录', detail: {}
    }),
    '/FactoryEntry/Log/api/login': () => ({
        feature: '登录日志', location: '日志',
        summary: '登录日志控制台', detail: {}
    }),
    '/FactoryEntry/Log/api/delete': (b) => {
        const keys = arr(b.keys);
        const types = {};
        keys.forEach(k => { const t = String(k || '').split(':')[1] || '未知'; types[t] = (types[t] || 0) + 1; });
        return {
            feature: '删除日志', location: '日志',
            summary: '删除 ' + keys.length + ' 条日志记录',
            detail: { count: keys.length, types: types }
        };
    }
};

function recNameOrId(loc, id) {
    if (!id) return '';
    const n = safeRecName(loc, id);
    return n === id ? id : n;
}

// 高频、只读或已有专门日志的接口不重复记“功能操作”
const SKIP_POST = new Set([
    '/FactoryEntry/Admin/api/renew/plan',
    '/FactoryEntry/Log/api/log-plan',
    '/FactoryEntry/Log/api/log-batch',
    '/FactoryEntry/Report/generate-payload',
    '/FactoryEntry/Report/manual-send',
    '/FactoryEntry/Report/auto-renew',
    '/FactoryEntry/Builder/attach',
    '/FactoryEntry/Builder/check',
    '/FactoryEntry/Builder/face-check'
]);

const STREAM_POST = new Set([
    '/FactoryEntry/Admin/api/renew/batch',
    '/FactoryEntry/Builder/open-range'
]);

const logPageView = (req, page, clientId) => {
    const op = buildOperatorMeta(req, clientId);
    let query = {};
    try {
        const q = new URL(String(req.originalUrl || ''), 'http://local').searchParams;
        q.forEach((v, k) => { if (Object.keys(query).length < 12) query[k] = String(v).slice(0, 160); });
    } catch (e) {}
    return writeLog('页面访问', page.title, '访问了「' + page.title + '」页面', {
        feature: '页面访问',
        page: page.key,
        pageTitle: page.title,
        path: String(req.originalUrl || '').slice(0, 500),
        referer: op.referer || '',
        query: Object.keys(query).length ? query : null,
        clientId: clientId || '',
        device: op.device || '',
        browser: op.browser || '',
        os: op.os || ''
    }, { operator: op });
};

const logOperation = (req, desc, result, clientId) => {
    const op = buildOperatorMeta(req, clientId);
    const ok = result && result.ok === false ? false : true;
    let summary = String(desc.summary || desc.feature || '功能操作');
    if (ok === false) {
        const msg = result && result.msg ? String(result.msg).slice(0, 60) : '';
        summary += '（失败' + (msg ? '：' + msg : '') + '）';
    }
    return writeLog('功能操作', desc.location || 'ALL', summary, {
        feature: desc.feature || '功能操作',
        detail: desc.detail || {},
        result: result || null,
        path: op.path || '',
        clientId: clientId || '',
        device: op.device || '',
        browser: op.browser || '',
        os: op.os || ''
    }, { operator: op });
};

// Express 中间件：页面访问 + 功能操作统一记录
function middleware() {
    return function (req, res, next) {
        try {
            const method = String(req.method || '').toUpperCase();
            const path = String(req.path || String(req.originalUrl || '').split('?')[0] || '');

            if (method === 'GET' && PAGES[path]) {
                if (!isPrefetchRequest(req)) {
                    const clientId = ensureClientId(req, res);
                    logPageView(req, PAGES[path], clientId).catch(() => {});
                }
                return next();
            }

            if (method !== 'POST') return next();
            if (path.indexOf('/FactoryEntry/') !== 0) return next();
            if (SKIP_POST.has(path)) return next();

            const clientId = ensureClientId(req, res);
            const body = (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) ? req.body : {};
            const builder = ACTION_ROUTES[path];
            let desc;
            if (builder) {
                desc = builder(body, req);
            } else {
                // 兜底：未单独配置的 POST 接口也留一条痕迹（只记路径与字段名，不记值）
                desc = {
                    feature: '接口调用', location: 'ALL',
                    summary: '调用接口 ' + path,
                    detail: { path: path, keys: Object.keys(body).slice(0, 20) }
                };
            }
            if (!desc) return next();

            const finishLog = (result) => {
                try { logOperation(req, desc, result, clientId).catch(() => {}); } catch (e) {}
            };

            if (STREAM_POST.has(path) || desc.stream) {
                finishLog({ ok: true, status: 200, msg: '已发起' });
                return next();
            }

            const origJson = res.json.bind(res);
            let logged = false;
            res.json = function (payload) {
                if (!logged) {
                    logged = true;
                    try {
                        const status = res.statusCode || 200;
                        const ok = !(payload && (payload.ok === false || payload.success === false || payload.error)) && status < 400;
                        const msg = (payload && (payload.msg || payload.error)) || '';
                        finishLog({ ok: ok, status: status, msg: String(msg).slice(0, 200) });
                    } catch (e) {}
                }
                return origJson(payload);
            };
            return next();
        } catch (e) {
            return next();
        }
    };
}

module.exports = {
    redis: redis,
    LOG_TTL_SECONDS: LOG_TTL_SECONDS,
    bjTimeStr: bjTimeStr,
    pickClientIp: pickClientIp,
    parseUA: parseUA,
    buildOperatorMeta: buildOperatorMeta,
    ensureClientId: ensureClientId,
    writeLog: writeLog,
    logPageView: logPageView,
    logOperation: logOperation,
    middleware: middleware,
    PAGES: PAGES,
    isPrefetchRequest: isPrefetchRequest
};
