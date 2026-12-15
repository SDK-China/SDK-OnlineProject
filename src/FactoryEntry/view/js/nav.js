/* ==========================================================
   全站顶部导航 —— 唯一数据源
   ----------------------------------------------------------
   新增页面只需两步：
     1) 页面 body 第一行：<div id="feNav"></div>
     2) head 里引 nav.css，body 里紧跟 nav.js
   新入口：往下面 ITEMS 里加一行 {key, label, icon, href} 即可，
   当前页的高亮由 pathname 自动判断，不需要页面自己加 class。

   手机端（含 Via / 安卓 WebView）：点击导航时不整页刷新，
   目标页面先在隐藏 iframe 里加载完，再淡入替换旧内容；
   桌面端保持原来的整页跳转（支持浏览器原生过渡）。
   ========================================================== */
(function () {
    var ITEMS = [
        { key: 'home',    label: '首页',     icon: '🏠', href: '/' },
        { key: 'debug',   label: '报备调试', icon: '🔧', href: '/FactoryEntry/Report/debug.html' },
        { key: 'auto',    label: '自动续期', icon: '🚀', href: '/FactoryEntry/Report/auto.html' },
        { key: 'visitor', label: '访客通',   icon: '👥', href: '/FactoryEntry/Query/visitor.html' },
        { key: 'log',     label: '日志',     icon: '📊', href: '/FactoryEntry/Log/log.html' },
        { key: 'builder', label: '录入人员', icon: '📝', href: '/FactoryEntry/Builder/builder.html' },
        { key: 'admin',   label: '配置管理', icon: '⚙️', href: '/FactoryEntry/Admin/admin.html' }
    ];

    var host = document.getElementById('feNav');
    if (!host) return;

    var maxW = host.getAttribute('data-max');
    if (maxW) host.style.setProperty('--fe-nav-max', maxW);

    function normPath(p) { return String(p || '').replace(/\/index\.html$/, '/'); }
    function activeKey() {
        var path = normPath(location.pathname);
        for (var i = 0; i < ITEMS.length; i++) {
            var href = ITEMS[i].href;
            if (href === '/') {
                if (path === '/' || path === '/index.html') return ITEMS[i].key;
            } else if (path === href || path === href.replace(/\.html$/, '')) {
                return ITEMS[i].key;
            }
        }
        return '';
    }

    var active = activeKey();
    var links = ITEMS.map(function (it) {
        var on = it.key === active;
        return '<a class="fe-nav__link' + (on ? ' is-active' : '') + '" href="' + it.href + '"'
            + (on ? ' aria-current="page"' : '') + '>'
            + '<span class="ico" aria-hidden="true">' + it.icon + '</span>'
            + '<span class="lbl">' + it.label + '</span></a>';
    }).join('');

    host.className = 'fe-nav' + (maxW ? ' fe-nav--fixed' : '');
    host.innerHTML = '<div class="fe-nav__in">'
        + '<a class="fe-nav__brand" href="/"><i class="fe-nav__dot"></i><span>入厂报备</span></a>'
        + '<nav class="fe-nav__links" aria-label="主导航">' + links + '</nav>'
        + '</div>';

    // 窄屏把当前入口滚进可视区（否则进来先看到"首页"，以为高亮丢了）
    function scrollActiveIntoView() {
        var box = host.querySelector('.fe-nav__links');
        var cur = host.querySelector('.fe-nav__link.is-active');
        if (box && cur && box.scrollWidth > box.clientWidth + 2) {
            box.scrollLeft = Math.max(0, cur.offsetLeft - box.offsetLeft - 8);
        }
    }
    scrollActiveIntoView();

    function refreshActive() {
        var path = normPath(location.pathname);
        var all = host.querySelectorAll('.fe-nav__link');
        for (var i = 0; i < all.length; i++) {
            var href = all[i].getAttribute('href');
            var on;
            if (href === '/') on = (path === '/' || path === '/index.html');
            else on = (path === href || path === href.replace(/\.html$/, ''));
            all[i].classList.toggle('is-active', on);
            if (on) all[i].setAttribute('aria-current', 'page');
            else all[i].removeAttribute('aria-current');
        }
        scrollActiveIntoView();
    }

    // 只给手机端（Via / 安卓 WebView / iOS）启用软切换；桌面保留整页过渡
    var MOBILE_UA = /Android|iPhone|iPad|iPod|Mobile|HarmonyOS/i.test(navigator.userAgent || '');
    var isTop = false;
    try { isTop = (window.top === window.self); } catch (e) { isTop = false; }
    if (!MOBILE_UA || !isTop || !window.history || !history.pushState) return;

    var baseHref = location.pathname + location.search + location.hash;
    var baseTitle = document.title;
    var currentFrame = null;
    var loadingFrame = null;
    var cleanedBase = false;

    function navBottom() {
        var r = host.getBoundingClientRect();
        return Math.max(0, Math.round(r.bottom));
    }
    function callCleanup(win) {
        try { if (win && typeof win.__feCleanup === 'function') win.__feCleanup(); } catch (e) {}
    }
    function lockScroll() {
        try { window.scrollTo(0, 0); } catch (e) {}
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
        document.body.classList.add('fe-soft-active');
    }
    function disposeFrame(f) {
        if (!f) return;
        try { callCleanup(f.contentWindow); } catch (e) {}
        try { f.remove(); } catch (e) {}
    }
    function setFrameTop() {
        var top = navBottom() + 'px';
        var h = Math.max(120, window.innerHeight - navBottom()) + 'px';
        if (currentFrame) { currentFrame.style.top = top; currentFrame.style.height = h; }
        if (loadingFrame) { loadingFrame.style.top = top; loadingFrame.style.height = h; }
    }

    function showSoft(href) {
        if (loadingFrame) { disposeFrame(loadingFrame); loadingFrame = null; }
        if (!cleanedBase) {
            callCleanup(window);
            cleanedBase = true;
        }
        lockScroll();

        var f = document.createElement('iframe');
        f.className = 'fe-soft-frame';
        f.setAttribute('title', '页面内容');
        f.style.cssText = 'position:fixed;left:0;right:0;width:100%;border:0;margin:0;padding:0;background:#f5f7fb;opacity:0;visibility:hidden;z-index:30;transition:opacity .18s ease;';
        f.style.top = navBottom() + 'px';
        f.style.height = Math.max(120, window.innerHeight - navBottom()) + 'px';

        var settled = false;
        var timer = setTimeout(function () {
            if (settled) return;
            settled = true;
            if (loadingFrame === f) loadingFrame = null;
            disposeFrame(f);
            location.href = href;   // 加载超时（网络异常）：退回普通整页跳转
        }, 12000);

        f.addEventListener('load', function () {
            if (settled) return;
            if (loadingFrame !== f) return;
            settled = true;
            clearTimeout(timer);
            try {
                var doc = f.contentDocument;
                if (!doc || !doc.body) throw new Error('empty');
                // 去掉目标页自带的导航：上面保留父页面的导航
                var innerNav = doc.getElementById('feNav');
                if (innerNav) innerNav.remove();
            } catch (e) {
                if (loadingFrame === f) loadingFrame = null;
                disposeFrame(f);
                location.href = href;
                return;
            }
            loadingFrame = null;
            var old = currentFrame;
            currentFrame = f;
            f.style.visibility = 'visible';
            requestAnimationFrame(function () { f.style.opacity = '1'; });
            setTimeout(function () { if (old && old !== currentFrame) disposeFrame(old); }, 220);
            try { if (f.contentDocument && f.contentDocument.title) document.title = f.contentDocument.title; } catch (e) {}
            refreshActive();
        }, { once: true });

        loadingFrame = f;
        f.src = href;
        document.body.appendChild(f);
    }

    host.addEventListener('click', function (e) {
        var a = e.target && e.target.closest ? e.target.closest('a.fe-nav__link') : null;
        if (!a) return;
        if (e.defaultPrevented || (e.button !== undefined && e.button !== 0) || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var href = a.getAttribute('href');
        if (!href) return;
        if (href === '/') return;   // 首页走普通跳转
        var here = location.pathname + location.search + location.hash;
        if (href === here) { e.preventDefault(); return; }
        e.preventDefault();
        history.pushState({ feSoft: href }, '', href);
        showSoft(href);
    });

    window.addEventListener('popstate', function () {
        var href = location.pathname + location.search + location.hash;
        if (href === '/') { location.reload(); return; }
        showSoft(href);
    });

    window.addEventListener('resize', setFrameTop);
})();
