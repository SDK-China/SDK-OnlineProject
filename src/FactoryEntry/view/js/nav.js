/* ==========================================================
   全站顶部导航 —— 唯一数据源
   ----------------------------------------------------------
   新增页面只需两步：
     1) 页面 body 第一行：<div id="feNav"></div>
     2) head 里引 nav.css，body 里紧跟 nav.js
   新入口：往下面 ITEMS 里加一行 {key, label, icon, href} 即可，
   当前页的高亮由 pathname 自动判断，不需要页面自己加 class。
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

    var path = location.pathname.replace(/\/index\.html$/, '/');
    var active = '';
    for (var i = 0; i < ITEMS.length; i++) {
        var href = ITEMS[i].href;
        if (href === '/') {
            if (path === '/' || path === '/index.html') { active = ITEMS[i].key; break; }
        } else if (path === href || path === href.replace(/\.html$/, '')) {
            active = ITEMS[i].key; break;
        }
    }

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
    // ⚠️ 用两者相对同一 offsetParent 的差值：容器的 offsetLeft 不一定为 0
    var box = host.querySelector('.fe-nav__links');
    var cur = host.querySelector('.fe-nav__link.is-active');
    if (box && cur && box.scrollWidth > box.clientWidth + 2) {
        box.scrollLeft = Math.max(0, cur.offsetLeft - box.offsetLeft - 8);
    }
})();
