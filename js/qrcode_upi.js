/* ==========================================================================
   ENGRAM ATELIER — ZERO-DEPENDENCY ISO/IEC 18004 CLIENT-SIDE QR ENCODER
   Generates scannable UPI QR SVG Data URLs 100% in-browser (zero third-party
   network calls, works 24/7 on static cloud hosting and local servers).
   Supports Byte Mode (Versions 1..10, ECC Level M).
   ========================================================================== */
(function (global) {
    'use strict';

    // Capacities & Reed-Solomon ECC-M block specs for Versions 1..10: [totalDataBytes, ecBytesPerBlock, numBlocksG1, dataPerBlockG1, numBlocksG2, dataPerBlockG2]
    const V_ECC_M = [
        null,
        [16, 10, 1, 16, 0, 0],
        [28, 16, 1, 28, 0, 0],
        [44, 26, 1, 44, 0, 0],
        [64, 18, 2, 32, 0, 0],
        [86, 24, 2, 43, 0, 0],
        [108, 16, 4, 27, 0, 0],
        [124, 18, 4, 31, 0, 0],
        [154, 22, 2, 38, 2, 39],
        [182, 22, 3, 36, 2, 37],
        [216, 26, 4, 43, 1, 44]
    ];

    const ALIGN_POS = [
        null, [], [6, 18], [6, 22], [6, 26], [6, 30],
        [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]
    ];

    // GF(256) exp/log tables (primitive polynomial 0x11D)
    const EXP = new Uint8Array(512);
    const LOG = new Uint8Array(256);
    (function initGF() {
        let x = 1;
        for (let i = 0; i < 255; i++) {
            EXP[i] = x;
            LOG[x] = i;
            x <<= 1;
            if (x & 0x100) x ^= 0x11D;
        }
        for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
    })();

    function gfMul(a, b) {
        return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
    }

    function rsGeneratorPoly(degree) {
        let poly = [1];
        for (let i = 0; i < degree; i++) {
            const next = new Array(poly.length + 1).fill(0);
            const root = EXP[i];
            for (let j = 0; j < poly.length; j++) {
                next[j] ^= poly[j];
                next[j + 1] ^= gfMul(poly[j], root);
            }
            poly = next;
        }
        return poly;
    }

    function rsEncode(data, ecLen) {
        const gen = rsGeneratorPoly(ecLen);
        const rem = new Uint8Array(ecLen);
        for (let i = 0; i < data.length; i++) {
            const factor = data[i] ^ rem[0];
            for (let j = 0; j < ecLen - 1; j++) rem[j] = rem[j + 1];
            rem[ecLen - 1] = 0;
            for (let j = 0; j < ecLen; j++) {
                rem[j] ^= gfMul(gen[j + 1], factor);
            }
        }
        return rem;
    }

    function encodeMatrix(text) {
        const utf8 = new TextEncoder().encode(text);
        let ver = 1;
        while (ver <= 10) {
            const maxData = V_ECC_M[ver][0];
            const headerBytes = ver <= 9 ? 2 : 3;
            if (utf8.length + headerBytes <= maxData) break;
            ver++;
        }
        if (ver > 10) return null;

        const [totalData, ecLen, nb1, db1, nb2, db2] = V_ECC_M[ver];
        const bits = [];
        function pushBits(val, count) {
            for (let i = count - 1; i >= 0; i--) bits.push((val >>> i) & 1);
        }

        // Byte mode indicator (0100) + character count
        pushBits(0b0100, 4);
        pushBits(utf8.length, ver <= 9 ? 8 : 16);
        for (let i = 0; i < utf8.length; i++) pushBits(utf8[i], 8);

        const maxBits = totalData * 8;
        const term = Math.min(4, maxBits - bits.length);
        pushBits(0, term);
        while (bits.length % 8 !== 0) bits.push(0);

        const dataBytes = new Uint8Array(totalData);
        for (let i = 0; i < bits.length / 8; i++) {
            let b = 0;
            for (let k = 0; k < 8; k++) b = (b << 1) | bits[i * 8 + k];
            dataBytes[i] = b;
        }
        let padIdx = bits.length / 8;
        let toggle = true;
        while (padIdx < totalData) {
            dataBytes[padIdx++] = toggle ? 0xEC : 0x11;
            toggle = !toggle;
        }

        // Split into blocks & compute Reed-Solomon ECC
        const dataBlocks = [];
        const ecBlocks = [];
        let offset = 0;
        for (let b = 0; b < nb1; b++) {
            const blk = dataBytes.slice(offset, offset + db1);
            offset += db1;
            dataBlocks.push(blk);
            ecBlocks.push(rsEncode(blk, ecLen));
        }
        for (let b = 0; b < nb2; b++) {
            const blk = dataBytes.slice(offset, offset + db2);
            offset += db2;
            dataBlocks.push(blk);
            ecBlocks.push(rsEncode(blk, ecLen));
        }

        const finalBytes = [];
        const maxBlkLen = Math.max(db1, db2);
        for (let i = 0; i < maxBlkLen; i++) {
            for (let b = 0; b < dataBlocks.length; b++) {
                if (i < dataBlocks[b].length) finalBytes.push(dataBlocks[b][i]);
            }
        }
        for (let i = 0; i < ecLen; i++) {
            for (let b = 0; b < ecBlocks.length; b++) {
                finalBytes.push(ecBlocks[b][i]);
            }
        }

        const size = ver * 4 + 17;
        const modules = Array.from({ length: size }, () => new Uint8Array(size));
        const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

        function setFunc(x, y, dark) {
            if (x < 0 || y < 0 || x >= size || y >= size) return;
            modules[y][x] = dark ? 1 : 0;
            isFunc[y][x] = 1;
        }

        function drawFinder(cx, cy) {
            for (let dy = -4; dy <= 4; dy++) {
                for (let dx = -4; dx <= 4; dx++) {
                    const dist = Math.max(Math.abs(dx), Math.abs(dy));
                    setFunc(cx + dx, cy + dy, dist !== 2 && dist !== 4);
                }
            }
        }

        drawFinder(3, 3);
        drawFinder(size - 4, 3);
        drawFinder(3, size - 4);

        for (let i = 0; i < size; i++) {
            if (!isFunc[6][i]) setFunc(i, 6, i % 2 === 0);
            if (!isFunc[i][6]) setFunc(6, i, i % 2 === 0);
        }

        const ap = ALIGN_POS[ver];
        for (let i = 0; i < ap.length; i++) {
            for (let j = 0; j < ap.length; j++) {
                if ((i === 0 && j === 0) || (i === 0 && j === ap.length - 1) || (i === ap.length - 1 && j === 0)) continue;
                for (let dy = -2; dy <= 2; dy++) {
                    for (let dx = -2; dx <= 2; dx++) {
                        setFunc(ap[j] + dx, ap[i] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
                    }
                }
            }
        }

        // Reserve format bits & dark module
        for (let i = 0; i <= 8; i++) {
            if (i !== 6) {
                if (!isFunc[8][i]) setFunc(i, 8, false);
                if (!isFunc[i][8]) setFunc(8, i, false);
            }
        }
        for (let i = 0; i < 8; i++) {
            if (!isFunc[8][size - 1 - i]) setFunc(size - 1 - i, 8, false);
            if (!isFunc[size - 1 - i][8]) setFunc(8, size - 1 - i, false);
        }
        setFunc(8, size - 8, true);

        if (ver >= 7) {
            let rem = ver;
            for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
            const vBits = (ver << 12) | rem;
            for (let i = 0; i < 18; i++) {
                const bit = ((vBits >>> i) & 1) !== 0;
                const a = size - 11 + (i % 3);
                const b = Math.floor(i / 3);
                setFunc(b, a, bit);
                setFunc(a, b, bit);
            }
        }

        // Zigzag data placement
        let bitIdx = 0;
        const totalStreamBits = finalBytes.length * 8;
        for (let right = size - 1; right >= 1; right -= 2) {
            if (right === 6) right = 5;
            for (let vert = 0; vert < size; vert++) {
                for (let j = 0; j < 2; j++) {
                    const x = right - j;
                    const upward = ((right + 1) & 2) === 0;
                    const y = upward ? (size - 1 - vert) : vert;
                    if (!isFunc[y][x]) {
                        let dark = false;
                        if (bitIdx < totalStreamBits) {
                            dark = ((finalBytes[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) !== 0;
                            bitIdx++;
                        }
                        // Mask pattern 0: (x + y) % 2 === 0
                        if ((x + y) % 2 === 0) dark = !dark;
                        modules[y][x] = dark ? 1 : 0;
                    }
                }
            }
        }

        // Write Format Info for ECC Level M (00) + Mask 0 (000) -> data = 0b00000
        let fData = 0;
        let fRem = fData;
        for (let i = 0; i < 10; i++) fRem = (fRem << 1) ^ ((fRem >>> 9) * 0x537);
        const fBits = ((fData << 10) | fRem) ^ 0x5412;

        for (let i = 0; i <= 5; i++) setFunc(8, i, ((fBits >>> i) & 1) !== 0);
        setFunc(8, 7, ((fBits >>> 6) & 1) !== 0);
        setFunc(8, 8, ((fBits >>> 7) & 1) !== 0);
        setFunc(7, 8, ((fBits >>> 8) & 1) !== 0);
        for (let i = 9; i < 15; i++) setFunc(14 - i, 8, ((fBits >>> i) & 1) !== 0);

        for (let i = 0; i < 8; i++) setFunc(size - 1 - i, 8, ((fBits >>> i) & 1) !== 0);
        for (let i = 8; i < 15; i++) setFunc(8, size - 15 + i, ((fBits >>> i) & 1) !== 0);
        setFunc(8, size - 8, true);

        return { size, modules };
    }

    function toSvgString(text, margin = 2) {
        const qr = encodeMatrix(text);
        if (!qr) return null;
        const n = qr.size;
        const total = n + margin * 2;
        let pathD = '';
        for (let y = 0; y < n; y++) {
            for (let x = 0; x < n; x++) {
                if (qr.modules[y][x]) {
                    pathD += `M${x + margin},${y + margin}h1v1h-1z`;
                }
            }
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#FFFDF8"/><path d="${pathD}" fill="#1A1410"/></svg>`;
    }

    function toDataUrl(text) {
        const svg = toSvgString(text, 2);
        return svg ? ('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)) : null;
    }

    global.EngramQrSvg = { encodeMatrix, toSvgString, toDataUrl };
})(typeof window !== 'undefined' ? window : global);
