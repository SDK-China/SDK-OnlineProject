// 后端业务逻辑 (状态查询 / 熔断 / 计划计算 / 发包)
const axios = require('axios');
const { decode, delay, getBeijingDayId, getFormattedDate } = require('../../../lib/utils');

// --- 基础请求头 (移除了强绑定的 Cookie，改为动态传入) ---
const GLOBAL_HEADERS = {
    "Host": "iw68lh.aliwork.com",
    "content-type": "application/x-www-form-urlencoded",
    "sec-ch-ua-platform": "\"Android\"",
    "sec-ch-ua": "\"Chromium\";v=\"142\", \"Android WebView\";v=\"142\", \"Not_A Brand\";v=\"99\"",
    "sec-ch-ua-mobile": "?1",
    "x-requested-with": "XMLHttpRequest",
    "user-agent": "Mozilla/5.0 (Linux; Android 16; PJZ110 Build/BP2A.250605.015) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.7444.102 Mobile Safari/537.36",
    "accept": "application/json, text/json",
    "bx-v": "2.5.11",
    "origin": "https://iw68lh.aliwork.com",
    "sec-fetch-site": "same-origin",
    "sec-fetch-mode": "cors",
    "sec-fetch-dest": "empty",
    "referer": "https://iw68lh.aliwork.com/o/fk_ybfk?account=17614625112&company=%E5%AE%8F%E5%90%AF%E8%83%9C%E7%B2%BE%E5%AF%86%E7%94%B5%E5%AD%90(%E7%A7%A6%E7%9A%87%E5%B2%9B)%E6%9C%89%E9%99%90%E5%85%AC%E5%8F%B8&part=%E7%A7%A6%E7%9A%87%E5%B2%9B%E5%9B%AD%E5%8C%BA&applyType=%E4%B8%80%E8%88%AC%E8%AE%BF%E5%AE%A2",
    "accept-encoding": "gzip, deflate, br, zstd",
    "accept-language": "zh-CN,zh;q=0.9,en-US;q=0.8,en;q=0.7"
};

// --- 后端 API 逻辑 ---

const checkSingleStatus = async (id, queryConfig) => {
    const idMask = id.substring(0, 4) + "****" + id.substring(id.length - 4);
    let result = { id, success: false, hasData: false, records: [] };

    try {
        const res = await axios.post(queryConfig.queryUrl, {
            visitorIdNo: id,
            regPerson: queryConfig.regPerson,
            acToken: queryConfig.acToken
        });

        if (res.data && res.data.code === 200) {
            result.success = true;
            if (res.data.data && Array.isArray(res.data.data)) {
                result.records = res.data.data;
                if (result.records.length > 0) result.hasData = true;
            }
        } else {
            const errCode = res.data ? res.data.code : 'UNKNOWN';
            console.error(`   [${idMask}] API错误: Code ${errCode}`);
        }
    } catch (e) {
        console.error(`   [${idMask}] 网络/请求出错: ${e.message}`);
    }
    return result;
};

// 逐个查询的节奏：「报备调试 / 自动续期」和「配置管理·访客通体检」共用这一份
//   —— 两个入口查的是同一条接口，间隔必须一致，否则一边快一边慢
const STATUS_QUERY_INTERVAL_MS = 80;

const getAllStatuses = async (queryConfig) => {
    const statusMap = {};
    const decodedIds = queryConfig.visitorIdNos.map(id => decode(id));

    const promises = [];
    for (const id of decodedIds) {
        promises.push(checkSingleStatus(id, queryConfig));
        await delay(STATUS_QUERY_INTERVAL_MS);
    }

    const results = await Promise.all(promises);
    const stats = { total: decodedIds.length, success: 0, error: 0, hasData: 0, noData: 0 };

    results.forEach(r => {
        statusMap[r.id] = r.records || [];
        if (r.success) {
            stats.success++;
            if (r.hasData) stats.hasData++;
            else stats.noData++;
        } else {
            stats.error++;
        }
    });
    return { statusMap, stats };
};

// 🌟 严谨铁壁熔断机制
// 🌟 魔鬼级“一触即死”铁壁熔断机制 (宁可错杀，绝不放过)
const checkSafeToRun = (stats) => {
    // 1. 只要有 1 个人查询失败（网络崩溃、Token失效等），全员连坐锁死！(原有机制保留)
    if (stats.error > 0) {
        return { safe: false, reason: `【连坐熔断】请求报错或Cookie失效 (共失败 ${stats.error} 人)` };
    }

    // 2. 无配置人员，直接跳过
    if (stats.total === 0) {
        return { safe: false, reason: "配置名单为空，无需运行" };
    }

    // 3. 🔪 新增的魔鬼限制：只要有 1 个人查不到记录（没有时间），立刻全部锁死！
    if (stats.noData > 0) {
        return { safe: false, reason: `【连坐熔断】发现 ${stats.noData} 人没有任何历史入厂记录/时间！已触发一票否决，全厂区停止自动续期！` };
    }

    // 如果能活到这里，说明所有人既没有报错，又都有历史记录，安全放行！
    return { safe: true, reason: "状态完美正常" };
};

// 👇 传入了 locConfig 以提取它对应的专属 Cookie
const submitApplication = async (reqTask, locConfig) => {
    const { targetDate, people, encodedBody } = reqTask;

    // 👇 组装带有该厂区专属身份校验的请求头
    const reqHeaders = { ...GLOBAL_HEADERS };
    if (locConfig.cookie) {
        reqHeaders.cookie = locConfig.cookie;
    }

    try {
        const url = "https://iw68lh.aliwork.com/o/HW9663A19D6M1QDL6D7GNAO1L2ZC2NBXQHOXL3?_api=nattyFetch&_mock=false&_stamp=" + Date.now();
        const res = await axios.post(url, encodedBody, { headers: reqHeaders });

        if (res.data && res.data.success === true) {
            const formInstId = res.data.content ? res.data.content.formInstId : "未知ID";
            return { success: true, date: targetDate, names: people, id: formInstId };
        } else {
            // 👇 BUG终结者：极度详细的错误日志
            const errorMsg = JSON.stringify(res.data);
            return { success: false, date: targetDate, names: people, msg: `API拒绝请求: ${errorMsg}` };
        }
    } catch (e) {
        return { success: false, date: targetDate, names: people, msg: `网络或代码崩溃: ${e.message}` };
    }
};

// ==========================================
// 🌟 一个人「多开」支持：把专属接待人配置统一标准化为数组
// 兼容以下全部写法（老写法完全不变，新写法纯追加）：
//   1) 老写法（单开/双开）: { receptionistId: "61908845", keepNormal: true }
//   2) 纯追加多开:          { receptionistId: "F7049952", receptionists: ["61908845"], keepNormal: true }
//   3) 全新多开:            { receptionists: ["61908845", "F7049952"], keepNormal: true }
//   4) 极简多开:            { receptionistIds: ["61908845", "F7049952"] }
//   5) 直接数组:            [{ receptionistId: "61908845" }, "F7049952"]
//   6) 单个字符串:          "61908845"
// ==========================================
const normalizeCustomReceptionists = (rawConf) => {
    if (!rawConf) return [];

    let entries;
    if (typeof rawConf === 'string') {
        entries = [rawConf];
    } else if (Array.isArray(rawConf)) {
        entries = rawConf;
    } else {
        entries = [];
        // 老写法：单条 receptionistId 依然完整生效（连同它自己的覆盖字段）
        if (rawConf.receptionistId) entries.push(rawConf);
        // 新写法：纯追加，不破坏老内容
        if (Array.isArray(rawConf.receptionists)) entries.push(...rawConf.receptionists);
        if (Array.isArray(rawConf.receptionistIds)) entries.push(...rawConf.receptionistIds);
        if (entries.length === 0) entries.push(rawConf);
    }

    const topKeepNormal = (!Array.isArray(rawConf) && typeof rawConf === 'object' && rawConf.keepNormal !== undefined)
        ? rawConf.keepNormal
        : undefined;

    const seen = new Set();
    return entries.map(entry => {
        const item = typeof entry === 'string' ? { receptionistId: entry } : { ...(entry || {}) };
        if (!item.receptionistId && item.id) item.receptionistId = item.id;
        if (topKeepNormal !== undefined) item.keepNormal = topKeepNormal;
        if (item.keepNormal === undefined) item.keepNormal = true;
        return item;
    }).filter(item => {
        if (!item.receptionistId) return false;
        if (seen.has(item.receptionistId)) return false; // 去重，防止重复开同一个接待人
        seen.add(item.receptionistId);
        return true;
    });
};

// 把「人员 → 专属接待人」（支持多开数组）与「接待人信息池」拼合，返回可直接使用的配置数组
const resolveCustomReceptionists = (locConfig, idBase64) => {
    const rawConf = locConfig.customReceptionists && locConfig.customReceptionists[idBase64];
    return normalizeCustomReceptionists(rawConf).map(customConf => {
        const recId = customConf.receptionistId;
        const recInfo = (locConfig.receptionists && locConfig.receptionists[recId]) || {};
        return {
            ...customConf,
            receptionistName: recInfo.receptionistName || customConf.receptionistName || "专属接待人",
            receptionDepartment: recInfo.receptionDepartment || customConf.receptionDepartment,
            receptionistPhone: recInfo.receptionistPhone || customConf.receptionistPhone,
            // 事由属于接待人，人员的绑定不覆盖它
            visitReason: recInfo.visitReason || customConf.visitReason,
            // 🌟 续期规则也跟随接待人信息库（个人配置显式写了就以个人为准，可单独覆盖）
            renewThreshold: customConf.renewThreshold !== undefined ? customConf.renewThreshold : recInfo.renewThreshold,
            renewDays: customConf.renewDays !== undefined ? customConf.renewDays : recInfo.renewDays,
            keepNormal: customConf.keepNormal !== undefined ? customConf.keepNormal : true
        };
    });
};


const calculatePlan = (idStatusMap, locConfig, opts = {}) => {
    // 🌟 配置管理页的「参与续期」开关：显式停用的证件号直接跳过。
    // 不传 opts（或 disabledIds 为空）时，行为与改动前完全一致。
    const disabledIds = (opts && opts.disabledIds instanceof Set) ? opts.disabledIds : null;

    const nowMs = Date.now();
    const todayObj = new Date(nowMs + 28800000);
    todayObj.setUTCHours(0, 0, 0, 0);
    const todayStartTs = todayObj.getTime() - 28800000;
    const todayId = getBeijingDayId(nowMs);

    const virtualUsers = [];
    let globalMaxEndTs = 0;
    let minEndTs = Infinity;
    const summary = [];

    // 1. 第一遍循环：解析所有人的历史记录，填充 virtualUsers (这里就是之前被不小心删掉的部分)
    for (const [id, records] of Object.entries(idStatusMap)) {
        const idBase64 = Buffer.from(id).toString('base64');

        if (disabledIds && disabledIds.has(idBase64)) {
            console.log(`[Skip] ${idBase64} 已在配置管理中停用，本次不参与续期`);
            continue;
        }

        const personInfo = locConfig.personDb[idBase64];

        if (!personInfo) {
            console.warn(`[Warn] 找不到人员详细数据 (ID Base64: ${idBase64})，跳过。`);
            continue;
        }

        const nameField = personInfo.find(f => f.label === '姓名');
        const name = nameField && nameField.fieldData ? nameField.fieldData.value : "未知";

        // 👇 核心修复：把「个人专属接待人配置」（支持多开数组）与「全局接待人配置池」智能拼合，彻底消灭 undefined
        const customConfs = resolveCustomReceptionists(locConfig, idBase64);

        // 只要没有任何专属接待人，或任意一个专属配置标记了 keepNormal，就保留大部队轨迹
        const trackNormal = customConfs.length === 0 || customConfs.some(c => c.keepNormal !== false);
        const getMaxEnd = (filterFn) => {
            let max = 0;
            records.forEach(r => {
                // 🌟 新增判断：如果 flowStatus 是 '3' (代表已拒绝)，则直接跳过，绝对不纳入有效时间计算！
                if (String(r.flowStatus) !== '3' && filterFn(r)) {
                    const end = parseInt(r.dateEnd || r.rangeEnd);
                    if (end > max) max = end;
                }
            });
            return max;
        };

        // 处理普通轨迹：严格只认大部队统帅的记录！
        if (trackNormal) {
            const maxEndTs = getMaxEnd(r => {
                if (locConfig.normalReceptionistId) {
                    return r.rPerson === locConfig.normalReceptionistId;
                }
                // 多开时：任何一个专属接待人下的记录都不算大部队
                return !customConfs.some(c => r.rPerson === c.receptionistId);
            });
            virtualUsers.push({ idBase64, type: 'normal', maxEndTs, customConf: null, name });
        }

        // 处理专属轨迹 (一个人可以挂在多个专属接待人下 → 多开)
        customConfs.forEach(customConf => {
            const maxEndTs = getMaxEnd(r => r.rPerson === customConf.receptionistId);
            virtualUsers.push({ idBase64, type: 'custom', maxEndTs, customConf, name: name + " ⭐" });
        });
    }

    // 👇 【大部队追赶机制核心算法】 👇
    const normalUsers = virtualUsers.filter(vu => vu.type === 'normal');
    let normalMaxCurrent = Math.max(...normalUsers.map(vu => vu.maxEndTs));
    if (!isFinite(normalMaxCurrent) || normalMaxCurrent < todayStartTs - 86400000) {
        normalMaxCurrent = todayStartTs - 86400000;
    }

    const normalThreshold = locConfig.renewThreshold !== undefined ? locConfig.renewThreshold : 2;
    const normalAddDays = locConfig.renewDays !== undefined ? locConfig.renewDays : 7;
    const normalLeaderDiff = getBeijingDayId(normalMaxCurrent) - todayId;

    let normalGroupTarget = normalMaxCurrent;
    if (normalMaxCurrent === 0 || normalLeaderDiff < 0 || normalLeaderDiff <= normalThreshold) {
        normalGroupTarget = Math.max(normalMaxCurrent, todayStartTs) + (normalAddDays * 86400000);
    }
    // 👆 新增结束 👆

    // 👇 【专属接待人追赶机制核心算法（接待人维度统一规则）】 👇
    const customGroupTargets = {};
    const customGroupRules = {}; // 🌟 新增：保存每个接待人的统一规则
    const customUsers = virtualUsers.filter(vu => vu.type === 'custom');
    
    // 1. 按接待人进行分组
    const customGroups = {};
    customUsers.forEach(vu => {
        const recId = vu.customConf.receptionistId;
        if (!customGroups[recId]) customGroups[recId] = [];
        customGroups[recId].push(vu);
    });

    // 2. 遍历每个专属接待人分组，计算该组统一的规则与追赶目标
    Object.entries(customGroups).forEach(([recId, group]) => {
        let customMaxCurrent = Math.max(...group.map(vu => vu.maxEndTs));
        if (!isFinite(customMaxCurrent) || customMaxCurrent < todayStartTs - 86400000) {
            customMaxCurrent = todayStartTs - 86400000;
        }

        // 🌟 核心：以该接待人组内第一个配置了规则的人为准，提取为接待人的“全局统一规则”
        const confWithRules = group.find(vu => vu.customConf && vu.customConf.renewThreshold !== undefined) || group[0];
        const customThreshold = confWithRules.customConf.renewThreshold !== undefined ? confWithRules.customConf.renewThreshold : (locConfig.renewThreshold !== undefined ? locConfig.renewThreshold : 2);
        const customAddDays = confWithRules.customConf.renewDays !== undefined ? confWithRules.customConf.renewDays : (locConfig.renewDays !== undefined ? locConfig.renewDays : 7);
        
        // 将接待人的规则锁死，存入字典
        customGroupRules[recId] = { threshold: customThreshold, addDays: customAddDays };
        
        const customLeaderDiff = getBeijingDayId(customMaxCurrent) - todayId;

        // 使用接待人的统一规则计算整个小组的追赶目标
        let customTarget = customMaxCurrent;
        if (customMaxCurrent === 0 || customLeaderDiff < 0 || customLeaderDiff <= customThreshold) {
            customTarget = Math.max(customMaxCurrent, todayStartTs) + (customAddDays * 86400000);
        }
        
        customGroupTargets[recId] = customTarget;
    });
    // 👆 专属接待人追赶机制结束 👆

    // 2. 第二遍循环：构建界面信息，并确定每个人的个人目标边界 targetEndTs
    virtualUsers.forEach(vu => {
        let currentEndTs = vu.maxEndTs;
        if (currentEndTs < todayStartTs) currentEndTs = todayStartTs - 86400000;

        if (currentEndTs > globalMaxEndTs) globalMaxEndTs = currentEndTs;
        if (currentEndTs < minEndTs) minEndTs = currentEndTs;

        const lastDayId = getBeijingDayId(currentEndTs);
        const diff = lastDayId - todayId;

        // 👇 核心改动：强行把“剩几天、开几天”绑定到接待人统一标尺！
        let threshold, addDays;
        if (vu.type === 'normal') {
            threshold = locConfig.renewThreshold !== undefined ? locConfig.renewThreshold : 2;
            addDays = locConfig.renewDays !== undefined ? locConfig.renewDays : 7;
        } else {
            const recId = vu.customConf.receptionistId;
            // 无论被接待人自己怎么填，强制使用上面算好的“接待人组统一规则”
            threshold = customGroupRules[recId].threshold;
            addDays = customGroupRules[recId].addDays;
        }

        let statusText = `正常 (剩 ${diff} 天)`;
        let statusClass = "success";
        let needRenew = false;
        if (vu.maxEndTs === 0) {
            statusText = "无记录 (需补齐)";
            statusClass = "expired";
            needRenew = true;
        }
        else if (diff < 0) {
            statusText = `已过期 ${Math.abs(diff)} 天`;
            statusClass = "expired";
            needRenew = true;
        }
        else if (diff <= threshold) {
            statusText = `即将过期 (剩 ${diff} 天)`;
            statusClass = "warning";
            needRenew = true;
        }

        // 👇 新增：将冗长的文字剥离，改为精美的 HTML 独立徽章标签
        let customHtml = '';
        if (vu.type === 'custom') {
            customHtml = `<div style="margin-top: 6px; font-size: 0.75rem; line-height: 1.4;">
                <span style="background: #f3e8ff; color: #6b21a8; padding: 2px 6px; border-radius: 4px; border: 1px solid #e9d5ff; display: inline-block;">
                    🎯 专属接待: <b>${vu.customConf.receptionistName || '未匹配到名字(请检查配置)'}</b>
                </span><br>
                <span style="color: #64748b; margin-top:2px; display:inline-block;">
                    ⚙️ 规则: ≤${threshold}天续${addDays}天 ${vu.customConf.keepNormal ? '<span style="color:#059669; font-weight:bold;">[➕双开原始包]</span>' : ''}
                </span>
            </div>`;
        }

        const rawId = decode(vu.idBase64);
        const idMask = rawId.substring(0, 4) + "****" + rawId.substring(rawId.length - 4);

        // 该轨迹的接待人（专属用 vu 自己的；普通轨迹用大部队接待人）
        const trackRecId = (vu.type === 'custom')
            ? vu.customConf.receptionistId
            : locConfig.normalReceptionistId;
        const trackRec = (locConfig.receptionists && locConfig.receptionists[trackRecId]) || {};
        const trackRecName = trackRec.receptionistName || trackRecId || '未指定';

        summary.push({
            name: vu.name,
            idBase64: vu.idBase64,
            idMask: idMask,
            lastDate: vu.maxEndTs === 0 ? "无记录" : getFormattedDate(vu.maxEndTs),
            status: statusText,
            class: statusClass,
            // 🌟 谁在接 + 他这条轨迹的规则，供"一人一行"聚合用
            recName: trackRecName,
            ruleText: '≤' + threshold + '天续' + addDays + '天',
            trackType: vu.type,
            customHtml: customHtml
        });

        vu.currentEndTs = currentEndTs;
        const baseLineTs = Math.max(currentEndTs, todayStartTs);

        // 🎯 【强制追赶对齐机制】
        if (vu.type === 'normal') {
            vu.targetEndTs = Math.max(currentEndTs, normalGroupTarget);
        } else {
            // 从刚才算好的专属目标字典中，取出该接待人组的最高追赶目标，强制拉齐！
            const recId = vu.customConf.receptionistId;
            const customTarget = customGroupTargets[recId];
            vu.targetEndTs = Math.max(currentEndTs, customTarget);
        }
    });

    let globalTargetTs = Math.max(...virtualUsers.map(vu => vu.targetEndTs));
    if (globalTargetTs < todayStartTs || !isFinite(globalTargetTs)) globalTargetTs = todayStartTs;

    const requests = [];
    let cursorTs = Math.max(minEndTs + 86400000, todayStartTs);
    if (!isFinite(cursorTs)) cursorTs = todayStartTs;
    let dayCount = 1;

    // 3. 核心拆包：把当天需要续期的人，按指定的接待人进行全自动拼车合并
    while (cursorTs <= globalTargetTs) {
        const todaysVirtuals = virtualUsers.filter(vu => vu.currentEndTs < cursorTs && cursorTs <= vu.targetEndTs);

        if (todaysVirtuals.length > 0) {
            const normalGroup = [];
            const specialGroupsMap = {};

            todaysVirtuals.forEach(vu => {
                if (vu.type === 'normal') {
                    normalGroup.push(vu);
                } else {
                    const recId = vu.customConf.receptionistId || 'unknown';
                    if (!specialGroupsMap[recId]) specialGroupsMap[recId] = [];
                    specialGroupsMap[recId].push(vu);
                }
            });

            const pushRequest = (vuGroup, isCustom) => {
                if (vuGroup.length === 0) return;

                const idsBase64 = vuGroup.map(v => v.idBase64);
                // 去掉轨迹标记里的 ⭐，显示干净的人名
                const names = vuGroup.map(v => String(v.name).replace(/\s*⭐$/, ''));
                const customConf = isCustom ? vuGroup[0].customConf : null;

                const { jsonStr, fullPostBody } = locConfig.buildPayload(idsBase64, cursorTs, locConfig, customConf);

                // 谁的单，就写谁在前
                const recLabel = (isCustom && customConf && customConf.receptionistName)
                    ? customConf.receptionistName
                    : ((locConfig.receptionists && locConfig.receptionists[locConfig.normalReceptionistId] || {}).receptionistName || '未指定');
                const displayPeople = recLabel + '：' + names.join('、');

                requests.push({
                    ts: cursorTs,
                    dayIndex: dayCount++,
                    targetDate: getFormattedDate(cursorTs),
                    people: displayPeople,
                    rawJson: jsonStr,
                    encodedBody: fullPostBody
                });
            };

            pushRequest(normalGroup, false);

            Object.values(specialGroupsMap).forEach(sgGroup => {
                pushRequest(sgGroup, true);
            });
        }
        cursorTs += 86400000;
    }


    // 🌟 按人聚合：一个人无论挂几个接待人，实时状态里只占一行
    const personMap = new Map();
    summary.forEach(s => {
        let p = personMap.get(s.idBase64);
        if (!p) {
            p = {
                name: String(s.name || '').replace(/\s*⭐$/, ''),
                idBase64: s.idBase64,
                idMask: s.idMask,
                tracks: []
            };
            personMap.set(s.idBase64, p);
        }
        p.tracks.push({
            recName: s.recName,
            ruleText: s.ruleText,
            lastDate: s.lastDate,
            status: s.status,
            class: s.class
        });
    });
    const summaryByPerson = [...personMap.values()];

    return { summary, summaryByPerson, requests, targetDate: getFormattedDate(globalTargetTs) };
};
// ==========================================
// 🌟 [新增] 「审核中」单据零消耗提速与最少包智能整合算法
// ==========================================
const calculatePendingPlan = (idStatusMap, locConfig, opts = {}) => {
    // 同上：显式停用的人不参与待处理计划
    const disabledIds = (opts && opts.disabledIds instanceof Set) ? opts.disabledIds : null;

    const pendingItems = [];

    // 计算今天的零点时间戳 (北京时间)
    const nowMs = Date.now();
    const todayObj = new Date(nowMs + 28800000);
    todayObj.setUTCHours(0, 0, 0, 0);
    const todayStartTs = todayObj.getTime() - 28800000;

    // 1. 内存极速遍历：提取所有处于审核中 (flowStatus === '1') 的有效单据
    for (const [id, records] of Object.entries(idStatusMap)) {
        const idBase64 = Buffer.from(id).toString('base64');
        if (disabledIds && disabledIds.has(idBase64)) continue;
        const personInfo = locConfig.personDb[idBase64];
        if (!personInfo) continue;

        const nameField = personInfo.find(f => f.label === '姓名');
        const name = nameField && nameField.fieldData ? nameField.fieldData.value : "未知";
        
        // 👇 同步修复：一个人可绑定多个专属接待人（多开），这里统一标准化
        const customConfs = resolveCustomReceptionists(locConfig, idBase64);

        // 👇 🌟 屏障逻辑第一步：提前收集该人员所有“已通过”的单据
        const passedSet = new Set();
        records.forEach(r => {
            // 只要不是 1(审核中) 也不是 3(已拒绝)，我们就认为他在这天已经拥有入厂权限了
            if (String(r.flowStatus) !== '1' && String(r.flowStatus) !== '3') {
                const tTs = parseInt(r.dateEnd || r.rangeEnd || r.dateStart || r.rangeStart || 0);
                // 把“时间戳_接待人工号”作为指纹存入集合
                if (tTs) passedSet.add(`${tTs}_${r.rPerson}`);
            }
        });

        // 👇 🌟 屏障逻辑第二步：扫描审核中数据时进行指纹比对
        records.forEach(r => {
            if (String(r.flowStatus) === '1') {
                const targetTs = parseInt(r.dateEnd || r.rangeEnd || r.dateStart || r.rangeStart || 0);
                
                // 剔除无效时间，以及早于今天的历史废单
                if (!targetTs || targetTs < todayStartTs) return;

                // 🛡️ 核心防呆判断：如果同一天、同一接待人下，他已经有了通过的单据，直接当做废包无视！
                if (passedSet.has(`${targetTs}_${r.rPerson}`)) return;

                const targetDateStr = getFormattedDate(targetTs);

                // 👇 多开兼容：一条审核中记录可能命中多个专属接待人，未命中时按老规则回落
                const matchedConfs = customConfs.filter(c => r.rPerson === c.receptionistId);
                let targets;
                if (matchedConfs.length > 0) {
                    targets = matchedConfs.map(c => ({ isCustom: true, customConf: c }));
                } else {
                    // 老写法兼容：keepNormal === false 时，历史单据仍归属到专属接待人
                    const fallbackConfs = customConfs.filter(c => !c.keepNormal);
                    targets = fallbackConfs.length > 0
                        ? fallbackConfs.map(c => ({ isCustom: true, customConf: c }))
                        : [{ isCustom: false, customConf: null }];
                }

                targets.forEach(({ isCustom, customConf }) => {
                    const recId = isCustom ? customConf.receptionistId : (locConfig.normalReceptionistId || 'NORMAL');

                    pendingItems.push({
                        idBase64,
                        name: isCustom ? `${name} ⭐` : name,
                        targetTs,
                        targetDateStr,
                        isCustom,
                        customConf,
                        recId,
                        recName: isCustom ? customConf.receptionistName : "常规大部队"
                    });
                });
            }
        });
    }

    // 2. 最少包哈希合并：按 [目标日期 + 接待人] 严格聚合
    const groupsMap = {};
    pendingItems.forEach(item => {
        const groupKey = `${item.targetDateStr}___${item.recId}`;
        if (!groupsMap[groupKey]) {
            groupsMap[groupKey] = {
                targetDate: item.targetDateStr,
                targetTs: item.targetTs,
                isCustom: item.isCustom,
                customConf: item.customConf,
                recName: item.recName,
                people: []
            };
        }
        if (!groupsMap[groupKey].people.some(p => p.idBase64 === item.idBase64)) {
            groupsMap[groupKey].people.push({ idBase64: item.idBase64, name: item.name });
        }
    });

    // 3. 构建终极精简数据包
    const requests = [];
    let dayIndex = 1;
    const sortedKeys = Object.keys(groupsMap).sort((a, b) => groupsMap[a].targetTs - groupsMap[b].targetTs);

    sortedKeys.forEach(key => {
        const group = groupsMap[key];
        if (group.people.length === 0) return;

        const idsBase64 = group.people.map(p => p.idBase64);
        const names = group.people.map(p => p.name);
        const { jsonStr, fullPostBody } = locConfig.buildPayload(idsBase64, group.targetTs, locConfig, group.customConf);

        let displayPeople = names.join(", ");
        if (group.isCustom && group.customConf && group.customConf.receptionistName) {
            displayPeople += ` (🚀 审核中专单 -> 接待人: ${group.customConf.receptionistName})`;
        } else {
            displayPeople += ` (🏢 审核中大部队拼车)`;
        }

        requests.push({
            ts: group.targetTs,
            dayIndex: dayIndex++,
            targetDate: group.targetDate,
            people: displayPeople,
            rawJson: jsonStr,
            encodedBody: fullPostBody
        });
    });

    return { totalPendingCount: pendingItems.length, requests };
};

module.exports = { GLOBAL_HEADERS, STATUS_QUERY_INTERVAL_MS, checkSingleStatus, getAllStatuses, checkSafeToRun, submitApplication, calculatePlan, calculatePendingPlan, normalizeCustomReceptionists, resolveCustomReceptionists };
