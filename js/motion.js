/* Small, progressive enhancements. Content is never hidden waiting for JS. */
(() => {
    'use strict';

    const main = document.querySelector('main');
    if (!main || typeof Element.prototype.animate !== 'function') return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const ease = 'cubic-bezier(.16, 1, .3, 1)';
    const animations = new Map();
    const disclosures = new Set();
    const seen = new WeakSet();
    let observer;

    function cancel(element) {
        const animation = animations.get(element);
        if (!animation) return;
        animation.onfinish = null;
        animation.cancel();
        animations.delete(element);
    }

    function animate(element, frames, options, complete) {
        cancel(element);
        if (preference.matches) {
            if (complete) complete();
            return;
        }
        const animation = element.animate(frames, { easing: ease, ...options });
        animations.set(element, animation);
        animation.onfinish = () => {
            animations.delete(element);
            if (complete) complete();
        };
    }

    function fade(element, duration = 200) {
        animate(element, [{ opacity: .55 }, { opacity: 1 }], { duration });
    }

    // Animate individual photographs and reading blocks, never entire long pages.
    // Exclusions retain the native disclosures and the visual-essay interaction.
    const selector = [
        'figure', 'p', 'h1', 'h2', 'h3', 'ul',
        '.project-card', '.writing-poem', '.writing-document',
        '.comparison-poem',
        '.donna-archive-board', '.home > *'
    ].join(',');
    const candidates = [...main.querySelectorAll(selector)].filter(element =>
        !element.closest('header, .essay-layout, .writing-poem-body, .writings-sr-only') &&
        !element.matches('[hidden], [aria-live]')
    );
    const candidateSet = new Set(candidates);
    const reveals = candidates.filter(element => {
        // A figure and its caption enter together. Long verse blocks reveal paragraph by paragraph.
        for (let parent = element.parentElement; parent && parent !== main; parent = parent.parentElement) {
            if (candidateSet.has(parent)) return false;
        }
        return true;
    });

    function markSeen(element) {
        seen.add(element);
        if (observer) observer.unobserve(element);
    }

    // Each kind of element gets its own distance and duration, so text feels light
    // and photographs feel a little heavier. Individual `translate` never fights
    // the `transform` offsets used for the poster layouts.
    function revealFor(element) {
        if (element.matches('.writing-poem')) return { distance: 16, duration: 700 };
        if (element.matches('figure, .project-card')) return { distance: 14, duration: 600 };
        if (element.matches('h1, h2, h3')) return { distance: 10, duration: 500 };
        if (element.matches('.donna-archive-board')) return { distance: 0, duration: 500 };
        return { distance: 8, duration: 500 };
    }

    function reveal(element, delay) {
        const { distance, duration, blur } = revealFor(element);
        const from = { opacity: 0 };
        const to = { opacity: 1 };
        if (blur) {
            from.filter = `blur(${blur}px)`;
            to.filter = 'blur(0px)';
        }
        if (distance) {
            from.translate = `0 ${distance}px`;
            to.translate = '0 0';
        }
        animate(element, [from, to], { duration, delay, fill: 'backwards' });
    }

    const readingOrder = (a, b) =>
        a.top - b.top || a.left - b.left;

    // The home page has its own CSS entrance, so it is left out of scroll reveals.
    const scrollReveals = reveals.filter(element => !element.closest('.home'));

    if ('IntersectionObserver' in window && !preference.matches) {
        // 1. Whatever is already on screen animates immediately and in reading order.
        //    Doing this synchronously avoids a flash of un-animated content on load.
        const viewport = window.innerHeight;
        const onScreen = [];
        const later = [];
        scrollReveals.forEach(element => {
            const box = element.getBoundingClientRect();
            const visible = (box.width || box.height) && box.bottom > 0 && box.top < viewport * 0.9;
            (visible ? onScreen : later).push({ element, top: box.top, left: box.left });
        });
        onScreen.sort(readingOrder).forEach(({ element }, index) => {
            markSeen(element);
            reveal(element, Math.min(index * 40, 240));
        });

        // 2. Everything else reveals as it scrolls in. Threshold 0 plus a bottom margin
        //    means very tall blocks still trigger, and short ones wait until they are
        //    clearly inside the viewport rather than animating at the screen edge.
        observer = new IntersectionObserver(entries => {
            const arriving = entries
                .filter(entry => entry.isIntersecting && !seen.has(entry.target))
                .map(entry => ({
                    element: entry.target,
                    top: entry.boundingClientRect.top,
                    left: entry.boundingClientRect.left,
                    bottom: entry.boundingClientRect.bottom
                }))
                .sort(readingOrder);

            arriving.forEach(({ element, bottom }, index) => {
                markSeen(element);
                // Content already passed when following a deep link stays still.
                if (document.hidden || bottom <= 0) return;
                reveal(element, Math.min(index * 40, 160));
            });
        }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
        later.forEach(({ element }) => observer.observe(element));
    }

    // Home page: the image drifts a few pixels toward the cursor, at different depths.
    // Only for mouse users on the desktop layout, and only after the entrance has played.
    let stopParallax = () => { };
    const home = main.classList.contains('home') ? main : main.querySelector('.home');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const desktopLayout = window.matchMedia('(min-width: 801px)');

    function startParallax() {
        if (!home || preference.matches || !finePointer.matches || !desktopLayout.matches) return;
        const layers = [
            [home.querySelector('.center-image'), 7, 5],
            [home.querySelector('.side-notes'), -4, -3],
            [home.querySelector('.navigation'), -3, -2]
        ].filter(layer => layer[0]);
        let targetX = 0, targetY = 0, x = 0, y = 0, frame = 0;

        function step() {
            x += (targetX - x) * 0.07;
            y += (targetY - y) * 0.07;
            layers.forEach(([element, ax, ay]) => {
                element.style.translate = `${(x * ax).toFixed(2)}px ${(y * ay).toFixed(2)}px`;
            });
            const settled = Math.abs(targetX - x) < 0.001 && Math.abs(targetY - y) < 0.001;
            if (settled) {
                frame = 0;
                layers.forEach(([element]) => { element.style.willChange = ''; });
            } else {
                frame = requestAnimationFrame(step);
            }
        }
        function kick() {
            if (!frame) {
                layers.forEach(([element]) => { element.style.willChange = 'translate'; });
                frame = requestAnimationFrame(step);
            }
        }
        function move(event) {
            if (event.pointerType !== 'mouse') return;
            targetX = (event.clientX / window.innerWidth - 0.5) * 2;
            targetY = (event.clientY / window.innerHeight - 0.5) * 2;
            kick();
        }
        function rest() {
            targetX = 0;
            targetY = 0;
            kick();
        }

        window.addEventListener('pointermove', move, { passive: true });
        document.documentElement.addEventListener('pointerleave', rest);
        stopParallax = () => {
            window.removeEventListener('pointermove', move);
            document.documentElement.removeEventListener('pointerleave', rest);
            cancelAnimationFrame(frame);
            layers.forEach(([element]) => { element.style.translate = ''; element.style.willChange = ''; });
            stopParallax = () => { };
        };
    }
    if (home) window.setTimeout(startParallax, 1800);

    // Native details remain usable without JS, with touch, Enter and Space.
    main.querySelectorAll('details.writing-poem, details.topic-item').forEach(details => {
        const summary = details.querySelector('summary');
        const body = details.querySelector('.writing-poem-body, .work-index');
        if (!summary || !body) return;
        const originalHeight = details.style.height;
        const originalOverflow = details.style.overflow;
        let targetOpen = details.open;
        let moving = false;

        function settle() {
            if (!moving) return;
            cancel(details);
            cancel(body);
            details.open = targetOpen;
            details.style.height = originalHeight;
            details.style.overflow = originalOverflow;
            moving = false;
        }
        disclosures.add(settle);

        summary.addEventListener('click', event => {
            if (event.defaultPrevented || event.target.closest('a, button') || preference.matches) return;
            event.preventDefault();
            const start = details.getBoundingClientRect().height;
            targetOpen = moving ? !targetOpen : !details.open;
            cancel(details);
            cancel(body);
            details.style.height = originalHeight;
            details.style.overflow = originalOverflow;
            // Measure the real destination, including summary padding and margins.
            details.open = targetOpen;
            const end = details.getBoundingClientRect().height;
            details.open = true;
            details.style.height = `${start}px`;
            details.style.overflow = 'hidden';
            moving = true;
            animate(details, [{ height: `${start}px` }, { height: `${end}px` }], {
                duration: targetOpen ? 280 : 220
            }, settle);
            if (targetOpen) {
                if (body.matches('.writing-poem-body')) {
                    // Paragraphs of the poem arrive one after another.
                    const paragraphs = [...body.querySelectorAll('p')].filter(p => p.offsetParent !== null);
                    paragraphs.forEach((paragraph, index) => {
                        animate(paragraph,
                            [{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }],
                            { duration: 600, delay: 60 + index * 90, fill: 'backwards' });
                    });
                } else {
                    fade(body, 180);
                }
            }
        });
    });

    function settleDisclosures() {
        disclosures.forEach(settle => settle());
    }

    // Entrance for the Works views (cards / list / topic): items arrive in order.
    function cascade(panel) {
        let items;
        let distance = 12;
        if (panel.matches('.topic-index')) items = [...panel.querySelectorAll(':scope > .topic-item')];
        else if (panel.matches('.work-index')) items = [...panel.querySelectorAll('.index-entry')];
        else {
            items = [...panel.querySelectorAll('.project-card')];
            distance = 18;
        }
        if (!items.length) return fade(panel, 180);
        // Long lists would take forever, so the stagger shrinks as the list grows.
        const step = Math.max(20, Math.min(50, 500 / items.length));
        items.forEach((item, index) => {
            animate(item,
                [{ opacity: 0, translate: `0 ${distance}px` }, { opacity: 1, translate: '0 0' }],
                { duration: 500, delay: index * step, fill: 'backwards' });
        });
    }

    // Run after existing page handlers; their navigation and language logic stays intact.
    const repeatedClicks = new WeakSet();
    document.addEventListener('click', event => {
        const control = event.target.closest('.view-switcher button, .writings-language button');
        if (!control) return;
        if (control.getAttribute('aria-pressed') === 'true') repeatedClicks.add(event);
        settleDisclosures();
    }, true);

    document.addEventListener('click', event => {
        if (repeatedClicks.has(event) || preference.matches) return;
        const viewButton = event.target.closest('.view-switcher button');
        if (viewButton) {
            const panel = document.getElementById(viewButton.getAttribute('aria-controls'));
            if (!panel || panel.hidden) return;
            // Avoid a second entrance playing inside the view transition.
            reveals.filter(element => panel.contains(element)).forEach(element => {
                markSeen(element);
                cancel(element);
            });
            cascade(panel);
        }
        if (event.target.closest('.writings-language button')) {
            main.querySelectorAll('.writings-documents, .writing-poem summary, .writing-poem[open] .writing-poem-body')
                .forEach(element => fade(element, 180));
        }
    });

    window.addEventListener('resize', settleDisclosures, { passive: true });
    window.addEventListener('beforeprint', () => {
        settleDisclosures();
        [...animations.keys()].forEach(cancel);
    });
    preference.addEventListener('change', () => {
        if (!preference.matches) return;
        settleDisclosures();
        [...animations.keys()].forEach(cancel);
        stopParallax();
        if (observer) observer.disconnect();
    });
})();
