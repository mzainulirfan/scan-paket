// app.js - Frontend logic for PackageCounter

const CONFIG = {
    storageKey: 'packageCounter_scans_v1',
    themeStorageKey: 'packageCounter_theme_v1',
    toastDurationMs: 3000,
    scanCooldownMs: 1500,
    minResiConfirmations: 2,
    fastTrackConfirmations: 1,
    detectionPauseMs: 80,
    processingMaxWidth: 720,
    initialVisibleItems: 40,
    loadMoreItemsStep: 40,
    preferredBarcodeFormats: ['code_128', 'code_39', 'qr_code'],
    zxingFormatNames: ['CODE_128', 'CODE_39', 'QR_CODE'],
    nativeScanCrop: { xRatio: 0.08, yRatio: 0.04, widthRatio: 0.84, heightRatio: 0.72 },
    topZoneMaxRatio: 0.34,
    middleZoneMaxRatio: 0.68,
    debugEnabled: true,
    defaultSessionName: 'Sesi Aktif',
    whatsappPhone: '6289677427887',
    barcodeValidation: {
        minLength: 10,
        maxLength: 32,
        allowedCharacters: /^[A-Z0-9-]+$/,
        blockedPrefixes: /^(SKU|LOC|INV|ITEM|PROD|BIN|RAK|SHELF)/
    },
    expeditionRules: [
        {
            name: 'Shopee',
            detectionPatterns: [/^SPX[A-Z0-9-]{7,}$/],
            preferredZone: 'top',
            strongPattern: true
        },
        {
            name: 'J&T',
            detectionPatterns: [/^JX[A-Z0-9-]{7,}$/],
            preferredZone: 'middle',
            strongPattern: true
        },
        {
            name: 'JNE',
            detectionPatterns: [/^JY[A-Z0-9-]{7,}$/, /^CM[A-Z0-9-]{7,}$/],
            preferredZone: 'top',
            strongPattern: true
        }
    ]
};

const TEXT = {
    statusReady: 'Ready',
    statusCameraOff: 'Kamera Tidak Aktif',
    statusCameraMissing: 'Kamera Tidak Tersedia',
    statusPermissionDenied: 'Izin Kamera Ditolak',
    scanSuccess: 'Paket berhasil dihitung',
    scanDuplicate: 'Paket ini sudah dihitung',
    scanConflict: 'Resi sudah ada di sesi lain',
    resetSuccess: 'Sesi aktif sudah dihapus',
    openingWhatsApp: 'Membuka WhatsApp...',
    openingShareSheet: 'Membuka menu berbagi file...',
    shareFileSupported: 'File .txt akan dicoba ikut dibagikan jika browser mendukung.',
    shareFileUnavailable: 'Browser ini tidak mendukung lampiran file, jadi data akan dikirim sebagai teks WhatsApp.',
    cameraUnsupported: 'Perangkat atau browser tidak mendukung kamera.',
    cameraPermissionHelp: 'Izin kamera ditolak. Periksa pengaturan situs.',
    cameraHttpsHelp: 'Halaman perlu HTTPS atau localhost agar izin kamera muncul.',
    cameraInactiveHelp: 'Kamera belum aktif.',
    cameraRecovering: 'Sedang mencoba memulihkan kamera otomatis.',
    lastScanEmpty: 'Scan terakhir: belum ada',
    allSessionsLabel: 'Semua sesi'
};

const state = {
    theme: 'light',
    lastThemeToggleAt: 0,
    scans: [],
    sessions: [],
    currentSessionId: null,
    viewMode: 'session',
    isCameraActive: false,
    isScanPaused: false,
    scannerMode: 'Menunggu',
    scanning: false,
    detector: null,
    codeReader: null,
    lastDetectedResi: null,
    lastDetectedAt: 0,
    pendingResi: null,
    pendingRawValue: null,
    pendingCount: 0,
    searchQuery: '',
    visibleItemsCount: CONFIG.initialVisibleItems,
    debugVisible: false,
    debug: {
        lastCandidate: '-',
        lastRejectReason: '-',
        lastAcceptedResi: '-',
        lastConflictSessions: '-',
        lastScanStatus: 'Idle',
        rejectCounts: {},
        eventLog: []
    },
    toast: {
        element: null,
        message: '',
        type: '',
        count: 0,
        hideTimer: null
    },
    cameraRecoveryTimer: null
};

const dom = {
    video: document.getElementById('video'),
    canvas: document.getElementById('canvas'),
    statusIndicator: document.getElementById('statusIndicator'),
    toastContainer: document.getElementById('toastContainer'),
    actionToastContainer: document.getElementById('actionToastContainer'),
    btnThemeToggle: document.getElementById('btnThemeToggle'),
    itemsList: document.getElementById('itemsList'),
    emptyState: document.getElementById('emptyState'),
    searchResiInput: document.getElementById('searchResiInput'),
    searchResultLabel: document.getElementById('searchResultLabel'),
    sessionMetaLabel: document.getElementById('sessionMetaLabel'),
    sessionSelect: document.getElementById('sessionSelect'),
    btnToggleAllSessions: document.getElementById('btnToggleAllSessions'),
    btnRenameSession: document.getElementById('btnRenameSession'),
    btnDeleteSession: document.getElementById('btnDeleteSession'),
    itemsRenderLabel: document.getElementById('itemsRenderLabel'),
    totalCount: document.getElementById('totalCount'),
    itemsCountLabel: document.getElementById('itemsCountLabel'),
    countShopee: document.getElementById('countShopee'),
    countJNE: document.getElementById('countJNE'),
    countJNT: document.getElementById('countJNT'),
    countOther: document.getElementById('countOther'),
    btnReset: document.getElementById('btnReset'),
    btnSendWA: document.getElementById('btnSendWA'),
    btnToggleScan: document.getElementById('btnToggleScan'),
    btnToggleDebug: document.getElementById('btnToggleDebug'),
    resetModal: document.getElementById('resetModal'),
    btnCancelReset: document.getElementById('btnCancelReset'),
    btnConfirmReset: document.getElementById('btnConfirmReset'),
    waModal: document.getElementById('waModal'),
    btnCancelWA: document.getElementById('btnCancelWA'),
    btnConfirmWA: document.getElementById('btnConfirmWA'),
    renameSessionModal: document.getElementById('renameSessionModal'),
    renameSessionForm: document.getElementById('renameSessionForm'),
    renameSessionInput: document.getElementById('renameSessionInput'),
    btnCancelRenameSession: document.getElementById('btnCancelRenameSession'),
    btnConfirmRenameSession: document.getElementById('btnConfirmRenameSession'),
    waModalTotal: document.getElementById('waModalTotal'),
    waModalShopee: document.getElementById('waModalShopee'),
    waModalJNE: document.getElementById('waModalJNE'),
    waModalJNT: document.getElementById('waModalJNT'),
    waModalOther: document.getElementById('waModalOther'),
    waModalFileInfo: document.getElementById('waModalFileInfo'),
    cameraHint: document.getElementById('cameraHint'),
    cameraStateBanner: document.getElementById('cameraStateBanner'),
    cameraStateTitle: document.getElementById('cameraStateTitle'),
    cameraStateText: document.getElementById('cameraStateText'),
    btnCameraRecover: document.getElementById('btnCameraRecover'),
    lastScanLabel: document.getElementById('lastScanLabel'),
    btnDownloadTXT: document.getElementById('btnDownloadTXT'),
    btnDownloadCSV: document.getElementById('btnDownloadCSV'),
    btnCopySummary: document.getElementById('btnCopySummary'),
    btnCopyResi: document.getElementById('btnCopyResi'),
    btnNewSession: document.getElementById('btnNewSession'),
    btnShowMoreItems: document.getElementById('btnShowMoreItems'),
    debugPanel: document.getElementById('debugPanel'),
    debugMode: document.getElementById('debugMode'),
    debugScanStatus: document.getElementById('debugScanStatus'),
    debugCandidate: document.getElementById('debugCandidate'),
    debugRejectReason: document.getElementById('debugRejectReason'),
    debugPending: document.getElementById('debugPending'),
    debugTotalScans: document.getElementById('debugTotalScans'),
    debugRejectCounts: document.getElementById('debugRejectCounts'),
    debugLastAccepted: document.getElementById('debugLastAccepted'),
    debugConflictSessions: document.getElementById('debugConflictSessions'),
    debugEventLog: document.getElementById('debugEventLog')
};

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function normalizeResi(resi) {
    return (resi || '').toString().toUpperCase().trim();
}

function formatSessionName(createdAt = Date.now(), fallbackIndex = 1) {
    try {
        const formatted = new Intl.DateTimeFormat('id-ID', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        }).format(new Date(createdAt)).replace(/\./g, ':');
        return `Sesi ${formatted}`;
    } catch (error) {
        return `Sesi ${fallbackIndex}`;
    }
}

function sanitizeFilenamePart(value) {
    return String(value || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'sesi';
}

function createSession(name = '', createdAt = Date.now()) {
    return {
        id: uid(),
        name: name || formatSessionName(createdAt, state.sessions.length + 1),
        createdAt
    };
}

function getCurrentSession() {
    return state.sessions.find((session) => session.id === state.currentSessionId) || null;
}

function getSessionScans(sessionId = state.currentSessionId) {
    return state.scans.filter((scan) => scan.sessionId === sessionId);
}

function getActiveSessionScans() {
    return getSessionScans(state.currentSessionId);
}

function getVisibleScans() {
    return state.viewMode === 'all' ? [...state.scans] : getActiveSessionScans();
}

function isViewingAllSessions() {
    return state.viewMode === 'all';
}

function getVisibleScopeLabel() {
    return isViewingAllSessions() ? TEXT.allSessionsLabel : 'sesi ini';
}

function ensureSessionState() {
    if (!Array.isArray(state.sessions)) {
        state.sessions = [];
    }

    if (state.sessions.length === 0 && Array.isArray(state.scans) && state.scans.length > 0) {
        const migratedSession = createSession('Sesi Lama');
        state.sessions.push(migratedSession);
        state.currentSessionId = migratedSession.id;
    }

    if (state.sessions.length > 0 && (!state.currentSessionId || !state.sessions.some((session) => session.id === state.currentSessionId))) {
        state.currentSessionId = state.sessions[0].id;
    }

    if (state.sessions.length === 0) {
        state.currentSessionId = null;
        state.scans = [];
        return;
    }

    const fallbackSessionId = state.currentSessionId || state.sessions[0].id;
    state.scans = (Array.isArray(state.scans) ? state.scans : [])
        .map((scan) => ({
            ...scan,
            sessionId: scan.sessionId || fallbackSessionId
        }))
        .filter((scan) => state.sessions.some((session) => session.id === scan.sessionId));
}

function setStatusIndicator(text) {
    if (dom.statusIndicator) {
        dom.statusIndicator.textContent = text;
    }
}

function setDebugStatus(message) {
    state.debug.lastScanStatus = message;
    addDebugEvent(message);
    renderDebugPanel();
}

function setDebugRejectReason(message) {
    state.debug.lastRejectReason = message;
    if (message && message !== '-') {
        state.debug.rejectCounts[message] = (state.debug.rejectCounts[message] || 0) + 1;
        addDebugEvent(`Reject: ${message}`);
    }
    renderDebugPanel();
}

function setDebugCandidate(message) {
    state.debug.lastCandidate = message;
    renderDebugPanel();
}

function setLastScanLabel(value) {
    if (!dom.lastScanLabel) return;
    dom.lastScanLabel.textContent = value
        ? `Scan terakhir: ${value}`
        : TEXT.lastScanEmpty;
}

function addDebugEvent(message) {
    const timestamp = new Date().toLocaleTimeString();
    state.debug.eventLog.unshift(`${timestamp} - ${message}`);
    state.debug.eventLog = state.debug.eventLog.slice(0, 5);
}

function renderCameraHint(options = {}) {
    if (!dom.cameraHint) return;

    const {
        message = '',
        actionLabel = '',
        actionHandler = null,
        subtext = ''
    } = options;

    dom.cameraHint.replaceChildren();

    if (actionLabel && typeof actionHandler === 'function') {
        const button = document.createElement('button');
        button.id = 'btnStartCamera';
        button.className = 'rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white';
        button.type = 'button';
        button.textContent = actionLabel;
        button.addEventListener('click', actionHandler);
        dom.cameraHint.appendChild(button);
    }

    if (message) {
        const messageNode = document.createElement('span');
        messageNode.className = actionLabel ? 'ml-2' : '';
        messageNode.textContent = message;
        dom.cameraHint.appendChild(messageNode);
    }

    if (subtext) {
        const subtextNode = document.createElement('span');
        subtextNode.className = actionLabel || message ? 'block mt-1' : '';
        subtextNode.textContent = subtext;
        dom.cameraHint.appendChild(subtextNode);
    }
}

function hideCameraBanner() {
    if (dom.cameraStateBanner) {
        dom.cameraStateBanner.classList.add('hidden');
    }
    if (dom.btnCameraRecover) {
        dom.btnCameraRecover.classList.add('hidden');
    }
}

function showCameraBanner({ title, message, tone = 'info', actionLabel = '', actionHandler = null }) {
    if (!dom.cameraStateBanner || !dom.cameraStateTitle || !dom.cameraStateText) return;

    const toneMap = state.theme === 'dark'
        ? {
            info: ['border-sky-500/28', 'bg-sky-950/72', 'text-sky-100'],
            warning: ['border-amber-500/28', 'bg-amber-950/72', 'text-amber-100'],
            error: ['border-rose-500/28', 'bg-rose-950/72', 'text-rose-100'],
            success: ['border-emerald-500/28', 'bg-emerald-950/72', 'text-emerald-100']
        }
        : {
            info: ['border-sky-200', 'bg-sky-50/90', 'text-sky-950'],
            warning: ['border-amber-200', 'bg-amber-50/90', 'text-amber-950'],
            error: ['border-rose-200', 'bg-rose-50/90', 'text-rose-950'],
            success: ['border-emerald-200', 'bg-emerald-50/90', 'text-emerald-950']
        };

    dom.cameraStateBanner.className = `mt-3 rounded-[20px] border px-3 py-3 text-xs leading-relaxed ${toneMap[tone]?.join(' ') || toneMap.info.join(' ')}`;
    dom.cameraStateTitle.textContent = title;
    dom.cameraStateText.textContent = message;
    dom.cameraStateBanner.classList.remove('hidden');

    if (dom.btnCameraRecover) {
        dom.btnCameraRecover.replaceWith(dom.btnCameraRecover.cloneNode(true));
        dom.btnCameraRecover = document.getElementById('btnCameraRecover');
        if (actionLabel && typeof actionHandler === 'function') {
            dom.btnCameraRecover.textContent = actionLabel;
            dom.btnCameraRecover.classList.remove('hidden');
            dom.btnCameraRecover.addEventListener('click', actionHandler);
        } else {
            dom.btnCameraRecover.classList.add('hidden');
        }
    }
}

function updateScannerMode(modeLabel) {
    state.scannerMode = modeLabel;
    if (state.isCameraActive) {
        renderCameraHint({ message: `Kamera aktif - Mode ${modeLabel}` });
        hideCameraBanner();
    }
    renderDebugPanel();
}

function updateScanToggleButton() {
    if (!dom.btnToggleScan) return;
    dom.btnToggleScan.textContent = state.isScanPaused ? 'Resume' : 'Pause';
    dom.btnToggleScan.classList.toggle('bg-brand-sand', !state.isScanPaused);
    dom.btnToggleScan.classList.toggle('text-brand-ink', !state.isScanPaused);
    dom.btnToggleScan.classList.toggle('bg-emerald-600', state.isScanPaused);
    dom.btnToggleScan.classList.toggle('text-white', state.isScanPaused);
}

function renderDebugPanel() {
    if (!CONFIG.debugEnabled) {
        if (dom.btnToggleDebug) dom.btnToggleDebug.classList.add('hidden');
        if (dom.debugPanel) dom.debugPanel.classList.add('hidden');
        return;
    }

    if (dom.btnToggleDebug) dom.btnToggleDebug.classList.remove('hidden');
    if (dom.debugPanel) dom.debugPanel.classList.toggle('hidden', !state.debugVisible);
    if (dom.debugMode) dom.debugMode.textContent = state.scannerMode;
    if (dom.debugScanStatus) dom.debugScanStatus.textContent = state.debug.lastScanStatus;
    if (dom.debugCandidate) dom.debugCandidate.textContent = state.debug.lastCandidate;
    if (dom.debugRejectReason) dom.debugRejectReason.textContent = state.debug.lastRejectReason;
    if (dom.debugPending) {
        dom.debugPending.textContent = state.pendingResi
            ? `${state.pendingResi} (${state.pendingCount})`
            : '-';
    }
    if (dom.debugTotalScans) dom.debugTotalScans.textContent = String(getVisibleScans().length);
    if (dom.debugRejectCounts) {
        const rejectText = Object.entries(state.debug.rejectCounts)
            .map(([reason, count]) => `${reason}: ${count}`)
            .join(' | ');
        dom.debugRejectCounts.textContent = rejectText || '-';
    }
    if (dom.debugLastAccepted) {
        dom.debugLastAccepted.textContent = state.debug.lastAcceptedResi;
    }
    if (dom.debugConflictSessions) {
        dom.debugConflictSessions.textContent = state.debug.lastConflictSessions;
    }
    if (dom.debugEventLog) {
        dom.debugEventLog.replaceChildren();
        if (state.debug.eventLog.length === 0) {
            dom.debugEventLog.textContent = '-';
        } else {
            state.debug.eventLog.forEach((entry) => {
                const row = document.createElement('p');
                row.textContent = entry;
                dom.debugEventLog.appendChild(row);
            });
        }
    }
}

function toggleDebugPanel() {
    if (!CONFIG.debugEnabled) return;
    state.debugVisible = !state.debugVisible;
    renderDebugPanel();
}

function detectExpedition(resi) {
    const normalizedResi = normalizeResi(resi);
    if (!normalizedResi) return 'Lainnya';

    const matchedRule = CONFIG.expeditionRules.find((rule) =>
        rule.detectionPatterns.some((pattern) => pattern.test(normalizedResi))
    );

    return matchedRule ? matchedRule.name : 'Lainnya';
}

function findMatchingExpeditionRule(resi) {
    const normalizedResi = normalizeResi(resi);
    if (!normalizedResi) return null;

    return CONFIG.expeditionRules.find((rule) =>
        rule.detectionPatterns.some((pattern) => pattern.test(normalizedResi))
    ) || null;
}

function isValidResiBarcode(resi) {
    const normalizedResi = normalizeResi(resi);
    if (!normalizedResi) return false;
    if (normalizedResi.length < CONFIG.barcodeValidation.minLength || normalizedResi.length > CONFIG.barcodeValidation.maxLength) {
        return false;
    }
    if (!CONFIG.barcodeValidation.allowedCharacters.test(normalizedResi)) return false;
    if (CONFIG.barcodeValidation.blockedPrefixes.test(normalizedResi)) return false;

    if (findMatchingExpeditionRule(normalizedResi)) {
        return true;
    }

    return /[A-Z]/.test(normalizedResi) && /\d/.test(normalizedResi);
}

function hasStrongExpeditionPattern(resi) {
    const matchedRule = findMatchingExpeditionRule(resi);
    return Boolean(matchedRule?.strongPattern);
}

function resetPendingDetection() {
    state.pendingResi = null;
    state.pendingRawValue = null;
    state.pendingCount = 0;
    renderDebugPanel();
}

function getDetectionValue(detection) {
    return detection?.rawValue || detection?.rawData || detection?.raw || '';
}

function getNativeScanCrop(sourceWidth, sourceHeight) {
    const width = Math.max(1, Math.round(sourceWidth * CONFIG.nativeScanCrop.widthRatio));
    const height = Math.max(1, Math.round(sourceHeight * CONFIG.nativeScanCrop.heightRatio));
    const x = Math.max(0, Math.round(sourceWidth * CONFIG.nativeScanCrop.xRatio));
    const y = Math.max(0, Math.round(sourceHeight * CONFIG.nativeScanCrop.yRatio));

    return {
        x: Math.min(x, Math.max(0, sourceWidth - width)),
        y: Math.min(y, Math.max(0, sourceHeight - height)),
        width,
        height
    };
}

function getDetectionCenterDistance(detection, regionWidth, regionHeight) {
    const box = detection?.boundingBox;
    if (!box) return Number.POSITIVE_INFINITY;
    const centerX = box.x + (box.width / 2);
    const centerY = box.y + (box.height / 2);
    return Math.hypot(centerX - (regionWidth / 2), centerY - (regionHeight / 2));
}

function getPreferredVerticalZone(resi) {
    const matchedRule = findMatchingExpeditionRule(resi);
    return matchedRule?.preferredZone || 'any';
}

function getDetectionVerticalZone(detection, cropRegion, sourceHeight) {
    const box = detection?.boundingBox;
    if (!box) return 'unknown';

    const centerY = box.y + (box.height / 2);
    const absoluteCenterY = cropRegion.y + (centerY * cropRegion.scaleY);
    const verticalRatio = absoluteCenterY / sourceHeight;

    if (verticalRatio <= CONFIG.topZoneMaxRatio) return 'top';
    if (verticalRatio <= CONFIG.middleZoneMaxRatio) return 'middle';
    return 'bottom';
}

function getDetectionPriorityScore(candidate, detectionZone) {
    const preferredZone = getPreferredVerticalZone(candidate.normalizedResi);
    let score = 0;

    if (hasStrongExpeditionPattern(candidate.normalizedResi)) {
        score += 60;
    }

    if (preferredZone === 'any') {
        score += 10;
    } else if (preferredZone === detectionZone) {
        score += 40;
    } else if (preferredZone === 'top' && detectionZone === 'middle') {
        score += 8;
    } else {
        score -= 20;
    }

    return score;
}

function pickBestDetection(detections, cropRegion, sourceHeight) {
    const candidates = detections
        .map((detection) => {
            const rawValue = getDetectionValue(detection);
            const normalizedResi = normalizeResi(rawValue);
            const verticalZone = getDetectionVerticalZone(detection, cropRegion, sourceHeight);
            return {
                rawValue,
                normalizedResi,
                distance: getDetectionCenterDistance(detection, cropRegion.width, cropRegion.height),
                verticalZone
            };
        })
        .filter((candidate) => isValidResiBarcode(candidate.normalizedResi))
        .map((candidate) => ({
            ...candidate,
            priorityScore: getDetectionPriorityScore(candidate, candidate.verticalZone)
        }));

    if (candidates.length === 0) return null;

    candidates.sort((left, right) => {
        if (left.priorityScore !== right.priorityScore) {
            return right.priorityScore - left.priorityScore;
        }
        if (left.distance !== right.distance) {
            return left.distance - right.distance;
        }
        return right.normalizedResi.length - left.normalizedResi.length;
    });

    return candidates[0];
}

function loadState() {
    try {
        const raw = localStorage.getItem(CONFIG.storageKey);
        const parsed = raw ? JSON.parse(raw) : null;
        if (Array.isArray(parsed)) {
            const legacySession = createSession('Sesi Lama');
            state.sessions = [legacySession];
            state.currentSessionId = legacySession.id;
            state.scans = parsed.map((scan) => ({
                ...scan,
                sessionId: legacySession.id
            }));
        } else {
            state.scans = Array.isArray(parsed?.scans) ? parsed.scans : [];
            state.sessions = Array.isArray(parsed?.sessions) ? parsed.sessions : [];
            state.currentSessionId = parsed?.currentSessionId || null;
            state.viewMode = parsed?.viewMode === 'all' ? 'all' : 'session';
        }
        ensureSessionState();
    } catch (error) {
        console.error('loadState error', error);
        state.scans = [];
        state.sessions = [];
        state.currentSessionId = null;
        state.viewMode = 'session';
        ensureSessionState();
    }
}

function saveState() {
    try {
        localStorage.setItem(CONFIG.storageKey, JSON.stringify({
            scans: state.scans,
            sessions: state.sessions,
            currentSessionId: state.currentSessionId,
            viewMode: state.viewMode
        }));
    } catch (error) {
        console.error('saveState error', error);
    }
}

function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    document.body.classList.toggle('theme-dark', state.theme === 'dark');
    document.body.classList.toggle('theme-light', state.theme !== 'dark');

    if (dom.btnThemeToggle) {
        dom.btnThemeToggle.textContent = state.theme === 'dark' ? '☀' : '☾';
        dom.btnThemeToggle.setAttribute('aria-label', state.theme === 'dark' ? 'Aktifkan light mode' : 'Aktifkan dark mode');
        dom.btnThemeToggle.setAttribute('title', state.theme === 'dark' ? 'Light mode' : 'Dark mode');
    }
}

function loadTheme() {
    try {
        const stored = localStorage.getItem(CONFIG.themeStorageKey);
        if (stored === 'dark' || stored === 'light') {
            applyTheme(stored);
            return;
        }
    } catch (error) {
        console.warn('loadTheme error', error);
    }

    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark ? 'dark' : 'light');
}

function saveTheme() {
    try {
        localStorage.setItem(CONFIG.themeStorageKey, state.theme);
    } catch (error) {
        console.warn('saveTheme error', error);
    }
}

function toggleTheme() {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    saveTheme();
}

function handleThemeToggle(event) {
    if (event?.type === 'touchend') {
        event.preventDefault();
    }

    const now = Date.now();
    if (now - state.lastThemeToggleAt < 300) return;
    state.lastThemeToggleAt = now;
    toggleTheme();
}

function updateActionButtons() {
    const visibleHasScans = getVisibleScans().length > 0;
    const currentHasScans = getActiveSessionScans().length > 0;
    const hasCurrentSession = Boolean(getCurrentSession());
    const canManageCurrentSession = hasCurrentSession && !isViewingAllSessions();

    [
        { button: dom.btnSendWA, enabled: visibleHasScans },
        { button: dom.btnDownloadTXT, enabled: visibleHasScans },
        { button: dom.btnDownloadCSV, enabled: visibleHasScans },
        { button: dom.btnCopySummary, enabled: visibleHasScans },
        { button: dom.btnCopyResi, enabled: visibleHasScans },
        { button: dom.btnReset, enabled: canManageCurrentSession && currentHasScans },
        { button: dom.btnRenameSession, enabled: canManageCurrentSession },
        { button: dom.btnDeleteSession, enabled: canManageCurrentSession }
    ].forEach(({ button, enabled }) => {
        if (!button) return;
        button.disabled = !enabled;
        button.setAttribute('aria-disabled', String(!enabled));
        button.classList.toggle('opacity-50', !enabled);
        button.classList.toggle('cursor-not-allowed', !enabled);
        button.classList.toggle('shadow-none', !enabled);
        button.classList.toggle('pointer-events-none', !enabled);
    });

    if (dom.btnToggleAllSessions) {
        dom.btnToggleAllSessions.textContent = isViewingAllSessions() ? 'Lihat Sesi Aktif' : TEXT.allSessionsLabel;
        dom.btnToggleAllSessions.classList.toggle('bg-brand-ink', isViewingAllSessions());
        dom.btnToggleAllSessions.classList.toggle('text-white', isViewingAllSessions());
        dom.btnToggleAllSessions.classList.toggle('border-slate-200', !isViewingAllSessions());
        dom.btnToggleAllSessions.classList.toggle('bg-white', !isViewingAllSessions());
    }
}

function renderSessionControls() {
    const currentSession = getCurrentSession();
    const activeCount = getActiveSessionScans().length;
    const totalCount = state.scans.length;

    if (dom.sessionMetaLabel && isViewingAllSessions()) {
        dom.sessionMetaLabel.textContent = currentSession
            ? `${TEXT.allSessionsLabel} | ${totalCount} resi | target scan: ${currentSession.name}`
            : `${TEXT.allSessionsLabel} | ${totalCount} resi`;
    }

    if (dom.sessionMetaLabel && !isViewingAllSessions()) {
        dom.sessionMetaLabel.textContent = currentSession
            ? `${currentSession.name} • ${activeCount} resi`
            : 'Buat sesi baru untuk mulai scan';
    }

    if (dom.sessionMetaLabel && !isViewingAllSessions() && currentSession) {
        dom.sessionMetaLabel.textContent = `${currentSession.name} | ${activeCount} resi`;
    }

    if (dom.sessionSelect) {
        dom.sessionSelect.replaceChildren();
        if (state.sessions.length === 0) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'Belum ada sesi';
            option.selected = true;
            dom.sessionSelect.appendChild(option);
            dom.sessionSelect.disabled = true;
        } else {
            dom.sessionSelect.disabled = false;
            [...state.sessions]
                .sort((left, right) => right.createdAt - left.createdAt)
                .forEach((session) => {
                    const option = document.createElement('option');
                    const count = getSessionScans(session.id).length;
                    option.value = session.id;
                    option.textContent = `${session.name} (${count})`;
                    option.selected = session.id === state.currentSessionId;
                    dom.sessionSelect.appendChild(option);
                });
        }
    }
}

function getExpeditionBadgeTone(expedition) {
    const toneMap = {
        Shopee: 'bg-sky-50 text-sky-700 ring-sky-100',
        JNE: 'bg-amber-50 text-amber-700 ring-amber-100',
        'J&T': 'bg-rose-50 text-rose-700 ring-rose-100',
        Lainnya: 'bg-slate-100 text-slate-700 ring-slate-200'
    };
    return toneMap[expedition] || toneMap.Lainnya;
}

function createScanItemElement(item, options = {}) {
    const { index = 0, isLatest = false } = options;
    const session = state.sessions.find((entry) => entry.id === item.sessionId);
    const conflictSessionNames = getConflictSessionNamesForScan(item);
    const card = document.createElement('div');
    card.className = isLatest
        ? 'scan-item-card scan-item-card-latest rounded-[22px] border border-brand-ocean/20 bg-brand-sand/40 p-3 shadow-sm ring-1 ring-brand-ocean/10'
        : 'scan-item-card rounded-[22px] border border-slate-200/80 bg-white p-3 shadow-sm';

    const topRow = document.createElement('div');
    topRow.className = 'flex items-start justify-between gap-3';

    const leftMeta = document.createElement('div');
    leftMeta.className = 'min-w-0 flex-1';

    const labelRow = document.createElement('div');
    labelRow.className = 'mb-2 flex items-center gap-2';

    const orderBadge = document.createElement('span');
    orderBadge.className = 'rounded-full bg-brand-ink px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white';
    orderBadge.textContent = `#${index + 1}`;

    const expeditionBadge = document.createElement('span');
    expeditionBadge.className = `rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ${getExpeditionBadgeTone(item.ekspedisi)}`;
    expeditionBadge.textContent = item.ekspedisi;

    labelRow.append(orderBadge, expeditionBadge);

    if (isLatest) {
        const latestBadge = document.createElement('span');
        latestBadge.className = 'scan-item-badge-latest rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200';
        latestBadge.textContent = 'Terbaru';
        labelRow.appendChild(latestBadge);
    }

    if (conflictSessionNames.length > 0) {
        const conflictBadge = document.createElement('span');
        conflictBadge.className = 'scan-item-badge-conflict rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-700 ring-1 ring-amber-200';
        conflictBadge.textContent = 'Bentrok sesi';
        labelRow.appendChild(conflictBadge);
    }

    const resi = document.createElement('div');
    resi.className = 'text-sm font-extrabold break-words text-brand-ink';
    resi.textContent = item.resi;

    const meta = document.createElement('div');
    meta.className = 'scan-item-meta mt-2 text-xs leading-relaxed text-slate-500';
    meta.textContent = isViewingAllSessions()
        ? `Sesi: ${session?.name || '-'} | ${new Date(item.timestamp).toLocaleString()}`
        : `${new Date(item.timestamp).toLocaleString()}`;

    const status = document.createElement('div');
    status.className = isLatest
        ? 'scan-item-status scan-item-status-latest mt-3 inline-flex rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200'
        : 'scan-item-status mt-3 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600 ring-1 ring-slate-200';
    status.textContent = isLatest ? 'Siap dikirim' : 'Tersimpan';

    if (conflictSessionNames.length > 0) {
        const conflictNote = document.createElement('div');
        conflictNote.className = 'scan-item-conflict-note mt-2 text-[11px] font-semibold leading-relaxed text-amber-700';
        conflictNote.textContent = `Bentrok dengan: ${conflictSessionNames.join(', ')}`;
        leftMeta.appendChild(conflictNote);
    }

    leftMeta.append(labelRow, resi, meta);
    topRow.appendChild(leftMeta);
    card.append(topRow, status);
    return card;
}

function getFilteredScans(items) {
    const query = normalizeResi(state.searchQuery);
    if (!query) return items;

    return items.filter((item) => {
        const resiMatch = normalizeResi(item.resi).includes(query);
        const expeditionMatch = normalizeResi(item.ekspedisi).includes(query);
        return resiMatch || expeditionMatch;
    });
}

function resetVisibleItemsCount() {
    state.visibleItemsCount = CONFIG.initialVisibleItems;
}

function renderItems() {
    if (!dom.itemsList) return;

    dom.itemsList.innerHTML = '';
    const visibleScans = getVisibleScans();
    const activeScans = getActiveSessionScans();
    if (visibleScans.length === 0) {
        dom.itemsList.appendChild(dom.emptyState);
        if (dom.totalCount) dom.totalCount.textContent = '0';
        if (dom.itemsCountLabel) dom.itemsCountLabel.textContent = '0';
        const itemsCountBadge = document.getElementById('itemsCountLabelBadge');
        if (itemsCountBadge) itemsCountBadge.textContent = '0 item';
        if (dom.countShopee) dom.countShopee.textContent = '0';
        if (dom.countJNE) dom.countJNE.textContent = '0';
        if (dom.countJNT) dom.countJNT.textContent = '0';
        if (dom.countOther) dom.countOther.textContent = '0';
        if (dom.searchResultLabel) {
            dom.searchResultLabel.textContent = isViewingAllSessions()
                ? 'Belum ada riwayat resi di semua sesi.'
                : (getCurrentSession() ? 'Belum ada riwayat resi di sesi ini.' : 'Belum ada sesi aktif.');
        }
        if (dom.itemsRenderLabel) dom.itemsRenderLabel.textContent = 'Menampilkan 0 resi.';
        if (dom.btnShowMoreItems) dom.btnShowMoreItems.classList.add('hidden');
        renderSessionControls();
        updateActionButtons();
        renderDebugPanel();
        return;
    }

    if (dom.emptyState.parentElement) dom.emptyState.remove();

    const items = [...visibleScans].sort((a, b) => b.timestamp - a.timestamp);
    const filteredItems = getFilteredScans(items);
    const visibleItems = filteredItems.slice(0, state.visibleItemsCount);
    const counts = { Shopee: 0, JNE: 0, 'J&T': 0, Lainnya: 0 };

    items.forEach((item) => {
        if (counts[item.ekspedisi] !== undefined) {
            counts[item.ekspedisi] += 1;
        } else {
            counts.Lainnya += 1;
        }
    });

    if (filteredItems.length === 0) {
        const noMatch = document.createElement('div');
        noMatch.className = 'scan-item-card rounded-[22px] border border-dashed border-slate-300 bg-white/70 px-5 py-8 text-center';
        noMatch.innerHTML = '<p class="text-base font-bold text-brand-ink">Resi tidak ditemukan</p><p class="mt-2 text-sm leading-relaxed text-slate-500">Coba kata kunci lain untuk mencari nomor resi atau ekspedisi.</p>';
        dom.itemsList.appendChild(noMatch);
    } else {
        visibleItems.forEach((item, index) => {
            dom.itemsList.appendChild(createScanItemElement(item, {
                index,
                isLatest: index === 0
            }));
        });
    }

    if (dom.totalCount) dom.totalCount.textContent = String(visibleScans.length);
    if (dom.itemsCountLabel) dom.itemsCountLabel.textContent = String(visibleScans.length);
    const itemsCountBadge = document.getElementById('itemsCountLabelBadge');
    if (itemsCountBadge) itemsCountBadge.textContent = `${visibleScans.length} item`;
    if (dom.countShopee) dom.countShopee.textContent = String(counts.Shopee);
    if (dom.countJNE) dom.countJNE.textContent = String(counts.JNE);
    if (dom.countJNT) dom.countJNT.textContent = String(counts['J&T']);
    if (dom.countOther) dom.countOther.textContent = String(counts.Lainnya);
    if (dom.searchResultLabel) {
        dom.searchResultLabel.textContent = state.searchQuery
            ? `Menampilkan ${filteredItems.length} dari ${visibleScans.length} resi di ${getVisibleScopeLabel()} untuk "${state.searchQuery}".`
            : `Menampilkan semua resi di ${getVisibleScopeLabel()}.`;
    }
    if (dom.itemsRenderLabel) {
        dom.itemsRenderLabel.textContent = filteredItems.length === 0
            ? 'Tidak ada resi untuk ditampilkan.'
            : `Menampilkan ${visibleItems.length} dari ${filteredItems.length} resi.`;
    }
    if (dom.btnShowMoreItems) {
        const shouldShowMore = filteredItems.length > visibleItems.length;
        dom.btnShowMoreItems.classList.toggle('hidden', !shouldShowMore);
        dom.btnShowMoreItems.disabled = !shouldShowMore;
        dom.btnShowMoreItems.setAttribute('aria-disabled', String(!shouldShowMore));
    }
    renderSessionControls();
    updateActionButtons();
    renderDebugPanel();
}

function showToast(message, type = 'success', duration = CONFIG.toastDurationMs) {
    showToastInContainer(dom.toastContainer, message, type, duration);
}

function showToastInContainer(container, message, type = 'success', duration = CONFIG.toastDurationMs) {
    if (!container) return;
    const toneMap = state.theme === 'dark'
        ? {
            success: {
                container: ['border-emerald-500/30', 'bg-emerald-950/88', 'text-emerald-100'],
                dot: 'bg-emerald-400'
            },
            warning: {
                container: ['border-amber-500/30', 'bg-amber-950/88', 'text-amber-100'],
                dot: 'bg-amber-400'
            },
            error: {
                container: ['border-rose-500/30', 'bg-rose-950/88', 'text-rose-100'],
                dot: 'bg-rose-400'
            }
        }
        : {
            success: {
                container: ['border-emerald-200/90', 'bg-emerald-50/96', 'text-emerald-950'],
                dot: 'bg-emerald-500'
            },
            warning: {
                container: ['border-amber-200/95', 'bg-amber-50/96', 'text-amber-950'],
                dot: 'bg-amber-500'
            },
            error: {
                container: ['border-rose-200/95', 'bg-rose-50/96', 'text-rose-950'],
                dot: 'bg-rose-500'
            }
        };

    const tone = toneMap[type] || toneMap.success;
    const isPrimaryContainer = container === dom.toastContainer;
    const toastState = isPrimaryContainer
        ? state.toast
        : (container._toastState ||= {
            element: null,
            message: '',
            type: '',
            count: 0,
            hideTimer: null
        });
    const isSameToast = toastState.element && toastState.message === message && toastState.type === type;
    const wrapper = isSameToast ? toastState.element : document.createElement('div');

    if (toastState.hideTimer) {
        clearTimeout(toastState.hideTimer);
        toastState.hideTimer = null;
    }

    if (!isSameToast) {
        if (toastState.element && toastState.element !== wrapper) {
            toastState.element.remove();
        }

        wrapper.className = 'pointer-events-auto flex w-full max-w-[180px] items-center gap-2.5 overflow-hidden rounded-full border px-3 py-2 text-left shadow-sm backdrop-blur-md';
        wrapper.style.transition = 'transform 180ms ease, opacity 180ms ease';
        wrapper.style.transform = 'translateY(-6px)';
        wrapper.style.opacity = '0';
        wrapper.classList.add(...tone.container);

        const dot = document.createElement('div');
        dot.className = `toast-dot h-2 w-2 shrink-0 rounded-full ${tone.dot}`;

        const content = document.createElement('div');
        content.className = 'min-w-0 flex-1';

        const body = document.createElement('p');
        body.className = 'toast-body truncate text-[10px] font-semibold leading-relaxed';
        body.textContent = message;

        content.append(body);
        wrapper.replaceChildren(dot, content);
        container.replaceChildren(wrapper);

        requestAnimationFrame(() => {
            wrapper.style.opacity = '1';
            wrapper.style.transform = 'translateY(0)';
        });

        toastState.element = wrapper;
        toastState.message = message;
        toastState.type = type;
        toastState.count = 1;
    } else {
        toastState.count += 1;
        const body = wrapper.querySelector('.toast-body');
        if (body) {
            body.textContent = `${message} (x${toastState.count})`;
        }
    }

    if (!isSameToast) {
        const body = wrapper.querySelector('.toast-body');
        if (body) {
            body.textContent = message;
        }
    }

    if (type === 'warning' || type === 'error') {
        playAlertTone(type);
    }

    toastState.hideTimer = setTimeout(() => {
        wrapper.style.opacity = '0';
        wrapper.style.transform = 'translateY(-8px)';
        setTimeout(() => {
            if (toastState.element === wrapper) {
                wrapper.remove();
                toastState.element = null;
                toastState.message = '';
                toastState.type = '';
                toastState.count = 0;
                toastState.hideTimer = null;
            }
        }, 200);
    }, duration);
}

function playBeep() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
            ctx.resume().catch(() => { });
        }

        const startTime = ctx.currentTime;
        const makeTone = (freq, offset, duration) => {
            const oscillator = ctx.createOscillator();
            const gain = ctx.createGain();
            oscillator.type = 'sine';
            oscillator.frequency.value = freq;
            oscillator.connect(gain);
            gain.connect(ctx.destination);
            oscillator.start(startTime + offset);
            gain.gain.setValueAtTime(0.0001, startTime + offset);
            gain.gain.linearRampToValueAtTime(0.28, startTime + offset + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + offset + duration);
            oscillator.stop(startTime + offset + duration + 0.02);
        };

        makeTone(700, 0, 0.28);
        makeTone(1000, 0.12, 0.34);
        makeTone(1400, 0.32, 0.5);
        setTimeout(() => { try { ctx.close(); } catch (error) { } }, 1200);
    } catch (error) {
        console.warn('playBeep error', error);
    }
}

function playAlertTone(type = 'warning') {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
            ctx.resume().catch(() => { });
        }

        const startTime = ctx.currentTime;
        const makeTone = (freq, offset, duration, gainValue, waveType) => {
            const oscillator = ctx.createOscillator();
            const gain = ctx.createGain();
            oscillator.type = waveType;
            oscillator.frequency.setValueAtTime(freq, startTime + offset);
            oscillator.connect(gain);
            gain.connect(ctx.destination);
            gain.gain.setValueAtTime(0.0001, startTime + offset);
            gain.gain.linearRampToValueAtTime(gainValue, startTime + offset + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + offset + duration);
            oscillator.start(startTime + offset);
            oscillator.stop(startTime + offset + duration + 0.02);
        };

        if (type === 'error') {
            makeTone(420, 0, 0.16, 0.18, 'sawtooth');
            makeTone(260, 0.18, 0.28, 0.2, 'sawtooth');
        } else {
            makeTone(540, 0, 0.12, 0.14, 'square');
            makeTone(540, 0.18, 0.12, 0.14, 'square');
        }

        setTimeout(() => { try { ctx.close(); } catch (error) { } }, 900);
    } catch (error) {
        console.warn('playAlertTone error', error);
    }
}

function getStats() {
    const counts = { Shopee: 0, JNE: 0, 'J&T': 0, Lainnya: 0 };
    getVisibleScans().forEach((scan) => {
        if (counts[scan.ekspedisi] !== undefined) {
            counts[scan.ekspedisi] += 1;
        } else {
            counts.Lainnya += 1;
        }
    });
    return { total: getVisibleScans().length, counts };
}

function buildWhatsAppMessage() {
    const stats = getStats();
    const currentSession = getCurrentSession();
    const sortedScans = [...getVisibleScans()].sort((left, right) => left.timestamp - right.timestamp);
    const lines = [
        `Sesi: ${isViewingAllSessions() ? TEXT.allSessionsLabel : (currentSession?.name || '-')}`,
        `Total paket: ${stats.total}`,
        `Shopee: ${stats.counts.Shopee}`,
        `JNE: ${stats.counts.JNE}`,
        `J&T: ${stats.counts['J&T']}`,
        `Lainnya: ${stats.counts.Lainnya}`,
        '',
        'Daftar resi:',
        ...sortedScans.map((scan, index) => {
            const conflictSessionNames = getConflictSessionNamesForScan(scan);
            const conflictText = conflictSessionNames.length > 0
                ? ` | Bentrok sesi: ${conflictSessionNames.join(', ')}`
                : '';

            if (!isViewingAllSessions()) return `${index + 1}. ${scan.resi}${conflictText}`;
            const session = state.sessions.find((entry) => entry.id === scan.sessionId);
            return `${index + 1}. [${session?.name || '-'}] ${scan.resi}${conflictText}`;
        })
    ];

    return lines.join('\n');
}

function buildSummaryText() {
    const stats = getStats();
    return [
        `Sesi: ${isViewingAllSessions() ? TEXT.allSessionsLabel : (getCurrentSession()?.name || '-')}`,
        `Total paket: ${stats.total}`,
        `Shopee: ${stats.counts.Shopee}`,
        `JNE: ${stats.counts.JNE}`,
        `J&T: ${stats.counts['J&T']}`,
        `Lainnya: ${stats.counts.Lainnya}`
    ].join('\n');
}

function buildResiListText() {
    return [...getVisibleScans()]
        .sort((left, right) => left.timestamp - right.timestamp)
        .map((scan, index) => {
            const conflictSessionNames = getConflictSessionNamesForScan(scan);
            const conflictText = conflictSessionNames.length > 0
                ? ` [Bentrok sesi: ${conflictSessionNames.join(', ')}]`
                : '';

            if (!isViewingAllSessions()) return `${index + 1}. ${scan.resi}${conflictText}`;
            const session = state.sessions.find((entry) => entry.id === scan.sessionId);
            return `${index + 1}. [${session?.name || '-'}] ${scan.resi}${conflictText}`;
        })
        .join('\n');
}

function buildResiExportFilename() {
    const now = new Date();
    const datePart = now.toISOString().slice(0, 10);
    const timePart = now.toTimeString().slice(0, 8).replace(/:/g, '-');
    const sessionName = sanitizeFilenamePart(isViewingAllSessions() ? TEXT.allSessionsLabel : (getCurrentSession()?.name || CONFIG.defaultSessionName));
    return `package-counter-${sessionName}-${datePart}-${timePart}.txt`;
}

function buildCsvExportFilename() {
    return buildResiExportFilename().replace(/\.txt$/i, '.csv');
}

function buildResiExportFile() {
    const content = buildWhatsAppMessage();
    return new File([content], buildResiExportFilename(), { type: 'text/plain' });
}

function escapeCsvCell(value) {
    const text = String(value ?? '');
    if (/[",\n]/.test(text)) {
        return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
}

function buildCsvText() {
    const stats = getStats();
    const currentSession = getCurrentSession();
    const scans = [...getVisibleScans()].sort((left, right) => left.timestamp - right.timestamp);
    const rows = [
        ['metric', 'value'],
        ['session_name', isViewingAllSessions() ? TEXT.allSessionsLabel : (currentSession?.name || '-')],
        ['total_paket', stats.total],
        ['shopee', stats.counts.Shopee],
        ['jne', stats.counts.JNE],
        ['jnt', stats.counts['J&T']],
        ['lainnya', stats.counts.Lainnya],
        [],
        ['no', 'session_name', 'resi', 'ekspedisi', 'timestamp_iso', 'timestamp_local', 'status', 'conflict_sessions']
    ];

    scans.forEach((scan, index) => {
        const session = state.sessions.find((entry) => entry.id === scan.sessionId);
        const conflictSessionNames = getConflictSessionNamesForScan(scan);
        rows.push([
            index + 1,
            session?.name || '-',
            scan.resi,
            scan.ekspedisi,
            new Date(scan.timestamp).toISOString(),
            new Date(scan.timestamp).toLocaleString(),
            scan.status,
            conflictSessionNames.join(' | ')
        ]);
    });

    return rows
        .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
        .join('\n');
}

async function copyTextToClipboard(text, successMessage, options = {}) {
    const { separateToast = false } = options;
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
        } else {
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.setAttribute('readonly', '');
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            textarea.remove();
        }
        if (separateToast) {
            showToastInContainer(dom.actionToastContainer, successMessage, 'success', 2200);
        } else {
            showToast(successMessage, 'success');
        }
        addDebugEvent(successMessage);
    } catch (error) {
        console.warn('copyTextToClipboard failed', error);
        if (separateToast) {
            showToastInContainer(dom.actionToastContainer, 'Gagal menyalin data', 'error', 2600);
        } else {
            showToast('Gagal menyalin data', 'error');
        }
    }
}

function downloadResiTXT() {
    if (getVisibleScans().length === 0) return;
    const blob = new Blob([buildWhatsAppMessage()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = buildResiExportFilename();
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('File TXT berhasil diunduh', 'success');
    addDebugEvent('Download TXT dibuat');
}

function downloadResiCSV() {
    if (getVisibleScans().length === 0) return;
    const blob = new Blob([buildCsvText()], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = buildCsvExportFilename();
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('File CSV berhasil diunduh', 'success');
    addDebugEvent('Download CSV dibuat');
}

function canShareResiFile() {
    if (getVisibleScans().length === 0) return false;
    if (!navigator.share || !navigator.canShare) return false;
    try {
        return navigator.canShare({
            title: 'Data Scan Resi',
            text: `Ringkasan scan untuk ${getVisibleScans().length} paket.`,
            files: [buildResiExportFile()]
        });
    } catch (error) {
        return false;
    }
}

function openWAModal() {
    if (getVisibleScans().length === 0 || !dom.waModal) return;
    const stats = getStats();
    if (dom.waModalTotal) dom.waModalTotal.textContent = String(stats.total);
    if (dom.waModalShopee) dom.waModalShopee.textContent = String(stats.counts.Shopee);
    if (dom.waModalJNE) dom.waModalJNE.textContent = String(stats.counts.JNE);
    if (dom.waModalJNT) dom.waModalJNT.textContent = String(stats.counts['J&T']);
    if (dom.waModalOther) dom.waModalOther.textContent = String(stats.counts.Lainnya);
    if (dom.waModalFileInfo) {
        dom.waModalFileInfo.textContent = canShareResiFile()
            ? TEXT.shareFileSupported
            : TEXT.shareFileUnavailable;
    }
    dom.waModal.classList.remove('hidden');
    dom.waModal.classList.add('flex');
}

function closeWAModal() {
    if (!dom.waModal) return;
    dom.waModal.classList.add('hidden');
    dom.waModal.classList.remove('flex');
}

async function sendToWhatsApp(event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    if (getVisibleScans().length === 0) return;

    const message = buildWhatsAppMessage();
    const exportFile = buildResiExportFile();

    if (canShareResiFile()) {
        try {
            const sharePayload = {
                title: 'Data Scan Resi',
                text: `Ringkasan scan untuk ${getVisibleScans().length} paket.`,
                files: [exportFile]
            };

            showToast(TEXT.openingShareSheet, 'success');
            await navigator.share(sharePayload);
            return;
        } catch (error) {
            console.warn('share file failed', error);
        }
    }

    const url = `https://wa.me/${CONFIG.whatsappPhone}?text=${encodeURIComponent(message)}`;
    showToast(TEXT.openingWhatsApp, 'success');
    window.open(url, '_blank');
}

function isBarcodeExists(resi) {
    const normalizedResi = normalizeResi(resi);
    return getActiveSessionScans().some((scan) => normalizeResi(scan.resi) === normalizedResi);
}

function findCrossSessionConflicts(resi, sessionId = state.currentSessionId) {
    const normalizedResi = normalizeResi(resi);
    if (!normalizedResi) return [];

    const conflicts = state.scans
        .filter((scan) => normalizeResi(scan.resi) === normalizedResi && scan.sessionId !== sessionId)
        .map((scan) => {
            const session = state.sessions.find((entry) => entry.id === scan.sessionId);
            return {
                sessionId: scan.sessionId,
                sessionName: session?.name || 'Sesi lain',
                timestamp: scan.timestamp
            };
        });

    return Array.from(
        new Map(conflicts.map((conflict) => [conflict.sessionId, conflict])).values()
    ).sort((left, right) => right.timestamp - left.timestamp);
}

function getConflictSessionNamesForScan(scan) {
    const conflictSource = Array.isArray(scan?.conflictSessions) && scan.conflictSessions.length > 0
        ? scan.conflictSessions
        : findCrossSessionConflicts(scan?.resi, scan?.sessionId).map((conflict) => conflict.sessionName);

    return Array.from(new Set(conflictSource)).filter(Boolean);
}

function addScan(resi, rawValue = null) {
    const normalizedResi = normalizeResi(resi);
    if (!normalizedResi) return false;
    if (!getCurrentSession()) {
        setDebugRejectReason('Belum ada sesi aktif');
        showToast('Buat sesi baru dulu untuk mulai scan', 'warning');
        return false;
    }

    if (isBarcodeExists(normalizedResi)) {
        setDebugRejectReason('Duplikat di penyimpanan');
        showToast(TEXT.scanDuplicate, 'warning');
        return false;
    }

    const crossSessionConflicts = findCrossSessionConflicts(normalizedResi);
    const conflictSessionNames = crossSessionConflicts.map((conflict) => conflict.sessionName);

    const item = {
        id: uid(),
        sessionId: state.currentSessionId,
        resi: normalizedResi,
        ekspedisi: detectExpedition(normalizedResi),
        timestamp: Date.now(),
        status: 'success',
        rawBarcode: rawValue,
        conflictSessions: conflictSessionNames
    };

    state.scans.push(item);
    saveState();
    setLastScanLabel(item.resi);
    state.debug.lastAcceptedResi = item.resi;
    state.debug.lastConflictSessions = conflictSessionNames.length > 0 ? conflictSessionNames.join(', ') : '-';
    setDebugStatus(conflictSessionNames.length > 0 ? 'Scan diterima dengan bentrok sesi' : 'Scan diterima');
    renderItems();

    try { playBeep(); } catch (error) { }
    if (conflictSessionNames.length > 0) {
        showToast(`${TEXT.scanSuccess} • ${TEXT.scanConflict}: ${conflictSessionNames.join(', ')}`, 'warning');
        addDebugEvent(`Bentrok sesi: ${conflictSessionNames.join(', ')}`);
    } else {
        showToast(TEXT.scanSuccess, 'success');
    }
    return true;
}

function resetAll() {
    const activeSessionId = state.currentSessionId;
    if (!activeSessionId) return;

    state.scans = state.scans.filter((scan) => scan.sessionId !== activeSessionId);
    state.sessions = state.sessions.filter((session) => session.id !== activeSessionId);
    state.currentSessionId = state.sessions[0]?.id || null;
    state.lastDetectedResi = null;
    state.lastDetectedAt = 0;
    state.debug.lastConflictSessions = '-';
    state.searchQuery = '';
    if (dom.searchResiInput) {
        dom.searchResiInput.value = '';
    }
    setLastScanLabel('');
    resetPendingDetection();
    resetVisibleItemsCount();
    saveState();
    renderItems();
    showToast(TEXT.resetSuccess, 'success');
}

function openResetModal() {
    if (!getCurrentSession() || !dom.resetModal) return;
    dom.resetModal.classList.remove('hidden');
    dom.resetModal.classList.add('flex');
}

function createNewSession() {
    const session = createSession();
    state.sessions.unshift(session);
    state.currentSessionId = session.id;
    state.viewMode = 'session';
    state.searchQuery = '';
    if (dom.searchResiInput) {
        dom.searchResiInput.value = '';
    }
    resetVisibleItemsCount();
    setLastScanLabel('');
    saveState();
    renderItems();
    showToast('Sesi baru siap digunakan', 'success');
}

function switchSession(sessionId) {
    if (!sessionId || sessionId === state.currentSessionId) return;
    if (!state.sessions.some((session) => session.id === sessionId)) return;
    state.currentSessionId = sessionId;
    state.viewMode = 'session';
    state.searchQuery = '';
    if (dom.searchResiInput) {
        dom.searchResiInput.value = '';
    }
    resetVisibleItemsCount();
    const latestScan = [...getActiveSessionScans()].sort((left, right) => right.timestamp - left.timestamp)[0];
    setLastScanLabel(latestScan?.resi || '');
    saveState();
    renderItems();
}

function toggleAllSessionsView() {
    state.viewMode = isViewingAllSessions() ? 'session' : 'all';
    state.searchQuery = '';
    if (dom.searchResiInput) {
        dom.searchResiInput.value = '';
    }
    resetVisibleItemsCount();
    saveState();
    renderItems();
}

function renameCurrentSession() {
    const currentSession = getCurrentSession();
    if (!currentSession || isViewingAllSessions()) return;
    if (!dom.renameSessionModal || !dom.renameSessionInput) return;
    dom.renameSessionInput.value = currentSession.name;
    dom.renameSessionModal.classList.remove('hidden');
    dom.renameSessionModal.classList.add('flex');
    requestAnimationFrame(() => {
        dom.renameSessionInput?.focus();
        dom.renameSessionInput?.select();
    });
}

function closeRenameSessionModal() {
    if (!dom.renameSessionModal) return;
    dom.renameSessionModal.classList.add('hidden');
    dom.renameSessionModal.classList.remove('flex');
}

function submitRenameSession() {
    const currentSession = getCurrentSession();
    if (!currentSession || isViewingAllSessions() || !dom.renameSessionInput) return;
    const trimmedName = dom.renameSessionInput.value.trim();
    if (!trimmedName) {
        showToast('Nama sesi tidak boleh kosong', 'warning');
        return;
    }
    currentSession.name = trimmedName;
    saveState();
    renderItems();
    closeRenameSessionModal();
    showToast('Nama sesi diperbarui', 'success');
}

function closeResetModal() {
    if (!dom.resetModal) return;
    dom.resetModal.classList.add('hidden');
    dom.resetModal.classList.remove('flex');
}

function setScanPaused(isPaused) {
    state.isScanPaused = isPaused;
    updateScanToggleButton();

    if (state.isScanPaused) {
        stopScanning();
        setDebugStatus('Scan dipause');
        return;
    }

    setDebugStatus('Scan aktif');
    if (state.isCameraActive) {
        startScanning();
    }
}

function toggleScanPaused() {
    setScanPaused(!state.isScanPaused);
}

function scheduleCameraRecovery(reason = 'Track kamera berhenti') {
    if (state.cameraRecoveryTimer || state.isScanPaused) return;
    addDebugEvent(`Recovery dijadwalkan: ${reason}`);
    showCameraBanner({
        title: 'Memulihkan kamera',
        message: TEXT.cameraRecovering,
        tone: 'warning'
    });
    state.cameraRecoveryTimer = window.setTimeout(async () => {
        state.cameraRecoveryTimer = null;
        if (state.isScanPaused || document.hidden) return;
        try {
            stopScanning();
            stopCameraStream();
            await initCamera();
            if (state.isCameraActive) {
                startScanning();
                showToast('Kamera dipulihkan otomatis', 'success');
                setDebugStatus('Kamera dipulihkan');
                hideCameraBanner();
            }
        } catch (error) {
            console.warn('scheduleCameraRecovery failed', error);
            showCameraBanner({
                title: 'Kamera belum pulih',
                message: 'Pemulihan otomatis gagal. Coba aktifkan ulang kamera.',
                tone: 'error',
                actionLabel: 'Aktifkan Lagi',
                actionHandler: async () => {
                    showToast('Mencoba mengaktifkan kamera...', 'warning');
                    await initCamera();
                    if (state.isCameraActive && !state.isScanPaused) startScanning();
                }
            });
        }
    }, 900);
}

function attachCameraTrackListeners(stream) {
    if (!stream || !stream.getVideoTracks) return;
    stream.getVideoTracks().forEach((track) => {
        track.onended = () => {
            state.isCameraActive = false;
            setStatusIndicator(TEXT.statusCameraOff);
            scheduleCameraRecovery('Track ended');
        };
        track.onmute = () => {
            addDebugEvent('Track kamera mute');
        };
        track.onunmute = () => {
            addDebugEvent('Track kamera aktif lagi');
        };
    });
}

async function initCamera() {
    try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error('getUserMedia not supported');
        }

        dom.video.muted = true;
        dom.video.playsInline = true;
        dom.video.setAttribute('playsinline', '');
        dom.video.autoplay = true;

        const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: 'environment' } },
            audio: false
        });

        dom.video.srcObject = stream;
        await dom.video.play();
        attachCameraTrackListeners(stream);

        state.isCameraActive = true;
        setStatusIndicator(TEXT.statusReady);
        updateScannerMode(state.scannerMode);
        setDebugStatus(state.isScanPaused ? 'Scan dipause' : 'Scan aktif');
        hideCameraBanner();
    } catch (error) {
        console.error('Camera init error', error);
        state.isCameraActive = false;
        setStatusIndicator(TEXT.statusCameraOff);

        if (error && (error.name === 'NotAllowedError' || error.name === 'SecurityError' || /Permission|denied/i.test(error.message || ''))) {
            renderCameraHint({
                actionLabel: 'Mulai Kamera',
                actionHandler: async () => {
                    showToast('Meminta izin kamera...', 'warning');
                    await initCamera();
                    if (state.isCameraActive && !state.isScanPaused) startScanning();
                },
                message: 'Klik untuk meminta izin kembali'
            });
            showCameraBanner({
                title: 'Izin kamera dibutuhkan',
                message: TEXT.cameraPermissionHelp,
                tone: 'error',
                actionLabel: 'Mulai Kamera',
                actionHandler: async () => {
                    showToast('Meminta izin kamera...', 'warning');
                    await initCamera();
                    if (state.isCameraActive && !state.isScanPaused) startScanning();
                }
            });
            showToast(TEXT.cameraPermissionHelp, 'error', 6000);
            return;
        }

        if (error && /secure|https|insecure|InvalidStateError/i.test(error.message || '')) {
            renderCameraHint({
                actionLabel: 'Mulai Kamera',
                actionHandler: async () => {
                    showToast('Mencoba kamera...', 'warning');
                    await initCamera();
                    if (state.isCameraActive && !state.isScanPaused) startScanning();
                },
                message: 'Buka via https:// atau http://localhost'
            });
            showCameraBanner({
                title: 'Kamera belum bisa dipakai',
                message: 'Buka aplikasi lewat HTTPS atau localhost agar kamera bisa diakses.',
                tone: 'warning'
            });
            showToast('Halaman harus dilayani via HTTPS atau localhost untuk akses kamera.', 'error', 7000);
            return;
        }

        renderCameraHint({ message: TEXT.cameraInactiveHelp });
        showCameraBanner({
            title: 'Kamera belum aktif',
            message: 'Periksa izin kamera atau coba aktifkan ulang.',
            tone: 'error',
            actionLabel: 'Coba Lagi',
            actionHandler: async () => {
                showToast('Mencoba kamera...', 'warning');
                await initCamera();
                if (state.isCameraActive && !state.isScanPaused) startScanning();
            }
        });
        showToast('Izin kamera ditolak atau tidak tersedia', 'error');
    }
}

async function ensureCameraAccess() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setStatusIndicator(TEXT.statusCameraMissing);
        renderCameraHint({ message: TEXT.cameraUnsupported });
        showCameraBanner({
            title: 'Browser tidak mendukung kamera',
            message: TEXT.cameraUnsupported,
            tone: 'error'
        });
        showToast(TEXT.cameraUnsupported, 'error');
        return false;
    }

    if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
        renderCameraHint({
            actionLabel: 'Mulai Kamera',
            actionHandler: async () => {
                showToast('Meminta izin kamera...', 'warning');
                await initCamera();
                if (state.isCameraActive && !state.isScanPaused) startScanning();
            },
            subtext: 'Buka file ini melalui http://localhost atau https untuk perizinan kamera.'
        });
        showCameraBanner({
            title: 'Perlu jalur aman',
            message: 'Buka dari localhost atau HTTPS agar browser mengizinkan kamera.',
            tone: 'warning'
        });
        showToast(TEXT.cameraHttpsHelp, 'warning', 6000);
        return true;
    }

    if (navigator.permissions && navigator.permissions.query) {
        try {
            const permissionStatus = await navigator.permissions.query({ name: 'camera' });
            if (permissionStatus && permissionStatus.state === 'denied') {
                setStatusIndicator(TEXT.statusPermissionDenied);
                showCameraBanner({
                    title: 'Izin kamera ditolak',
                    message: 'Ubah izin kamera di browser lalu coba aktifkan lagi.',
                    tone: 'error'
                });
                showToast('Izin kamera sebelumnya ditolak. Periksa pengaturan situs.', 'error', 6000);
                return false;
            }
        } catch (error) {
            // Browser compatibility differences are ignored here.
        }
    }

    return true;
}

async function initDetector() {
    if ('BarcodeDetector' in window) {
        try {
            const supportedFormats = await BarcodeDetector.getSupportedFormats();
            const activeFormats = supportedFormats.filter((format) => CONFIG.preferredBarcodeFormats.includes(format));
            state.detector = new BarcodeDetector({ formats: activeFormats.length > 0 ? activeFormats : supportedFormats });
            updateScannerMode('Native');
        } catch (error) {
            console.warn('BarcodeDetector init failed', error);
            state.detector = null;
        }
    }

    if (!state.detector && window.ZXing && !state.codeReader) {
        try {
            const hints = new Map();
            if (ZXing.DecodeHintType && ZXing.BarcodeFormat) {
                const formats = CONFIG.zxingFormatNames
                    .map((name) => ZXing.BarcodeFormat[name])
                    .filter(Boolean);
                if (formats.length > 0) {
                    hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, formats);
                }
            }
            state.codeReader = new ZXing.BrowserMultiFormatReader(hints);
            updateScannerMode('ZXing');
        } catch (error) {
            console.warn('ZXing init failed', error);
            state.codeReader = null;
        }
    }

    if (!state.detector && !state.codeReader) {
        updateScannerMode('Tidak tersedia');
    }
}

let scanLoopHandle = null;

async function startScanning() {
    if (state.scanning || state.isScanPaused) return;
    state.scanning = true;

    const ctx = dom.canvas.getContext('2d');
    const fallbackWidth = 640;
    const canUseZxingCanvasDecode =
        !state.detector &&
        state.codeReader &&
        typeof state.codeReader.decodeFromCanvas === 'function';

    if (!state.detector && state.codeReader && !canUseZxingCanvasDecode) {
        try { state.codeReader.reset(); } catch (error) { }

        try {
            setDebugStatus('Scan aktif (ZXing video)');
            state.codeReader.decodeFromVideoDevice(null, dom.video, (result) => {
                if (state.isScanPaused) return;
                if (result) {
                    handleDetected(result.text || result);
                }
            });
            return;
        } catch (error) {
            console.warn('ZXing decodeFromVideoDevice error', error);
        }
    }

    if (canUseZxingCanvasDecode) {
        setDebugStatus('Scan aktif (ZXing canvas)');
    } else if (state.detector) {
        setDebugStatus('Scan aktif (Native)');
    }

    async function step() {
        if (!state.scanning || state.isScanPaused) return;
        if (dom.video.readyState < 2) {
            scanLoopHandle = requestAnimationFrame(step);
            return;
        }

        const sourceWidth = dom.video.videoWidth || fallbackWidth;
        const sourceHeight = dom.video.videoHeight || Math.round((dom.video.videoHeight || (fallbackWidth * 4 / 3)));
        const cropRegion = getNativeScanCrop(sourceWidth, sourceHeight);
        const processingWidth = Math.min(cropRegion.width, CONFIG.processingMaxWidth);
        const processingScale = processingWidth / cropRegion.width;
        const processingHeight = Math.max(1, Math.round(cropRegion.height * processingScale));

        dom.canvas.width = processingWidth;
        dom.canvas.height = processingHeight;
        ctx.drawImage(
            dom.video,
            cropRegion.x,
            cropRegion.y,
            cropRegion.width,
            cropRegion.height,
            0,
            0,
            dom.canvas.width,
            dom.canvas.height
        );

        if (state.detector) {
            try {
                const detections = await state.detector.detect(dom.canvas);
                const bestCandidate = detections && detections.length
                    ? pickBestDetection(
                        detections,
                        {
                            x: cropRegion.x,
                            y: cropRegion.y,
                            width: dom.canvas.width,
                            height: dom.canvas.height,
                            scaleY: cropRegion.height / dom.canvas.height
                        },
                        sourceHeight
                    )
                    : null;

                if (bestCandidate) {
                    handleDetected(bestCandidate.rawValue);
                    await new Promise((resolve) => setTimeout(resolve, CONFIG.detectionPauseMs));
                } else {
                    setDebugCandidate('-');
                    resetPendingDetection();
                }
            } catch (error) {
                console.warn('Detector error', error);
            }
        } else if (canUseZxingCanvasDecode) {
            try {
                setDebugStatus('Scan aktif (ZXing canvas)');
                const result = await decodeWithZxingFromCanvas();
                if (result) {
                    handleDetected(result.text || result);
                    await new Promise((resolve) => setTimeout(resolve, CONFIG.detectionPauseMs));
                } else {
                    setDebugCandidate('-');
                    resetPendingDetection();
                }
            } catch (error) {
                console.warn('ZXing canvas decode error', error);
            }
        }

        scanLoopHandle = requestAnimationFrame(step);
    }

    step();
}

function stopScanning() {
    state.scanning = false;
    if (scanLoopHandle) cancelAnimationFrame(scanLoopHandle);
    try {
        if (state.codeReader && typeof state.codeReader.reset === 'function') {
            state.codeReader.reset();
        }
    } catch (error) {
        console.warn('stopScanning error', error);
    }
}

function stopCameraStream() {
    try {
        if (state.cameraRecoveryTimer) {
            clearTimeout(state.cameraRecoveryTimer);
            state.cameraRecoveryTimer = null;
        }
        const stream = dom.video.srcObject;
        if (stream && stream.getTracks) {
            stream.getTracks().forEach((track) => track.stop());
        }
        dom.video.srcObject = null;
    } catch (error) {
        console.warn('stopCameraStream error', error);
    }
}

async function decodeWithZxingFromCanvas() {
    if (!state.codeReader || typeof state.codeReader.decodeFromCanvas !== 'function') {
        return null;
    }

    try {
        return await state.codeReader.decodeFromCanvas(dom.canvas);
    } catch (error) {
        const message = String(error?.message || error || '');
        if (/No MultiFormat Readers were able to detect the code|No code found|NotFoundException/i.test(message)) {
            return null;
        }
        throw error;
    }
}

function handleDetected(value) {
    if (!value) return;

    const rawText = typeof value === 'string'
        ? value
        : (value.toString ? value.toString() : JSON.stringify(value));
    const normalizedResi = normalizeResi(rawText);
    setDebugCandidate(normalizedResi || '-');

    if (!isValidResiBarcode(normalizedResi)) {
        setDebugRejectReason('Format bukan resi');
        resetPendingDetection();
        return;
    }

    const detectedAt = Date.now();
    const isWithinCooldown =
        state.lastDetectedResi === normalizedResi &&
        detectedAt - state.lastDetectedAt < CONFIG.scanCooldownMs;

    if (isWithinCooldown) {
        setDebugRejectReason('Cooldown scan');
        return;
    }

    if (state.pendingResi === normalizedResi) {
        state.pendingCount += 1;
    } else {
        state.pendingResi = normalizedResi;
        state.pendingRawValue = rawText;
        state.pendingCount = 1;
    }

    renderDebugPanel();

    const requiredConfirmations = hasStrongExpeditionPattern(normalizedResi)
        ? CONFIG.fastTrackConfirmations
        : CONFIG.minResiConfirmations;

    if (state.pendingCount < requiredConfirmations) {
        setDebugRejectReason(`Menunggu konfirmasi ${state.pendingCount}/${requiredConfirmations}`);
        return;
    }

    const confirmedRawValue = state.pendingRawValue || rawText;
    state.lastDetectedResi = normalizedResi;
    state.lastDetectedAt = detectedAt;
    resetPendingDetection();
    setDebugRejectReason('-');
    addScan(normalizedResi, confirmedRawValue);
}

function bindEvents() {
    if (dom.btnReset) {
        dom.btnReset.addEventListener('click', openResetModal);
    }
    if (dom.btnSendWA) {
        dom.btnSendWA.addEventListener('click', openWAModal);
        dom.btnSendWA.addEventListener('touchend', (event) => {
            event.preventDefault();
            openWAModal();
        });
    }
    if (dom.btnToggleScan) {
        dom.btnToggleScan.addEventListener('click', toggleScanPaused);
    }
    if (dom.btnThemeToggle) {
        dom.btnThemeToggle.addEventListener('click', handleThemeToggle);
        dom.btnThemeToggle.addEventListener('touchend', handleThemeToggle, { passive: false });
    }
    if (dom.btnToggleDebug) {
        dom.btnToggleDebug.addEventListener('click', toggleDebugPanel);
    }
    if (dom.btnDownloadTXT) {
        dom.btnDownloadTXT.addEventListener('click', downloadResiTXT);
    }
    if (dom.btnDownloadCSV) {
        dom.btnDownloadCSV.addEventListener('click', downloadResiCSV);
    }
    if (dom.btnCopySummary) {
        dom.btnCopySummary.addEventListener('click', async () => {
            await copyTextToClipboard(buildSummaryText(), 'Ringkasan berhasil disalin', { separateToast: true });
        });
    }
    if (dom.btnCopyResi) {
        dom.btnCopyResi.addEventListener('click', async () => {
            await copyTextToClipboard(buildResiListText(), 'Daftar resi berhasil disalin', { separateToast: true });
        });
    }
    if (dom.btnShowMoreItems) {
        dom.btnShowMoreItems.addEventListener('click', () => {
            state.visibleItemsCount += CONFIG.loadMoreItemsStep;
            renderItems();
        });
    }
    if (dom.btnToggleAllSessions) {
        dom.btnToggleAllSessions.addEventListener('click', toggleAllSessionsView);
    }
    if (dom.btnNewSession) {
        dom.btnNewSession.addEventListener('click', createNewSession);
    }
    if (dom.btnRenameSession) {
        dom.btnRenameSession.addEventListener('click', renameCurrentSession);
    }
    if (dom.btnDeleteSession) {
        dom.btnDeleteSession.addEventListener('click', openResetModal);
    }
    if (dom.sessionSelect) {
        dom.sessionSelect.addEventListener('change', (event) => {
            switchSession(event.target.value);
        });
    }
    if (dom.searchResiInput) {
        dom.searchResiInput.addEventListener('input', (event) => {
            state.searchQuery = event.target.value || '';
            resetVisibleItemsCount();
            renderItems();
        });
    }
    if (dom.btnCancelReset) {
        dom.btnCancelReset.addEventListener('click', closeResetModal);
    }
    if (dom.btnConfirmReset) {
        dom.btnConfirmReset.addEventListener('click', () => {
            closeResetModal();
            resetAll();
        });
    }
    if (dom.btnCancelWA) {
        dom.btnCancelWA.addEventListener('click', closeWAModal);
    }
    if (dom.btnCancelRenameSession) {
        dom.btnCancelRenameSession.addEventListener('click', closeRenameSessionModal);
    }
    if (dom.btnConfirmWA) {
        dom.btnConfirmWA.addEventListener('click', async (event) => {
            closeWAModal();
            await sendToWhatsApp(event);
        });
    }
    if (dom.renameSessionForm) {
        dom.renameSessionForm.addEventListener('submit', (event) => {
            event.preventDefault();
            submitRenameSession();
        });
    }
    if (dom.resetModal) {
        dom.resetModal.addEventListener('click', (event) => {
            if (event.target === dom.resetModal) {
                closeResetModal();
            }
        });
    }
    if (dom.waModal) {
        dom.waModal.addEventListener('click', (event) => {
            if (event.target === dom.waModal) {
                closeWAModal();
            }
        });
    }
    if (dom.renameSessionModal) {
        dom.renameSessionModal.addEventListener('click', (event) => {
            if (event.target === dom.renameSessionModal) {
                closeRenameSessionModal();
            }
        });
    }
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && dom.resetModal && !dom.resetModal.classList.contains('hidden')) {
            closeResetModal();
        }
        if (event.key === 'Escape' && dom.waModal && !dom.waModal.classList.contains('hidden')) {
            closeWAModal();
        }
        if (event.key === 'Escape' && dom.renameSessionModal && !dom.renameSessionModal.classList.contains('hidden')) {
            closeRenameSessionModal();
        }
    });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && state.scanning) {
            stopScanning();
            setDebugStatus('Tab background');
        } else if (!document.hidden && state.isCameraActive && !state.isScanPaused) {
            startScanning();
        } else if (!document.hidden && !state.isCameraActive && !state.isScanPaused) {
            scheduleCameraRecovery('Tab aktif tanpa kamera');
        }
    });
    window.addEventListener('beforeunload', () => {
        closeResetModal();
        closeWAModal();
        stopScanning();
        stopCameraStream();
    });
}

async function initializeApp() {
    loadTheme();
    loadState();
    if (dom.searchResiInput) {
        dom.searchResiInput.value = state.searchQuery;
    }
    renderSessionControls();
    renderItems();
    updateActionButtons();
    updateScanToggleButton();
    renderDebugPanel();
    if (getActiveSessionScans().length > 0) {
        const latestScan = [...getActiveSessionScans()].sort((left, right) => right.timestamp - left.timestamp)[0];
        setLastScanLabel(latestScan?.resi || '');
    } else {
        setLastScanLabel('');
    }

    await initDetector();

    const canAttempt = await ensureCameraAccess();
    if (canAttempt) {
        await initCamera();
    }

    if (state.isCameraActive && !state.isScanPaused) {
        startScanning();
    } else if (!state.isCameraActive) {
        setDebugStatus('Kamera belum aktif');
        showToast('Browser tidak mendukung scanning native atau kamera belum aktif.', 'warning');
    }
}

bindEvents();
window.addEventListener('load', initializeApp);

window._app = {
    state,
    addScan,
    resetAll,
    toggleDebugPanel,
    setScanPaused
};
