// 入厂报备：全部配置与数据 (人员名单 PERSON_DB / 组包模板 / 礼鼎 LiDing 解析 / 厂区配置 LOC_CONFIGS)
const fs = require('fs');
const path = require('path');
const { decode, getFormattedDate } = require('../../../lib/utils');

// 🌟 人员信息已全部迁移到数据库（Redis 键：FePerson:<厂区>:<证件号Base64>）
// 改人员请走配置管理页 /FactoryEntry/Admin/admin.html
// 数据备份：data/persondb-backup-2026-11-27.json
// 这里留空对象只是占位；运行时由 configStore.hydrate() 从库里填充
const PERSON_DB = {};


const FORM_BASE = [
    { "componentName": "SerialNumberField", "fieldId": "serialNumberField_lxn9o9dx", "label": "单号信息", "fieldData": {} },
    { "componentName": "TextField", "fieldId": "textField_lxn9o9e0", "label": "申请类型", "fieldData": { "value": "一般访客" } },
    { "componentName": "TextField", "fieldId": "textField_ly2ugh3m", "label": "申请人ID", "fieldData": { "value": "17614625112" } },
    { "componentName": "TextField", "fieldId": "textField_lydnpzas", "label": "地区代码", "fieldData": { "value": "QHD" } },
    { "componentName": "TextField", "fieldId": "textField_ly3uw4as", "label": "法人代码", "fieldData": { "value": "1070" } },
    { "componentName": "TextField", "fieldId": "textField_ly3uw4ar", "label": "园区代码", "fieldData": { "value": "QA" } },
    { "componentName": "TextField", "fieldId": "textField_m2lk8mr2", "label": "供应商code", "fieldData": { "value": "" } },
    { "componentName": "RadioField", "fieldId": "radioField_m4g9sf7c", "label": "是否外籍", "fieldData": { "value": "否", "text": "否" }, "options": [{ "defaultChecked": true, "syncLabelValue": true, "__sid": "item_m4g9skpu", "text": "否", "__sid__": "serial_m4g9skpu", "value": "否", "sid": "serial_m4g9skpu" }] },
    { "componentName": "SelectField", "fieldId": "selectField_ly3o95xh", "label": "到访园区", "fieldData": { "value": "秦皇岛园区", "text": "秦皇岛园区" }, "options": [{ "value": "秦皇岛园区", "text": "秦皇岛园区" }] },
    { "componentName": "SelectField", "fieldId": "selectField_ly3o95xf", "label": "到访公司", "fieldData": { "value": "宏启胜精密电子(秦皇岛)有限公司", "text": "宏启胜精密电子(秦皇岛)有限公司" }, "options": [{ "value": "宏启胜精密电子(秦皇岛)有限公司", "text": "宏启胜精密电子(秦皇岛)有限公司" }] },
    { "componentName": "SelectField", "fieldId": "selectField_lxn9o9eb", "label": "身份类型", "fieldData": { "value": "生产服务（厂商）", "text": "生产服务（厂商）" }, "options": [{ "value": "生产服务（厂商）", "text": "生产服务（厂商）" }] },
    { "componentName": "SelectField", "fieldId": "selectField_lxn9o9ed", "label": "服务性质/到访事由", "fieldData": { "value": "设备维护", "text": "设备维护" }, "options": [{ "value": "设备维护", "text": "设备维护" }] },
    { "componentName": "SelectField", "fieldId": "selectField_lxn9o9ei", "label": "到访区域", "fieldData": { "value": "进入制造现场", "text": "进入车间/管制区域" }, "options": [{ "defaultChecked": false, "syncLabelValue": false, "__sid": "item_m56iixss", "text": "进入车间/管制区域", "__sid__": "serial_m56iixsp", "value": "进入制造现场", "sid": "serial_khe7yak4","status":"active"}] },
    { "componentName": "TextareaField", "fieldId": "textareaField_lxn9o9eg", "label": "服务/事由描述", "fieldData": { "value": "M6/M1电测设备维护与保养/治具维修" } },
    // {"componentName":"SelectField","fieldId":"selectField_lxn9o9em","label":"所属公司","fieldData":{"value":"VCN01135(昆山友景电路板测试有限公司)"},"options":[]},
    { "componentName": "TextField", "fieldId": "textField_lxn9o9gc", "label": "所属公司/单位名称", "fieldData": { "value": "VCN01135(昆山友景电路板测试有限公司)" } },
    { "componentName": "RadioField", "fieldId": "radioField_lzs3fswt", "label": "是否为竞商？", "fieldData": { "value": "否", "text": "否" }, "options": [{ "defaultChecked": false, "syncLabelValue": true, "__sid": "item_lzs3ftx2", "text": "否", "__sid__": "serial_lzs3ftx2", "value": "否", "sid": "serial_lzs3ftx2" }] }
];

const FORM_TAIL = [
    // {"componentName":"TextField","fieldId":"textField_lxn9o9f9","label":"接待人工号","fieldData":{"value":"61990794"}},
    // {"componentName":"TextField","fieldId":"textField_lxn9o9f7","label":"接待人员","fieldData":{"value":"王晗"}},
    // {"componentName":"TextField","fieldId":"textField_lxn9o9fc","label":"接待部门","fieldData":{"value":"QA08設備五課"}},
    // {"componentName":"TextField","fieldId":"textField_lxn9o9fe","label":"接待人联系方式","fieldData":{"value":"17531114022"}},
    { "componentName": "TextField", "fieldId": "textField_lxn9o9f9", "label": "接待人工号", "fieldData": { "value": "62090782" } },
    { "componentName": "TextField", "fieldId": "textField_lxn9o9f7", "label": "接待人员", "fieldData": { "value": "曹斗" } },
    { "componentName": "TextField", "fieldId": "textField_lxn9o9fc", "label": "接待部门", "fieldData": { "value": "QA08設備五課" } },
    { "componentName": "TextField", "fieldId": "textField_lxn9o9fe", "label": "接待人联系方式", "fieldData": { "value": "17303358689" } },
    { "componentName": "TextField", "fieldId": "textField_m4c5a419", "label": "涉外签核", "fieldData": { "value": "61990414" } },
    { "componentName": "TextField", "fieldId": "textField_m4c5a41a", "label": "门岗保安", "fieldData": { "value": "15232353238" } }
];

const PENGDING_TEMPLATE = [];
FORM_BASE.forEach(item => PENGDING_TEMPLATE.push({ type: 'STATIC', item }));
PENGDING_TEMPLATE.push({ type: 'INJECT_TABLE' });
FORM_TAIL.slice(0, 4).forEach(item => PENGDING_TEMPLATE.push({ type: 'STATIC', item }));
PENGDING_TEMPLATE.push({
    type: 'INJECT_DATE_TS',
    template: {
        "componentName": "DateField",
        "fieldId": "dateField_lxn9o9fh",
        "label": "到访日期",
        "fieldData": { "value": 0 },
        "format": "yyyy-MM-dd"
    }
});
// 👇 🌟 新增：紧跟在时间戳后面，注入官方要求的新文本日期字段
PENGDING_TEMPLATE.push({
    type: 'INJECT_DATE_STR',
    template: {
        "componentName": "TextField",
        "fieldId": "textField_mjdmoase",
        "label": "到访日期文本",
        "fieldData": { "value": "" }
    }
});
FORM_TAIL.slice(4).forEach(item => PENGDING_TEMPLATE.push({ type: 'STATIC', item }));

// ==========================================
// 礼鼎 LiDing 报文数据（已由 .bin 固化为 config/LiDingData.js）
// 数据源本体与抓包原文逐字节一致，不再依赖 QA01_request_body.bin
// ==========================================
const { LIDING_TEMPLATE_JSON, LIDING_URL_PARAMS } = require('./LiDingData');

let LIDING_PERSON_DB = {};
let LIDING_ORIGINAL_ORDER = {}; // 记录模板中的原生人物顺序（决定拼包时的排序）

try {
    LIDING_TEMPLATE_JSON.forEach(item => {
        if (item.componentName === 'TableField' && item.label && item.label.includes('人员')) {
            const peopleArrays = item.fieldData.value;
            peopleArrays.forEach((personArr, index) => {
                const idField = personArr.find(f => String(f.label).includes('证件号码'));
                if (idField && idField.fieldData && idField.fieldData.value) {
                    const rawIdStr = String(idField.fieldData.value);
                    const base64Id = Buffer.from(rawIdStr).toString('base64');
                    LIDING_PERSON_DB[base64Id] = personArr;
                    LIDING_ORIGINAL_ORDER[base64Id] = index; // 【关键】锁死原生顺序
                }
            });
        }
    });
    console.log(`✅ 礼鼎模板加载成功，提取 ${Object.keys(LIDING_PERSON_DB).length} 个人员原生配置`);
} catch (e) {
    console.error("❌ 礼鼎模板解析失败:", e.message);
}

// 厂区配置 (PengDing = 鹏鼎，LiDing = 礼鼎)
const LOC_CONFIGS = {
    'PengDing': {   // 鹏鼎
        // 鹏鼎(PengDing) 的门禁阈值
        renewThreshold: 2,
        renewDays: 7,
        title: "鹏鼎 厂区",
        enabled: true,

        // 👇 鹏鼎(PengDing) 账号身份凭证 (原封不动)
        csrf_token: "e7daa879-7b83-40f7-8335-1a262747f2c9",
        cookie: "tianshu_corp_user=ding2b4c83bec54a29c6f2c783f7214b6d69_FREEUSER; tianshu_csrf_token=e7daa879-7b83-40f7-8335-1a262747f2c9; c_csrf=e7daa879-7b83-40f7-8335-1a262747f2c9; cookie_visitor_id=zfGITZnn; cna=QhOGIdjbQ3ABASQOBEFsQ0YG; xlly_s=1; tianshu_app_type=APP_GRVPTEOQ6D4B7FLZFYNJ; JSESSIONID=BF2C6304A367F22183E99C3E5B5181C4; tfstk=gOZxf6D0ah_YmbR2H5blSie9vWyOMa2qeSyBjfcD57F8iJ8615qgycFzMIcmSS4-67N-GjmfQ1Fun54imlewXAw__tlG3a243co1t6qOx-yqEsPFbo36NgwrKxT1rqiRmR_At6jhqZ9SXsC3nq6jmbMZNxMXlE6-VAH6fcgjG36-CAAX5jN_FThrQAOXfhG5VAkB5ci_186-QbGsfqN_FTHZNf91kGhG5b-Tu6E2PQTVe3t72x3x1HG9XDqyxFGLhbtMyWMxkt2jwht_4PdnXxc1VBhaV5nIku6MWXnrwAHYDOYE_yDTCvnBhny8G7ZKRufyjfsyqkqd5-AnU0LfeTLw7qMrh42tpxCQDiM-tTfH7FuY8YhheTLw7qMreXXrUF8Zky5..; isg=BJCQbJGPzSIDPJDoHxPbfgneatziWXSjkwUE44pgG-BuxflvPmhTMY7zmMuAWSx7",
        // 🔪 新增：明确 鹏鼎 大部队的常规接待人 (用于精准过滤普通组记录)
        normalReceptionistId: "62090782", // 曹斗的工号
        query: {
            visitorIdNos: [
                "MTMwMzIzMTk4NjAyMjgwODFY",  //康
                "MTMwMzIyMTk4ODA2MjQyMDE4", //张
                "MjMwMjMwMjAwMzAxMDEyMTM1", //孙
                "MTMxMTIxMTk4OTAxMDU1MDEx",  //王
                // "NDEwNDIzMTk4OTA3MjIxNTMw", //田
                // "NDMyOTAxMTk4MjExMDUyMDE2", //兰（凌嘉）
                // "NDEwOTIzMTk4ODA3MTkxMDFY", //卞（凌嘉）
                // "MDMwNzE3Njg", //贾
                "MTMwNDI1MTk4OTA4MjkwMzE0", //姜
                // "MTAyNDE5NDY=", //林
                // "MDczOTM0Njc=", //陈
                // "NDIyMzI2MTk5NTA0Mjg2NDEx", // 窦
                // "NDEyNzIzMTk4NTA5MjIwODNY",  // 顾
                // "NTExNTI1MTk5MzA1MTAxNjE5",  // 👇 新增：周杰
                // 👇 🌟 2026-05-29 新增：理德 4 人大部队
                // "VE0xNjczNTg5",              // 伊藤太一
                // "VFMwNjkzODk0",              // 松岡 伸治
                // "MzMwNzI3MTk4MjEwMjkxNjQ1",  // 朱华芳
                // "MjEwMTEyMTk4MzA3MDQwMjMx",   // 贺建菲
                // "MzMwNjAyMTk5ODEwMjkyNTEy",   // 👇 🌟 2026-06-01 新增：樊莹烽
                // "NDIxMjIyMTk5MDAzMTQwMTEz",  // 👇 🌟 2026-07-13 新增：王報平
                // "NDExMzI0MjAwMzEyMjUyNDFY", //韩于克
                "MjMxMTgxMTk5NTA0MjAxNTE4", //张春岩
                "MjMxMTgxMTk5NjA5MTgxODMy", //常健
                "NDEwMjI0MjAwNDExMDUyMzEw",  //梁蕴
                "MzMwNDgyMTk5MzA3MDUyNDMy",  //殷光耀
                "MzMwNDgyMTk5NDA0MTcyNzE5",  //李超
                "MTMwMzIzMTk5MDAzMDc2NDE2", // 张江宽
                "MTMwMzIzMTk5ODAyMjY1NjE5", // 张鹏
                "NDEzMDI2MTk4ODEyMDUzMzUx", // 赵正华
                "MTMwMzIzMTk5MjEyMTY2NDM0",  // 张江路
                // "MzAyNDE4OTA=", // 陈柏宏
                // "MDk3NTg1NDc=", // 林政纬
            ],
            regPerson: "17614625112",
            acToken: "E5EF067A42A792436902EB275DCCA379812FF4A4A8A756BE0A1659704557309F",
            queryUrl: "https://dingtalk.avaryholding.com:8443/dingplus/visitorConnector/visitorStatus"
        },
        personDb: PERSON_DB,

        // 🌟 1. 接待人信息库与统一规则（“剩几天开几天”统一在此配置）
        receptionists: {},
        // 🌟 上面的接待人信息库已迁移到数据库（Redis 键：FeRec:<厂区>:<工号>）
        // 新增/修改请走配置管理页 /FactoryEntry/Admin/admin.html，不要再往这里加
        // 数据备份：data/config-backup-2026-11-27.json,

        // 🌟 2. 人员专属绑定（每个人仅需指定跟谁，以及是否保留大部队双开）
        customReceptionists: {},
        // 🌟 人员「由谁接」已迁移到数据库（Redis 键：FeBind:<厂区>:<证件号Base64>）
        // 新增/修改请走配置管理页（每人可挂多个接待人），不要再往这里加
        // 数据备份：data/config-backup-2026-11-27.json,
        // 鹏鼎(PengDing) 的独立老组包逻辑 (已加入指定接待人合并支持)
        buildPayload: (idsBase64, targetTs, locConfig, customConfig = null) => {
            const tableRows = idsBase64.map(id => locConfig.personDb[id]).filter(Boolean);
            const finalForm = [];

            // 👇 获取 YYYY-MM-DD 格式的字符串，供新字段使用
            const dateStr = new Date(targetTs + 28800000).toISOString().split('T')[0];

            PENGDING_TEMPLATE.forEach(block => {
                if (block.type === 'STATIC') {
                    // 修复：必须进行深拷贝，否则会污染内存里的全局模板
                    finalForm.push(JSON.parse(JSON.stringify(block.item)));
                } else if (block.type === 'INJECT_TABLE') {
                    finalForm.push({
                        "componentName": "TableField", "fieldId": "tableField_lxv44os5",
                        "label": "人员信息", "fieldData": { "value": tableRows }, "listNum": 50
                    });
                } else if (block.type === 'INJECT_DATE_TS') {
                    finalForm.push({ ...block.template, fieldData: { value: targetTs } });
                } else if (block.type === 'INJECT_DATE_STR') {
                    // 👇 🌟 将格式化好的字符串注入新字段
                    finalForm.push({ ...block.template, fieldData: { value: dateStr } });
                }
            });

            // 👇 【新增】如果传入了指定接待人配置，拦截并覆写 鹏鼎(PengDing) 的外层表单参数
            if (customConfig) {
                finalForm.forEach(item => {
                    if (item.label && String(item.label).includes('接待人工号') && customConfig.receptionistId) item.fieldData.value = customConfig.receptionistId;
                    else if (item.label && String(item.label).includes('接待人员') && customConfig.receptionistName) item.fieldData.value = customConfig.receptionistName;
                    else if (item.label && String(item.label).includes('接待部门') && customConfig.receptionDepartment) item.fieldData.value = customConfig.receptionDepartment;
                    else if (item.label && String(item.label).includes('接待人联系方式') && customConfig.receptionistPhone) item.fieldData.value = customConfig.receptionistPhone;
                    else if (item.label && String(item.label).includes('服务/事由描述') && customConfig.visitReason) item.fieldData.value = customConfig.visitReason;
                });
            }

            const jsonStr = JSON.stringify(finalForm, null, 2);
            // 👇 强制绑定该账号独有的 Token
            const _token = locConfig.csrf_token || 'e7daa879-7b83-40f7-8335-1a262747f2c9';
            const fullPostBody = `_csrf_token=${_token}&formUuid=FORM-2768FF7B2C0D4A0AB692FD28DBA09FD57IHQ&appType=APP_GRVPTEOQ6D4B7FLZFYNJ&value=${encodeURIComponent(JSON.stringify(finalForm))}&_schemaVersion=761`;
            return { jsonStr, fullPostBody };
        }
    },
    'LiDing': {   // 礼鼎
        title: "礼鼎 厂区",
        // 礼鼎(LiDing) 的门禁阈值
        renewThreshold: 2,
        renewDays: 7,
        enabled: true,

        // 👇【修复点】独立账号配置，解决 API 报错
        csrf_token: "5581e41f-8c38-48d4-bea4-20d1f96af4db",
        cookie: "tianshu_corp_user=ding2b4c83bec54a29c6f2c783f7214b6d69_FREEUSER; tianshu_csrf_token=5581e41f-8c38-48d4-bea4-20d1f96af4db; c_csrf=5581e41f-8c38-48d4-bea4-20d1f96af4db; cookie_visitor_id=o5TLBWJ6; cna=KDksIgUMMBsCARuACb+fM//A; xlly_s=1; tianshu_app_type=APP_GRVPTEOQ6D4B7FLZFYNJ; JSESSIONID=5BF894CE5AFD8107A9C6124F8753BEB5; tfstk=gTlIf86UsykasoYp2M8NcrQKR6PevFR2Vaa-o4CFyWFpNgUbJ7orypYWNqngzWuJx0G7XcqKUDRHw8ijx0wk-ur8V0u-LFR2g203Z7nW0IRVHeDw8DaRwzLR6yzk7ypCdudzZ7K2bO58KINoAceYPk395zzz2un8eVCT-lU827n8XRUYuMF8w0L_6zzlJwUdwPBT8lE8w7n-WFauXyF8w0395zv_rtaGPouBPqRW4aBBtvE1w_h_5nNKRi1Lo34UdogUuOXi1i2QD2E1aHjKKrrQkjKNKrwIJjNE_HpZRlHKwWlpb_ijfxFswR7JVyHKlj2mwhsr4srb5yX5EkC75o865TXlaj5nMewO5_eLSPzw5F6rtJUg5o865TXupP4i3FT1UXf..; isg=BOzsBAulqRjsL70mvTB0y-TYtsgepZBPSDBScUYpsid4UGNbQrR-3bOndF_PIcin",

        // 🌟 礼鼎接待人信息库（与鹏鼎各自独立，两厂区互不影响）
        // 原值逐个取自报文模板，未经臆造：工号/姓名/部门/电话/事由
        // 现状：礼鼎 31 人共用「孔寻出」这一位接待人
        // 要让规则只对这位接待人生效，把人员的证件号绑到 customReceptionists 即可；
        // 不绑定则全厂区统一走上面的 renewThreshold / renewDays
        receptionists: {},
        // 🌟 上面的接待人信息库已迁移到数据库（Redis 键：FeRec:<厂区>:<工号>）
        // 新增/修改请走配置管理页 /FactoryEntry/Admin/admin.html，不要再往这里加
        // 数据备份：data/config-backup-2026-11-27.json,

        // 🔪 新增：明确 礼鼎 大部队的常规接待人 (用于精准过滤普通组记录)
        // normalReceptionistId: "61990794", // 王晗的工号

        // 礼鼎(LiDing) 全局通用接待人配置 (未指定专属接待人的人员将默认使用这个)
        // receptionistId: "82100751",    // 工号
        // receptionistName: "张宏敏",       // 姓名
        // receptionDepartment:"P2電測檢驗組",  //接待部门
        // receptionistPhone:"18733454885",  //接待人联系方式
        // visitReason: "治具调试",     // 事由描述

        // 【新增功能】：支持在这里配置专属的接待人信息
        customReceptionists: {},
        // 🌟 人员「由谁接」已迁移到数据库（Redis 键：FeBind:<厂区>:<证件号Base64>）
        // 新增/修改请走配置管理页（每人可挂多个接待人），不要再往这里加
        // 数据备份：data/config-backup-2026-11-27.json,

        query: {
            visitorIdNos: [
                // "MTMwMzIzMTk5MjEyMTY2NDM0",  //张江路
                // "MTMwMzIzMTk5ODA2MTQxMDU4", //刘宏飞
                // "MTMwMzIzMTk5MDAzMDc2NDE2", //张江宽
                // "MTMwMzIzMTk4OTA5MDQ2NDEx", //付海超
                "MDU4NDMzNDg=", //张道玄
                // "MTIwNDUxOTI=", //张乃文
                // "SzEzOTMxMihBKQ==", //陈毅鸿
                "NDMxMjIyMTk5NzEyMDUzMzEz", //向林  
                "NTIyNzMxMjAwMDAxMTAzNjEx", //王煊廷
                // "MTMwMzIxMjAwMjA0MTY2MjE4", //邵相辉 
                "NDUwMjIxMTk4OTA0MDUyNDNY", //曾静 
                // "NDIxMTgxMTk5MDAxMTc2MzFY", //余新旺 
                // "NDQwOTgyMTk5NzEwMDgyNTk3", //周勇驰 
                // "NDExNTI0MjAwNTEyMTA3NjU2", //杨瑞 
                // "MDg5NjQ3MzI=", //赖彦翔 
                // "MDYyNDg5MDE=", //马可为
                "WjkwOTQwMSg3KQ==", //冼延浩 (新)
                "NDQxNDgxMTk4ODAzMTYwODky", //张远彬 (新)
                // "MDcyMjg1Nzc=", //朱会民 (新)
                // "NTMyNDY5ODc0" //Denis Gerassimenko
                // "NDIyMzI2MTk5NTA0Mjg2NDEx", //竇桂陽
                // "MTMwMzIzMjAwMzEyMDc1NjE1",  //周家豪
                // "MTE2ODkyOTE="   // 👇 🌟新增：张建成
                "MTMwNjM0MTk5OTEyMjAwMDEw",  // 张鑫达
                // "MTMwMzIxMTk5NjExMDk5MDM3",  // 董建岐
                // "NDQwMTgxMTk5ODA4MTczMDE2",   // 梁梓杰
                // "MTMwMzIzMjAwNDA5MTc1NjEy",   // 杜卫华
                // "MjExNDAyMTk5MTAzMjkxODEy",    // 王石磊
                "MTMwNTI5MjAwMTA4MjU0OTE0",   //贾宇浩
                "MTMwNTM0MjAwMzA1MDgwNzE1"    // 郑子奇
            ],
            regPerson: "15032325162",
            acToken: "53F44A99C6D8AADE22942CD9E1D803E8812FF4A4A8A756BE0A1659704557309F",
            queryUrl: "https://dingtalk.avaryholding.com:8443/dingplus/visitorConnector/visitorStatus"
        },
        personDb: LIDING_PERSON_DB,

        // 礼鼎(LiDing) 专有完美克隆组包逻辑 (加入了独立接待人支持)
        buildPayload: (idsBase64, targetTs, locConfig, customConfig = null) => {
            if (!LIDING_TEMPLATE_JSON || !LIDING_URL_PARAMS) throw new Error("礼鼎(LiDing) 模板未成功加载，无法生成合法报文！");

            const dateStr = getFormattedDate(targetTs);

            // 1. 严格排序
            const sortedIds = [...idsBase64].sort((a, b) => {
                const indexA = LIDING_ORIGINAL_ORDER[a] ?? 999;
                const indexB = LIDING_ORIGINAL_ORDER[b] ?? 999;
                return indexA - indexB;
            });
            const finalTable = sortedIds.map(id => locConfig.personDb[id]).filter(Boolean);

            // 2. 深度克隆抓包来的原生 JSON 树
            const finalForm = JSON.parse(JSON.stringify(LIDING_TEMPLATE_JSON));

            // 获取要注入的接待人信息：优先使用传入的指定配置(customConfig)，若无则降级使用全厂区通用配置
            const recId = customConfig ? customConfig.receptionistId : locConfig.receptionistId;
            const recName = customConfig ? customConfig.receptionistName : locConfig.receptionistName;
            const recDept = customConfig ? customConfig.receptionDepartment : locConfig.receptionDepartment;
            const recPhone = customConfig ? customConfig.receptionistPhone : locConfig.receptionistPhone;
            const vReason = customConfig ? customConfig.visitReason : locConfig.visitReason;

            // 3. 精准注入更新的数据
            finalForm.forEach(item => {
                if (item.componentName === 'TableField' && item.label && item.label.includes('人员')) {
                    item.fieldData.value = finalTable;
                } else if (item.componentName === 'DateField' && String(item.label).includes('日期')) {
                    item.fieldData.value = targetTs;
                } else if (item.componentName === 'TextField' && String(item.label).includes('日期')) {
                    item.fieldData.value = dateStr;
                }
                // 拦截并替换 礼鼎(LiDing) 的接待人信息
                else if (item.label && String(item.label).includes('接待人工号') && recId) {
                    item.fieldData.value = recId;
                } else if (item.label && String(item.label).includes('接待人员') && recName) {
                    item.fieldData.value = recName;
                } else if (item.label && String(item.label).includes('服务/事由描述') && vReason) {
                    item.fieldData.value = vReason;
                } else if (item.label && String(item.label).includes('接待部门') && recDept) {
                    item.fieldData.value = recDept;
                } else if (item.label && String(item.label).includes('接待人联系方式') && recPhone) {
                    item.fieldData.value = recPhone;
                }
            });

            // 4. 重建 URL Encoded 发包主体
            const parts = [];
            for (const [key, val] of LIDING_URL_PARAMS.entries()) {
                if (key === 'value') {
                    parts.push(`${key}=${encodeURIComponent(JSON.stringify(finalForm)).replace(/%20/g, '+')}`);
                } else if (key === '_csrf_token' && locConfig.csrf_token) {
                    // 👇 强制覆盖为本账号对应的 Token
                    parts.push(`${key}=${encodeURIComponent(locConfig.csrf_token)}`);
                } else {
                    parts.push(`${key}=${encodeURIComponent(val)}`);
                }
            }

            return {
                jsonStr: JSON.stringify(finalForm, null, 2),
                fullPostBody: parts.join('&')
            };
        }
    }
};

module.exports = { LOC_CONFIGS, PERSON_DB, FORM_BASE, FORM_TAIL, PENGDING_TEMPLATE, LIDING_PERSON_DB, LIDING_ORIGINAL_ORDER, LIDING_TEMPLATE_JSON, LIDING_URL_PARAMS };
