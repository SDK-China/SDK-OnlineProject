/* ==========================================================
   页面切换顺滑处理（预取 + 过渡）—— 不改任何业务逻辑
   ----------------------------------------------------------
   1) 支持 Speculation Rules 的浏览器（Chrome / Edge 等）：
      鼠标悬停、触摸或聚焦时预取下一页的页面与静态资源，
      只预取、不执行页面脚本，不会触发查询/提交。
   2) 其他浏览器：用 <link rel=prefetch> 预取页面 HTML。
   3) 淡入淡出由 CSS 的 @view-transition 完成（见 nav.css / 首页内联样式）。
   ========================================================== */
(function () {
    // 软切换的 iframe 内不再重复预取（由外层页面统一负责）
    try { if (window.top !== window.self) return; } catch (e) { return; }
    var MOBILE_UA = /Android|iPhone|iPad|iPod|Mobile|HarmonyOS/i.test(navigator.userAgent || '');
    var PAGES = [
        '/',
        '/FactoryEntry/Report/debug.html',
        '/FactoryEntry/Report/auto.html',
        '/FactoryEntry/Query/visitor.html',
        '/FactoryEntry/Log/log.html',
        '/FactoryEntry/Builder/builder.html',
        '/FactoryEntry/Admin/admin.html'
    ];

    var supported = false;
    try {
        supported = !!(window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules'));
    } catch (e) { supported = false; }

    if (supported) {
        try {
            var here = location.pathname.replace(/\/index\.html$/, '/');
            var urls = PAGES.filter(function (p) { return p !== here && p !== location.pathname; });
            var s = document.createElement('script');
            s.type = 'speculationrules';
            s.textContent = JSON.stringify({
                // 手机端没有 hover，直接在页面打开后预取，点导航时才能更快；
                // 桌面端仍等悬停/按下再预取，不浪费流量
                prefetch: [{ source: 'list', urls: urls, eagerness: MOBILE_UA ? 'eager' : 'moderate' }]
            });
            document.head.appendChild(s);
        } catch (e) { /* 预取失败不影响正常跳转 */ }
        return;
    }

    var done = {};
    var prefetch = function (href) {
        if (!href || done[href] || href === location.pathname) return;
        done[href] = true;
        var l = document.createElement('link');
        l.rel = 'prefetch';
        l.href = href;
        document.head.appendChild(l);
    };
    var bind = function () {
        var links = document.querySelectorAll('a[href]');
        for (var i = 0; i < links.length; i++) {
            (function (a) {
                var href = a.getAttribute('href');
                if (!href || a.target === '_blank' || PAGES.indexOf(href) < 0) return;
                var go = function () { prefetch(href); };
                a.addEventListener('mouseenter', go, { passive: true });
                a.addEventListener('touchstart', go, { passive: true });
                a.addEventListener('focus', go, { passive: true });
            })(links[i]);
        }
    };
    if (MOBILE_UA) {
        // 不支持 Speculation Rules 的手机浏览器：页面加载完空闲后直接预取全部功能页
        var prefetchAll = function () { PAGES.forEach(prefetch); };
        if (document.readyState === 'complete') setTimeout(prefetchAll, 400);
        else window.addEventListener('load', function () { setTimeout(prefetchAll, 400); }, { once: true });
        return;
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
    else bind();
})();
