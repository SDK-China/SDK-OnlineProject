// ==========================================
// 把「是否查询」名单从代码搬进 Redis
// ------------------------------------------------------------
// 迁移前：生效名单 = (代码 visitorIdNos ∪ FeEnabled) − FeDisabled
// 迁移后：生效名单 = FeEnabled（按 FeQueryOrder 保序），代码里那份清空
//
// 用法：
//   node scripts/migrate-query-to-redis.js            # 只打印计划（dry-run，默认）
//   node scripts/migrate-query-to-redis.js --apply    # 真正写入
//   node scripts/migrate-query-to-redis.js --verify   # 只校验库与期望是否一致
// 安全：--apply 前会先把迁移前状态备份到 data/query-backup-<日期>.json
// ==========================================
require('../lib/env');
const fs = require('fs');
const path = require('path');
const { LOC_CONFIGS } = require('../src/FactoryEntry/config/FactoryEntryReport');
const store = require('../src/FactoryEntry/service/ConfigStore');

const ARGS = process.argv.slice(2);
const APPLY = ARGS.includes('--apply');
const VERIFY_ONLY = ARGS.includes('--verify');

// 计算「迁移前」的实际生效名单，顺序与旧 hydrate 逻辑完全一致：
//   (代码名单 − 旧停用) 在前，旧额外启用 追加在后
const planFor = async (locKey) => {
    const cfg = LOC_CONFIGS[locKey];
    const codeList = (cfg && cfg.query && Array.isArray(cfg.query.visitorIdNos)) ? cfg.query.visitorIdNos.slice() : [];
    const off = await store.loadDisabled(locKey);
    const extra = await store.loadEnabled(locKey);
    const merged = codeList.filter(id => !off.has(id));
    for (const id of extra) if (!merged.includes(id)) merged.push(id);
    return { codeList, off: [...off], extra: [...extra], merged };
};

const main = async () => {
    const plan = {};
    for (const locKey of Object.keys(LOC_CONFIGS)) {
        const cfg = LOC_CONFIGS[locKey];
        if (!cfg || !cfg.query) continue;
        plan[locKey] = await planFor(locKey);
    }

    if (VERIFY_ONLY) {
        let bad = 0;
        for (const locKey of Object.keys(plan)) {
            const now = await store.loadQueryList(locKey);
            const want = plan[locKey].merged;
            const same = JSON.stringify(now) === JSON.stringify(want);
            console.log(locKey + ': 库=' + now.length + ' 人，期望=' + want.length + ' 人 → ' + (same ? '一致 ✅' : '不一致 ❌'));
            if (!same) {
                bad++;
                console.log('  库: ' + now.join(','));
                console.log('  望: ' + want.join(','));
            }
        }
        process.exit(bad ? 1 : 0);
    }

    console.log('=== 迁移计划 ===');
    for (const locKey of Object.keys(plan)) {
        const p = plan[locKey];
        const title = (LOC_CONFIGS[locKey].title || locKey);
        console.log('');
        console.log(title + ' (' + locKey + ')');
        console.log('  代码里 ' + p.codeList.length + ' 人 − 旧停用 ' + p.off.length + ' + 旧额外启用 ' + p.extra.length + ' → 实际生效 ' + p.merged.length + ' 人');
        console.log('  顺序: ' + p.merged.map(x => x.slice(0, 10)).join(' → '));
    }

    const stamp = new Date().toISOString().slice(0, 10);
    const bakFile = path.join(__dirname, '..', 'data', 'query-backup-' + stamp + '.json');

    if (!APPLY) {
        console.log('');
        console.log('[dry-run] 未写入任何数据。确认无误后加 --apply 执行。');
        console.log('  备份将写到: ' + bakFile);
        process.exit(0);
    }

    const backup = { at: new Date().toISOString(), plan: {} };
    for (const locKey of Object.keys(plan)) {
        backup.plan[locKey] = {
            codeList: plan[locKey].codeList,
            disabledBefore: plan[locKey].off,
            enabledBefore: plan[locKey].extra,
            effective: plan[locKey].merged
        };
    }
    fs.mkdirSync(path.dirname(bakFile), { recursive: true });
    fs.writeFileSync(bakFile, JSON.stringify(backup, null, 2), 'utf8');
    console.log('已备份迁移前状态: ' + bakFile);

    console.log('');
    for (const locKey of Object.keys(plan)) {
        const saved = await store.saveQueryList(locKey, plan[locKey].merged);
        console.log('✅ ' + locKey + ': 写入 ' + saved.length + ' 人');
    }

    console.log('');
    console.log('=== 写入后校验 ===');
    let bad = 0;
    for (const locKey of Object.keys(plan)) {
        const now = await store.loadQueryList(locKey);
        const want = plan[locKey].merged;
        const same = JSON.stringify(now) === JSON.stringify(want);
        console.log(locKey + ': 库=' + now.length + ' 人，期望=' + want.length + ' 人 → ' + (same ? '一致 ✅' : '不一致 ❌'));
        if (!same) { bad++; console.log('  库: ' + now.join(',')); console.log('  望: ' + want.join(',')); }
    }
    process.exit(bad ? 1 : 0);
};

main().catch(e => { console.error('失败:', e); process.exit(1); });
