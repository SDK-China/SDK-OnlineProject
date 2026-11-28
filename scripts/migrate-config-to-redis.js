// ==========================================
// 把代码里的接待人 / 人员绑定迁移到 Redis
// ------------------------------------------------------------
// 用法：
//   node scripts/migrate-config-to-redis.js            # 执行迁移
//   node scripts/migrate-config-to-redis.js --dry-run  # 只打印，不写
//   node scripts/migrate-config-to-redis.js --verify   # 只校验库里与代码是否一致
// 特性：幂等。重复执行不会产生重复数据，值会被刷新成代码里的当前值。
// ==========================================
require('../lib/env');
const { LOC_CONFIGS } = require('../src/FactoryEntry/config/FactoryEntryReport');
const store = require('../src/FactoryEntry/service/ConfigStore');

const ARGS = process.argv.slice(2);
const DRY = ARGS.includes('--dry-run');
const VERIFY_ONLY = ARGS.includes('--verify');

const deepEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const main = async () => {
    let totalRec = 0, totalBind = 0, totalPerson = 0, fail = 0;

    for (const locKey of Object.keys(LOC_CONFIGS)) {
        const cfg = LOC_CONFIGS[locKey];
        const recs = cfg.receptionists || {};
        const binds = cfg.customReceptionists || {};
        const persons = cfg.personDb || {};

        // 在配置管理页删过的（有删除墓碑）不能再写回去，否则等于"删了又复活"
        let dels = { person: new Set(), rec: new Set(), bind: new Set() };
        try { dels = await store.loadDeletions(locKey); } catch (e) { /* 读不到就不过滤，交给水合兜底 */ }
        const recIds = Object.keys(recs).filter(id => !dels.rec.has(id));
        const bindIds = Object.keys(binds).filter(id => !dels.bind.has(id));
        const personIds = Object.keys(persons).filter(id => !dels.person.has(id));
        const skipped = (Object.keys(recs).length - recIds.length)
            + (Object.keys(binds).length - bindIds.length)
            + (Object.keys(persons).length - personIds.length);
        if (skipped) console.log('  ⏭ 跳过已删除的 ' + skipped + ' 条（配置管理页删过，不再写回）');

        console.log('\n=== ' + (cfg.title || locKey) + ' ===');
        console.log('  代码里：接待人 ' + recIds.length + ' 位，人员绑定 ' + bindIds.length + ' 条，人员 ' + personIds.length + ' 人');

        if (VERIFY_ONLY) {
            const realRecs = await store.loadReceptionists(locKey);
            const realBinds = await store.loadBindings(locKey);
            for (const id of recIds) {
                if (!realRecs[id]) { console.log('  ❌ 库中缺失接待人 ' + id); fail++; }
                else if (!deepEqual(realRecs[id], recs[id])) { console.log('  ⚠️ 接待人 ' + id + ' 内容不一致'); fail++; }
            }
            for (const id of bindIds) {
                if (!realBinds[id]) { console.log('  ❌ 库中缺失绑定 ' + id); fail++; }
                else if (!deepEqual(realBinds[id], binds[id])) { console.log('  ⚠️ 绑定 ' + id + ' 内容不一致'); fail++; }
            }
            const realPersons = await store.loadPersons(locKey);
            for (const id of personIds) {
                if (!realPersons[id]) { console.log('  ❌ 库中缺失人员 ' + id); fail++; }
                else if (!deepEqual(realPersons[id], persons[id])) { console.log('  ⚠️ 人员 ' + id + ' 字段不一致'); fail++; }
            }
            console.log('  库中：接待人 ' + Object.keys(realRecs).length + ' 位，绑定 ' + Object.keys(realBinds).length + ' 条，人员 ' + Object.keys(realPersons).length + ' 人');
            totalRec += recIds.length; totalBind += bindIds.length; totalPerson += personIds.length;
            continue;
        }

        for (const id of recIds) {
            if (DRY) { console.log('  [dry] 接待人 ' + id + ' → FeRec:' + locKey + ':' + id); }
            else { await store.saveReceptionist(locKey, id, recs[id]); }
            totalRec++;
        }
        for (const id of bindIds) {
            if (DRY) { console.log('  [dry] 绑定 ' + id + ' → FeBind:' + locKey + ':' + id); }
            else { await store.saveBinding(locKey, id, binds[id]); }
            totalBind++;
        }
        for (const id of personIds) {
            if (DRY) { console.log('  [dry] 人员 ' + id + ' → FePerson:' + locKey + ':' + id); }
            else { await store.savePerson(locKey, id, persons[id]); }
            totalPerson++;
        }
        // 🌟 记录人员原始顺序：报文里"人员信息"表格的顺序 = personDb 的键顺序，
        //    丢了顺序报文就会变，所以顺序必须一起入库
        if (!DRY) {
            try {
                await store.savePersonOrder(locKey, personIds);
                console.log('  ✅ 已记录人员顺序 ' + personIds.length + ' 个');
            } catch (e) {
                console.log('  ⚠️ 记录顺序失败：' + e.message);
            }
        }
        if (!DRY) console.log('  ✅ 已写入（含人员 ' + personIds.length + ' 人）');
    }

    if (!DRY && !VERIFY_ONLY) {
        await store.setMeta({ migratedAt: new Date().toISOString(), recs: totalRec, binds: totalBind, persons: totalPerson });
        console.log('\n迁移完成：接待人 ' + totalRec + ' 位，绑定 ' + totalBind + ' 条，人员 ' + totalPerson + ' 人');
    } else if (VERIFY_ONLY) {
        console.log('\n校验完成：不一致 ' + fail + ' 处（共比对 接待人 ' + totalRec + ' / 绑定 ' + totalBind + ' / 人员 ' + totalPerson + '）');
        process.exitCode = fail === 0 ? 0 : 1;
    } else {
        console.log('\n[dry-run] 未写入任何数据');
    }
};

main().catch(e => { console.error('迁移失败:', e.message); process.exit(1); });
