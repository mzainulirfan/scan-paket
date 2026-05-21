// app.js - Frontend logic for PackageCounter

const STORAGE_KEY = 'packageCounter_scans_v1';
const TOAST_DURATION = 3000;

// App state
const state = {
    scans: [],
    isCameraActive: false,
    lastScanned: null,
    detector: null,
    scanning: false
};

// DOM
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const statusIndicator = document.getElementById('statusIndicator');
const toastContainer = document.getElementById('toastContainer');
const itemsList = document.getElementById('itemsList');
const emptyState = document.getElementById('emptyState');
const totalCountEl = document.getElementById('totalCount');
const itemsCountLabel = document.getElementById('itemsCountLabel');
const countShopee = document.getElementById('countShopee');
const countJNE = document.getElementById('countJNE');
const countJNT = document.getElementById('countJNT');
const countOther = document.getElementById('countOther');
const btnReset = document.getElementById('btnReset');
const btnDummy = document.getElementById('btnDummy');
let codeReader = null; // ZXing fallback reader
const btnSendWA = document.getElementById('btnSendWA');

// Utilities
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const now = () => new Date().toISOString();

// Simple expedition detection
function detectExpedition(resi) {
    if (!resi) return 'Lainnya';
    const r = resi.toString().toUpperCase().trim();

    // Direct prefix matching (no regex extraction needed)
    if (r.startsWith('SPX')) return 'Shopee';
    if (r.startsWith('JX')) return 'J&T';
    if (r.startsWith('JY') || r.startsWith('CM')) return 'JNE';

    return 'Lainnya';
}

// Persistence
function loadState() {
    try {
        const json = localStorage.getItem(STORAGE_KEY);
        state.scans = json ? JSON.parse(json) : [];
    } catch (e) {
        console.error('loadState error', e);
        state.scans = [];
    }
}
function saveState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.scans));
    } catch (e) {
        console.error('saveState error', e);
    }
}

// UI rendering
function renderItems() {
    itemsList.innerHTML = '';
    if (state.scans.length === 0) {
        itemsList.appendChild(emptyState);
        totalCountEl.textContent = '0';
        itemsCountLabel.textContent = '0';
        countShopee.textContent = '0';
        countJNE.textContent = '0';
        countJNT.textContent = '0';
        countOther.textContent = '0';
        return;
    }

    // remove emptyState if exists
    if (emptyState.parentElement) emptyState.remove();

    // latest on top
    const items = [...state.scans].sort((a, b) => b.timestamp - a.timestamp);
    const counts = { Shopee: 0, JNE: 0, 'J&T': 0, Lainnya: 0 };

    items.forEach(item => {
        const el = document.createElement('div');
        el.className = 'bg-white p-3 rounded-lg shadow';
        const time = new Date(item.timestamp).toLocaleTimeString();
        el.innerHTML = `
      <div class="font-semibold text-sm break-words">${item.resi}</div>
      <div class="text-xs text-gray-500">Ekspedisi: ${item.ekspedisi} | ${time}</div>
      <div class="text-xs text-green-600 mt-1">✓ Berhasil dihitung</div>
    `;
        itemsList.appendChild(el);
        if (counts[item.ekspedisi] !== undefined) counts[item.ekspedisi]++;
        else counts.Lainnya++;
    });

    totalCountEl.textContent = String(state.scans.length);
    itemsCountLabel.textContent = String(state.scans.length);
    countShopee.textContent = String(counts.Shopee || 0);
    countJNE.textContent = String(counts.JNE || 0);
    countJNT.textContent = String(counts['J&T'] || 0);
    countOther.textContent = String(counts.Lainnya || 0);
}

// Notification
function showToast(message, type = 'success', duration = TOAST_DURATION) {
    const wrapper = document.createElement('div');
    wrapper.className = 'pointer-events-auto mx-auto max-w-md rounded-lg p-3 mb-2 text-center text-sm text-white shadow';
    wrapper.style.transition = 'transform 150ms ease, opacity 150ms ease';
    if (type === 'success') wrapper.classList.add('bg-green-500');
    if (type === 'warning') wrapper.classList.add('bg-yellow-500');
    if (type === 'error') wrapper.classList.add('bg-red-500');
    wrapper.textContent = message;
    toastContainer.appendChild(wrapper);
    setTimeout(() => {
        wrapper.style.opacity = '0';
        wrapper.style.transform = 'translateY(-8px)';
        setTimeout(() => wrapper.remove(), 200);
    }, duration);
}

// Play a short beep using Web Audio API for successful scan
function playBeep() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
            ctx.resume().catch(() => { });
        }

        const gain = ctx.createGain();
        gain.gain.value = 0.0001;
        gain.connect(ctx.destination);

        const nowTime = ctx.currentTime;

        // "triiing" sound: three rising, bell-like tones with gentle sustain
        const makeTone = (freq, start, dur) => {
            const o = ctx.createOscillator();
            o.type = 'sine';
            o.frequency.value = freq;
            const g = ctx.createGain();
            g.gain.value = 0.0;
            o.connect(g);
            g.connect(ctx.destination);
            o.start(nowTime + start);
            // envelope per tone
            g.gain.setValueAtTime(0.0001, nowTime + start);
            g.gain.linearRampToValueAtTime(0.28, nowTime + start + 0.02);
            g.gain.exponentialRampToValueAtTime(0.001, nowTime + start + dur);
            o.stop(nowTime + start + dur + 0.02);
            // disconnect later
            setTimeout(() => { try { g.disconnect(); } catch (e) { } }, (start + dur + 0.1) * 1000);
        };

        // Slightly overlapping rising tones to simulate a long ring
        makeTone(700, 0, 0.28);
        makeTone(1000, 0.12, 0.34);
        makeTone(1400, 0.32, 0.5);

        // Fallback cleanup of AudioContext
        setTimeout(() => { try { ctx.close(); } catch (e) { } }, 1200);
    } catch (e) {
        console.warn('playBeep error', e);
    }
}

// Statistics helpers and WhatsApp share
function getStats() {
    const counts = { Shopee: 0, JNE: 0, 'J&T': 0, Lainnya: 0 };
    state.scans.forEach(s => {
        if (counts[s.ekspedisi] !== undefined) counts[s.ekspedisi]++;
        else counts.Lainnya++;
    });
    return { total: state.scans.length, counts };
}

function buildWAmessage() {
    const s = getStats();
    const lines = [];
    lines.push(`Total paket: ${s.total}`);
    lines.push(`Shopee: ${s.counts.Shopee}`);
    lines.push(`JNE: ${s.counts.JNE}`);
    lines.push(`J&T: ${s.counts['J&T']}`);
    lines.push(`Lainnya: ${s.counts.Lainnya}`);
    return lines.join('\n');
}

function sendToWhatsApp(ev) {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    const msg = buildWAmessage();
    const phone = '6289677427887';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    console.log('sendToWhatsApp triggered, URL:', url);
    showToast('Membuka WhatsApp...', 'success');
    // Open in new window/tab for better UX
    window.open(url, '_blank');
}

// Duplicate detection
function normalizeResi(resi) {
    return (resi || '').toString().toUpperCase().trim();
}
function isBarcodeExists(resi) {
    const nr = normalizeResi(resi);
    return state.scans.some(s => normalizeResi(s.resi) === nr);
}

// Add scan
function addScan(resi, raw = null) {
    const normalized = normalizeResi(resi);
    if (!normalized) return false;
    if (isBarcodeExists(normalized)) {
        showToast('⚠ Paket ini sudah dihitung', 'warning');
        return false;
    }
    const expedition = detectExpedition(normalized);
    const item = { id: uid(), resi: normalized, ekspedisi: expedition, timestamp: Date.now(), status: 'success', rawBarcode: raw };
    state.scans.push(item);
    saveState();
    renderItems();
    try { playBeep(); } catch (e) { }
    showToast('✓ Paket berhasil dihitung', 'success');
    return true;
}

// Reset
function resetAll() {
    if (!confirm('Yakin hapus semua data scan?')) return;
    state.scans = [];
    saveState();
    renderItems();
    showToast('Data sudah dihapus', 'success');
}

// Dummy data
function loadDummyData() {
    const dummies = [
        'SHOPEE123456789',
        'JNE000123456789',
        'JNT9876543210',
        'RESI000000111',
        'SHOPEE987654321',
        'JNE111222333444'
    ];
    dummies.forEach(r => {
        if (!isBarcodeExists(r)) state.scans.push({ id: uid(), resi: normalizeResi(r), ekspedisi: detectExpedition(r), timestamp: Date.now(), status: 'success', rawBarcode: r });
    });
    saveState();
    renderItems();
    showToast('Dummy data dimuat', 'success');
}

// Camera & scanning
async function initCamera() {
    try {
        const constraints = { video: { facingMode: 'environment' }, audio: false };
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = stream;
        await video.play();
        state.isCameraActive = true;
        statusIndicator.textContent = '✓ Siap Scan';
    } catch (e) {
        console.error('Camera init error', e);
        state.isCameraActive = false;
        statusIndicator.textContent = '⚠ Kamera tidak aktif';
        showToast('Izin kamera ditolak atau tidak tersedia', 'error');
    }
}

async function initDetector() {
    if ('BarcodeDetector' in window) {
        try {
            const supported = await BarcodeDetector.getSupportedFormats();
            state.detector = new BarcodeDetector({ formats: supported });
            console.log('Using native BarcodeDetector', supported);
        } catch (e) {
            console.warn('BarcodeDetector init failed', e);
            state.detector = null;
        }
    } else {
        state.detector = null;
    }
    // Initialize ZXing fallback if available (from included script)
    if (!state.detector && window.ZXing && !codeReader) {
        try {
            codeReader = new ZXing.BrowserMultiFormatReader();
            console.log('ZXing fallback initialized');
        } catch (e) {
            console.warn('ZXing init failed', e);
            codeReader = null;
        }
    }
}

let scanLoopHandle = null;
async function startScanning() {
    if (state.scanning) return;
    state.scanning = true;
    const ctx = canvas.getContext('2d');
    const w = 640; // canvas width for processing

    // If native BarcodeDetector not available and ZXing exists, use ZXing decodeFromVideoDevice
    if (!state.detector && codeReader) {
        try {
            // stop any previous ZXing session
            codeReader.reset();
        } catch (e) { }
        try {
            codeReader.decodeFromVideoDevice(null, video, (result, err) => {
                if (result) {
                    handleDetected(result.text || result);
                }
            });
            return; // ZXing handles video loop internally
        } catch (e) {
            console.warn('ZXing decodeFromVideoDevice error', e);
        }
    }

    async function step() {
        if (!state.scanning) return;
        if (video.readyState < 2) {
            scanLoopHandle = requestAnimationFrame(step);
            return;
        }
        canvas.width = video.videoWidth || w;
        canvas.height = video.videoHeight || Math.round((video.videoHeight || (w * 4 / 3)));
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Try native detector first
        if (state.detector) {
            try {
                const detections = await state.detector.detect(canvas);
                if (detections && detections.length) {
                    const raw = detections[0].rawValue || detections[0].rawData || detections[0].raw;
                    handleDetected(raw);
                    // pause short time
                    await new Promise(r => setTimeout(r, 700));
                }
            } catch (e) {
                console.warn('Detector error', e);
            }
        }

        scanLoopHandle = requestAnimationFrame(step);
    }
    step();
}

function stopScanning() {
    state.scanning = false;
    if (scanLoopHandle) cancelAnimationFrame(scanLoopHandle);
    // stop ZXing if active
    try {
        if (codeReader && typeof codeReader.reset === 'function') codeReader.reset();
    } catch (e) { }
}

function stopCameraStream() {
    try {
        const s = video.srcObject;
        if (s && s.getTracks) {
            s.getTracks().forEach(t => t.stop());
        }
        video.srcObject = null;
    } catch (e) { console.warn('stopCameraStream', e) }
}

function handleDetected(value) {
    if (!value) return;
    const text = typeof value === 'string' ? value : (value.toString ? value.toString() : JSON.stringify(value));
    // debounce by lastScanned
    if (state.lastScanned && normalizeResi(state.lastScanned) === normalizeResi(text)) {
        return;
    }
    state.lastScanned = text;
    addScan(text, text);
}

async function initializeApp() {
    loadState();
    renderItems();
    await initDetector();
    await initCamera();
    if (state.isCameraActive) {
        startScanning();
    } else {
        // if no camera, show manual hint
        showToast('Browser tidak support scanning native. Gunakan tombol Load Dummy untuk testing.', 'warning');
    }
}
}

// Events
btnReset.addEventListener('click', resetAll);
btnDummy.addEventListener('click', loadDummyData);
if (btnSendWA) {
    btnSendWA.addEventListener('click', sendToWhatsApp);
    btnSendWA.addEventListener('touchend', (e) => { e.preventDefault(); sendToWhatsApp(e); });
}

// Initialize on DOM ready
window.addEventListener('load', () => {
    initializeApp();
});

// Expose some functions for debugging
window._app = { state, addScan, resetAll, loadDummyData };
