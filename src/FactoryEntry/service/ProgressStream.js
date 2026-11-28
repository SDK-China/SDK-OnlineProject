// ==========================================
// 流式进度（NDJSON：一行一个 JSON 对象）
// ------------------------------------------------------------
// 为什么不用 SSE：这里要 POST 一个大 body，EventSource 只能 GET。
// 用 fetch + ReadableStream 读 NDJSON，一样能实时拿到每一包的结果。
// Vercel 的 Node 运行时支持流式响应（自动续期那条 SSE 已经跑通了），
// 关键是别让代理缓冲：X-Accel-Buffering: no。
// ==========================================
const openNdjson = (res) => {
    res.writeHead(200, {
        'Content-Type': 'application/x-ndjson; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no'
    });
    if (typeof res.flushHeaders === 'function') res.flushHeaders();

    let closed = false;
    // 客户端关掉窗口/网络断开：让调用方知道该停了（别再继续发真单）
    res.on('close', () => { closed = true; });

    return {
        send(obj) {
            if (closed) return;
            try { res.write(JSON.stringify(obj) + '\n'); }
            catch (e) { closed = true; }
        },
        get closed() { return closed; },
        end() {
            if (closed) return;
            try { res.end(); } catch (e) { /* 已断开 */ }
        }
    };
};

module.exports = { openNdjson };
