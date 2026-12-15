// --- 消除 Node DEP0044 废弃警告 ---
// form-data@4.0.0 的 append() 每次都会调用已废弃的 util.isArray，控制台会打印
// "(node:xxx) [DEP0044] DeprecationWarning: The `util.isArray` API is deprecated"。
// Node 内部 util.isArray 的实现就是 (obj) => Array.isArray(obj)，这里等价替换，行为完全一致，
// 只是不再打印该警告。必须放在所有模块 require 之前，且不影响任何报文内容。
require('util').isArray = Array.isArray;

require('./lib/env');                                    //数据库 (集中加载 .env，见 lib/env.js)
const express = require('express'); // 关键修正：必须引入 express
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

// --- 各功能模块已迁移至 src/ 下，按大类挂载 ---
const app = express();
const port = process.env.PORT || 3000;

// --- 全局中间件 ---

app.use(cors());
app.use(bodyParser.json());

// --- 访问 / 功能操作 审计日志（页面访问与关键操作留痕；写日志失败不影响业务） ---
app.use(require('./src/FactoryEntry/service/AuditLog').middleware());

// --- 前端静态文件托管 (view 目录下的 html/css/js) ---
app.use('/lib', express.static(path.join(__dirname, 'lib')));
app.use('/FactoryEntry/Report', express.static(path.join(__dirname, 'src/FactoryEntry/view/report')));
app.use('/FactoryEntry/Query', express.static(path.join(__dirname, 'src/FactoryEntry/view/query')));
app.use('/FactoryEntry/Log', express.static(path.join(__dirname, 'src/FactoryEntry/view/log')));
app.use('/FactoryEntry/assets', express.static(path.join(__dirname, 'src/FactoryEntry/view')));
app.use('/FactoryEntry/Builder', express.static(path.join(__dirname, 'src/FactoryEntry/view/builder')));
app.use('/FactoryEntry/Admin', express.static(path.join(__dirname, 'src/FactoryEntry/view/admin')));

// --- 路由注册 (按大类挂载) ---

// 🟢 访客入厂大类
app.use('/FactoryEntry/Report', require('./src/FactoryEntry/routes/FactoryEntryReport'));   // 入厂报备申请
app.use('/FactoryEntry/Query', require('./src/FactoryEntry/routes/VisitorApprovalQuery'));   // 访客查询
app.use('/FactoryEntry/Construction', require('./src/FactoryEntry/routes/WeChatAutoReq'));   // 施工报备文字
app.use('/FactoryEntry/Log', require('./src/FactoryEntry/routes/LogViewer'));                // 访客入厂日志
app.use('/FactoryEntry/Builder', require('./src/FactoryEntry/routes/PersonConfigBuilder'));   // 人员配置生成器
app.use('/FactoryEntry/Admin', require('./src/FactoryEntry/routes/ConfigAdmin'));             // 配置管理（人员/接待人总览）

// 转链大类
app.use('/YunZhongKe', require('./src/YunZhongKe/routes/YunZhongKe'));   // 云中客转链

// 配置工具大类
app.use('/CrushTool', require('./src/CrushTool/routes/CrushTool'));      // 配置开关

// --- 首页：导航台（页面按 view/home/index.html 渲染，见 src/home/index.html） ---
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'src/home/index.html'));
});

// [新增] 处理首页图片的静态路由
app.get('/sy.jpg', (req, res) => {
    // 准确读取您项目根目录下的 sy.jpg 文件
    res.sendFile(path.join(__dirname, 'sy.jpg'));
});

// 首页展示用的压缩版图片（原图 18MB / 10368×5832，手机加载太慢，这里给 1600px 的版本）
app.get('/sy-web.jpg', (req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=604800');
    res.sendFile(path.join(__dirname, 'sy-web.jpg'));
});

// --- 静态文件处理 ---
app.get('/favicon.ico', (req, res) => {
    // 如果您确实上传了 favicon.ico 到根目录
    res.sendFile(path.join(__dirname, 'favicon.ico'));

    // 如果您没有文件，只是想消除 404 报错，可以用这行代替：
    // res.status(204).end(); 
});

// [新增] 平台验证文件 (b472ebb099a88a2c31edc854441f6dce.txt)
app.get('/b472ebb099a88a2c31edc854441f6dce.txt', (req, res) => {
    // 方案 A：直接返回字符串（推荐，无需物理文件，复制即用）
    // 通常验证文件的内容就是文件名中的哈希值
    // res.send('b472ebb099a88a2c31edc854441f6dce');

    // 方案 B：如果您确实上传了该 txt 文件到根目录，想读取文件内容，请使用下面这行：
    res.sendFile(path.join(__dirname, 'b472ebb099a88a2c31edc854441f6dce.txt'));
});

// --- 静态文件处理 ---
app.get('/robots.txt', (req, res) => {
    res.sendFile(path.join(__dirname, 'robots.txt'));
});

// --- 启动服务器 ---
// 适配 Vercel Serverless 环境
if (process.env.NODE_ENV !== 'production') {
    app.listen(port, () => {
        console.log(`Server is running locally at http://localhost:${port}`);
    });
}

module.exports = app;
