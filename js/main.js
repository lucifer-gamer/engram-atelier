/**
 * ENGRAM ATELIER V2 — BESPOKE 3D WEBGL UNBOXING & INTERACTIVE STUDIO ENGINE
 * True 3D vertex-curved paper articulation, Live CNC Scribe Simulator,
 * and 2.5x Optical Jeweler's Loupe Inspector.
 */

document.addEventListener('DOMContentLoaded', () => {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
    }

    initScrollProgressBar();
    initCustomCursor();
    initWebGLUnboxingStage();
    initLiveCNCScribeSimulator();
    initAnatomyLoupeInspector();
    initWetInkComparisonSlider();
    initHardwareViewToggle();
    initArchivalLightbox();
    initCommissionFoliosAndForm();
});

/* ==========================================================================
   1. TOP SCROLL GOLD THREAD & CUSTOM CURSOR
   ========================================================================== */
function initScrollProgressBar() {
    const thread = document.getElementById('scroll-gold-thread');
    const header = document.getElementById('site-header');
    const heroTrack = document.getElementById('unboxing-scroll-track') || document.getElementById('unboxing-stage');
    const navLinks = Array.from(document.querySelectorAll('.main-nav .nav-link'));
    const trackedSections = navLinks
        .map((link) => {
            const id = (link.getAttribute('href') || '').replace('#', '');
            return id ? { link, el: document.getElementById(id) } : null;
        })
        .filter((item) => item && item.el);

    function onScrollUpdate() {
        const scrollY = window.scrollY;
        if (thread) {
            const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const pct = Math.min(100, Math.max(0, (scrollY / maxScroll) * 100));
            thread.style.width = `${pct}%`;
        }
        if (header) {
            header.classList.toggle('is-scrolled', scrollY > 28);
            const heroEnd = heroTrack ? (heroTrack.offsetTop + heroTrack.offsetHeight - 96) : 0;
            header.classList.toggle('on-dark-stage', scrollY < heroEnd);
        }
        const probeY = scrollY + window.innerHeight * 0.34;
        let activeLink = null;
        for (const item of trackedSections) {
            const top = item.el.offsetTop;
            if (probeY >= top) activeLink = item.link;
        }
        navLinks.forEach((l) => l.classList.toggle('is-active', l === activeLink));
    }

    window.addEventListener('scroll', onScrollUpdate, { passive: true });
    onScrollUpdate();

    // Mobile & Tablet Atelier Drawer Toggle
    const menuBtn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-drawer') || document.getElementById('mobile-nav-drawer');
    if (menuBtn && drawer) {
        function setDrawer(open) {
            menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
            drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
            drawer.classList.toggle('open', open);
        }
        menuBtn.addEventListener('click', () => {
            const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
            setDrawer(!isOpen);
        });
        drawer.querySelectorAll('a').forEach((a) => {
            a.addEventListener('click', () => setDrawer(false));
        });
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') setDrawer(false);
        });
    }
}

function initCustomCursor() {
    const dot = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    if (!dot || !ring || window.matchMedia('(pointer: coarse)').matches) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        dot.style.opacity = '1';
        ring.style.opacity = '1';
        dot.style.left = `${mouseX}px`;
        dot.style.top = `${mouseY}px`;
    }, { passive: true });

    function updateRing() {
        ringX += (mouseX - ringX) * 0.22;
        ringY += (mouseY - ringY) * 0.22;
        ring.style.left = `${ringX}px`;
        ring.style.top = `${ringY}px`;
        requestAnimationFrame(updateRing);
    }
    requestAnimationFrame(updateRing);
}

/* ==========================================================================
   2. RAYTRACED 84-FRAME BLENDER CYCLES OPTIX CINEMA HERO STAGE
   ========================================================================== */
function initWebGLUnboxingStage() {
    const TOTAL_FRAMES = 84;
    const FRAME_VERSION = 'v17';

    const canvas = document.getElementById('hero-cinema-canvas');
    const scrollTrack = document.getElementById('unboxing-scroll-track');
    const railDot = document.getElementById('hero-rail-dot');
    const railBtns = Array.from(document.querySelectorAll('.hero-rail-btn'));
    const scrollCue = document.getElementById('scroll-cue');
    const bottomLedger = document.getElementById('hero-bottom-ledger');

    const cap1 = document.getElementById('caption-stage-1');
    const cap2 = document.getElementById('caption-stage-2');
    const cap3 = document.getElementById('caption-stage-3');
    const cap4 = document.getElementById('caption-stage-4');

    if (!canvas || !scrollTrack) return;
    const ctx = canvas.getContext('2d', { alpha: false });

    const frames = new Array(TOTAL_FRAMES).fill(null);
    const loadedFlags = new Array(TOTAL_FRAMES).fill(false);

    const urlParams = new URLSearchParams(window.location.search);
    const hasScrollParam = urlParams.has('scroll');
    const initialProgress = hasScrollParam
        ? Math.max(0, Math.min(1, parseFloat(urlParams.get('scroll')) || 0))
        : 0;

    let smoothProgress = initialProgress;
    let targetProgress = initialProgress;
    let needsPaint = true;
    let isStageVisible = true;

    let targetMouseX = 0;
    let targetMouseY = 0;
    let curMouseX = 0;
    let curMouseY = 0;

    function frameUrl(idx) {
        const padded = String(idx).padStart(3, '0');
        return `assets/frames_v3/frame_${padded}.jpg?${FRAME_VERSION}`;
    }

    function loadSingleFrame(idx, onDone) {
        if (idx < 0 || idx >= TOTAL_FRAMES || frames[idx]) {
            if (onDone) onDone();
            return;
        }
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
            loadedFlags[idx] = true;
            needsPaint = true;
            if (onDone) onDone();
        };
        img.onerror = () => {
            if (onDone) onDone();
        };
        frames[idx] = img;
        img.src = frameUrl(idx);
    }

    const startIdx = Math.round(initialProgress * (TOTAL_FRAMES - 1));
    const loadQueue = [];
    const seen = new Set([startIdx]);
    for (const step of [6, 3, 1]) {
        for (let i = 0; i < TOTAL_FRAMES; i += step) {
            if (!seen.has(i)) {
                seen.add(i);
                loadQueue.push(i);
            }
        }
    }
    if (!seen.has(TOTAL_FRAMES - 1)) loadQueue.unshift(TOTAL_FRAMES - 1);

    let queueCursor = 0;
    const MAX_CONCURRENT = 6;
    let activeLoads = 0;

    function pumpFrameLoader() {
        while (activeLoads < MAX_CONCURRENT && queueCursor < loadQueue.length) {
            const nextIdx = loadQueue[queueCursor++];
            activeLoads++;
            loadSingleFrame(nextIdx, () => {
                activeLoads--;
                pumpFrameLoader();
            });
        }
    }

    loadSingleFrame(startIdx, () => {
        needsPaint = true;
        if (document.readyState === 'complete') {
            setTimeout(pumpFrameLoader, 60);
        } else {
            window.addEventListener('load', () => setTimeout(pumpFrameLoader, 60), { once: true });
        }
    });

    function findNearestLoaded(targetIdx) {
        if (loadedFlags[targetIdx]) return frames[targetIdx];
        for (let d = 1; d < TOTAL_FRAMES; d++) {
            if (targetIdx - d >= 0 && loadedFlags[targetIdx - d]) return frames[targetIdx - d];
            if (targetIdx + d < TOTAL_FRAMES && loadedFlags[targetIdx + d]) return frames[targetIdx + d];
        }
        return null;
    }

    function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const stageRect = canvas.parentElement
            ? canvas.parentElement.getBoundingClientRect()
            : { width: window.innerWidth, height: window.innerHeight - 68 };
        const w = Math.max(1, Math.floor(stageRect.width * dpr));
        const h = Math.max(1, Math.floor(stageRect.height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
            needsPaint = true;
        }
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    function drawCoverImage(img) {
        if (!img || !img.naturalWidth) return;
        const cw = canvas.width;
        const ch = canvas.height;
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;

        const scale = Math.max(cw / iw, ch / ih) * 1.018;
        const dw = iw * scale;
        const dh = ih * scale;
        const px = (cw - dw) * 0.5 - curMouseX * (cw * 0.006);
        const py = (ch - dh) * 0.28 - curMouseY * (ch * 0.005);

        ctx.globalAlpha = 1;
        ctx.drawImage(img, px, py, dw, dh);
    }

    function smoothstep(min, max, value) {
        const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
        return x * x * (3 - 2 * x);
    }

    function updateOverlayUI(p) {
        if (railDot) railDot.style.top = `${(p * 100).toFixed(1)}%`;

        const setActState = (el, op) => {
            if (!el) return;
            el.style.opacity = op.toFixed(3);
            el.style.transform = `translate3d(0, ${((1 - op) * 14).toFixed(1)}px, 0)`;
            el.classList.toggle('is-active', op > 0.45);
        };

        const op1 = 1 - smoothstep(0.03, 0.12, p);
        const op2 = smoothstep(0.12, 0.19, p) * (1 - smoothstep(0.36, 0.43, p));
        const op3 = smoothstep(0.43, 0.50, p) * (1 - smoothstep(0.69, 0.76, p));
        const op4 = smoothstep(0.76, 0.84, p);

        setActState(cap1, op1);
        setActState(cap2, op2);
        setActState(cap3, op3);
        setActState(cap4, op4);

        if (scrollCue) {
            const cueOp = Math.max(0, 1 - p * 8.5);
            scrollCue.style.opacity = cueOp.toFixed(3);
            scrollCue.style.pointerEvents = cueOp > 0.1 ? 'auto' : 'none';
        }
        if (bottomLedger) {
            const brOp = 1 - smoothstep(0.18, 0.36, p);
            bottomLedger.style.opacity = brOp.toFixed(3);
            bottomLedger.style.pointerEvents = brOp > 0.15 ? 'auto' : 'none';
        }

        let activeIdx = 0;
        if (p >= 0.76) activeIdx = 3;
        else if (p >= 0.43) activeIdx = 2;
        else if (p >= 0.12) activeIdx = 1;
        railBtns.forEach((btn, idx) => btn.classList.toggle('active', idx === activeIdx));
    }

    function paintCinemaFrame(p) {
        const idx = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(p * (TOTAL_FRAMES - 1))));
        const img = findNearestLoaded(idx);
        if (!img) return;
        drawCoverImage(img);
    }

    function getTrackScrollable() {
        return Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
    }

    function syncFromWindowScroll() {
        const rawP = Math.max(0, Math.min(1, (window.scrollY - scrollTrack.offsetTop) / getTrackScrollable()));
        if (!hasScrollParam || rawP > 0.005) {
            targetProgress = rawP;
            needsPaint = true;
        }
    }
    window.addEventListener('scroll', syncFromWindowScroll, { passive: true });
    syncFromWindowScroll();

    function scrollToStageProgress(targetP) {
        window.scrollTo({
            top: scrollTrack.offsetTop + targetP * getTrackScrollable(),
            behavior: 'smooth'
        });
    }

    railBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            scrollToStageProgress(parseFloat(btn.getAttribute('data-target-progress') || '0'));
        });
    });

    if (scrollCue) scrollCue.addEventListener('click', () => scrollToStageProgress(0.28));
    const heroUnwrapBtn = document.getElementById('btn-hero-unwrap');
    if (heroUnwrapBtn) heroUnwrapBtn.addEventListener('click', () => scrollToStageProgress(0.60));

    window.addEventListener('mousemove', (e) => {
        if (!isStageVisible) return;
        targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
        needsPaint = true;
    }, { passive: true });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            isStageVisible = entry.isIntersecting;
            if (isStageVisible) needsPaint = true;
        });
    }, { threshold: 0.01 });
    observer.observe(scrollTrack);

    function tick() {
        requestAnimationFrame(tick);
        if (!isStageVisible && Math.abs(targetProgress - smoothProgress) < 0.001) return;

        const dp = targetProgress - smoothProgress;
        if (Math.abs(dp) > 0.00012) {
            smoothProgress += dp * 0.115;
            updateOverlayUI(smoothProgress);
            needsPaint = true;
        } else if (Math.abs(dp) > 0) {
            smoothProgress = targetProgress;
            updateOverlayUI(smoothProgress);
            needsPaint = true;
        }

        const dx = targetMouseX - curMouseX;
        const dy = targetMouseY - curMouseY;
        if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
            curMouseX += dx * 0.08;
            curMouseY += dy * 0.08;
            needsPaint = true;
        }

        if (needsPaint) {
            paintCinemaFrame(smoothProgress);
            needsPaint = false;
        }
    }

    updateOverlayUI(initialProgress);
    if (urlParams.has('view')) {
        const viewId = urlParams.get('view');
        const allSecs = document.querySelectorAll('main > section');
        let found = false;
        allSecs.forEach((s) => {
            if (s.id === viewId) found = true;
            if (!found) s.style.display = 'none';
        });
    }
    requestAnimationFrame(tick);
}

/* ==========================================================================
   3. A5 LETTER + C5 ENVELOPE PREVIEW STUDIO (#simulator)
   ========================================================================== */
function initLiveCNCScribeSimulator() {
    const salInput = document.getElementById('sim-salutation');
    const signoffInput = document.getElementById('sim-signoff');
    const sigInput = document.getElementById('sim-signature');
    const msgInput = document.getElementById('sim-message');
    const charNote = document.getElementById('sim-char-note');
    const canvas = document.getElementById('argon-scribe-canvas');
    const c5Canvas = document.getElementById('c5-address-canvas');
    const deskStage = document.getElementById('a5-desk-stage');
    const ragSheet = document.getElementById('live-rag-sheet');
    const c5Envelope = document.getElementById('paired-c5-envelope');
    const a5PhotoPlate = document.getElementById('a5-photo-plate');
    const c5PhotoPlate = document.getElementById('c5-photo-plate');
    const deskFormatPill = document.getElementById('desk-format-pill');
    const waxSealEl = document.getElementById('sheet-wax-seal');
    const waxCaptionEl = document.getElementById('wax-caption-label');
    const specText = document.getElementById('cnc-spec-text');
    const activeInkLabel = document.getElementById('active-ink-label');
    const activeWaxLabel = document.getElementById('active-wax-label');
    const activeHandLabel = document.getElementById('active-hand-label');
    const activePaperLabel = document.getElementById('active-paper-label');

    if (!salInput || !msgInput || !canvas || !window.ArgonScribeEngine) return;

    const ctx = canvas.getContext('2d');
    const c5Ctx = c5Canvas ? c5Canvas.getContext('2d') : null;

    const HAND_NAMES = {
        Eve: 'Fluid Modern',
        Arthur: 'Classic Cursive',
        Clara: 'Chancery Italic',
        Sophia: 'Airy Script',
        Maya: 'Warm Journal',
        Adam: 'Clean Print'
    };
    const STOCK_NAMES = {
        ivory: 'Warm Ivory Rag',
        parchment: 'Florentine Cream',
        'french-blue': 'Dusty Blue Rag',
        sage: 'Sage Celadon',
        blush: 'Blush Stone'
    };

    const state = {
        writerName: 'Eve',
        rhythmMode: 'natural',
        edgeStyle: 'deckle',
        motifId: 'none',
        inkHex: '#2A1B13',
        inkName: 'Walnut Sepia',
        waxType: 'gold',
        waxName: 'Antique Brass',
        stock: 'ivory',
        viewMode: 'ink',
        seed: 202611,
        compiled: null
    };
    window.engramScribeState = state;

    let activePlotTween = null;
    let logicalW = 540;
    let logicalH = 381;

    function syncCanvasResolution() {
        const rect = canvas.getBoundingClientRect();
        logicalW = Math.max(300, Math.round(rect.width || 540));
        logicalH = Math.max(212, Math.round(rect.height || Math.round(logicalW * (148 / 210))));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (canvas.width !== logicalW * dpr || canvas.height !== logicalH * dpr) {
            canvas.width = logicalW * dpr;
            canvas.height = logicalH * dpr;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function extractRecipientFromSalutation(salStr) {
        const cleaned = (salStr || '')
            .replace(/^(my\s+dearest|dearest|dear|respected|to)\s+/i, '')
            .replace(/[,:;!]+$/, '')
            .trim();
        return cleaned || 'Vikram';
    }

    function renderC5EnvelopeAddress() {
        if (!c5Canvas || !c5Ctx) return;
        const rect = c5Canvas.getBoundingClientRect();
        const w = Math.max(220, Math.round(rect.width || 320));
        const h = Math.max(64, Math.round(rect.height || 80));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (c5Canvas.width !== w * dpr || c5Canvas.height !== h * dpr) {
            c5Canvas.width = w * dpr;
            c5Canvas.height = h * dpr;
        }
        c5Ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const recipientName = extractRecipientFromSalutation(salInput.value);
        const envCompiled = window.ArgonScribeEngine.compilePageDocument({
            salutation: recipientName,
            body: '',
            signoff: '',
            signatureName: '',
            writerName: state.writerName,
            motifId: 'none',
            centerAlign: true,
            canvasWidth: w,
            canvasHeight: h,
            seed: state.seed + 7
        });
        window.ArgonScribeEngine.renderSegmentsToCanvas(
            c5Ctx,
            w,
            h,
            envCompiled,
            envCompiled.segments.length,
            { inkColor: state.inkHex, viewMode: 'ink' }
        );
    }

    function updateCharCounter() {
        if (!charNote || !msgInput) return;
        const len = (msgInput.value || '').length;
        const max = parseInt(msgInput.getAttribute('maxlength') || '240', 10);
        charNote.textContent = `${len} / ${max}`;
    }

    function updateSpecTelemetry() {
        const stockLabel = STOCK_NAMES[state.stock] || 'Warm Ivory Rag';
        const handLabel = HAND_NAMES[state.writerName] || 'Fluid Modern';
        const edgeLabel = state.edgeStyle === 'cut' ? 'CRISP CUT' : 'HAND-TORN DECKLE';
        if (specText) {
            specText.textContent = `${stockLabel} (${state.edgeStyle === 'cut' ? 'Crisp Cut' : 'Deckle'}) · ${handLabel} · ${state.inkName} Ink · ${state.waxName} Wax`;
        }
        if (deskFormatPill) {
            deskFormatPill.textContent = `A5 HORIZONTAL · 210 × 148 MM · ${edgeLabel}`;
        }
        if (activeInkLabel) activeInkLabel.textContent = state.inkName;
        if (activeWaxLabel) activeWaxLabel.textContent = state.waxName;
        if (activeHandLabel) activeHandLabel.textContent = handLabel;
        if (activePaperLabel) activePaperLabel.textContent = stockLabel.replace(' Rag', '');
        updateCharCounter();
    }

    function buildCompilePayload() {
        return {
            salutation: salInput.value || 'Dear Friend,',
            body: msgInput.value || '',
            signoff: (signoffInput && signoffInput.value) ? signoffInput.value : 'Warmly,',
            signatureName: (sigInput && sigInput.value) ? sigInput.value : 'Devam Burhan',
            writerName: state.writerName,
            rhythmMode: state.rhythmMode,
            motifId: state.motifId,
            canvasWidth: logicalW,
            canvasHeight: logicalH,
            seed: state.seed
        };
    }

    function recompileAndRenderFull() {
        if (activePlotTween) {
            activePlotTween.kill();
            activePlotTween = null;
        }
        syncCanvasResolution();
        state.compiled = window.ArgonScribeEngine.compilePageDocument(buildCompilePayload());
        window.ArgonScribeEngine.renderSegmentsToCanvas(
            ctx,
            logicalW,
            logicalH,
            state.compiled,
            state.compiled.segments.length,
            { inkColor: state.inkHex, viewMode: state.viewMode }
        );
        renderC5EnvelopeAddress();
        updateSpecTelemetry();
    }

    function stampWaxAnimation() {
        if (!waxSealEl || typeof gsap === 'undefined') return;
        gsap.fromTo(waxSealEl,
            { scale: 1.42, opacity: 0.35, rotation: -14 },
            { scale: 1.0, opacity: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.1)' }
        );
    }

    function triggerLiveCNCPlot(durationSec = 2.4) {
        if (activePlotTween) {
            activePlotTween.kill();
            activePlotTween = null;
        }
        if (deskStage && deskStage.getAttribute('data-desk-view') === 'envelope') {
            setDeskView('letter');
        }
        syncCanvasResolution();
        state.compiled = window.ArgonScribeEngine.compilePageDocument(buildCompilePayload());
        renderC5EnvelopeAddress();
        updateSpecTelemetry();

        const totalSegs = state.compiled.segments.length;
        if (!totalSegs || typeof gsap === 'undefined') {
            recompileAndRenderFull();
            return;
        }

        const playhead = { idx: 0 };
        activePlotTween = gsap.to(playhead, {
            idx: totalSegs,
            duration: durationSec,
            ease: 'power1.inOut',
            onUpdate: () => {
                const curIdx = Math.min(totalSegs, Math.max(1, Math.floor(playhead.idx)));
                window.ArgonScribeEngine.renderSegmentsToCanvas(
                    ctx,
                    logicalW,
                    logicalH,
                    state.compiled,
                    curIdx,
                    { inkColor: state.inkHex, viewMode: state.viewMode }
                );
            },
            onComplete: () => {
                activePlotTween = null;
                window.ArgonScribeEngine.renderSegmentsToCanvas(
                    ctx,
                    logicalW,
                    logicalH,
                    state.compiled,
                    totalSegs,
                    { inkColor: state.inkHex, viewMode: state.viewMode }
                );
                stampWaxAnimation();
            }
        });
    }

    function setDeskView(viewName) {
        if (!deskStage) return;
        const target = viewName === 'envelope' ? 'envelope' : 'letter';
        deskStage.setAttribute('data-desk-view', target);
        document.querySelectorAll('.desk-view-tab').forEach((tab) => {
            const active = tab.getAttribute('data-view-target') === target;
            tab.classList.toggle('active', active);
            tab.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        requestAnimationFrame(() => {
            renderC5EnvelopeAddress();
            if (target === 'envelope') stampWaxAnimation();
        });
    }

    document.querySelectorAll('.desk-view-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
            setDeskView(tab.getAttribute('data-view-target') || 'letter');
        });
    });

    if (c5Envelope) {
        c5Envelope.addEventListener('click', (e) => {
            if (deskStage && deskStage.getAttribute('data-desk-view') === 'letter' && !e.target.closest('#sheet-wax-seal')) {
                setDeskView('envelope');
            }
        });
    }
    if (ragSheet) {
        ragSheet.addEventListener('click', () => {
            if (deskStage && deskStage.getAttribute('data-desk-view') === 'envelope') {
                setDeskView('letter');
            }
        });
    }

    // Live Wording Inputs
    [salInput, signoffInput, sigInput, msgInput].forEach((inp) => {
        if (!inp) return;
        inp.addEventListener('input', recompileAndRenderFull);
    });

    function applyStockAndEdge(stockVal, edgeVal) {
        if (stockVal) state.stock = stockVal;
        if (edgeVal) state.edgeStyle = edgeVal;
        document.querySelectorAll('.stock-btn').forEach(b => {
            b.classList.toggle('active', b.getAttribute('data-stock') === state.stock);
        });
        document.querySelectorAll('.edge-pill').forEach(b => {
            b.classList.toggle('active', b.getAttribute('data-edge') === state.edgeStyle);
        });
        const cutSuffix = state.edgeStyle === 'cut' ? '_cut' : '';
        if (a5PhotoPlate) {
            a5PhotoPlate.src = `assets/stationery/a5_${state.stock}${cutSuffix}.png?v=22`;
        }
        if (c5PhotoPlate) {
            c5PhotoPlate.src = `assets/stationery/c5_${state.stock}.png?v=22`;
        }
    }

    // Unified 9-Occasion Presets (including Blank Card)
    document.querySelectorAll('.preset-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('.preset-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');

            const isBlank = chip.classList.contains('preset-chip-blank');
            salInput.value = chip.getAttribute('data-salutation') || '';
            msgInput.value = chip.getAttribute('data-body') || '';
            if (signoffInput) signoffInput.value = chip.getAttribute('data-signoff') || 'Warmly,';
            if (sigInput) sigInput.value = chip.getAttribute('data-sig') || 'Devam Burhan';

            const wName = chip.getAttribute('data-writer') || 'Eve';
            state.writerName = wName;
            document.querySelectorAll('#writer-dna-grid .script-btn').forEach(b => {
                b.classList.toggle('active', b.getAttribute('data-writer') === wName);
            });

            const rMode = chip.getAttribute('data-rhythm') || 'natural';
            state.rhythmMode = rMode;
            document.querySelectorAll('.rhythm-pill').forEach(b => {
                b.classList.toggle('active', b.getAttribute('data-rhythm') === rMode);
            });

            const mId = chip.getAttribute('data-motif') || 'none';
            state.motifId = mId;
            document.querySelectorAll('.motif-pill').forEach(b => {
                b.classList.toggle('active', b.getAttribute('data-motif') === mId);
            });

            applyStockAndEdge(chip.getAttribute('data-stock') || 'ivory', chip.getAttribute('data-edge') || 'deckle');

            const iHex = chip.getAttribute('data-ink') || '#2A1B13';
            state.inkHex = iHex;
            document.querySelectorAll('#ink-swatches .swatch-btn').forEach(b => {
                const match = b.getAttribute('data-ink') === iHex;
                b.classList.toggle('active', match);
                if (match) state.inkName = b.getAttribute('data-name') || state.inkName;
            });

            const wType = chip.getAttribute('data-wax') || 'gold';
            state.waxType = wType;
            document.querySelectorAll('#wax-swatches .wax-swatch-btn').forEach(b => {
                const match = b.getAttribute('data-wax') === wType;
                b.classList.toggle('active', match);
                if (match) state.waxName = b.getAttribute('data-label') || state.waxName;
            });
            if (waxSealEl) waxSealEl.className = `sheet-wax-seal wax-${wType} stamped`;
            if (waxCaptionEl) waxCaptionEl.textContent = `${state.waxName.toUpperCase()} WAX`;

            state.seed = window.ArgonScribeEngine.hashString(salInput.value + wName + rMode + mId);
            if (isBlank) {
                recompileAndRenderFull();
                msgInput.focus();
            } else {
                triggerLiveCNCPlot(2.0);
            }
        });
    });

    // 6 House Handwriting Styles
    document.querySelectorAll('#writer-dna-grid .script-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#writer-dna-grid .script-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.writerName = btn.getAttribute('data-writer') || 'Eve';
            triggerLiveCNCPlot(1.7);
        });
    });

    // 3 Within-Style Rhythm Variations (Composed / Natural / Expressive)
    document.querySelectorAll('.rhythm-pill').forEach((pill) => {
        pill.addEventListener('click', () => {
            document.querySelectorAll('.rhythm-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            state.rhythmMode = pill.getAttribute('data-rhythm') || 'natural';
            recompileAndRenderFull();
        });
    });

    // Sheet Edge Variation (Hand-Torn Deckle / Crisp Bevel Cut)
    document.querySelectorAll('.edge-pill').forEach((pill) => {
        pill.addEventListener('click', () => {
            applyStockAndEdge(null, pill.getAttribute('data-edge') || 'deckle');
            updateSpecTelemetry();
        });
    });

    // Optional Top Letterhead Mark (Plain / Initials / Sprig)
    document.querySelectorAll('.motif-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.motif-pill').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.motifId = btn.getAttribute('data-motif') || 'none';
            recompileAndRenderFull();
        });
    });

    // Pen Ink Swatches
    document.querySelectorAll('#ink-swatches .swatch-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#ink-swatches .swatch-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.inkHex = btn.getAttribute('data-ink') || '#2B1E18';
            state.inkName = btn.getAttribute('data-name') || 'Walnut Brown';
            recompileAndRenderFull();
        });
    });

    // Envelope Wax Seal Swatches
    document.querySelectorAll('#wax-swatches .wax-swatch-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#wax-swatches .wax-swatch-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.waxType = btn.getAttribute('data-wax') || 'gold';
            state.waxName = btn.getAttribute('data-label') || 'Antique Gold';
            if (waxSealEl) {
                waxSealEl.className = `sheet-wax-seal wax-${state.waxType} stamped`;
                stampWaxAnimation();
            }
            if (waxCaptionEl) waxCaptionEl.textContent = `${state.waxName.toUpperCase()} WAX`;
            updateSpecTelemetry();
        });
    });

    // Paper & Envelope Tone Selector
    document.querySelectorAll('.stock-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            applyStockAndEdge(btn.getAttribute('data-stock') || 'ivory', null);
            updateSpecTelemetry();
        });
    });

    const plotBtn = document.getElementById('btn-replay-scribe');
    if (plotBtn) plotBtn.addEventListener('click', () => triggerLiveCNCPlot(2.3));

    const rerollBtn = document.getElementById('btn-reroll-dna');
    if (rerollBtn) {
        rerollBtn.addEventListener('click', () => {
            state.seed = (state.seed * 1664525 + 1013904223) >>> 0;
            triggerLiveCNCPlot(1.7);
        });
    }

    if (waxSealEl) waxSealEl.addEventListener('click', stampWaxAnimation);

    // Initial render + responsive resize handling
    recompileAndRenderFull();
    let resizeTimer = null;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(recompileAndRenderFull, 140);
    }, { passive: true });
}

/* ==========================================================================
   4. ANATOMY OF AN HEIRLOOM — 2.5X OPTICAL LOUPE & PIN HOTSPOTS (#anatomy)
   ========================================================================== */
function initAnatomyLoupeInspector() {
    const imgContainer = document.getElementById('anatomy-img-container');
    const mainImg = document.getElementById('anatomy-main-img');
    const loupe = document.getElementById('optical-loupe');

    const pinTag = document.getElementById('dossier-pin-tag');
    const specCode = document.getElementById('dossier-spec-code');
    const titleEl = document.getElementById('dossier-title');
    const descEl = document.getElementById('dossier-desc');
    const provEl = document.getElementById('dossier-prov');
    const finishEl = document.getElementById('dossier-finish');
    const sensoryEl = document.getElementById('dossier-sensory');

    if (!imgContainer || !mainImg || !loupe) return;

    const calloutData = [
        {
            tag: 'CALLOUT 01 / 05',
            code: 'HAND-FINISHED',
            title: 'Gilded Scallop Flap',
            desc: 'Collector envelope flaps are cut along a classical baroque scallop curve and finished with a warm gilded rim that catches directional desk light as the flap lifts.',
            prov: 'Cold-Press Dusty-Blue Cotton Rag',
            finish: 'Gilded Scallop Border & Damask Interior',
            sensory: 'Crisp fibrous resistance upon unsealing'
        },
        {
            tag: 'CALLOUT 02 / 05',
            code: 'RELIEF DEPTH: 1.8MM',
            title: 'Milled Brass Floral Wax Seal',
            desc: 'Stamped into molten pine-resin and beeswax using a deep-milled solid brass die. Each seal bears high-relief botanical petals that part cleanly along the flap.',
            prov: 'Flexible Archival Sealing Wax',
            finish: 'Hand-Burnished Antique Brass Patina',
            sensory: 'Cool sculpted wax relief'
        },
        {
            tag: 'CALLOUT 03 / 05',
            code: 'BINDING: HAND-TIED',
            title: 'Hand-Tied Ribbon & Cord Binding',
            desc: 'Wrapped vertically along the left spine in woven ribbon and tied by hand with natural cord, inviting the recipient to physically unbind the parcel.',
            prov: 'Artisanal Ribbon & Natural Cordage',
            finish: 'Hand-Knotted Atelier Bow',
            sensory: 'Soft woven ribbon & tactile knot'
        },
        {
            tag: 'CALLOUT 04 / 05',
            code: 'FILAMENT: SPUN TASSEL',
            title: 'Dusty-Blue Tassel & Botanical Charm',
            desc: 'Suspended from the spine binding are an antiqued botanical leaf charm, accent beads, and a dusty-blue spun tassel that sways gently as the parcel is lifted.',
            prov: 'Spun Tassel & Cast Antiqued Bronze',
            finish: 'Whipped Tassel Crown',
            sensory: 'Fluid kinetic movement in the hand'
        },
        {
            tag: 'CALLOUT 05 / 05',
            code: 'PIGMENT: ARCHIVAL GOUACHE',
            title: 'Gilded Botanical Relief & Painted Bluebird',
            desc: 'Adorning the lower pocket is a delicate botanical cherry-blossom bough rendered in warm gold and gouache, centered around an illustrated songbird perched beneath the wax seal.',
            prov: 'Warm Metallic Pigment & Matte Gouache',
            finish: 'Recessed into Cotton Rag Tooth',
            sensory: 'Subtle raised pigment relief under fingertips'
        }
    ];

    function setActivePin(index) {
        const d = calloutData[index] || calloutData[0];
        if (pinTag) pinTag.textContent = d.tag;
        if (specCode) specCode.textContent = d.code;
        if (titleEl) titleEl.textContent = d.title;
        if (descEl) descEl.textContent = d.desc;
        if (provEl) provEl.textContent = d.prov;
        if (finishEl) finishEl.textContent = d.finish;
        if (sensoryEl) sensoryEl.textContent = d.sensory;

        document.querySelectorAll('.anatomy-pin').forEach((p, idx) => {
            p.classList.toggle('active', idx === index);
        });
        document.querySelectorAll('.callout-list-item').forEach((item, idx) => {
            item.classList.toggle('active', idx === index);
        });
    }

    document.querySelectorAll('.anatomy-pin').forEach((pin) => {
        pin.addEventListener('click', (e) => {
            e.stopPropagation();
            const idx = parseInt(pin.getAttribute('data-pin') || '0', 10);
            setActivePin(idx);
        });
    });

    document.querySelectorAll('.callout-list-item').forEach((item) => {
        item.addEventListener('click', () => {
            const idx = parseInt(item.getAttribute('data-pin') || '0', 10);
            setActivePin(idx);
        });
    });

    // Specimen View Switcher
    function updateLoupeBackground() {
        loupe.style.backgroundImage = `url('${mainImg.getAttribute('src')}')`;
    }
    updateLoupeBackground();

    const calloutList = document.getElementById('anatomy-callout-list');
    document.querySelectorAll('.specimen-thumb-btn').forEach((btn, idx) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.specimen-thumb-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const src = btn.getAttribute('data-img');
            if (src) {
                mainImg.setAttribute('src', src);
                updateLoupeBackground();
            }

            // Numbered hotspot pins (1..5) belong STRICTLY to Plate 0 (Collector Obverse) ONLY!
            const plateIdx = parseInt(btn.getAttribute('data-plate-index') ?? String(idx), 10);
            const isCollectorObverse = plateIdx === 0;
            document.querySelectorAll('.anatomy-pin').forEach((pin) => {
                pin.style.display = isCollectorObverse ? 'flex' : 'none';
            });
            if (calloutList) {
                calloutList.style.display = isCollectorObverse ? 'flex' : 'none';
            }

            if (isCollectorObverse) {
                setActivePin(0);
            } else {
                if (pinTag) pinTag.textContent = btn.getAttribute('data-tag') || `PLATE 0${plateIdx + 1}`;
                if (specCode) specCode.textContent = btn.getAttribute('data-code') || 'ARCHIVAL SPECIMEN';
                if (titleEl) titleEl.textContent = btn.getAttribute('data-title') || '';
                if (descEl) descEl.textContent = btn.getAttribute('data-desc') || '';
                if (provEl) provEl.textContent = btn.getAttribute('data-prov') || '';
                if (finishEl) finishEl.textContent = btn.getAttribute('data-finish') || '';
                if (sensoryEl) sensoryEl.textContent = btn.getAttribute('data-sensory') || '';
            }
        });
    });

    // 2.5x Optical Loupe Mouse Tracking
    const zoom = 2.4;
    imgContainer.addEventListener('mouseenter', () => {
        updateLoupeBackground();
        loupe.classList.add('active');
    });

    imgContainer.addEventListener('mouseleave', () => {
        loupe.classList.remove('active');
    });

    function moveLoupeAtClientXY(clientX, clientY) {
        const rect = imgContainer.getBoundingClientRect();
        const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
        const y = Math.max(0, Math.min(rect.height, clientY - rect.top));

        loupe.style.left = `${x}px`;
        loupe.style.top = `${y}px`;
        loupe.style.backgroundSize = `${rect.width * zoom}px ${rect.height * zoom}px`;

        const bgX = -(x * zoom - loupe.offsetWidth / 2);
        const bgY = -(y * zoom - loupe.offsetHeight / 2);
        loupe.style.backgroundPosition = `${bgX}px ${bgY}px`;
    }

    imgContainer.addEventListener('mousemove', (e) => {
        moveLoupeAtClientXY(e.clientX, e.clientY);
    }, { passive: true });

    imgContainer.addEventListener('touchstart', (e) => {
        if (!e.touches.length) return;
        updateLoupeBackground();
        loupe.classList.add('active');
        moveLoupeAtClientXY(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    imgContainer.addEventListener('touchmove', (e) => {
        if (!e.touches.length) return;
        moveLoupeAtClientXY(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    imgContainer.addEventListener('touchend', () => {
        loupe.classList.remove('active');
    }, { passive: true });
}

/* ==========================================================================
   5. CNC HARDWARE VIEW TOGGLE, ARCHIVAL LIGHTBOX & COMMISSION FORM
   ========================================================================== */
function initHardwareViewToggle() {
    const activeImg = document.getElementById('active-plotter-img');
    const hudLeft = document.getElementById('plotter-hud-left');
    const hudRight = document.getElementById('plotter-hud-right');
    if (!activeImg) return;

    document.querySelectorAll('.plotter-view-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.plotter-view-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const src = btn.getAttribute('data-src');
            const fit = btn.getAttribute('data-fit') || 'cover';
            const hl = btn.getAttribute('data-hud-left');
            const hr = btn.getAttribute('data-hud-right');
            if (src) {
                activeImg.style.objectFit = fit;
                activeImg.setAttribute('src', src);
            }
            if (hudLeft && hl) hudLeft.textContent = hl;
            if (hudRight && hr) hudRight.textContent = hr;
        });
    });
}

function initArchivalLightbox() {
    const modal = document.getElementById('lightbox-modal');
    const closeBtn = document.getElementById('lightbox-close');
    const lbImg = document.getElementById('lightbox-img');
    const lbTitle = document.getElementById('lightbox-title');
    const lbMeta = document.getElementById('lightbox-meta');
    if (!modal || !lbImg) return;

    document.querySelectorAll('.archive-card').forEach((card) => {
        card.addEventListener('click', () => {
            const src = card.getAttribute('data-lightbox');
            const title = card.getAttribute('data-title') || '';
            const meta = card.getAttribute('data-meta') || '';
            if (src) {
                lbImg.setAttribute('src', src);
                if (lbTitle) lbTitle.textContent = title;
                if (lbMeta) lbMeta.textContent = meta;
                modal.classList.add('open');
                modal.setAttribute('aria-hidden', 'false');
            }
        });
    });

    function closeLightbox() {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
    }

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeLightbox();
    });
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeLightbox();
    });
}

function initWetInkComparisonSlider() {
    const range = document.getElementById('ink-compare-range');
    const clip = document.getElementById('ink-compare-clip');
    const handle = document.getElementById('ink-compare-handle');
    if (!range || !clip || !handle) return;

    function updateSplit(pct) {
        const clamped = Math.max(6, Math.min(94, pct));
        clip.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
        handle.style.left = `${clamped}%`;
    }

    range.addEventListener('input', () => {
        updateSplit(parseFloat(range.value) || 44);
    });
    updateSplit(parseFloat(range.value) || 44);
}

function initCommissionFoliosAndForm() {
    const folioInput = document.getElementById('req-folio');
    const inquireSection = document.getElementById('inquire');
    const simulatorSection = document.getElementById('simulator');
    const form = document.getElementById('commission-form');
    const feedback = document.getElementById('form-feedback');
    const confCard = document.getElementById('dossier-confirmation-card');
    const confRef = document.getElementById('dossier-ref-code');
    const confStatus = document.getElementById('dossier-conf-status');
    const confSummary = document.getElementById('dossier-conf-summary');
    const btnEmail = document.getElementById('btn-handoff-email');
    const btnWhatsapp = document.getElementById('btn-handoff-whatsapp');
    const btnDownload = document.getElementById('btn-handoff-download');
    const btnToggleQr = document.getElementById('btn-toggle-upi-qr');
    const upiBox = document.getElementById('upi-qr-payment-box');
    const upiImg = document.getElementById('upi-qr-img');
    const upiHeading = document.getElementById('upi-amount-heading');
    const btnUpiDeeplink = document.getElementById('btn-upi-deeplink');

    // Dual-Intent Buyer Switcher Elements
    const intentTabs = document.querySelectorAll('.intent-tab');
    const gridBrands = document.getElementById('editions-grid-brands');
    const gridPersonal = document.getElementById('editions-grid-personal');
    const presetsBrands = document.getElementById('presets-brands');
    const presetsPersonal = document.getElementById('presets-personal');
    const editionsDesc = document.getElementById('editions-mode-desc');
    const receiptModePill = document.getElementById('receipt-mode-pill');
    const labelCompany = document.getElementById('label-company');
    const inputCompany = document.getElementById('req-company');
    const heroSampleBtn = document.getElementById('btn-hero-sample');

    // Live Storefront Order Bag Elements
    const editionSelect = document.getElementById('order-edition-select');
    const paymentSelect = document.getElementById('req-payment');
    const qtyInput = document.getElementById('order-qty-input');
    const qtyMinus = document.getElementById('qty-minus');
    const qtyPlus = document.getElementById('qty-plus');
    const navBagLabel = document.getElementById('nav-bag-label');
    const composerEdLabel = document.getElementById('composer-edition-label');
    const composerTotalEl = document.getElementById('composer-live-total');
    const recStock = document.getElementById('rec-stock');
    const recInk = document.getElementById('rec-ink');
    const recWax = document.getElementById('rec-wax');
    const recRateNote = document.getElementById('rec-rate-note');
    const recGrandTotal = document.getElementById('rec-grand-total');
    const submitBtnText = document.getElementById('submit-order-btn-text');

    // 3-Mode Recipient Roster / CSV Elements
    const recModeBtns = document.querySelectorAll('.rec-mode-btn');
    const panelLater = document.getElementById('rec-panel-later');
    const panelSingle = document.getElementById('rec-panel-single');
    const panelCsv = document.getElementById('rec-panel-csv');
    const csvFileInput = document.getElementById('csv-file-input');
    const csvPasteArea = document.getElementById('csv-paste-area');
    const csvStatusBadge = document.getElementById('csv-parse-status');
    const btnDownloadCsvTpl = document.getElementById('btn-download-csv-tpl');

    const EDITIONS = {
        // Brands & Principals
        sample:      { name: 'Evaluation Specimen',       intent: 'brands',   defaultQty: 1,   unitPrice: 499, fixedTotal: null, note: '100% credited back on any 25+ commission' },
        pilot25:     { name: 'The Founding 25',           intent: 'brands',   defaultQty: 25,  unitPrice: 200, fixedTotal: { qty: 25, amount: 4999 }, note: 'All-inclusive 25-letter pilot + custom emblem' },
        folio1:      { name: 'Classic Laid Folio',        intent: 'brands',   defaultQty: 100, unitPrice: 149, fixedTotal: null, note: 'Classic Laid Cream + addressed C5' },
        campaign:    { name: 'Cotton Rag Autograph',      intent: 'brands',   defaultQty: 50,  unitPrice: 249, fixedTotal: null, note: 'Hand-torn Cotton Rag + founder signature capture' },
        // Personal & Gifting
        single:      { name: 'The Collector Single Gift', intent: 'personal', defaultQty: 1,   unitPrice: 499, fixedTotal: null, note: 'Collector ribbon, tassel & keepsake box' },
        trio3:       { name: 'The Milestone Trio',        intent: 'personal', defaultQty: 3,   unitPrice: 433, fixedTotal: { qty: 3, amount: 1299 }, note: '3 Collector heirloom letters · insured courier' },
        box10:       { name: 'The Intimate Box of 10',    intent: 'personal', defaultQty: 10,  unitPrice: 299, fixedTotal: null, note: '10 individually written cotton-rag letters' },
        celebration: { name: 'Celebration Suite',         intent: 'personal', defaultQty: 30,  unitPrice: 229, fixedTotal: null, note: 'Custom couple/family monogram + botanical wax' }
    };

    const HAND_LABELS = { Eve: 'Fluid Modern', Arthur: 'Classic Cursive', Clara: 'Chancery Italic', Sophia: 'Airy Script', Maya: 'Warm Journal', Adam: 'Clean Print' };
    const MOTIF_LABELS = { none: 'Plain Sheet', initials: 'Initials Crest', botanical: 'Botanical Sprig', monogram: '‘En’ Crest', tower: 'Initials Crest', sedan: 'Initials Crest', propeller: 'Botanical Sprig' };
    const STOCK_LABELS = {
        ivory: 'Horizontal A5 Warm Ivory + C5 Envelope',
        parchment: 'Horizontal A5 Florentine Cream + C5 Envelope',
        'french-blue': 'Horizontal A5 Dusty Blue + C5 Envelope',
        sage: 'Horizontal A5 Sage Celadon + C5 Envelope',
        blush: 'Horizontal A5 Blush Stone + C5 Envelope'
    };
    const PAYMENT_LABELS = {
        video_proof: '₹0 Reserve Now · Payment Link / Invoice After Video Proof',
        instant_upi: 'Instant Online Checkout (UPI / Card / Netbanking)',
        gst_invoice: 'Itemised Commercial Invoice / NEFT',
        demo_first: 'In-Person Sample Inspection First (Tricity / NCR)'
    };

    // Optional live Razorpay Key ID (populated via window.ENGRAM_RAZORPAY_KEY_ID or payment_config.json)
    let razorpayKeyId = (window.ENGRAM_RAZORPAY_KEY_ID || '').trim();
    fetch('payment_config.json')
        .then((r) => (r.ok ? r.json() : null))
        .then((cfg) => {
            if (cfg && cfg.razorpayKeyId) razorpayKeyId = String(cfg.razorpayKeyId).trim();
        })
        .catch(() => { /* static or pre-key fallback uses instant UPI QR seamlessly */ });

    function loadRazorpayCheckoutScript() {
        if (window.Razorpay) return Promise.resolve(true);
        return new Promise((resolve) => {
            const s = document.createElement('script');
            s.src = 'https://checkout.razorpay.com/v1/checkout.js';
            s.onload = () => resolve(!!window.Razorpay);
            s.onerror = () => resolve(false);
            document.head.appendChild(s);
        });
    }

    // Two-Track Split Settlement Auto-Selector:
    // - Track 1 (1–10 fixed tiers & ₹499 sample): defaults to Instant Online Payment
    // - Track 2 (20+ bespoke & corporate runs): defaults to ₹0 Reserve -> Payment Link / GST Invoice after Video Proof
    function autoSelectPaymentTrack(edId, qty) {
        if (!paymentSelect) return;
        const isSelfServeTier = ['sample', 'single', 'trio3', 'box10'].includes(edId) && qty <= 12;
        paymentSelect.value = isSelfServeTier ? 'instant_upi' : 'video_proof';
    }

    const orderState = {
        intentMode: 'brands',
        editionId: 'pilot25',
        qty: 25,
        recipientMode: 'later',
        parsedRecipients: []
    };

    function formatINR(num) {
        return '₹' + Math.round(num).toLocaleString('en-IN');
    }

    function computeOrderTotal() {
        const ed = EDITIONS[orderState.editionId] || EDITIONS.pilot25;
        const q = Math.max(1, orderState.qty);
        if (ed.fixedTotal && q === ed.fixedTotal.qty) return ed.fixedTotal.amount;
        return q * ed.unitPrice;
    }

    function setIntentMode(mode, selectDefaultEdition = true) {
        orderState.intentMode = mode === 'personal' ? 'personal' : 'brands';
        const isPersonal = orderState.intentMode === 'personal';

        intentTabs.forEach((tab) => {
            const active = tab.getAttribute('data-intent') === orderState.intentMode;
            tab.classList.toggle('active', active);
            tab.setAttribute('aria-selected', active ? 'true' : 'false');
        });

        if (gridBrands) gridBrands.hidden = isPersonal;
        if (gridPersonal) gridPersonal.hidden = !isPersonal;
        if (presetsBrands) presetsBrands.hidden = isPersonal;
        if (presetsPersonal) presetsPersonal.hidden = !isPersonal;

        if (editionsDesc) {
            editionsDesc.textContent = isPersonal
                ? 'Heirloom single letters, milestone trios, and intimate celebration suites written in liquid fountain ink and sealed in brass wax.'
                : 'High-retention physical outreach for luxury real estate, automotive handovers, wealth desks, and founder notes—backed by video proof before dispatch.';
        }
        if (receiptModePill) {
            receiptModePill.textContent = isPersonal ? 'PERSONAL & GIFTING DISPATCH' : 'BRAND & PRINCIPAL COMMISSION';
        }
        if (labelCompany && inputCompany) {
            labelCompany.textContent = isPersonal ? 'OCCASION OR GIFT NOTE (OPTIONAL)' : 'ORGANIZATION / BRAND';
            inputCompany.placeholder = isPersonal ? 'Anniversary / Parents / Wedding' : 'DLF Luxury / Private Office';
        }

        if (selectDefaultEdition) {
            orderState.editionId = isPersonal ? 'trio3' : 'pilot25';
            orderState.qty = EDITIONS[orderState.editionId].defaultQty;
            autoSelectPaymentTrack(orderState.editionId, orderState.qty);
            const unifiedChips = document.querySelectorAll('#presets-unified .preset-chip');
            const targetChip = isPersonal ? (unifiedChips[4] || unifiedChips[0]) : unifiedChips[0];
            if (targetChip) targetChip.click();
        }
        syncOrderUI();
    }

    function syncOrderUI() {
        const ed = EDITIONS[orderState.editionId] || EDITIONS.pilot25;
        const total = computeOrderTotal();
        const totalStr = formatINR(total);
        const scribe = window.engramScribeState || {};
        const payMethod = paymentSelect?.value || 'video_proof';

        if (editionSelect && editionSelect.value !== orderState.editionId) {
            editionSelect.value = orderState.editionId;
        }
        if (qtyInput && parseInt(qtyInput.value || '0', 10) !== orderState.qty) {
            qtyInput.value = String(orderState.qty);
        }

        document.querySelectorAll('.edition-product-card').forEach((card) => {
            card.classList.toggle('selected', card.getAttribute('data-edition-id') === orderState.editionId);
        });

        if (navBagLabel) navBagLabel.textContent = `Order Dispatch · ${totalStr}`;
        if (composerEdLabel) composerEdLabel.textContent = `${ed.name.toUpperCase()} (${orderState.qty})`;
        if (composerTotalEl) composerTotalEl.textContent = totalStr;
        if (recGrandTotal) recGrandTotal.textContent = totalStr;

        if (submitBtnText) {
            if (payMethod === 'instant_upi') {
                submitBtnText.textContent = `Pay Online & Confirm Order · ${totalStr}`;
            } else if (payMethod === 'demo_first') {
                submitBtnText.textContent = `Request Sample Inspection & Lock ${totalStr} Quote`;
            } else if (payMethod === 'gst_invoice') {
                submitBtnText.textContent = `Reserve & Request Commercial Invoice · ${totalStr}`;
            } else {
                submitBtnText.textContent = `Reserve Dispatch (₹0 Now · ${totalStr} After Video Proof)`;
            }
        }

        if (recRateNote) {
            recRateNote.textContent = (ed.fixedTotal && orderState.qty === ed.fixedTotal.qty)
                ? ed.note
                : `${orderState.qty} × ₹${ed.unitPrice}/letter · ${ed.note}`;
        }

        const stockBase = STOCK_LABELS[scribe.stock || 'ivory'] || 'Horizontal A5 Warm Ivory + C5 Envelope';
        const edgeTag = scribe.edgeStyle === 'cut' ? 'Crisp Cut' : 'Deckle Edge';
        const handLabel = HAND_LABELS[scribe.writerName || 'Eve'] || 'Fluid Modern';
        if (recStock) recStock.textContent = `${stockBase} (${edgeTag})`;
        if (recInk) recInk.textContent = `${scribe.inkName || 'Walnut Sepia'} · ${handLabel}`;
        if (recWax) recWax.textContent = scribe.waxName || 'Antique Brass';

        if (folioInput) {
            folioInput.value = `${ed.name} (${orderState.qty} ${orderState.qty === 1 ? 'Letter' : 'Letters'} · ${totalStr})`;
        }
    }

    window.syncEngramOrderUI = syncOrderUI;

    intentTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            setIntentMode(tab.getAttribute('data-intent') || 'brands', true);
        });
    });

    if (heroSampleBtn) {
        heroSampleBtn.addEventListener('click', (e) => {
            e.preventDefault();
            orderState.editionId = 'sample';
            orderState.qty = 1;
            autoSelectPaymentTrack('sample', 1);
            setRecipientMode('single');
            syncOrderUI();
            if (inquireSection) inquireSection.scrollIntoView({ behavior: 'smooth' });
        });
    }

    // Storefront Edition Card Buttons
    document.querySelectorAll('.edition-product-card').forEach((card) => {
        const edId = card.getAttribute('data-edition-id') || 'pilot25';
        card.querySelectorAll('button[data-action]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = btn.getAttribute('data-action');
                if (EDITIONS[edId]) {
                    orderState.editionId = edId;
                    orderState.qty = EDITIONS[edId].defaultQty;
                    autoSelectPaymentTrack(edId, orderState.qty);
                    // Auto-switch to single address mode if ordering 1 letter!
                    if (orderState.qty === 1) setRecipientMode('single');
                    syncOrderUI();
                }
                const targetEl = action === 'customize' ? simulatorSection : inquireSection;
                if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
            });
        });
        card.addEventListener('click', () => {
            if (EDITIONS[edId]) {
                orderState.editionId = edId;
                orderState.qty = EDITIONS[edId].defaultQty;
                autoSelectPaymentTrack(edId, orderState.qty);
                syncOrderUI();
            }
        });
    });

    if (editionSelect) {
        editionSelect.addEventListener('change', () => {
            const val = editionSelect.value;
            if (EDITIONS[val]) {
                orderState.editionId = val;
                orderState.qty = EDITIONS[val].defaultQty;
                autoSelectPaymentTrack(val, orderState.qty);
                if (EDITIONS[val].intent !== orderState.intentMode) {
                    setIntentMode(EDITIONS[val].intent, false);
                }
                if (orderState.qty === 1) setRecipientMode('single');
                syncOrderUI();
            }
        });
    }

    if (paymentSelect) {
        paymentSelect.addEventListener('change', syncOrderUI);
    }

    if (qtyMinus) {
        qtyMinus.addEventListener('click', () => {
            const step = orderState.qty > 25 ? 5 : 1;
            orderState.qty = Math.max(1, orderState.qty - step);
            syncOrderUI();
        });
    }

    if (qtyPlus) {
        qtyPlus.addEventListener('click', () => {
            const step = orderState.qty >= 25 ? 5 : 1;
            orderState.qty = Math.min(5000, orderState.qty + step);
            syncOrderUI();
        });
    }

    if (qtyInput) {
        qtyInput.addEventListener('input', () => {
            const parsed = parseInt(qtyInput.value || '1', 10);
            if (!isNaN(parsed) && parsed >= 1) {
                orderState.qty = Math.min(5000, parsed);
                syncOrderUI();
            }
        });
    }

    // 3-Way Recipient Roster Switcher & CSV Parser
    function setRecipientMode(mode) {
        orderState.recipientMode = mode;
        recModeBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-rec-mode') === mode));
        if (panelLater) panelLater.hidden = mode !== 'later';
        if (panelSingle) panelSingle.hidden = mode !== 'single';
        if (panelCsv) panelCsv.hidden = mode !== 'csv';
    }

    recModeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            setRecipientMode(btn.getAttribute('data-rec-mode') || 'later');
        });
    });

    function parseRecipientText(rawText) {
        const lines = (rawText || '')
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter((l) => l.length > 2 && !/^recipient\s*name\s*,/i.test(l));
        orderState.parsedRecipients = lines.slice(0, 1000);
        if (csvStatusBadge) {
            csvStatusBadge.textContent = orderState.parsedRecipients.length > 0
                ? `✓ ${orderState.parsedRecipients.length} recipients ready`
                : '0 rows loaded';
        }
        if (orderState.parsedRecipients.length >= 1 && orderState.parsedRecipients.length !== orderState.qty) {
            orderState.qty = orderState.parsedRecipients.length;
            syncOrderUI();
        }
    }

    if (csvPasteArea) {
        csvPasteArea.addEventListener('input', () => parseRecipientText(csvPasteArea.value));
    }

    if (csvFileInput) {
        csvFileInput.addEventListener('change', () => {
            const file = csvFileInput.files && csvFileInput.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                const text = String(reader.result || '');
                if (csvPasteArea) csvPasteArea.value = text;
                parseRecipientText(text);
            };
            reader.readAsText(file);
        });
    }

    if (btnDownloadCsvTpl) {
        btnDownloadCsvTpl.addEventListener('click', () => {
            const sampleCsv = [
                'Recipient Name,Salutation,Custom Line (Optional),Full Delivery Address & PIN',
                'Harshvardhan Singh,Dear Harshvardhan,The Camellias Penthouse Preview,"42A Amrita Shergill Marg, New Delhi 110003"',
                'Rohan Malhotra,Dear Mr. Malhotra,Maybach S680 Handover,"House 114, Sector 9B, Chandigarh 160009"'
            ].join('\n');
            const blob = new Blob([sampleCsv], { type: 'text/csv;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'Engram_Recipient_List_Template.csv';
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        });
    }

    document.querySelectorAll('.stock-btn, .swatch-btn, .wax-swatch-btn, .script-btn, .motif-btn, .preset-chip').forEach((el) => {
        el.addEventListener('click', () => setTimeout(syncOrderUI, 20));
    });

    syncOrderUI();

    function populateUpiQr(totalINR, refId) {
        const vpa = '9996070107@upi';
        const upiUri = `upi://pay?pa=${encodeURIComponent(vpa)}&pn=${encodeURIComponent('Engram Atelier')}&am=${encodeURIComponent(String(totalINR))}&cu=INR&tn=${encodeURIComponent('Engram ' + refId)}`;
        if (btnUpiDeeplink) btnUpiDeeplink.href = upiUri;
        if (upiHeading) upiHeading.textContent = `Scan to Pay ${formatINR(totalINR)} via Any UPI App`;
        if (upiImg) {
            // 100% client-side offline scannable QR SVG/DataURI first (works 24/7 on static cloud & local without server dependency!)
            if (window.EngramQrSvg && typeof window.EngramQrSvg.toDataUrl === 'function') {
                const localDataUrl = window.EngramQrSvg.toDataUrl(upiUri);
                if (localDataUrl) {
                    upiImg.src = localDataUrl;
                    return;
                }
            }
            upiImg.onerror = () => {
                const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="132" height="132" viewBox="0 0 132 132"><rect width="132" height="132" fill="#FFFDF8" stroke="#B89040"/><text x="66" y="54" text-anchor="middle" font-family="monospace" font-size="11" fill="#1F1A17">UPI ID</text><text x="66" y="74" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="11" fill="#755614">${vpa}</text><text x="66" y="96" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#625850">Tap button to pay</text></svg>`;
                upiImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
            };
            upiImg.src = `api/upi_qr?amount=${encodeURIComponent(String(totalINR))}&ref=${encodeURIComponent(refId)}`;
        }
    }

    if (btnToggleQr && upiBox) {
        btnToggleQr.addEventListener('click', () => {
            upiBox.hidden = !upiBox.hidden;
            btnToggleQr.textContent = upiBox.hidden ? 'Show Instant UPI QR' : 'Hide UPI QR';
        });
    }

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = document.getElementById('btn-submit-commission');
            const nameVal = (document.getElementById('req-name')?.value || '').trim();
            const compVal = (document.getElementById('req-company')?.value || (orderState.intentMode === 'personal' ? 'Personal Gift' : 'Brand Commission')).trim();
            const emailVal = (document.getElementById('req-email')?.value || '').trim();
            const phoneVal = (document.getElementById('req-phone')?.value || '').trim();
            const payKey = paymentSelect?.value || 'video_proof';
            const paymentVal = PAYMENT_LABELS[payKey] || payKey;
            const deliveryVal = (document.getElementById('req-delivery-mode')?.value || '').trim();
            const folioVal = (folioInput?.value || '').trim();

            let recipientSummary = '';
            if (orderState.recipientMode === 'single') {
                recipientSummary = (document.getElementById('req-single-address')?.value || 'Single address pending').trim();
            } else if (orderState.recipientMode === 'csv') {
                recipientSummary = `CSV/Roster attached (${orderState.parsedRecipients.length} recipients)`;
            } else {
                const city = (document.getElementById('req-city-later')?.value || '').trim();
                recipientSummary = `Sharing list on WhatsApp${city ? ' · City: ' + city : ''}`;
            }

            const scribe = window.engramScribeState || {};
            const salVal = (document.getElementById('sim-salutation')?.value || '').trim();
            const signoffVal = (document.getElementById('sim-signoff')?.value || 'Warm regards,').trim();
            const sigVal = (document.getElementById('sim-signature')?.value || '').trim();
            const bodyVal = (document.getElementById('sim-message')?.value || '').trim();
            const totalINR = computeOrderTotal();

            const refId = `ENG-2026-${Math.floor(1000 + Math.random() * 9000)}`;
            let rzpPaymentId = null;

            // Track 1 Live Razorpay Modal (activates automatically once ENGRAM_RAZORPAY_KEY_ID is configured!)
            if (payKey === 'instant_upi' && razorpayKeyId) {
                const sdkReady = await loadRazorpayCheckoutScript();
                if (sdkReady && window.Razorpay) {
                    rzpPaymentId = await new Promise((resolve) => {
                        const rzp = new window.Razorpay({
                            key: razorpayKeyId,
                            amount: Math.round(totalINR * 100),
                            currency: 'INR',
                            name: 'ENGRAM ATELIER',
                            description: `${folioVal} · Ref ${refId}`,
                            prefill: { name: nameVal, email: emailVal, contact: phoneVal },
                            notes: { refId, edition: orderState.editionId, qty: String(orderState.qty) },
                            theme: { color: '#18120D', backdrop_color: 'rgba(13, 10, 7, 0.78)' },
                            modal: { ondismiss: () => resolve(null) },
                            handler: (response) => resolve(response.razorpay_payment_id || 'PAID')
                        });
                        rzp.open();
                    });
                    if (!rzpPaymentId) return; // User closed Razorpay modal before completing payment
                }
            }

            const payload = {
                refId,
                razorpayPaymentId: rzpPaymentId,
                timestamp: new Date().toISOString(),
                intentMode: orderState.intentMode,
                name: nameVal,
                organization: compVal,
                email: emailVal,
                phone: phoneVal,
                editionId: orderState.editionId,
                quantity: orderState.qty,
                totalINR,
                paymentMode: paymentVal,
                deliveryMode: deliveryVal,
                recipientMode: orderState.recipientMode,
                recipientSummary,
                recipientRows: orderState.parsedRecipients.slice(0, 250),
                folio: folioVal,
                scribeConfig: {
                    writerDNA: scribe.writerName || 'Arthur',
                    motif: scribe.motifId || 'none',
                    ink: scribe.inkName || 'Walnut Brown',
                    wax: scribe.waxName || 'Antique Gold',
                    stock: scribe.stock || 'ivory',
                    salutation: salVal,
                    signoff: signoffVal,
                    signature: sigVal,
                    sampleMessage: bodyVal
                }
            };

            try {
                const existing = JSON.parse(localStorage.getItem('engram_orders') || '[]');
                existing.push(payload);
                localStorage.setItem('engram_orders', JSON.stringify(existing));
            } catch (_) { /* ignore storage quota */ }

            let backendSaved = false;
            try {
                const resp = await fetch('api/leads', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                if (resp.ok) backendSaved = true;
            } catch (_) {
                backendSaved = false;
            }

            const dossierText = [
                `ENGRAM ATELIER — DISPATCH ORDER RECEIPT (${refId})`,
                `============================================================`,
                `Client:         ${nameVal} (${compVal})`,
                `WhatsApp/Email: ${phoneVal} | ${emailVal}`,
                `Order Edition:  ${folioVal}`,
                `Settlement:     ${paymentVal}`,
                `Routing:        ${deliveryVal}`,
                `Recipients:     ${recipientSummary}`,
                orderState.editionId === 'sample' ? `Sample Credit:  100% Rebate Code ${refId}-CR499 valid for 60 days on 25+ letters` : null,
                ``,
                `CONFIGURED SPECIMEN:`,
                `- Paper Stock:  ${STOCK_LABELS[payload.scribeConfig.stock] || payload.scribeConfig.stock}`,
                `- Ink & Hand:   ${payload.scribeConfig.ink} · ${HAND_LABELS[payload.scribeConfig.writerDNA] || payload.scribeConfig.writerDNA}`,
                `- Wax & Crest:  ${payload.scribeConfig.wax} · ${MOTIF_LABELS[payload.scribeConfig.motif] || payload.scribeConfig.motif}`,
                `- Greeting:     ${salVal}`,
                `- Closing:      ${signoffVal} ${sigVal}`,
                `- Message:      "${bodyVal}"`
            ].filter(Boolean).join('\n');

            if (submitBtn) {
                submitBtn.innerHTML = `<span>✓ Order ${refId} Confirmed · ${formatINR(totalINR)}</span>`;
                submitBtn.style.background = '#755614';
                submitBtn.style.borderColor = '#755614';
            }
            if (feedback) {
                feedback.textContent = backendSaved
                    ? `Order ${refId} recorded in our studio ledger. Send on WhatsApp below to receive your live writing video proof within 24 hours.`
                    : `Order ${refId} sealed. Tap WhatsApp below to transmit directly to founder Devam Burhan for video proof.`;
                feedback.style.color = '#755614';
                feedback.style.fontWeight = '600';
            }

            if (confCard) {
                confCard.hidden = false;
                if (confRef) confRef.textContent = `ORDER #${refId}`;
                if (confStatus) {
                    confStatus.textContent = rzpPaymentId
                        ? `PAID ONLINE (${rzpPaymentId})`
                        : (payKey === 'instant_upi' ? 'SCAN UPI QR TO COMPLETE PAYMENT' : 'RESERVED · VIDEO PROOF NEXT');
                }
                if (confSummary) {
                    const creditNote = orderState.editionId === 'sample' ? ` · Includes ₹499 rebate code (${refId}-CR499).` : '';
                    confSummary.textContent = `${folioVal} for ${nameVal} · ${payload.scribeConfig.ink} on ${STOCK_LABELS[payload.scribeConfig.stock] || 'Cotton Rag'}, ${payload.scribeConfig.wax} wax · ${recipientSummary}.${creditNote}`;
                }

                populateUpiQr(totalINR, refId);
                if (upiBox) {
                    upiBox.hidden = (payKey !== 'instant_upi') || !!rzpPaymentId;
                    if (btnToggleQr) btnToggleQr.textContent = upiBox.hidden ? 'Show Instant UPI QR' : 'Hide UPI QR';
                }

                if (btnEmail) {
                    const subj = encodeURIComponent(`[Engram Order ${refId}] ${folioVal} — ${nameVal}`);
                    const body = encodeURIComponent(dossierText);
                    btnEmail.href = `mailto:hello@engram.in?cc=devamburhan@gmail.com&subject=${subj}&body=${body}`;
                }
                const waMsg = encodeURIComponent(
                    `Hi Devam, I just placed Engram Order *${refId}*:\n\n` +
                    `• *Edition*: ${folioVal}\n` +
                    `• *Name*: ${nameVal} (${compVal})\n` +
                    `• *Spec*: ${STOCK_LABELS[payload.scribeConfig.stock] || 'Cotton Rag'} · ${payload.scribeConfig.ink} · ${payload.scribeConfig.wax} wax\n` +
                    `• *Recipients*: ${recipientSummary}\n` +
                    `• *Settlement*: ${paymentVal}`
                );
                if (btnWhatsapp) btnWhatsapp.href = `https://wa.me/919996070107?text=${waMsg}`;
                if (btnDownload) {
                    btnDownload.onclick = () => {
                        const blob = new Blob([dossierText], { type: 'text/plain;charset=utf-8' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `Engram_Order_${refId}.txt`;
                        document.body.appendChild(a);
                        a.click();
                        a.remove();
                        URL.revokeObjectURL(url);
                    };
                }
                requestAnimationFrame(() => {
                    confCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                });
            }
        });
    }
}
