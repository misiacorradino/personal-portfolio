/* Warm likely next pages without delaying navigation or loading the whole site. */
(() => {
    'use strict';

    const script = document.currentScript;
    if (!script || !window.fetch) return;
    const siteRoot = new URL('../', script.src);
    const attempted = new Set();
    let ready = document.readyState === 'complete';
    let hoverTimer;
    let hoveredLink;

    window.addEventListener('load', () => { ready = true; }, { once: true });

    function allowed() {
        const connection = navigator.connection;
        return ready && !document.hidden && navigator.onLine !== false &&
            !connection?.saveData && !/^(slow-2g|2g|3g)$/.test(connection?.effectiveType || '');
    }

    function pageFor(link) {
        if (!link || link.hasAttribute('download') ||
            (link.target && link.target !== '_self')) return null;
        const url = new URL(link.href, location.href);
        if (url.origin !== location.origin || !url.pathname.startsWith(siteRoot.pathname) ||
            !url.pathname.endsWith('.html') || url.search ||
            url.pathname === location.pathname) return null;
        url.hash = '';
        return url.href;
    }

    function warm(link) {
        if (!allowed()) return;
        const url = pageFor(link);
        if (!url || attempted.has(url) || attempted.size >= 3) return;
        attempted.add(url);
        // Use the normal HTTP cache, so later published versions can still refresh.
        // Fetch works in Safari too; no service worker or persistent offline copy.
        fetch(url, { credentials: 'same-origin', mode: 'same-origin', priority: 'low' })
            .then(response => response.ok ? response.arrayBuffer() : undefined)
            .catch(() => { /* An optional warm-up must never interrupt a visit. */ });
    }

    function linkFrom(event) {
        return event.target instanceof Element ? event.target.closest('a[href]') : null;
    }

    document.addEventListener('pointerover', event => {
        if (event.pointerType !== 'mouse') return;
        const link = linkFrom(event);
        if (link === hoveredLink) return;
        clearTimeout(hoverTimer);
        hoveredLink = link;
        if (link) hoverTimer = setTimeout(() => warm(link), 150);
    }, { passive: true });

    document.addEventListener('pointerout', event => {
        if (hoveredLink && !hoveredLink.contains(event.relatedTarget)) {
            clearTimeout(hoverTimer);
            hoveredLink = null;
        }
    }, { passive: true });

    document.addEventListener('focusin', event => warm(linkFrom(event)));
    document.addEventListener('pointerdown', event => {
        if (event.button === 0) warm(linkFrom(event));
    }, { passive: true });
})();
