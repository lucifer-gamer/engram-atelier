/* ==========================================================================
   PLOTTER SYNTHESIS STUDIO V4 (ARGON V3) — WEB KINEMATIC ALLOGRAPH ENGINE
   --------------------------------------------------------------------------
   Direct client-side port of Engram's `core/kinematic_allographs.py` +
   `core/allograph_engine.py` + `core/kinematics_25d.py`.
   Features:
   1. Virtual Motor-Target Cubic Bézier Perturbation (Plamondon Sigma-Lognormal)
   2. Contextual Co-Articulated Ligatures & Swept Geminate Crossbars (tt, ff, ti)
   3. 4 Authentic WriterDNA Personas (Arthur, Clara, Eve, Adam)
   4. Calligraphic Executive Autograph & Spencerian Paraph Synthesizer
   5. 4 Sector 15-Stroke Plotter Micro-Motifs (Tower, Sedan, Propeller, En Crest)
   6. 45° Oblique Fountain Nib Shading + Lacquaniti 2/3 Power-Law G-Code Heatmap
   ========================================================================== */

(function (global) {
    'use strict';

    /* ----------------------------------------------------------------------
       1. DETERMINISTIC & STOCHASTIC PRNG (Mulberry32 + Box-Muller Gaussian)
       ---------------------------------------------------------------------- */
    function createRNG(seed) {
        let state = (seed >>> 0) || 0x811c9dc5;
        function nextFloat() {
            state |= 0;
            state = (state + 0x6D2B79F5) | 0;
            let t = Math.imul(state ^ (state >>> 15), 1 | state);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        }
        function normal(mean = 0, std = 1) {
            const u1 = Math.max(1e-7, nextFloat());
            const u2 = nextFloat();
            const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
            return mean + z0 * std;
        }
        function randInt(min, maxExclusive) {
            return min + Math.floor(nextFloat() * (maxExclusive - min));
        }
        return { nextFloat, normal, randInt };
    }

    function hashString(str) {
        let h = 2166136261 >>> 0;
        for (let i = 0; i < str.length; i++) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619) >>> 0;
        }
        return h >>> 0;
    }

    /* ----------------------------------------------------------------------
       2. WRITER DNA PERSONA PROFILES (Ported from core/kinematic_allographs.py)
       ---------------------------------------------------------------------- */
    const WRITER_PROFILES = {
        Eve: {
            name: 'Eve',
            label: 'Eve · Fluid Modern',
            handMode: 'modern_neat',
            fForm: 'descender_hook',
            gyForm: 'looped',
            rForm: 'arch',
            sForm: 'serpentine',
            adStem: 'curved_tail',
            tForm: 'curved_foot',
            crossedZ: false,
            serifI: true,
            epsilonE: false,
            loopedAsc: false,
            joinProb: 0.60,
            ascScale: 1.74,
            descScale: 1.38,
            kernMult: 1.08,
            defaultBias: 1.15,
            xhMult: 0.98,
            leadIn: false,
            chanceryHooks: false,
            bowlStyle: 'round',
            roundArchMN: false,
            letterBounce: 0.022,
            stemBow: 0.030,
            archSlope: -0.05,
            slantDeg: 6.5
        },
        Arthur: {
            name: 'Arthur',
            label: 'Arthur · Classic Cursive',
            handMode: 'executive_cursive',
            fForm: 'double_loop',
            gyForm: 'looped',
            rForm: 'spencerian',
            sForm: 'teardrop',
            adStem: 'looped_d',
            tForm: 'curved_foot',
            crossedZ: false,
            serifI: true,
            epsilonE: false,
            loopedAsc: true,
            joinProb: 0.84,
            ascScale: 1.90,
            descScale: 1.48,
            kernMult: 1.03,
            defaultBias: 1.38,
            xhMult: 0.92,
            leadIn: true,
            chanceryHooks: false,
            bowlStyle: 'almond_italic',
            roundArchMN: false,
            letterBounce: 0.016,
            stemBow: 0.040,
            archSlope: -0.06,
            slantDeg: 11.2
        },
        Clara: {
            name: 'Clara',
            label: 'Clara · Chancery Italic',
            handMode: 'chancery_artistic',
            fForm: 'double_loop',
            gyForm: 'chancery_swash',
            rForm: 'spencerian',
            sForm: 'teardrop',
            adStem: 'looped_d',
            tForm: 'curved_foot',
            crossedZ: false,
            serifI: false,
            epsilonE: true,
            loopedAsc: true,
            joinProb: 0.80,
            ascScale: 1.86,
            descScale: 1.46,
            kernMult: 1.05,
            defaultBias: 0.82,
            xhMult: 0.94,
            leadIn: false,
            chanceryHooks: true,
            bowlStyle: 'almond_italic',
            roundArchMN: false,
            letterBounce: 0.022,
            stemBow: 0.038,
            archSlope: -0.06,
            slantDeg: 12.4
        },
        Sophia: {
            name: 'Sophia',
            label: 'Sophia · Airy Script',
            handMode: 'executive_cursive',
            fForm: 'double_loop',
            gyForm: 'looped',
            rForm: 'arch',
            sForm: 'serpentine',
            adStem: 'looped_d',
            tForm: 'curved_foot',
            crossedZ: false,
            serifI: true,
            epsilonE: true,
            loopedAsc: true,
            joinProb: 0.72,
            ascScale: 1.88,
            descScale: 1.46,
            kernMult: 1.28,
            defaultBias: 1.18,
            xhMult: 0.94,
            leadIn: true,
            chanceryHooks: false,
            bowlStyle: 'round',
            roundArchMN: true,
            letterBounce: 0.034,
            stemBow: 0.036,
            archSlope: 0.04,
            slantDeg: 8.8
        },
        Maya: {
            name: 'Maya',
            label: 'Maya · Warm Journal',
            handMode: 'rounded_journal',
            fForm: 'baseline_print',
            gyForm: 'open_curve',
            rForm: 'arch',
            sForm: 'serpentine',
            adStem: 'curved_tail',
            tForm: 'straight_print',
            crossedZ: false,
            serifI: false,
            epsilonE: false,
            loopedAsc: false,
            joinProb: 0.12,
            ascScale: 1.54,
            descScale: 1.24,
            kernMult: 1.18,
            defaultBias: 0.85,
            xhMult: 1.04,
            leadIn: false,
            chanceryHooks: false,
            bowlStyle: 'round',
            roundArchMN: true,
            letterBounce: 0.028,
            stemBow: -0.018,
            archSlope: 0.03,
            slantDeg: 1.6
        },
        Adam: {
            name: 'Adam',
            label: 'Adam · Clean Print',
            handMode: 'modern_neat',
            fForm: 'baseline_print',
            gyForm: 'open_curve',
            rForm: 'print_hook',
            sForm: 'print_sharp',
            adStem: 'two_story_a',
            tForm: 'straight_print',
            crossedZ: true,
            serifI: true,
            epsilonE: false,
            loopedAsc: false,
            joinProb: 0.06,
            ascScale: 1.54,
            descScale: 1.22,
            kernMult: 1.14,
            defaultBias: 1.25,
            xhMult: 0.98,
            leadIn: false,
            chanceryHooks: false,
            bowlStyle: 'angular_chisel',
            roundArchMN: false,
            letterBounce: 0.012,
            stemBow: 0.014,
            archSlope: -0.04,
            slantDeg: 2.2
        }
    };

    const FAST_DIGRAPHS = new Set([
        'th', 'he', 'in', 'er', 'an', 're', 'on', 'at', 'en', 'nd',
        'ti', 'es', 'or', 'te', 'of', 'ed', 'is', 'it', 'al', 'ar',
        'st', 'to', 'nt', 'ng', 'se', 'ha', 'as', 'ou', 'io', 'le',
        've', 'co', 'me', 'de', 'hi', 'ri', 'ro', 'ne', 'ea', 'ce',
        'li', 'ch', 'll', 'ff', 'tt', 'ee', 'oo', 'qu', 'gh', 'sh',
        'ru', 'oi', 'om', 'ov', 'ow', 'vi', 'wi', 'ui', 'fe', 'ke', 'we', 'ge'
    ]);

    /* ----------------------------------------------------------------------
       3. CUBIC BÉZIER EVALUATION & VIRTUAL TARGET PERTURBATION
       ---------------------------------------------------------------------- */
    function evalBezierChainSmooth(chain, stepsPerSeg = 9) {
        const pts = [];
        for (let segI = 0; segI < chain.length; segI++) {
            const [p0, p1, p2, p3] = chain[segI];
            const startK = segI === 0 ? 0 : 1;
            for (let k = startK; k <= stepsPerSeg; k++) {
                const u = k / stepsPerSeg;
                const t = 0.35 * u + 0.65 * (0.5 * (1.0 - Math.cos(Math.PI * u)));
                const om = 1.0 - t;
                const x = om * om * om * p0[0] + 3 * om * om * t * p1[0] + 3 * om * t * t * p2[0] + t * t * t * p3[0];
                const y = om * om * om * p0[1] + 3 * om * om * t * p1[1] + 3 * om * t * t * p2[1] + t * t * t * p3[1];
                pts.push([x, y]);
            }
        }
        return pts;
    }

    function perturbSeg(seg, rng, sigmaX, sigmaY, lockStart, lockEnd) {
        const [p0, p1, p2, p3] = seg;
        const dx0 = lockStart ? 0 : rng.normal(0, sigmaX * 0.55);
        const dy0 = lockStart ? 0 : rng.normal(0, sigmaY * 0.55);
        const dx1 = rng.normal(0, sigmaX);
        const dy1 = rng.normal(0, sigmaY);
        const dx2 = rng.normal(0, sigmaX);
        const dy2 = rng.normal(0, sigmaY);
        const dx3 = lockEnd ? 0 : rng.normal(0, sigmaX * 0.55);
        const dy3 = lockEnd ? 0 : rng.normal(0, sigmaY * 0.55);
        return [
            [p0[0] + dx0, p0[1] + dy0],
            [p1[0] + dx1, p1[1] + dy1],
            [p2[0] + dx2, p2[1] + dy2],
            [p3[0] + dx3, p3[1] + dy3]
        ];
    }

    function makePlan(bodyChains, diacriticChains, width, entryY, exitY, canJoinIn, canJoinOut, opts = {}) {
        return {
            bodyChains,
            diacriticChains,
            width,
            entryY,
            exitY,
            canJoinIn,
            canJoinOut,
            highExit: !!opts.highExit,
            isTStem: !!opts.isTStem,
            joinInMode: opts.joinInMode || 'none'
        };
    }

    /* ----------------------------------------------------------------------
       4. LOWERCASE, UPPERCASE, DIGIT & PUNCTUATION MOTOR PLANS
       ---------------------------------------------------------------------- */
    function buildLowercasePlan(ch, variant, joinedFromHigh, dna) {
        const A = -dna.ascScale;
        const D = dna.descScale;
        const vOff = (variant - 1) * 0.04;
        const isJournal = dna.joinProb <= 0.14;
        const hasLoops = dna.loopedAsc;

        switch (ch) {
            case 'a': {
                const w = 0.78 + vOff * 0.4;
                if (dna.adStem === 'two_story_a') {
                    return makePlan([[
                        [[0.10, -0.78], [0.24, -1.02], [0.66, -1.02], [0.68, -0.54]],
                        [[0.68, -0.54], [0.68, -0.25], [0.68, -0.05], [0.68, 0.00]],
                        [[0.68, -0.52], [0.42, -0.56], [0.06, -0.48], [0.06, -0.20]],
                        [[0.06, -0.20], [0.06, 0.02], [0.48, 0.02], [0.68, -0.10]]
                    ]], [], w, -0.78, -0.10, false, true);
                }
                const topX = 0.66 + vOff * 0.3;
                return makePlan([[
                    [[topX, -0.78], [0.50, -1.04 - vOff * 0.4], [0.08, -0.98], [0.06, -0.48]],
                    [[0.06, -0.48], [0.04, 0.02], [0.54, 0.04], [0.68, -0.44]],
                    [[0.68, -0.44], [0.70, -0.92], [0.68, -0.96], [0.67, -0.52]],
                    [[0.67, -0.52], [0.66, -0.08], [0.68, 0.02], [0.82, -0.14]]
                ]], [], w, -0.78, -0.14, false, true);
            }
            case 'b': {
                const chain = hasLoops ? [
                    [[0.06, -0.32], [0.24, -0.95], [0.28, A * 1.02], [0.14, A * 1.00]],
                    [[0.14, A * 1.00], [0.06, A * 0.70], [0.08, -0.35], [0.10, -0.04]],
                    [[0.10, -0.04], [0.12, -0.56], [0.26, -0.98], [0.54, -0.96]],
                    [[0.54, -0.96], [0.78, -0.94], [0.80, -0.02], [0.46, 0.00]],
                    [[0.46, 0.00], [0.22, 0.02], [0.14, -0.18], [0.20, -0.36]]
                ] : [
                    [[0.12, A], [0.11, A * 0.55], [0.09, -0.45], [0.10, -0.05]],
                    [[0.10, -0.05], [0.10, -0.55], [0.24, -0.98], [0.52, -0.96]],
                    [[0.52, -0.96], [0.78, -0.94], [0.80, -0.04], [0.46, 0.00]],
                    [[0.46, 0.00], [0.22, 0.02], [0.12, -0.18], [0.18, -0.36]]
                ];
                return makePlan([chain], [], 0.76, A, -0.36, hasLoops, false, { joinInMode: hasLoops ? 'asc_loop' : 'none' });
            }
            case 'c':
                return makePlan([[
                    [[0.64, -0.76 + vOff * 0.4], [0.52, -1.04], [0.08, -0.98], [0.06, -0.46]],
                    [[0.06, -0.46], [0.04, 0.02], [0.48, 0.04], [0.68, -0.18]]
                ]], [], 0.68, -0.76, -0.18, false, !isJournal);
            case 'd': {
                const chain = dna.adStem === 'looped_d' ? [
                    [[0.66, -0.76], [0.48, -1.02], [0.08, -0.96], [0.06, -0.46]],
                    [[0.06, -0.46], [0.04, 0.02], [0.54, 0.04], [0.66, -0.44]],
                    [[0.66, -0.44], [0.72, -1.05], [0.82, A], [0.68, A]],
                    [[0.68, A], [0.58, A * 0.82], [0.64, -0.04], [0.82, -0.14]]
                ] : [
                    [[0.66, -0.76], [0.48, -1.02], [0.08, -0.96], [0.06, -0.46]],
                    [[0.06, -0.46], [0.04, 0.02], [0.54, 0.04], [0.68, -0.44]],
                    [[0.68, -0.44], [0.72, -1.10], [0.72, A], [0.70, A]],
                    [[0.70, A], [0.67, -0.85], [0.66, -0.04], [0.82, -0.14]]
                ];
                return makePlan([chain], [], 0.78, -0.76, -0.14, false, true);
            }
            case 'e': {
                const y0 = joinedFromHigh ? -0.60 : (-0.44 + vOff);
                const topY = -0.88 - vOff * 0.3;
                return makePlan([[
                    [[0.08, y0], [0.42, y0 - 0.05], [0.68, -0.62], [0.62, topY]],
                    [[0.62, topY], [0.52, -1.02], [0.10, -0.94], [0.06, -0.46]],
                    [[0.06, -0.46], [0.04, 0.02], [0.48, 0.04], [0.70, -0.16]]
                ]], [], 0.68 + vOff * 0.3, y0, -0.16, true, !isJournal, { joinInMode: 'mid_loop' });
            }
            case 'f': {
                const bar = [[[0.04, -0.90], [0.22, -0.92], [0.40, -0.93], [0.54, -0.94]]];
                if (dna.fForm === 'baseline_print') {
                    return makePlan([[
                        [[0.54, A * 0.86], [0.42, A * 1.04], [0.22, A * 0.96], [0.22, -0.55]],
                        [[0.22, -0.55], [0.22, -0.25], [0.22, -0.08], [0.22, 0.00]]
                    ]], [bar], 0.56, A * 0.86, 0.00, false, false, { isTStem: true });
                }
                if (dna.fForm === 'double_loop') {
                    return makePlan([[
                        [[0.12, -0.35], [0.34, -1.05], [0.46, A * 1.04], [0.26, A * 1.02]],
                        [[0.26, A * 1.02], [0.14, A * 0.90], [0.20, -0.25], [0.22, D * 0.85]],
                        [[0.22, D * 0.85], [0.22, D * 1.04], [0.04, D * 0.88], [0.12, D * 0.35]],
                        [[0.12, D * 0.35], [0.18, 0.04], [0.32, -0.08], [0.48, -0.16]]
                    ]], [bar], 0.56, -0.35, -0.16, true, true, { isTStem: true, joinInMode: 'asc_loop' });
                }
                return makePlan([[
                    [[0.58, A * 0.88], [0.42, A * 1.04], [0.24, A * 0.92], [0.24, -0.35]],
                    [[0.24, -0.35], [0.24, 0.25], [0.22, D * 0.65], [0.14, D * 0.78]]
                ]], [bar], 0.56, A * 0.88, -0.12, false, false, { isTStem: true });
            }
            case 'g': {
                if (dna.gyForm === 'open_curve') {
                    return makePlan([[
                        [[0.66, -0.78], [0.48, -1.02], [0.08, -0.96], [0.06, -0.48]],
                        [[0.06, -0.48], [0.04, 0.02], [0.54, 0.02], [0.68, -0.48]],
                        [[0.68, -0.48], [0.70, -0.94], [0.68, -0.10], [0.66, D * 0.62]],
                        [[0.66, D * 0.62], [0.64, D * 1.04], [0.24, D * 1.06], [0.12, D * 0.74]]
                    ]], [], 0.76, -0.78, D * 0.74, false, false);
                }
                if (dna.gyForm === 'chancery_swash') {
                    return makePlan([[
                        [[0.66, -0.78], [0.48, -1.02], [0.08, -0.96], [0.06, -0.48]],
                        [[0.06, -0.48], [0.04, 0.02], [0.54, 0.02], [0.68, -0.48]],
                        [[0.68, -0.48], [0.70, -0.94], [0.66, 0.25], [0.54, D * 0.85]],
                        [[0.54, D * 0.85], [0.42, D * 1.12], [-0.06, D * 1.08], [-0.14, D * 0.78]]
                    ]], [], 0.76, -0.78, D * 0.78, false, false);
                }
                return makePlan([[
                    [[0.66, -0.78], [0.48, -1.02], [0.08, -0.96], [0.06, -0.48]],
                    [[0.06, -0.48], [0.04, 0.02], [0.54, 0.02], [0.68, -0.48]],
                    [[0.68, -0.48], [0.70, -0.94], [0.68, -0.20], [0.66, 0.45]],
                    [[0.66, 0.45], [0.64, D * 1.02], [0.18, D * 1.06], [0.14, D * 0.62]],
                    [[0.14, D * 0.62], [0.12, D * 0.28], [0.48, 0.04], [0.76, -0.14]]
                ]], [], 0.76, -0.78, -0.14, false, true);
            }
            case 'h': {
                if (hasLoops) {
                    return makePlan([[
                        [[0.06, -0.35], [0.22, -0.95], [0.28, A * 1.02], [0.14, A * 1.00]],
                        [[0.14, A * 1.00], [0.06, A * 0.70], [0.08, -0.38], [0.08, -0.02]],
                        [[0.08, -0.02], [0.08, -0.58], [0.28, -0.98], [0.54, -0.96]],
                        [[0.54, -0.96], [0.72, -0.94], [0.68, -0.42], [0.68, -0.08]],
                        [[0.68, -0.08], [0.68, 0.02], [0.74, 0.02], [0.82, -0.14]]
                    ]], [], 0.78, -0.35, -0.14, true, true, { joinInMode: 'asc_loop' });
                }
                return makePlan([[
                    [[0.10, A], [0.09, A * 0.50], [0.08, -0.40], [0.08, -0.02]],
                    [[0.08, -0.02], [0.08, -0.58], [0.28, -0.98], [0.54, -0.96]],
                    [[0.54, -0.96], [0.72, -0.94], [0.68, -0.42], [0.68, -0.08]],
                    [[0.68, -0.08], [0.68, 0.02], [0.74, 0.02], [0.82, -0.14]]
                ]], [], 0.78, A, -0.14, false, !isJournal);
            }
            case 'i': {
                const stem = dna.tForm === 'straight_print'
                    ? [[[0.18, -0.96], [0.18, -0.55], [0.18, -0.15], [0.20, 0.00]]]
                    : [[[0.18, -0.96], [0.17, -0.58], [0.16, -0.02], [0.34, -0.14]]];
                const dx = 0.17 + vOff * 0.5;
                const dot = [[[dx, -1.36], [dx + 0.02, -1.39], [dx + 0.04, -1.41], [dx + 0.06, -1.42]]];
                return makePlan([stem], [dot], 0.40, -0.96, -0.14, true, !isJournal, { joinInMode: 'cusp' });
            }
            case 'j': {
                const stem = [
                    [[0.26, -0.96], [0.26, -0.20], [0.26, D * 0.72], [0.14, D * 0.96]],
                    [[0.14, D * 0.96], [0.02, D * 1.06], [-0.12, D * 0.72], [0.06, D * 0.30]]
                ];
                const dot = [[[0.25, -1.36], [0.27, -1.39], [0.29, -1.41], [0.31, -1.42]]];
                return makePlan([stem], [dot], 0.44, -0.96, D * 0.30, true, false, { joinInMode: 'cusp' });
            }
            case 'k': {
                const stem = [[[0.10, A], [0.09, A * 0.50], [0.08, -0.45], [0.08, 0.00]]];
                const arm = hasLoops ? [
                    [[0.10, -0.38], [0.28, -0.98], [0.68, -0.98], [0.60, -0.66]],
                    [[0.60, -0.66], [0.50, -0.48], [0.24, -0.48], [0.14, -0.48]],
                    [[0.14, -0.48], [0.30, -0.42], [0.52, -0.02], [0.74, -0.12]]
                ] : [
                    [[0.64, -0.96], [0.44, -0.76], [0.24, -0.56], [0.12, -0.48]],
                    [[0.12, -0.48], [0.28, -0.42], [0.52, -0.04], [0.74, -0.12]]
                ];
                return makePlan([stem, arm], [], 0.74, A, -0.12, false, !isJournal);
            }
            case 'l': {
                if (hasLoops) {
                    return makePlan([[
                        [[0.08, -0.35], [0.28, -0.95], [0.34, A * 1.02], [0.20, A * 1.02]],
                        [[0.20, A * 1.02], [0.10, A * 0.94], [0.12, -0.02], [0.36, -0.14]]
                    ]], [], 0.42, -0.35, -0.14, true, true, { joinInMode: 'asc_loop' });
                }
                return makePlan([[[[0.18, A], [0.17, A * 0.45], [0.15, -0.02], [0.36, -0.14]]]], [], 0.42, A, -0.14, false, true);
            }
            case 'm': {
                const ty1 = -0.98 - vOff * 0.25;
                const ty2 = ty1 * (1.0 + dna.archSlope * 0.65);
                const ty3 = ty1 * (1.0 + dna.archSlope * 1.30);
                return makePlan([[
                    [[0.06, ty1], [0.07, -0.45], [0.06, -0.14], [0.06, -0.02]],
                    [[0.06, -0.02], [0.06, -0.55], [0.24, ty2 - 0.02], [0.44, ty2]],
                    [[0.44, ty2], [0.58, ty2 + 0.02], [0.56, -0.40], [0.56, -0.04]],
                    [[0.56, -0.04], [0.56, -0.55], [0.74, ty3 - 0.02], [0.96, ty3]],
                    [[0.96, ty3], [1.10, ty3 + 0.02], [1.06, -0.04], [1.20, -0.14]]
                ]], [], 1.16 + vOff * 0.4, ty1, -0.14, true, !isJournal, { joinInMode: 'arch' });
            }
            case 'n': {
                const ty1 = -0.98 - vOff * 0.25;
                const ty2 = ty1 * (1.0 + dna.archSlope * 0.85);
                return makePlan([[
                    [[0.08, ty1], [0.09, -0.45], [0.08, -0.14], [0.08, -0.02]],
                    [[0.08, -0.02], [0.08, -0.55], [0.28, ty2 - 0.02], [0.54, ty2]],
                    [[0.54, ty2], [0.72, ty2 + 0.02], [0.68, -0.04], [0.82, -0.14]]
                ]], [], 0.78 + vOff * 0.3, ty1, -0.14, true, !isJournal, { joinInMode: 'arch' });
            }
            case 'o':
                return makePlan([[
                    [[0.40, -0.98], [0.10, -0.98], [0.04, -0.52], [0.08, -0.22]],
                    [[0.08, -0.22], [0.14, 0.04], [0.62, 0.04], [0.68, -0.44]],
                    [[0.68, -0.44], [0.72, -0.88], [0.48, -1.00], [0.36, -0.94]],
                    [[0.36, -0.94], [0.44, -0.82], [0.62, -0.80], [0.76, -0.82]]
                ]], [], 0.74 + vOff * 0.3, -0.98, -0.82, false, !isJournal, { highExit: true });
            case 'p':
                return makePlan([[
                    [[0.10, -0.94], [0.09, -0.20], [0.08, D * 0.55], [0.08, D * 0.92]],
                    [[0.08, D * 0.92], [0.08, 0.10], [0.08, -0.58], [0.12, -0.78]],
                    [[0.12, -0.78], [0.24, -1.00], [0.72, -0.98], [0.72, -0.48]],
                    [[0.72, -0.48], [0.72, 0.02], [0.24, 0.04], [0.12, -0.18]]
                ]], [], 0.76, -0.94, -0.18, false, false);
            case 'q':
                return makePlan([[
                    [[0.66, -0.78], [0.48, -1.02], [0.08, -0.96], [0.06, -0.48]],
                    [[0.06, -0.48], [0.04, 0.02], [0.54, 0.02], [0.68, -0.48]],
                    [[0.68, -0.48], [0.68, -0.92], [0.66, D * 0.45], [0.64, D * 0.94]],
                    [[0.64, D * 0.94], [0.72, D * 0.72], [0.80, D * 0.48], [0.86, D * 0.28]]
                ]], [], 0.76, -0.78, D * 0.28, false, false);
            case 'r': {
                const w = 0.54 + vOff * 0.25;
                if (dna.rForm === 'spencerian') {
                    return makePlan([[
                        [[0.06, -0.35], [0.12, -0.78], [0.16, -1.02], [0.20, -1.02]],
                        [[0.20, -1.02], [0.28, -0.82], [0.42, -0.84], [0.48, -0.92]],
                        [[0.48, -0.92], [0.46, -0.52], [0.44, -0.02], [0.58, -0.14]]
                    ]], [], w * 1.06, -0.35, -0.14, true, true, { joinInMode: 'asc_loop' });
                }
                return makePlan([[
                    [[0.08, -0.94], [0.09, -0.48], [0.08, -0.12], [0.08, 0.00]],
                    [[0.08, 0.00], [0.08, -0.56], [0.24, -0.98], [0.52, -0.90]]
                ]], [], w, -0.94, -0.90, dna.rForm !== 'print_hook', dna.rForm !== 'print_hook', { highExit: true, joinInMode: 'arch' });
            }
            case 's': {
                const w = 0.66 + vOff * 0.3;
                if (dna.sForm === 'teardrop') {
                    return makePlan([[
                        [[0.08, -0.28], [0.22, -0.68], [0.34, -0.98], [0.42, -1.02]],
                        [[0.42, -1.02], [0.64, -0.82], [0.68, -0.18], [0.36, 0.02]],
                        [[0.36, 0.02], [0.14, 0.04], [0.10, -0.18], [0.66, -0.16]]
                    ]], [], w, -0.28, -0.16, true, true, { joinInMode: 'asc_loop' });
                }
                return makePlan([[
                    [[0.60, -0.82], [0.48, -1.04 - vOff * 0.3], [0.12, -0.98], [0.12, -0.70]],
                    [[0.12, -0.70], [0.12, -0.46], [0.66, -0.50], [0.62, -0.22]],
                    [[0.62, -0.22], [0.60, 0.04], [0.16, 0.04], [0.08, -0.18]]
                ]], [], w, -0.82, -0.18, false, false);
            }
            case 't': {
                const yTop = A * (0.80 + vOff * 0.55);
                const stem = dna.tForm === 'straight_print'
                    ? [[[0.22, yTop], [0.22, -0.70], [0.22, -0.15], [0.24, 0.00]]]
                    : [[[0.22, yTop], [0.21, -0.75], [0.19, -0.02], [0.44, -0.14]]];
                const byLeft = -0.90 + vOff * 0.65;
                const byTilt = -0.03 + (variant - 1) * 0.035;
                const barLen = 0.48 + (variant - 1) * 0.06;
                const bar = [[[0.03, byLeft], [0.03 + barLen * 0.34, byLeft + byTilt * 0.4], [0.03 + barLen * 0.68, byLeft + byTilt * 0.8], [0.03 + barLen, byLeft + byTilt]]];
                return makePlan([stem], [bar], 0.50, yTop, -0.14, false, dna.tForm !== 'straight_print', { isTStem: true });
            }
            case 'u': {
                const ty1 = -0.98 - vOff * 0.2;
                const ty2 = ty1 * (1.0 + dna.archSlope * 0.75);
                return makePlan([[
                    [[0.08, ty1], [0.07, -0.42], [0.08, -0.02], [0.34, 0.00]],
                    [[0.34, 0.00], [0.54, 0.02], [0.66, -0.38], [0.68, ty2]],
                    [[0.68, ty2], [0.67, -0.45], [0.66, 0.02], [0.82, -0.14]]
                ]], [], 0.78 + vOff * 0.3, ty1, -0.14, true, !isJournal, { joinInMode: 'cusp' });
            }
            case 'v':
                return makePlan([[
                    [[0.06, -0.94], [0.16, -0.52], [0.28, -0.08], [0.36, 0.00]],
                    [[0.36, 0.00], [0.44, -0.08], [0.56, -0.54], [0.66, -0.92]]
                ]], [], 0.68, -0.94, -0.92, true, !isJournal, { highExit: true, joinInMode: 'cusp' });
            case 'w':
                return makePlan([[
                    [[0.06, -0.94], [0.14, -0.48], [0.22, -0.04], [0.28, 0.00]],
                    [[0.28, 0.00], [0.36, -0.06], [0.46, -0.50], [0.52, -0.82]],
                    [[0.52, -0.82], [0.58, -0.50], [0.68, -0.04], [0.76, 0.00]],
                    [[0.76, 0.00], [0.84, -0.06], [0.94, -0.54], [1.00, -0.92]]
                ]], [], 1.04, -0.94, -0.92, true, !isJournal, { highExit: true, joinInMode: 'cusp' });
            case 'x':
                return makePlan([
                    [[[0.08, -0.94], [0.26, -0.62], [0.46, -0.30], [0.64, 0.00]]],
                    [[[0.62, -0.94], [0.44, -0.62], [0.24, -0.30], [0.06, 0.00]]]
                ], [], 0.68, -0.94, 0.00, false, false);
            case 'y': {
                if (dna.gyForm === 'open_curve' || dna.gyForm === 'chancery_swash') {
                    const endX = dna.gyForm === 'chancery_swash' ? -0.10 : 0.14;
                    return makePlan([[
                        [[0.08, -0.94], [0.08, -0.38], [0.12, -0.02], [0.36, -0.02]],
                        [[0.36, -0.02], [0.54, -0.02], [0.66, -0.42], [0.68, -0.94]],
                        [[0.68, -0.94], [0.68, -0.15], [0.64, D * 0.65], [0.50, D * 0.95]],
                        [[0.50, D * 0.95], [0.36, D * 1.08], [0.06, D * 1.02], [endX, D * 0.76]]
                    ]], [], 0.76, -0.94, D * 0.76, true, false, { joinInMode: 'cusp' });
                }
                return makePlan([[
                    [[0.08, -0.94], [0.08, -0.38], [0.12, -0.02], [0.36, -0.02]],
                    [[0.36, -0.02], [0.54, -0.02], [0.66, -0.42], [0.68, -0.94]],
                    [[0.68, -0.94], [0.68, -0.20], [0.64, D * 1.00], [0.22, D * 1.02]],
                    [[0.22, D * 1.02], [0.08, D * 0.85], [0.36, 0.08], [0.76, -0.14]]
                ]], [], 0.76, -0.94, -0.14, true, true, { joinInMode: 'cusp' });
            }
            case 'z': {
                const diac = dna.crossedZ ? [[[[0.14, -0.48], [0.28, -0.49], [0.44, -0.49], [0.56, -0.50]]]] : [];
                return makePlan([[
                    [[0.08, -0.92], [0.28, -0.94], [0.48, -0.94], [0.62, -0.92]],
                    [[0.62, -0.92], [0.44, -0.60], [0.24, -0.30], [0.08, -0.02]],
                    [[0.08, -0.02], [0.28, 0.00], [0.48, 0.00], [0.66, -0.06]]
                ]], diac, 0.66, -0.92, -0.06, false, !isJournal);
            }
            default:
                return makePlan([[[[0.1, -0.9], [0.1, -0.5], [0.1, -0.2], [0.1, 0.0]]]], [], 0.5, -0.9, 0.0, false, false);
        }
    }

    function buildUppercasePlan(ch, capScale, dna, variant) {
        const vOff = (variant - 1) * 0.035;
        const C = -capScale * (1.0 + vOff * 0.45);
        const capJoin = dna.joinProb >= 0.72;

        switch (ch) {
            case 'A':
                return makePlan([
                    [[[0.06, 0.00], [0.22, C * 0.45], [0.38, C * 0.88], [0.52, C]]],
                    [[[0.52, C], [0.66, C * 0.88], [0.82, C * 0.45], [0.98, 0.00]]],
                    [[[0.20, C * 0.38], [0.42, C * 0.40], [0.64, C * 0.41], [0.88, C * 0.38]]]
                ], [], 1.08, 0.0, C * 0.38, false, capJoin);
            case 'B':
                return makePlan([
                    [[[0.14, C], [0.13, C * 0.65], [0.12, C * 0.30], [0.12, 0.00]]],
                    [
                        [[0.08, C * 0.94], [0.58, C * 1.06], [0.88, C * 0.88], [0.84, C * 0.64]],
                        [[0.84, C * 0.64], [0.80, C * 0.48], [0.40, C * 0.48], [0.12, C * 0.50]],
                        [[0.12, C * 0.50], [0.62, C * 0.52], [0.94, C * 0.36], [0.90, C * 0.14]],
                        [[0.90, C * 0.14], [0.86, 0.04], [0.42, 0.04], [0.08, -0.02]]
                    ]
                ], [], 1.02, C, -0.02, false, false);
            case 'C':
                return makePlan([[
                    [[0.92, C * 0.82], [0.76, C * 1.06], [0.14, C * 1.02], [0.08, C * 0.50]],
                    [[0.08, C * 0.50], [0.04, 0.02], [0.66, 0.06], [0.96, C * 0.14]]
                ]], [], 1.02, C * 0.82, C * 0.14, false, capJoin);
            case 'D':
                return makePlan([
                    [[[0.14, C], [0.13, C * 0.65], [0.12, C * 0.30], [0.12, 0.00]]],
                    [
                        [[0.06, C * 0.96], [0.68, C * 1.06], [0.98, C * 0.78], [0.96, C * 0.46]],
                        [[0.96, C * 0.46], [0.94, 0.02], [0.48, 0.04], [0.08, -0.02]]
                    ]
                ], [], 1.06, C, -0.02, false, false);
            case 'E':
                if (dna.epsilonE) {
                    return makePlan([[
                        [[0.84, C * 0.92], [0.48, C * 1.06], [0.12, C * 0.96], [0.16, C * 0.56]],
                        [[0.16, C * 0.56], [0.34, C * 0.48], [0.64, C * 0.50], [0.68, C * 0.55]],
                        [[0.68, C * 0.55], [0.36, C * 0.58], [0.08, C * 0.34], [0.12, 0.00]],
                        [[0.12, 0.00], [0.28, 0.04], [0.66, 0.02], [0.90, -0.12]]
                    ]], [], 0.94, C * 0.92, -0.12, false, capJoin);
                }
                return makePlan([
                    [
                        [[0.16, C], [0.15, C * 0.55], [0.14, C * 0.15], [0.14, -0.01]],
                        [[0.14, -0.01], [0.38, 0.00], [0.64, 0.00], [0.88, -0.03]]
                    ],
                    [[[0.14, C * 0.98], [0.38, C], [0.64, C], [0.86, C * 0.97]]],
                    [[[0.15, C * 0.52], [0.36, C * 0.53], [0.56, C * 0.54], [0.76, C * 0.53]]]
                ], [], 0.94, C, -0.03, false, false);
            case 'F':
                return makePlan([
                    [[[0.16, C], [0.15, C * 0.65], [0.14, C * 0.30], [0.14, 0.00]]],
                    [[[0.08, C * 0.98], [0.36, C], [0.64, C], [0.88, C * 0.96]]],
                    [[[0.14, C * 0.52], [0.36, C * 0.53], [0.56, C * 0.54], [0.74, C * 0.54]]]
                ], [], 0.90, C, 0.0, false, false);
            case 'G':
                return makePlan([[
                    [[0.90, C * 0.82], [0.72, C * 1.06], [0.12, C], [0.08, C * 0.48]],
                    [[0.08, C * 0.48], [0.04, 0.02], [0.74, 0.06], [0.92, C * 0.38]],
                    [[0.92, C * 0.38], [0.92, C * 0.46], [0.72, C * 0.46], [0.58, C * 0.46]]
                ]], [], 1.08, C * 0.82, C * 0.46, false, false);
            case 'H':
                return makePlan([
                    [[[0.12, C], [0.11, C * 0.65], [0.10, C * 0.30], [0.10, 0.00]]],
                    [[[0.88, C], [0.87, C * 0.65], [0.86, C * 0.30], [0.86, 0.00]]],
                    [[[0.10, C * 0.50], [0.36, C * 0.52], [0.62, C * 0.53], [0.88, C * 0.52]]]
                ], [], 1.04, C, 0.0, false, false);
            case 'I': {
                const stem = [[[0.24, C], [0.23, C * 0.65], [0.22, C * 0.30], [0.22, 0.00]]];
                if (!dna.serifI) return makePlan([stem], [], 0.38, C, 0.0, false, false);
                return makePlan([
                    [[[0.10, C * 0.98], [0.19, C * 0.99], [0.29, C * 0.99], [0.38, C * 0.98]]],
                    stem,
                    [[[0.10, 0.00], [0.19, 0.00], [0.29, -0.01], [0.38, -0.01]]]
                ], [], 0.48, C, 0.0, false, false);
            }
            case 'J':
                return makePlan([[
                    [[0.68, C], [0.67, C * 0.55], [0.68, -0.10], [0.42, 0.02]],
                    [[0.42, 0.02], [0.18, 0.06], [0.06, C * 0.14], [0.10, C * 0.32]]
                ]], [], 0.82, C, C * 0.32, false, false);
            case 'K':
                return makePlan([
                    [[[0.12, C], [0.11, C * 0.65], [0.10, C * 0.30], [0.10, 0.00]]],
                    [
                        [[0.86, C * 0.98], [0.60, C * 0.76], [0.34, C * 0.56], [0.14, C * 0.48]],
                        [[0.14, C * 0.48], [0.38, C * 0.42], [0.66, C * 0.16], [0.90, 0.00]]
                    ]
                ], [], 1.00, C, 0.0, false, false);
            case 'L':
                return makePlan([[
                    [[0.16, C], [0.14, C * 0.55], [0.12, C * 0.12], [0.12, -0.02]],
                    [[0.12, -0.02], [0.36, 0.00], [0.62, 0.00], [0.86, -0.08]]
                ]], [], 0.90, C, -0.08, false, capJoin);
            case 'M':
                return makePlan([[
                    [[0.08, 0.00], [0.10, C * 0.55], [0.14, C * 0.98], [0.20, C]],
                    [[0.20, C], [0.34, C * 0.65], [0.48, C * 0.22], [0.60, C * 0.12]],
                    [[0.60, C * 0.12], [0.72, C * 0.22], [0.86, C * 0.65], [1.00, C * 0.95]],
                    [[1.00, C * 0.95], [1.06, C * 0.92], [1.08, C * 0.45], [1.14, -0.08]]
                ]], [], 1.24, 0.0, -0.08, false, capJoin);
            case 'N':
                return makePlan([[
                    [[0.10, 0.00], [0.11, C * 0.55], [0.12, C * 0.96], [0.14, C]],
                    [[0.14, C], [0.38, C * 0.65], [0.64, C * 0.28], [0.88, 0.00]],
                    [[0.88, 0.00], [0.90, C * 0.35], [0.91, C * 0.70], [0.92, C]]
                ]], [], 1.06, 0.0, C, false, false);
            case 'O':
                return makePlan([[
                    [[0.56, C], [0.12, C], [0.04, C * 0.52], [0.08, C * 0.22]],
                    [[0.08, C * 0.22], [0.14, 0.04], [0.88, 0.04], [0.98, C * 0.46]],
                    [[0.98, C * 0.46], [1.02, C * 0.94], [0.68, C * 1.02], [0.52, C * 0.96]]
                ]], [], 1.10, C, C * 0.96, false, false);
            case 'P':
                return makePlan([
                    [[[0.14, C], [0.13, C * 0.65], [0.12, C * 0.30], [0.12, 0.00]]],
                    [
                        [[0.08, C * 0.96], [0.64, C * 1.06], [0.92, C * 0.86], [0.90, C * 0.62]],
                        [[0.90, C * 0.62], [0.88, C * 0.42], [0.44, C * 0.42], [0.12, C * 0.46]]
                    ]
                ], [], 0.96, C, C * 0.46, false, false);
            case 'Q':
                return makePlan([
                    [
                        [[0.56, C], [0.12, C], [0.04, C * 0.52], [0.08, C * 0.22]],
                        [[0.08, C * 0.22], [0.14, 0.04], [0.88, 0.04], [0.98, C * 0.46]],
                        [[0.98, C * 0.46], [1.02, C * 0.94], [0.68, C * 1.02], [0.52, C * 0.96]]
                    ],
                    [[[0.58, C * 0.22], [0.74, C * 0.12], [0.90, 0.04], [1.08, 0.12]]]
                ], [], 1.14, C, 0.12, false, false);
            case 'R':
                return makePlan([
                    [[[0.14, C], [0.13, C * 0.65], [0.12, C * 0.30], [0.12, 0.00]]],
                    [
                        [[0.08, C * 0.96], [0.64, C * 1.06], [0.90, C * 0.86], [0.88, C * 0.64]],
                        [[0.88, C * 0.64], [0.86, C * 0.46], [0.42, C * 0.46], [0.14, C * 0.48]],
                        [[0.14, C * 0.48], [0.44, C * 0.42], [0.70, C * 0.16], [0.94, 0.00]]
                    ]
                ], [], 1.02, C, 0.0, false, false);
            case 'S':
                return makePlan([[
                    [[0.86, C * 0.84], [0.72, C * 1.06], [0.14, C * 1.02], [0.14, C * 0.72]],
                    [[0.14, C * 0.72], [0.14, C * 0.46], [0.88, C * 0.52], [0.86, C * 0.22]],
                    [[0.86, C * 0.22], [0.84, 0.04], [0.20, 0.04], [0.08, C * 0.18]]
                ]], [], 0.96, C * 0.84, C * 0.18, false, false);
            case 'T':
                return makePlan([
                    [[[0.04, C * 0.96], [0.34, C * 1.02], [0.64, C * 1.02], [0.92, C * 0.96]]],
                    [[[0.48, C], [0.47, C * 0.65], [0.46, C * 0.30], [0.46, 0.00]]]
                ], [], 0.94, C, 0.0, false, false);
            case 'U':
                return makePlan([[
                    [[0.12, C], [0.10, C * 0.45], [0.12, 0.02], [0.50, 0.02]],
                    [[0.50, 0.02], [0.86, 0.02], [0.88, C * 0.45], [0.90, C]]
                ]], [], 1.04, C, C, false, false);
            case 'V':
                return makePlan([[
                    [[0.08, C], [0.22, C * 0.55], [0.36, C * 0.12], [0.48, 0.00]],
                    [[0.48, 0.00], [0.60, C * 0.12], [0.76, C * 0.55], [0.90, C]]
                ]], [], 0.98, C, C, false, false);
            case 'W':
                return makePlan([[
                    [[0.06, C], [0.16, C * 0.52], [0.24, C * 0.08], [0.32, 0.00]],
                    [[0.32, 0.00], [0.42, C * 0.08], [0.54, C * 0.58], [0.66, C * 0.82]],
                    [[0.66, C * 0.82], [0.78, C * 0.58], [0.90, C * 0.08], [1.00, 0.00]],
                    [[1.00, 0.00], [1.08, C * 0.08], [1.18, C * 0.55], [1.28, C]]
                ]], [], 1.34, C, C, false, false);
            case 'X':
                return makePlan([
                    [[[0.08, C], [0.34, C * 0.65], [0.62, C * 0.32], [0.90, 0.00]]],
                    [[[0.88, C], [0.62, C * 0.65], [0.34, C * 0.32], [0.08, 0.00]]]
                ], [], 0.98, C, 0.0, false, false);
            case 'Y':
                return makePlan([
                    [[[0.08, C], [0.22, C * 0.76], [0.36, C * 0.56], [0.46, C * 0.46]]],
                    [
                        [[0.86, C], [0.72, C * 0.76], [0.58, C * 0.56], [0.46, C * 0.46]],
                        [[0.46, C * 0.46], [0.46, C * 0.30], [0.45, C * 0.14], [0.45, 0.00]]
                    ]
                ], [], 0.94, C, 0.0, false, false);
            case 'Z':
                return makePlan([[
                    [[0.08, C * 0.96], [0.36, C * 0.98], [0.64, C * 0.98], [0.88, C * 0.96]],
                    [[0.88, C * 0.96], [0.62, C * 0.62], [0.34, C * 0.30], [0.08, -0.02]],
                    [[0.08, -0.02], [0.36, 0.00], [0.64, 0.00], [0.90, -0.04]]
                ]], [], 0.96, C * 0.96, -0.04, false, false);
            default:
                return makePlan([[[[0.1, C], [0.1, C * 0.6], [0.1, C * 0.3], [0.1, 0.0]]]], [], 0.8, C, 0.0, false, false);
        }
    }

    function buildSymbolOrDigitPlan(ch) {
        const H = -1.52;
        switch (ch) {
            case '0':
                return makePlan([[
                    [[0.44, H], [0.10, H], [0.06, H * 0.50], [0.08, H * 0.18]],
                    [[0.08, H * 0.18], [0.14, 0.02], [0.72, 0.02], [0.78, H * 0.48]],
                    [[0.78, H * 0.48], [0.80, H * 0.94], [0.54, H * 1.02], [0.42, H * 0.96]]
                ]], [], 0.86, H, H * 0.96, false, false);
            case '1':
                return makePlan([
                    [[[0.14, H * 0.78], [0.26, H * 0.88], [0.36, H * 0.96], [0.44, H]]],
                    [[[0.44, H], [0.43, H * 0.62], [0.42, H * 0.25], [0.42, 0.00]]]
                ], [], 0.66, H, 0.0, false, false);
            case '2':
                return makePlan([[
                    [[0.12, H * 0.74], [0.22, H * 1.04], [0.76, H * 1.02], [0.74, H * 0.68]],
                    [[0.74, H * 0.68], [0.72, H * 0.38], [0.28, H * 0.22], [0.10, 0.00]],
                    [[0.10, 0.00], [0.34, 0.00], [0.58, 0.00], [0.80, -0.04]]
                ]], [], 0.86, H * 0.74, -0.04, false, false);
            case '3':
                return makePlan([[
                    [[0.14, H * 0.84], [0.30, H * 1.04], [0.76, H * 1.00], [0.72, H * 0.68]],
                    [[0.72, H * 0.68], [0.68, H * 0.52], [0.44, H * 0.52], [0.34, H * 0.54]],
                    [[0.34, H * 0.54], [0.68, H * 0.52], [0.80, H * 0.20], [0.66, 0.00]],
                    [[0.66, 0.00], [0.48, 0.06], [0.20, 0.02], [0.10, H * 0.14]]
                ]], [], 0.86, H * 0.84, H * 0.14, false, false);
            case '4':
                return makePlan([
                    [
                        [[0.62, H], [0.44, H * 0.72], [0.24, H * 0.48], [0.08, H * 0.34]],
                        [[0.08, H * 0.34], [0.34, H * 0.34], [0.60, H * 0.35], [0.82, H * 0.35]]
                    ],
                    [[[0.62, H], [0.61, H * 0.65], [0.60, H * 0.30], [0.60, 0.00]]]
                ], [], 0.88, H, 0.0, false, false);
            case '5':
                return makePlan([
                    [
                        [[0.18, H], [0.16, H * 0.80], [0.14, H * 0.66], [0.14, H * 0.56]],
                        [[0.14, H * 0.56], [0.54, H * 0.64], [0.80, H * 0.40], [0.72, H * 0.14]],
                        [[0.72, H * 0.14], [0.62, 0.04], [0.24, 0.04], [0.10, H * 0.14]]
                    ],
                    [[[0.18, H], [0.38, H], [0.58, H * 0.99], [0.76, H * 0.98]]]
                ], [], 0.86, H, H * 0.14, false, false);
            case '6':
                return makePlan([[
                    [[0.68, H * 0.94], [0.36, H * 1.02], [0.08, H * 0.62], [0.10, H * 0.24]],
                    [[0.10, H * 0.24], [0.14, 0.04], [0.72, 0.04], [0.74, H * 0.32]],
                    [[0.74, H * 0.32], [0.74, H * 0.58], [0.22, H * 0.58], [0.12, H * 0.34]]
                ]], [], 0.84, H * 0.94, H * 0.34, false, false);
            case '7':
                return makePlan([[
                    [[0.10, H * 0.96], [0.34, H * 0.98], [0.58, H * 0.98], [0.80, H * 0.96]],
                    [[0.80, H * 0.96], [0.64, H * 0.64], [0.48, H * 0.32], [0.34, 0.00]]
                ]], [], 0.86, H, 0.0, false, false);
            case '8':
                return makePlan([[
                    [[0.46, H * 0.52], [0.12, H * 0.64], [0.14, H * 1.02], [0.46, H]],
                    [[0.46, H], [0.78, H * 0.98], [0.78, H * 0.64], [0.46, H * 0.52]],
                    [[0.46, H * 0.52], [0.08, H * 0.38], [0.08, 0.02], [0.46, 0.00]],
                    [[0.46, 0.00], [0.82, -0.02], [0.82, H * 0.38], [0.46, H * 0.52]]
                ]], [], 0.88, H, H * 0.52, false, false);
            case '9':
                return makePlan([[
                    [[0.72, H * 0.64], [0.68, H * 1.02], [0.12, H * 1.00], [0.12, H * 0.68]],
                    [[0.12, H * 0.68], [0.12, H * 0.42], [0.66, H * 0.44], [0.72, H * 0.68]],
                    [[0.72, H * 0.68], [0.70, H * 0.34], [0.54, 0.02], [0.24, 0.00]]
                ]], [], 0.86, H * 0.64, 0.0, false, false);
            case '.':
                return makePlan([[[[0.14, -0.06], [0.16, -0.08], [0.18, -0.08], [0.20, -0.05]]]], [], 0.36, -0.06, -0.05, false, false);
            case ',':
                return makePlan([[[[0.20, -0.06], [0.22, 0.08], [0.16, 0.24], [0.08, 0.34]]]], [], 0.38, -0.06, 0.34, false, false);
            case ';':
                return makePlan([
                    [[[0.20, -0.78], [0.22, -0.80], [0.24, -0.80], [0.25, -0.77]]],
                    [[[0.20, -0.08], [0.22, 0.08], [0.16, 0.24], [0.08, 0.34]]]
                ], [], 0.40, -0.78, 0.34, false, false);
            case ':':
                return makePlan([
                    [[[0.18, -0.82], [0.20, -0.84], [0.22, -0.84], [0.23, -0.81]]],
                    [[[0.18, -0.08], [0.20, -0.10], [0.22, -0.10], [0.23, -0.07]]]
                ], [], 0.38, -0.82, -0.07, false, false);
            case '\'':
            case '’':
                return makePlan([[[[0.16, -1.46], [0.18, -1.32], [0.14, -1.18], [0.10, -1.08]]]], [], 0.30, -1.46, -1.08, false, false);
            case '-':
                return makePlan([[[[0.08, -0.52], [0.24, -0.53], [0.40, -0.54], [0.56, -0.54]]]], [], 0.66, -0.52, -0.54, false, false);
            case '—':
            case '–':
                return makePlan([[[[0.06, -0.52], [0.38, -0.53], [0.72, -0.54], [1.04, -0.55]]]], [], 1.14, -0.52, -0.55, false, false);
            case '!':
                return makePlan([
                    [[[0.22, H], [0.21, H * 0.68], [0.20, H * 0.42], [0.20, -0.28]]],
                    [[[0.19, -0.06], [0.21, -0.08], [0.23, -0.08], [0.24, -0.05]]]
                ], [], 0.44, H, -0.05, false, false);
            case '?':
                return makePlan([
                    [
                        [[0.12, H * 0.80], [0.24, H * 1.05], [0.72, H * 1.02], [0.70, H * 0.68]],
                        [[0.70, H * 0.68], [0.68, H * 0.44], [0.36, H * 0.38], [0.36, -0.28]]
                    ],
                    [[[0.35, -0.06], [0.37, -0.08], [0.39, -0.08], [0.40, -0.05]]]
                ], [], 0.78, H * 0.80, -0.05, false, false);
            case '&':
                return makePlan([[
                    [[0.82, -0.10], [0.42, -0.52], [0.16, -1.02], [0.44, H * 0.94]],
                    [[0.44, H * 0.94], [0.70, H * 0.96], [0.74, -0.96], [0.42, -0.72]],
                    [[0.42, -0.72], [0.08, -0.48], [0.10, 0.02], [0.48, 0.00]],
                    [[0.48, 0.00], [0.70, -0.02], [0.82, -0.32], [0.90, -0.52]]
                ]], [], 1.02, -0.10, -0.52, false, false);
            case '/':
                return makePlan([[[[0.64, H * 1.04], [0.46, H * 0.65], [0.26, -0.25], [0.08, 0.16]]]], [], 0.74, H, 0.16, false, false);
            case '(':
                return makePlan([[[[0.48, H * 1.04], [0.14, H * 0.72], [0.14, -0.22], [0.46, 0.24]]]], [], 0.58, H, 0.24, false, false);
            case ')':
                return makePlan([[[[0.12, H * 1.04], [0.46, H * 0.72], [0.46, -0.22], [0.14, 0.24]]]], [], 0.58, H, 0.24, false, false);
            case '₹':
                return makePlan([
                    [[[0.08, H * 0.96], [0.34, H * 0.97], [0.60, H * 0.97], [0.84, H * 0.96]]],
                    [[[0.08, H * 0.68], [0.34, H * 0.69], [0.60, H * 0.69], [0.82, H * 0.68]]],
                    [
                        [[0.22, H * 0.96], [0.64, H * 0.96], [0.68, H * 0.46], [0.18, H * 0.44]],
                        [[0.18, H * 0.44], [0.38, H * 0.34], [0.58, H * 0.14], [0.78, 0.00]]
                    ]
                ], [], 0.92, H * 0.96, 0.0, false, false);
            default:
                return null;
        }
    }

    function canPairCoarticulate(prevCh, prevPlan, currPlan) {
        if (!prevPlan.canJoinOut || !currPlan.canJoinIn) return false;
        if (prevCh === 'c' && currPlan.joinInMode !== 'mid_loop' && currPlan.joinInMode !== 'asc_loop') return false;
        if (currPlan.joinInMode === 'mid_loop' || currPlan.joinInMode === 'asc_loop') return true;
        if (prevPlan.highExit && (currPlan.joinInMode === 'cusp' || currPlan.joinInMode === 'arch')) return true;
        if (!prevPlan.highExit && (currPlan.joinInMode === 'cusp' || currPlan.joinInMode === 'arch')) return true;
        return false;
    }

    /* ----------------------------------------------------------------------
       5. SYNTHESIZE WORD TOKEN WITH SLANT, CO-ARTICULATION & SWEPT CROSSBARS
       ---------------------------------------------------------------------- */
    function synthesizeToken(token, xh, dna, rng) {
        if (!token) return { strokes: [], width: 0 };

        const clampedBias = Math.max(0.35, Math.min(1.75, dna.defaultBias));
        const motorSigmaX = (0.017 + 0.032 * Math.max(0, 1.35 - clampedBias)) * xh;
        const motorSigmaY = (0.019 + 0.036 * Math.max(0, 1.35 - clampedBias)) * xh;
        const capScale = dna.ascScale * 0.96;
        const slantTan = Math.tan((dna.slantDeg * Math.PI) / 180.0);

        let activeChain = [];
        const completedBodyChains = [];
        const queuedDiacritics = [];

        let cursorX = 0.0;
        let prevPlan = null;
        let prevCh = '';
        const lastVariantByChar = {};

        for (let idx = 0; idx < token.length; idx++) {
            const ch = token[idx];
            const isUpper = ch >= 'A' && ch <= 'Z';
            const isLower = ch >= 'a' && ch <= 'z';

            let rawV = rng.randInt(0, 3);
            if (lastVariantByChar[ch] === rawV) rawV = (rawV + 1) % 3;
            lastVariantByChar[ch] = rawV;

            const joinedFromHigh = !!(prevPlan && prevPlan.highExit);
            let plan = null;
            if (isUpper) {
                plan = buildUppercasePlan(ch, capScale, dna, rawV);
            } else if (isLower) {
                plan = buildLowercasePlan(ch, rawV, joinedFromHigh, dna);
            } else {
                plan = buildSymbolOrDigitPlan(ch);
            }
            if (!plan) {
                cursorX += 0.45 * xh;
                prevPlan = null;
                prevCh = '';
                continue;
            }

            let wScale = (1.0 + rng.normal(0, 0.038)) * xh;
            let hScale = (1.0 + rng.normal(0, 0.038)) * xh;

            const isGeminate = idx > 0 && ch === prevCh && isLower;
            if (isGeminate) {
                if ('fltdbhk'.includes(ch)) {
                    hScale *= 1.07;
                    wScale *= 0.96;
                } else {
                    hScale *= 0.94;
                    wScale *= 1.05;
                }
            }

            let doJoin = false;
            if (
                isLower &&
                dna.joinProb > 0.02 &&
                idx > 0 &&
                activeChain.length > 0 &&
                prevPlan &&
                canPairCoarticulate(prevCh, prevPlan, plan)
            ) {
                const pair = (prevCh + ch).toLowerCase();
                if (dna.joinProb >= 0.45 && FAST_DIGRAPHS.has(pair)) {
                    doJoin = true;
                } else if (rng.nextFloat() < dna.joinProb) {
                    doJoin = true;
                }
            }

            const pairLow = idx > 0 ? (prevCh + ch).toLowerCase() : '';
            const isFastDigraph = FAST_DIGRAPHS.has(pairLow);
            const isWristReset = (idx === 3 || idx === 7 || idx === 11) && !doJoin;

            let kern = 0;
            if (idx === 0) {
                kern = 0;
            } else if (prevCh >= 'A' && prevCh <= 'Z') {
                kern = ('TFPVWY'.includes(prevCh) && isLower ? -0.04 : 0.075) * xh * dna.kernMult;
            } else if (prevCh === 'c' && !doJoin) {
                kern = 0.095 * xh * dna.kernMult;
            } else if (doJoin) {
                kern = 0.042 * xh * dna.kernMult * (isFastDigraph ? 0.82 : 1.0);
            } else {
                kern = 0.072 * xh * dna.kernMult * (isFastDigraph ? 0.86 : (isWristReset ? 1.20 : 1.0));
            }
            cursorX += kern;

            let dyBounce = 0;
            if (dna.letterBounce > 0.004 && idx > 0) {
                dyBounce = (rng.normal(0, dna.letterBounce * 0.45) + dna.letterBounce * 0.65 * Math.sin(idx * 2.15)) * xh;
            }
            if (isGeminate) dyBounce -= 0.026 * xh;

            const chiselT = dna.bowlStyle === 'angular_chisel' ? 0.22 : 0.0;
            const charShear = slantTan + rng.normal(0, 0.020);
            const stemBowPx = dna.stemBow * xh;

            const scaledBodyChains = [];
            for (let b = 0; b < plan.bodyChains.length; b++) {
                const bChain = plan.bodyChains[b];
                const newChain = [];
                for (let sI = 0; sI < bChain.length; sI++) {
                    let [p0, p1, p2, p3] = bChain[sI];
                    if (chiselT > 0) {
                        p1 = [p1[0] * (1 - chiselT) + p0[0] * chiselT, p1[1] * (1 - chiselT) + p0[1] * chiselT];
                        p2 = [p2[0] * (1 - chiselT) + p3[0] * chiselT, p2[1] * (1 - chiselT) + p3[1] * chiselT];
                    }
                    const segDy = Math.abs(p3[1] - p0[1]);
                    const segDx = Math.abs(p3[0] - p0[0]);
                    const bowX = segDy > 2.2 * segDx ? stemBowPx * Math.min(1.4, segDy) : 0.0;

                    const segCoord = [
                        [cursorX + p0[0] * wScale - p0[1] * hScale * charShear, p0[1] * hScale + dyBounce],
                        [cursorX + p1[0] * wScale - p1[1] * hScale * charShear + bowX, p1[1] * hScale + dyBounce],
                        [cursorX + p2[0] * wScale - p2[1] * hScale * charShear + bowX, p2[1] * hScale + dyBounce],
                        [cursorX + p3[0] * wScale - p3[1] * hScale * charShear, p3[1] * hScale + dyBounce]
                    ];
                    let segPert = perturbSeg(segCoord, rng, motorSigmaX, motorSigmaY, sI > 0, sI < bChain.length - 1);
                    if (sI > 0) {
                        segPert[0] = newChain[newChain.length - 1][3];
                    }
                    newChain.push(segPert);
                }
                scaledBodyChains.push(newChain);
            }

            if (!doJoin && scaledBodyChains.length > 0 && scaledBodyChains[0].length > 0) {
                const firstPt = scaledBodyChains[0][0][0];
                if (idx === 0 && dna.leadIn && isLower && 'efhijlmnpruvwy'.includes(ch)) {
                    scaledBodyChains[0].unshift([
                        [firstPt[0] - 0.32 * xh, -0.06 * xh + dyBounce],
                        [firstPt[0] - 0.20 * xh, -0.14 * xh + dyBounce],
                        [firstPt[0] - 0.09 * xh, firstPt[1] + 0.12 * xh],
                        firstPt
                    ]);
                } else if (dna.chanceryHooks && 'ijmnprubhklt'.includes(ch)) {
                    scaledBodyChains[0].unshift([
                        [firstPt[0] - 0.18 * xh, firstPt[1] + 0.15 * xh],
                        [firstPt[0] - 0.11 * xh, firstPt[1] + 0.06 * xh],
                        [firstPt[0] - 0.05 * xh, firstPt[1] - 0.03 * xh],
                        firstPt
                    ]);
                }
            }

            if (doJoin && scaledBodyChains.length > 0) {
                const pStart = activeChain[activeChain.length - 1][3];
                const pEnd = scaledBodyChains[0][0][0];
                const dx = pEnd[0] - pStart[0];
                const dy = pEnd[1] - pStart[1];
                let c1, c2;
                if (prevPlan && prevPlan.highExit) {
                    c1 = [pStart[0] + dx * 0.35, pStart[1] + 0.06 * xh];
                    c2 = [pStart[0] + dx * 0.70, pEnd[1] + 0.04 * xh];
                } else if (plan.joinInMode === 'cusp') {
                    c1 = [pStart[0] + dx * 0.55, pStart[1] + 0.02 * xh];
                    c2 = [pEnd[0] - dx * 0.10, pEnd[1] - dy * 0.32];
                } else {
                    c1 = [pStart[0] + dx * 0.38, pStart[1] + dy * 0.22];
                    c2 = [pStart[0] + dx * 0.68, pEnd[1] - dy * 0.18];
                }
                activeChain.push([pStart, c1, c2, pEnd]);
                for (const seg of scaledBodyChains[0]) activeChain.push(seg);
                for (let ec = 1; ec < scaledBodyChains.length; ec++) {
                    completedBodyChains.push(activeChain);
                    activeChain = scaledBodyChains[ec].slice();
                }
            } else {
                if (activeChain.length > 0) completedBodyChains.push(activeChain);
                if (scaledBodyChains.length > 0) {
                    for (let ec = 0; ec < scaledBodyChains.length - 1; ec++) {
                        completedBodyChains.push(scaledBodyChains[ec]);
                    }
                    activeChain = scaledBodyChains[scaledBodyChains.length - 1].slice();
                } else {
                    activeChain = [];
                }
            }

            for (const dChain of plan.diacriticChains) {
                const newD = [];
                for (const [p0, p1, p2, p3] of dChain) {
                    const segD = [
                        [cursorX + p0[0] * wScale - p0[1] * hScale * charShear, p0[1] * hScale + dyBounce],
                        [cursorX + p1[0] * wScale - p1[1] * hScale * charShear, p1[1] * hScale + dyBounce],
                        [cursorX + p2[0] * wScale - p2[1] * hScale * charShear, p2[1] * hScale + dyBounce],
                        [cursorX + p3[0] * wScale - p3[1] * hScale * charShear, p3[1] * hScale + dyBounce]
                    ];
                    newD.push(perturbSeg(segD, rng, motorSigmaX * 0.45, motorSigmaY * 0.45, false, false));
                }
                queuedDiacritics.push({ ch, cx: cursorX + 0.5 * plan.width * wScale, chain: newD });
            }

            cursorX += plan.width * wScale;
            prevPlan = plan;
            prevCh = ch;
        }

        if (activeChain.length > 0) completedBodyChains.push(activeChain);

        const strokes = [];
        for (const chain of completedBodyChains) {
            if (chain.length > 0) strokes.push(evalBezierChainSmooth(chain, 8));
        }

        let dIdx = 0;
        while (dIdx < queuedDiacritics.length) {
            const cur = queuedDiacritics[dIdx];
            const nxt = queuedDiacritics[dIdx + 1];
            if (
                dna.joinProb >= 0.25 &&
                (cur.ch === 't' || cur.ch === 'f') &&
                nxt &&
                (nxt.ch === 't' || nxt.ch === 'f') &&
                (nxt.cx - cur.cx) < 1.65 * xh
            ) {
                const pLeft = cur.chain[0][0];
                const pRight = nxt.chain[nxt.chain.length - 1][3];
                const spanX = pRight[0] - pLeft[0];
                const topMin = Math.min(pLeft[1], pRight[1]);
                const swept = [[
                    pLeft,
                    [pLeft[0] + spanX * 0.33, topMin - 0.06 * xh],
                    [pLeft[0] + spanX * 0.67, topMin - 0.08 * xh],
                    [pRight[0] + 0.08 * xh, pRight[1] - 0.03 * xh]
                ]];
                strokes.push(evalBezierChainSmooth(swept, 8));
                dIdx += 2;
            } else {
                strokes.push(evalBezierChainSmooth(cur.chain, 5));
                dIdx += 1;
            }
        }

        return { strokes, width: cursorX };
    }

    /* ----------------------------------------------------------------------
       6. CALLIGRAPHIC EXECUTIVE SIGNATURE & PARAPH SYNTHESIZER
       ---------------------------------------------------------------------- */
    function synthesizeSignatureBlock(sigName, xh, dna, rng, startX, baselineY) {
        const sigDna = Object.assign({}, dna, {
            joinProb: Math.max(dna.joinProb, 0.92),
            ascScale: Math.max(dna.ascScale, 2.22),
            descScale: Math.max(dna.descScale, 1.75),
            kernMult: Math.min(dna.kernMult, 0.88),
            leadIn: true,
            loopedAsc: true,
            slantDeg: dna.slantDeg + 4.5
        });

        const words = (sigName || 'Devam Burhan').trim().split(/\s+/).filter(Boolean);
        const rawStrokes = [];
        let cursorX = 0;

        for (const w of words) {
            const res = synthesizeToken(w, xh * 1.14, sigDna, rng);
            if (res.strokes.length > 0 && w[0] >= 'A' && w[0] <= 'Z') {
                const s0 = res.strokes[0];
                const minX0 = Math.min(...s0.map(p => p[0]));
                res.strokes[0] = s0.map(([x, y]) => [minX0 + (x - minX0) * 1.18, y * 1.24]);
            }
            for (const s of res.strokes) {
                rawStrokes.push(s.map(([x, y]) => [x + cursorX, y]));
            }
            cursorX += res.width + xh * 0.95;
        }

        if (rawStrokes.length === 0) return [];

        // Confident -2.2 deg upward autograph tilt
        const tilt = (-2.2 * Math.PI) / 180.0;
        const ct = Math.cos(tilt), st = Math.sin(tilt);
        const tilted = rawStrokes.map(s => s.map(([x, y]) => [x * ct - y * st, x * st + y * ct]));

        let minX = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const s of tilted) {
            for (const [x, y] of s) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y > maxY) maxY = y;
            }
        }
        const spanW = Math.max(maxX - minX, xh * 4.0);
        const baseY = Math.max(xh * 0.36, Math.min(maxY * 0.45, xh * 0.62));
        // Natural single-sweep bowed human autograph flourish (like real pen on cotton rag!)
        const paraph = evalBezierChainSmooth([
            [
                [minX - xh * 0.22, baseY + xh * 0.48],
                [minX + spanW * 0.38, baseY + xh * 0.22],
                [minX + spanW * 0.84, baseY + xh * 0.30],
                [minX + spanW * 1.22, baseY + xh * 0.52]
            ]
        ], 14);
        tilted.push(paraph);

        return tilted.map(s => s.map(([x, y]) => [startX + (x - minX), baselineY + y]));
    }

    /* ----------------------------------------------------------------------
       7. LETTERHEAD TOP DETAILS (Initials Monogram & Botanical Olive Sprig)
       ---------------------------------------------------------------------- */
    function extractInitialsFromName(sigStr) {
        const cleaned = (sigStr || '').replace(/[^A-Za-z&\s]/g, ' ').trim();
        if (!cleaned) return 'E';
        if (cleaned.includes('&')) {
            const sides = cleaned.split('&').map(s => s.trim()).filter(Boolean);
            if (sides.length >= 2 && sides[0][0] && sides[1][0]) {
                return `${sides[0][0].toUpperCase()} & ${sides[1][0].toUpperCase()}`;
            }
        }
        const words = cleaned.split(/\s+/).filter(Boolean);
        if (words.length >= 2) {
            return `${words[0][0].toUpperCase()}${words[words.length - 1][0].toUpperCase()}`;
        }
        return words[0][0].toUpperCase();
    }

    function buildMicroMotifStrokes(motifId, originX, originY, sizePx, signatureName = '') {
        const S = sizePx;
        const mapPoly = (pts) => pts.map(([u, v]) => [originX + u * S, originY + v * S]);
        const circlePts = (cx, cy, r, n = 32, a0 = 0, a1 = Math.PI * 2) => {
            const arr = [];
            for (let i = 0; i <= n; i++) {
                const a = a0 + ((a1 - a0) * i) / n;
                arr.push([originX + (cx + Math.cos(a) * r) * S, originY + (cy + Math.sin(a) * r) * S]);
            }
            return arr;
        };

        if (motifId === 'botanical' || motifId === 'propeller') {
            // Delicate 11-Stroke Pen-Drawn Botanical Olive / Laurel Sprig (Centered Letterhead)
            const stem = evalBezierChainSmooth([
                [[originX - 0.35 * S, originY + 0.56 * S], [originX - 0.05 * S, originY + 0.42 * S], [originX + 0.55 * S, originY + 0.54 * S], [originX + 1.35 * S, originY + 0.38 * S]]
            ], 14);
            const leaf = (cx, cy, dx, dy) => evalBezierChainSmooth([
                [[originX + cx * S, originY + cy * S], [originX + (cx + dx * 0.45 - dy * 0.26) * S, originY + (cy + dy * 0.45 + dx * 0.26) * S], [originX + (cx + dx * 0.85 - dy * 0.14) * S, originY + (cy + dy * 0.85 + dx * 0.14) * S], [originX + (cx + dx) * S, originY + (cy + dy) * S]],
                [[originX + (cx + dx) * S, originY + (cy + dy) * S], [originX + (cx + dx * 0.65 + dy * 0.24) * S, originY + (cy + dy * 0.65 - dx * 0.24) * S], [originX + (cx + dx * 0.25 + dy * 0.18) * S, originY + (cy + dy * 0.25 - dx * 0.18) * S], [originX + cx * S, originY + cy * S]]
            ], 8);
            return [
                stem,
                leaf(0.02, 0.49, 0.26, -0.22),
                leaf(0.22, 0.47, 0.28, 0.20),
                leaf(0.46, 0.47, 0.27, -0.23),
                leaf(0.68, 0.47, 0.27, 0.19),
                leaf(0.92, 0.44, 0.26, -0.21),
                leaf(1.12, 0.41, 0.26, 0.14)
            ];
        }

        if (motifId === 'initials' || motifId === 'monogram' || motifId === 'tower' || motifId === 'sedan') {
            // Personalized Calligraphic Initials Monogram flanked by delicate hairline rules
            const initText = motifId === 'monogram' ? 'En' : extractInitialsFromName(signatureName);
            const rng = createRNG(hashString(initText) || 42);
            const token = synthesizeToken(initText, S * 0.29, WRITER_PROFILES.Clara, rng);
            // Measure token bounds to center accurately at originX + S * 0.50
            let minX = Infinity, maxX = -Infinity;
            for (const st of token.strokes) {
                for (const [px] of st) {
                    if (px < minX) minX = px;
                    if (px > maxX) maxX = px;
                }
            }
            const span = Number.isFinite(maxX - minX) ? (maxX - minX) : S * 0.35;
            const ox = originX + S * 0.50 - (minX === Infinity ? 0 : minX) - span * 0.5;
            const oy = originY + S * 0.62;
            const letterStrokes = token.strokes.map(st => st.map(([x, y]) => [ox + x, oy + y]));
            const wingGap = Math.max(0.42, (span / S) * 0.5 + 0.22);
            return [
                circlePts(0.50, 0.48, Math.max(0.42, (span / S) * 0.5 + 0.16), 36),
                mapPoly([[0.50 - wingGap - 0.36, 0.48], [0.50 - wingGap - 0.06, 0.48]]),
                mapPoly([[0.50 + wingGap + 0.06, 0.48], [0.50 + wingGap + 0.36, 0.48]]),
                ...letterStrokes
            ];
        }

        return [];
    }

    /* ----------------------------------------------------------------------
       8. HORIZONTAL A5 (210 x 148 mm) OPTICALLY BALANCED LAYOUT & COMPILATION
       ---------------------------------------------------------------------- */
    function compilePageDocument(opts) {
        const {
            salutation = 'Dear Vikram,',
            body = '',
            signoff = 'Warmly,',
            signatureName = 'Devam Burhan',
            writerName = 'Eve',
            motifId = 'none',
            rhythmMode = 'natural',
            centerAlign = false,
            canvasWidth = 540,
            canvasHeight = 381,
            seed = 1042
        } = opts;

        const baseDna = WRITER_PROFILES[writerName] || WRITER_PROFILES.Eve;
        // Apply human rhythm variation ('composed' | 'natural' | 'expressive') within any chosen hand!
        const rhythmScale = rhythmMode === 'composed'
            ? { bounce: 0.65, kern: 0.98, slantAdd: -1.0, wave: 0.65, spaceJit: 0.08 }
            : (rhythmMode === 'expressive'
                ? { bounce: 1.48, kern: 1.06, slantAdd: 2.2, wave: 1.45, spaceJit: 0.24 }
                : { bounce: 1.0, kern: 1.0, slantAdd: 0.0, wave: 1.0, spaceJit: 0.15 });
        const dna = Object.assign({}, baseDna, {
            letterBounce: baseDna.letterBounce * rhythmScale.bounce,
            kernMult: baseDna.kernMult * rhythmScale.kern,
            slantDeg: baseDna.slantDeg + rhythmScale.slantAdd
        });
        const rng = createRNG(seed);

        // Generous horizontal A5 correspondence card margins (~11.5% left/right)
        const marginLeft = Math.round(Math.max(22, canvasWidth * 0.115));
        const marginRight = Math.round(Math.max(22, canvasWidth * 0.115));
        const maxLineWidth = Math.max(160, canvasWidth - marginLeft - marginRight);
        const baseXh = Math.max(6.0, Math.min(11.4, canvasWidth * 0.0195)) * dna.xhMult;
        const spaceWidth = baseXh * 1.44 * dna.kernMult;
        const lineStep = baseXh * 3.38;

        const rawStrokes = [];
        let cursorY = 0;

        if (motifId && motifId !== 'none') {
            const motifSize = Math.min(40, Math.max(32, canvasWidth * 0.072));
            const motifX = (canvasWidth - motifSize) * 0.5;
            const motifStrokes = buildMicroMotifStrokes(motifId, motifX, 0, motifSize, signatureName);
            for (const mst of motifStrokes) rawStrokes.push(mst);
            cursorY = Math.round(motifSize + baseXh * 2.4);
        }

        function layoutParagraph(textStr, scaleMult, extraBottomGap) {
            const words = (textStr || '').trim().split(/\s+/).filter(Boolean);
            if (!words.length) return;
            const xh = baseXh * scaleMult;
            const sp = spaceWidth * scaleMult;

            // Group words into lines first so we can support clean optical centering (e.g. C5 envelope)
            const lines = [];
            let curLine = [];
            let curW = 0;
            for (let wIdx = 0; wIdx < words.length; wIdx++) {
                const tokenRes = synthesizeToken(words[wIdx], xh, dna, rng);
                const gap = curLine.length > 0 ? sp * (1.0 - rhythmScale.spaceJit * 0.5 + rng.nextFloat() * rhythmScale.spaceJit) : 0;
                if (curLine.length > 0 && curW + gap + tokenRes.width > maxLineWidth) {
                    lines.push({ items: curLine, totalW: curW });
                    curLine = [{ tokenRes, gapBefore: 0 }];
                    curW = tokenRes.width;
                } else {
                    curLine.push({ tokenRes, gapBefore: gap });
                    curW += gap + tokenRes.width;
                }
            }
            if (curLine.length > 0) lines.push({ items: curLine, totalW: curW });

            lines.forEach((lineObj, lineIdx) => {
                if (lineIdx > 0) cursorY += lineStep * scaleMult;
                let lineX = centerAlign
                    ? (canvasWidth - lineObj.totalW) * 0.5
                    : (marginLeft + lineIdx * 0.5 + rng.normal(0, 1.1));

                for (const item of lineObj.items) {
                    lineX += item.gapBefore;
                    const normX = Math.max(0, Math.min(1, (lineX - marginLeft) / maxLineWidth));
                    const baselineWave = (Math.sin(normX * Math.PI) * (-1.05) + normX * 0.55) * rhythmScale.wave;
                    for (const st of item.tokenRes.strokes) {
                        rawStrokes.push(st.map(([x, y]) => [lineX + x, cursorY + y + baselineWave]));
                    }
                    lineX += item.tokenRes.width;
                }
            });
            cursorY += extraBottomGap;
        }

        // 1. Greeting
        layoutParagraph(salutation, centerAlign ? 1.24 : 1.10, lineStep * 1.38);

        // 2. Body Paragraphs
        const paragraphs = (body || '').split(/\n+/).filter(p => p.trim().length > 0);
        for (const p of paragraphs) {
            layoutParagraph(p, 0.98, lineStep * 1.28);
        }

        // 3. Natural Sign-off + Signature Block
        if (signoff && signoff.trim()) {
            cursorY += lineStep * 0.22;
            layoutParagraph(signoff, 0.94, lineStep * 1.30);
        }

        if (signatureName && signatureName.trim()) {
            const sigBaselineY = cursorY + 4;
            const sigStrokes = synthesizeSignatureBlock(signatureName, baseXh * 1.08, dna, rng, marginLeft + 4, sigBaselineY);
            for (const st of sigStrokes) rawStrokes.push(st);
        }

        // Vertically balance & auto-fit inside horizontal A5 margins so even 240-char notes never clip!
        let minY = Infinity, maxY = -Infinity;
        for (const st of rawStrokes) {
            for (const [, py] of st) {
                if (py < minY) minY = py;
                if (py > maxY) maxY = py;
            }
        }
        const blockH = Number.isFinite(maxY - minY) ? Math.max(1, maxY - minY) : 120;
        const maxAllowedH = canvasHeight * 0.82;
        const fitScale = (!centerAlign && blockH > maxAllowedH) ? (maxAllowedH / blockH) : 1.0;
        const scaledStrokes = fitScale < 0.999
            ? rawStrokes.map(st => st.map(([x, y]) => [
                marginLeft + (x - marginLeft) * fitScale,
                minY + (y - minY) * fitScale
            ]))
            : rawStrokes;
        const finalH = blockH * fitScale;
        const minPadTop = Math.round(Math.max(14, canvasHeight * 0.085));
        const targetTop = centerAlign
            ? (canvasHeight - finalH) * 0.50
            : Math.max(minPadTop, (canvasHeight - finalH) * 0.44);
        const shiftY = Number.isFinite(minY) ? (targetTop - minY) : minPadTop;

        const allStrokes = scaledStrokes.map(st => st.map(([x, y]) => [x, y + shiftY]));

        // 6. Annotate 2.5D Lacquaniti 2/3 Power-Law Velocity & Z-Transition States
        const compiled = annotate25DKinematics(allStrokes, canvasWidth, canvasHeight);
        return compiled;
    }

    function annotate25DKinematics(strokes, canvasW, canvasH) {
        // Convert canvas px to A5/C5 physical mm (~148 x 210mm area)
        const pxToMm = 156.0 / Math.max(1, canvasW);
        const segments = [];
        let prevEnd = null;
        let totalDrawMm = 0;
        let hoverHops = 0;
        let fullLifts = 0;

        for (let sIdx = 0; sIdx < strokes.length; sIdx++) {
            const st = strokes[sIdx];
            if (!st || st.length < 2) continue;

            // Travel segment from previous stroke end
            if (prevEnd) {
                const distPx = Math.hypot(st[0][0] - prevEnd[0], st[0][1] - prevEnd[1]);
                const distMm = distPx * pxToMm;
                const isHover = distMm < 5.5;
                if (isHover) hoverHops++; else fullLifts++;
                segments.push({
                    type: isHover ? 'hover' : 'lift',
                    x0: prevEnd[0],
                    y0: prevEnd[1],
                    x1: st[0][0],
                    y1: st[0][1],
                    xmm: (22 + st[0][0] * pxToMm),
                    ymm: (24 + st[0][1] * pxToMm),
                    feed: isHover ? 2400 : 3200,
                    zCmd: isHover ? 'M3 S35 (1.2mm HOVER)' : 'M3 S0 (6.0mm LIFT)'
                });
            }

            // Pen-down draw segments with Lacquaniti 2/3 Power-Law feedrate & 45-deg nib width
            for (let i = 1; i < st.length; i++) {
                const [x0, y0] = st[i - 1];
                const [x1, y1] = st[i];
                const dx = x1 - x0;
                const dy = y1 - y0;
                const lenPx = Math.hypot(dx, dy);
                if (lenPx < 0.05) continue;
                totalDrawMm += lenPx * pxToMm;

                const angle = Math.atan2(dy, dx);
                // Curvature estimate from turning angle
                let turn = 0;
                if (i < st.length - 1) {
                    const aNext = Math.atan2(st[i + 1][1] - y1, st[i + 1][0] - x1);
                    let dA = Math.abs(aNext - angle);
                    if (dA > Math.PI) dA = 2 * Math.PI - dA;
                    turn = dA / Math.max(0.8, lenPx);
                }
                // Lacquaniti 2/3 Power Law: v ~ kappa^(-1/3)
                const normSpeed = Math.max(0.0, Math.min(1.0, 1.0 - Math.pow(Math.min(1.0, turn * 2.4), 0.55)));
                const feed = Math.round(480 + normSpeed * 1180);

                // Authentic Engram Scribe T1 V7 Compound (-32° Yaw + 45° Tilt) Fountain Nib + 55 gf/mm U-Leaf Model:
                // - Up-right 32° connectors (`dy < 0`) glide parallel to tines with 0.62px razor hairlines (S84 relief)
                // - Slanted downstrokes (`dy > 0`) flex the 55 gf/mm U-leaf smoothly (S90->S104 = 65g->130g wet shading)
                const obliqueCross = Math.abs(Math.cos(angle) * (-0.8480) - Math.sin(angle) * 0.5299);
                const downPressure = Math.max(0.0, Math.sin(angle));
                const upRelief = Math.max(0.0, -Math.cos(angle) * 0.8480 - Math.sin(angle) * 0.5299);
                const servoTargetS = Math.round(Math.max(82, Math.min(105, 90 + 14.0 * downPressure * (0.55 + 0.45 * obliqueCross) - 6.5 * upRelief)));
                const nibAngleFactor = 0.44 + 0.42 * obliqueCross + 0.50 * Math.pow(downPressure, 1.15);
                const edgeTaper = (i === 1 || i === st.length - 1) ? 0.76 : 1.0;

                segments.push({
                    type: 'draw',
                    x0, y0, x1, y1,
                    isStrokeStart: i === 1,
                    isStrokeEnd: i === st.length - 1,
                    normSpeed,
                    downPressure,
                    servoS: servoTargetS,
                    feed,
                    nibWidth: 1.02 * nibAngleFactor * edgeTaper,
                    xmm: (22 + x1 * pxToMm),
                    ymm: (24 + y1 * pxToMm),
                    zCmd: `M3 S${servoTargetS}`
                });
            }
            // Smooth nibWidth along contiguous draw segments so flex swells taper like silk
            for (let k = segments.length - (st.length - 1); k < segments.length; k++) {
                if (k > 0 && k < segments.length - 1 && segments[k].type === 'draw' && segments[k - 1].type === 'draw' && segments[k + 1].type === 'draw') {
                    segments[k].nibWidth = 0.25 * segments[k - 1].nibWidth + 0.50 * segments[k].nibWidth + 0.25 * segments[k + 1].nibWidth;
                }
            }
            prevEnd = st[st.length - 1];
        }

        return {
            strokes,
            segments,
            stats: {
                drawMm: totalDrawMm.toFixed(1),
                hoverHops,
                fullLifts,
                strokeCount: strokes.length
            }
        };
    }

    /* ----------------------------------------------------------------------
       9. RETINA CANVAS RENDERER (WET INK SHADING & 2.5D HEATMAP OVERLAY)
       ---------------------------------------------------------------------- */
    function speedToHeatmapColor(normSpeed) {
        // 0.0 (slow hairpin cusp) -> Amber (#D97706)
        // 0.5 (mid-curvature cruise) -> Emerald (#059669)
        // 1.0 (fast ligature / paraph) -> Prussian Cyan (#0284C7)
        if (normSpeed < 0.5) {
            const t = normSpeed * 2.0;
            const r = Math.round(217 + (5 - 217) * t);
            const g = Math.round(119 + (150 - 119) * t);
            const b = Math.round(6 + (105 - 6) * t);
            return `rgb(${r},${g},${b})`;
        }
        const t = (normSpeed - 0.5) * 2.0;
        const r = Math.round(5 + (2 - 5) * t);
        const g = Math.round(150 + (132 - 150) * t);
        const b = Math.round(105 + (199 - 105) * t);
        return `rgb(${r},${g},${b})`;
    }

    function parseHexRgb(hexStr) {
        const h = (hexStr || '#2B1E18').replace('#', '').trim();
        if (h.length === 6) {
            return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
        }
        return [43, 30, 24];
    }

    function renderSegmentsToCanvas(ctx, width, height, compiled, maxSegmentIdx, options) {
        const { inkColor = '#2A1B13', viewMode = 'ink' } = options;
        ctx.clearRect(0, 0, width, height);

        const [baseR, baseG, baseB] = parseHexRgb(inkColor);
        // Light dye wash RGB (fast mid-strokes where liquid fountain ink spreads thinly across cotton fibers)
        const washR = Math.min(255, Math.round(baseR * 1.24 + 14));
        const washG = Math.min(255, Math.round(baseG * 1.22 + 11));
        const washB = Math.min(255, Math.round(baseB * 1.18 + 9));
        // Concentrated pooled wet ink RGB (slow cusps, loop bottoms & nib lift-offs — Fluorine V8 34% darkening!)
        const poolR = Math.max(4, Math.round(baseR * 0.62));
        const poolG = Math.max(4, Math.round(baseG * 0.62));
        const poolB = Math.max(5, Math.round(baseB * 0.64));
        const washCss = `rgb(${washR},${washG},${washB})`;
        const poolCss = `rgb(${poolR},${poolG},${poolB})`;

        const limit = Math.min(compiled.segments.length, maxSegmentIdx);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (viewMode === 'heatmap') {
            // Subtle dark translucent inspection tint over paper so velocity colors pop clearly
            ctx.fillStyle = 'rgba(20, 18, 16, 0.84)';
            ctx.fillRect(0, 0, width, height);

            // Subtle 20mm calibration grid
            ctx.strokeStyle = 'rgba(232, 201, 122, 0.08)';
            ctx.lineWidth = 1;
            for (let gx = 24; gx < width; gx += 48) {
                ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, height); ctx.stroke();
            }
            for (let gy = 24; gy < height; gy += 48) {
                ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(width, gy); ctx.stroke();
            }
        }

        for (let i = 0; i < limit; i++) {
            const seg = compiled.segments[i];
            if (seg.type === 'draw') {
                ctx.beginPath();
                ctx.moveTo(seg.x0, seg.y0);
                ctx.lineTo(seg.x1, seg.y1);
                if (viewMode === 'heatmap') {
                    ctx.strokeStyle = speedToHeatmapColor(seg.normSpeed);
                    ctx.lineWidth = 1.65;
                    ctx.stroke();
                } else {
                    const dp = seg.downPressure || 0;
                    const slowPool = Math.pow(1.0 - seg.normSpeed, 1.35);

                    // Layer 0: Subtle cotton-cellulose capillary micro-feathering halo
                    ctx.strokeStyle = washCss;
                    ctx.globalAlpha = 0.16 + dp * 0.08;
                    ctx.lineWidth = seg.nibWidth * 1.42;
                    ctx.stroke();

                    // Layer 1: Translucent mid-stroke fountain dye wash
                    ctx.strokeStyle = washCss;
                    ctx.globalAlpha = 0.56 + dp * 0.18;
                    ctx.lineWidth = seg.nibWidth * 1.04;
                    ctx.stroke();

                    // Layer 2: Velocity-inverse turnaround & downstroke wet ink pooling (Fluorine V8 physics!)
                    ctx.strokeStyle = poolCss;
                    ctx.globalAlpha = 0.42 + slowPool * 0.52 + dp * 0.12;
                    ctx.lineWidth = seg.nibWidth * (0.68 + slowPool * 0.24);
                    ctx.stroke();

                    // Wet capillary ink bead on nib lift-off / touchdown dwell
                    if (seg.isStrokeEnd || seg.isStrokeStart) {
                        ctx.beginPath();
                        ctx.fillStyle = poolCss;
                        ctx.globalAlpha = seg.isStrokeEnd ? 0.30 : 0.18;
                        ctx.arc(seg.isStrokeEnd ? seg.x1 : seg.x0, seg.isStrokeEnd ? seg.y1 : seg.y0, seg.nibWidth * 0.48, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            } else if (viewMode === 'heatmap') {
                ctx.save();
                ctx.beginPath();
                ctx.moveTo(seg.x0, seg.y0);
                ctx.lineTo(seg.x1, seg.y1);
                if (seg.type === 'hover') {
                    ctx.strokeStyle = 'rgba(167, 139, 250, 0.52)';
                    ctx.setLineDash([2, 3]);
                    ctx.lineWidth = 0.9;
                } else {
                    ctx.strokeStyle = 'rgba(248, 113, 113, 0.36)';
                    ctx.setLineDash([5, 5]);
                    ctx.lineWidth = 0.85;
                }
                ctx.stroke();
                ctx.restore();
            }
        }
        ctx.globalAlpha = 1.0;

        // Legend overlay when in 2.5D G-Code Heatmap mode
        if (viewMode === 'heatmap') {
            ctx.save();
            ctx.font = '500 10px "JetBrains Mono", monospace';
            ctx.fillStyle = 'rgba(232, 201, 122, 0.92)';
            ctx.fillText(
                `ARGON V3 2.5D TOOLPATH · DRAW ${compiled.stats.drawMm}mm · ${compiled.stats.hoverHops} S35 HOPS · ${compiled.stats.fullLifts} S0 LIFTS`,
                18,
                height - 14
            );
            ctx.restore();
        }
    }

    function compileToGRBLGCode(compiled, meta = {}) {
        const now = new Date().toISOString();
        const writer = meta.writerName || 'Arthur';
        const motif = meta.motifId || 'tower';
        const lines = [
            `; ====================================================================`,
            `; ENGRAM ATELIER — PLOTTER SYNTHESIS STUDIO V4 (ENGRAM SCRIBE T1 V7)`,
            `; Generated:   ${now}`,
            `; Machine:     Engram Scribe T1 V7 (GRBL 1.1q 2.5D | $33=1180 $34=1820)`,
            `; Writer DNA:  ${writer} | 15-Stroke Motif: ${motif}`,
            `; Draw Length: ${compiled.stats.drawMm} mm | Strokes: ${compiled.stats.strokeCount}`,
            `; Z-States:    S0 (+8mm Lift) | S35 (Hover) | S82..S105 (55 gf/mm U-Leaf Shading)`,
            `; ====================================================================`,
            `G21 ; Millimeter units`,
            `G90 ; Absolute positioning`,
            `M3 S0 ; Lift 18k nib above 7.8mm hydration well rim (+8.0mm)`,
            `G4 P0.12`,
            `G0 X22.00 Y24.00 F3200`
        ];

        const segs = compiled.segments || [];
        const pxToMm = 156.0 / Math.max(1, meta.canvasWidth || 680);
        let currentS = 90;
        if (segs.length > 0 && segs[0].type === 'draw') {
            const xStart = (22 + segs[0].x0 * pxToMm).toFixed(2);
            const yStart = (24 + segs[0].y0 * pxToMm).toFixed(2);
            lines.push(`G0 X${xStart} Y${yStart} F3200`);
            lines.push(`M3 S90 ; Zero-bounce cushion kiss touchdown`);
            lines.push(`G4 P0.05`);
            currentS = 90;
        }

        for (let i = 0; i < segs.length; i++) {
            const s = segs[i];
            if (s.type === 'hover') {
                lines.push(`M3 S35 ; Intra-word hover micro-hop`);
                lines.push(`G1 X${s.xmm.toFixed(2)} Y${s.ymm.toFixed(2)} F${s.feed}`);
                lines.push(`M3 S90 ; Nib touchdown`);
                currentS = 90;
            } else if (s.type === 'lift') {
                lines.push(`M3 S0 ; Full +8.0mm inter-word clearance`);
                lines.push(`G0 X${s.xmm.toFixed(2)} Y${s.ymm.toFixed(2)} F${s.feed}`);
                lines.push(`M3 S90 ; Nib touchdown`);
                lines.push(`G4 P0.04`);
                currentS = 90;
            } else if (s.type === 'draw') {
                const targetS = (typeof s.servoS === 'number') ? s.servoS : 90;
                let sStr = '';
                if (Math.abs(targetS - currentS) >= 2) {
                    sStr = ` S${targetS}`;
                    currentS = targetS;
                }
                lines.push(`G1 X${s.xmm.toFixed(2)} Y${s.ymm.toFixed(2)} F${s.feed}${sStr}`);
            }
        }

        if (meta.parkInHydrationWell !== false) {
            lines.push(`M3 S0 ; Clear 7.8mm hydration cup rim`);
            lines.push(`G0 X13.00 Y0.00 F3200 ; Align 18k nib over Silicone Hydration Well`);
            lines.push(`M3 S55 ; Seat nib into humidified TPU seal cup (z_lift=3.2mm)`);
        } else {
            lines.push(`M3 S0 ; Final nib lift`);
            lines.push(`G0 X0.00 Y0.00 F3200 ; Return to machine origin`);
        }
        lines.push(`M2 ; End of Argon V3 dispatch`);
        return lines.join('\n');
    }

    global.ArgonScribeEngine = {
        WRITER_PROFILES,
        hashString,
        compilePageDocument,
        renderSegmentsToCanvas,
        compileToGRBLGCode
    };

})(window);
