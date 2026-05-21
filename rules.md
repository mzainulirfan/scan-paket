# Development Rules & Guidelines - Aplikasi Scan Barcode Resi

Panduan & aturan untuk konsistensi dalam pengembangan project ini agar semua kode tetap rapi, readable, dan maintainable.

---

## 1. FOKUS UTAMA PROJECT

✅ **PRIORITAS 1:** Frontend development yang solid dan user-friendly  
✅ **PRIORITAS 2:** Functionality yang stabil dan akurat  
✅ **PRIORITAS 3:** UI/UX polish dan optimization  

⛔ **JANGAN LAKUKAN:**
- Membuat backend/server dalam project ini
- Membuat database permanent
- Menambah fitur di luar scope yang sudah didefinisikan
- Complex optimization sebelum functionality selesai

---

## 2. TECHNOLOGY STACK

### Must Use:
- **HTML5** - Semantic markup
- **JavaScript (ES6+)** - Core logic & interactivity
- **Tailwind CSS** - Styling & responsive design
- **CSS3** - Custom styling jika diperlukan (minimal)

### Cannot Use (untuk MVP):
- ❌ React, Vue, Angular, atau framework JS lain
- ❌ Backend language (Node.js, Python, PHP, etc)
- ❌ Database (SQL, NoSQL, atau apapun)
- ❌ External API (kecuali untuk barcode detection)
- ❌ Build tools yang kompleks (Webpack, Rollup, dst)

### Nice-to-Have (Optional):
- 📦 Barcode detection library (JSBarcode, ZXing.js, BarcodeDetector API)
- 📦 UUID library (untuk unique ID generation)
- 📦 Date/time formatting library (moment, day.js - optional)

---

## 3. CODE STYLE & NAMING CONVENTION

### File Naming
```
✅ index.html
✅ app.js
✅ styles.css (jika diperlukan)
✅ /assets/images/
✅ /assets/icons/

❌ App.js (PascalCase untuk file)
❌ myApp.js (camelCase)
❌ my_app.js (snake_case)
```

### Variable Naming
```javascript
// ✅ GOOD - Descriptive, readable
const scannedItems = [];
const totalPackageCount = 0;
const isCameraActive = true;
const formatExpedition = (resi) => {};

// ❌ BAD - Ambiguous, cryptic
const items = [];
const total = 0;
const active = true;
const fmt = (r) => {};
```

### Constant Naming
```javascript
// ✅ GOOD
const MAX_ITEMS_IN_LIST = 1000;
const CAMERA_VIDEO_WIDTH = 640;
const TOAST_NOTIFICATION_DURATION = 3000;
const STORAGE_KEY_SCANS = 'packageCounter_scans';

// ❌ BAD
const max = 1000;
const width = 640;
const duration = 3000;
const key = 'scans';
```

### Function Naming
```javascript
// ✅ GOOD - Verb + Noun pattern
const addScanItem = (resi) => {};
const isBarcodeExists = (resi) => {};
const updateStatistics = () => {};
const showNotification = (msg, type) => {};
const resetAllData = () => {};

// ❌ BAD - Ambiguous atau terlalu pendek
const add = () => {};
const check = () => {};
const update = () => {};
const show = () => {};
const reset = () => {};
```

### CSS Class Naming (Tailwind-based)
```html
<!-- ✅ GOOD - Descriptive with context -->
<div class="bg-blue-600 text-white p-4">Header</div>
<div class="border-2 border-dashed border-gray-300">Scanner Frame</div>
<button class="bg-red-500 hover:bg-red-600">Reset Button</button>

<!-- ❌ BAD - Generic atau misleading -->
<div class="bg-blue p-big">Header</div>
<div class="frame-main">Scanner Frame</div>
<button class="btn-action">Reset Button</button>
```

---

## 4. CODE ORGANIZATION

### Folder Structure
```
/project
├── index.html           (Main entry point)
├── app.js              (Main application logic)
├── styles.css          (Custom CSS jika diperlukan)
├── /assets
│   ├── /images         (Logo, icons)
│   └── /data           (Dummy data, constants)
├── README.md
├── requirement.md
├── task.md
├── rules.md
└── desain.md
```

### HTML Structure
```html
<!-- ✅ GOOD - Organized sections -->
<body>
  <!-- Header Section -->
  <header>
    ...
  </header>

  <!-- Main Content -->
  <main>
    <!-- Scanner Section -->
    <section id="scannerSection">...</section>
    
    <!-- Statistics Section -->
    <section id="statisticsSection">...</section>
    
    <!-- Items List Section -->
    <section id="itemsListSection">...</section>
  </main>

  <!-- Footer Section -->
  <footer>
    ...
  </footer>

  <!-- Notification Container (Portal) -->
  <div id="notificationContainer"></div>

  <!-- Scripts -->
  <script src="app.js"></script>
</body>
```

### JavaScript Organization
```javascript
// ✅ GOOD - Organized sections dengan clear purpose

// ===== CONSTANTS =====
const STORAGE_KEY = 'packageCounter_scans';
const TOAST_DURATION = 3000;
// ... more constants

// ===== DOM ELEMENTS =====
const videoStream = document.getElementById('videoStream');
const statisticsContainer = document.getElementById('statisticsSection');
// ... more elements

// ===== STATE MANAGEMENT =====
const appState = {
  scans: [],
  statistics: {},
  isCameraActive: false
};

// ===== UTILITY FUNCTIONS =====
const isBarcodeExists = (resi) => { /* ... */ };
const normalizeResi = (resi) => { /* ... */ };
// ... more utilities

// ===== CAMERA FUNCTIONS =====
const initializeCamera = async () => { /* ... */ };
const startScanning = () => { /* ... */ };
// ... more camera functions

// ===== DATA FUNCTIONS =====
const addScanItem = (resi, expedition) => { /* ... */ };
const calculateStatistics = () => { /* ... */ };
// ... more data functions

// ===== UI FUNCTIONS =====
const updateUI = () => { /* ... */ };
const renderStatistics = () => { /* ... */ };
const renderItemsList = () => { /* ... */ };
// ... more UI functions

// ===== NOTIFICATION FUNCTIONS =====
const showNotification = (message, type) => { /* ... */ };
// ... more notification functions

// ===== INITIALIZATION =====
const initializeApp = async () => { /* ... */ };

// Start app
document.addEventListener('DOMContentLoaded', initializeApp);
```

---

## 5. COMMENTING & DOCUMENTATION

### When to Comment
✅ **DO Comment:**
- Complex logic atau algoritma yang tidak obvious
- Important business rules atau validations
- Tricky workaround atau temporary solutions
- TODO atau FIXME untuk future improvements

```javascript
// ✅ GOOD - Explains WHY, not WHAT
// Check exact match after normalization to prevent false positives
const isExactMatch = (resi1, resi2) => {
  return resi1.toUpperCase().trim() === resi2.toUpperCase().trim();
};

// Debounce barcode detection untuk prevent duplicate detections
// dalam rapid succession (<500ms)
const debouncedDetect = debounce(detectBarcode, 500);
```

❌ **DON'T Comment:**
- Self-explanatory code
- Obvious logic atau simple assignments
- Redundant comments yang hanya repeat kode

```javascript
// ❌ BAD - Comment hanya repeat kode
const total = scans.length; // Get total dari scans
items.forEach(item => { // Loop items
  console.log(item); // Print item
});
```

### Documentation Template
```javascript
/**
 * Mendeteksi apakah barcode/resi sudah terscan sebelumnya
 * 
 * @param {string} resi - Nomor resi yang akan dicek
 * @returns {boolean} true jika sudah ada, false jika baru
 * 
 * @example
 * isBarcodeExists('JNE000123'); // true
 * isBarcodeExists('JNE000456'); // false
 */
const isBarcodeExists = (resi) => {
  // implementation
};
```

---

## 6. MOBILE-FIRST DEVELOPMENT

### CSS Rules
```css
/* ✅ GOOD - Mobile first, then expand */
.container {
  padding: 1rem;
  font-size: 16px;
}

@media (min-width: 768px) {
  .container {
    padding: 2rem;
    font-size: 18px;
  }
}

/* ❌ BAD - Desktop first */
.container {
  padding: 2rem;
}

@media (max-width: 768px) {
  .container {
    padding: 1rem;
  }
}
```

### Tailwind Usage
```html
<!-- ✅ GOOD - Mobile-first breakpoints -->
<div class="p-4 md:p-6 lg:p-8">
  <h1 class="text-lg md:text-xl lg:text-2xl">Title</h1>
</div>

<!-- ❌ BAD - Not mobile-first -->
<div class="p-8 md:p-6 sm:p-4">
  ...
</div>
```

### Touch-Friendly Design
```html
<!-- ✅ GOOD - Large touch targets (44x44px minimum) -->
<button class="py-3 px-6 text-lg">Button</button>
<div class="p-4 m-2 rounded-lg cursor-pointer">Clickable</div>

<!-- ❌ BAD - Too small, hard to tap -->
<button class="py-1 px-2 text-xs">Button</button>
<div class="p-1 cursor-pointer">Clickable</div>
```

---

## 7. COMPONENT STRUCTURE

### Consistent Pattern
```javascript
// COMPONENT: Scanner Frame
// =============================

// Selector reference
const scannerFrame = document.getElementById('scannerFrame');

// Component initialization
const initScannerFrame = () => {
  // Setup event listeners
  // Setup initial state
  // Validate prerequisites
};

// Component render/update
const renderScannerFrame = (data) => {
  // Update DOM based on data
};

// Component cleanup (jika perlu)
const cleanupScannerFrame = () => {
  // Remove listeners
  // Stop processes
};

// Export atau expose untuk global use
window.ScannerFrame = {
  init: initScannerFrame,
  render: renderScannerFrame,
  cleanup: cleanupScannerFrame
};
```

---

## 8. STATE MANAGEMENT

### Single Source of Truth
```javascript
// ✅ GOOD - Centralized state
const appState = {
  scans: [],        // Array of scan items
  statistics: {},   // Aggregated statistics
  ui: {
    isLoading: false,
    isCameraActive: false
  }
};

// Update hanya through dedicated functions
const addToState = (resi, expedition) => {
  // Validate
  // Add to appState
  // Update statistics
  // Persist to localStorage
  // Trigger UI update
};

// ❌ BAD - Multiple sources of truth
let items = [];      // Local variable
let stats = {};      // Another local variable
let cameraActive;    // Scattered state
```

### State Update Pattern
```javascript
// ✅ GOOD - Explicit flow
const updateState = (updates) => {
  // 1. Validate input
  if (!validateInput(updates)) return false;
  
  // 2. Update state
  Object.assign(appState, updates);
  
  // 3. Persist
  saveToStorage();
  
  // 4. Trigger UI update
  updateUI();
  
  return true;
};
```

---

## 9. ERROR HANDLING

### Always Handle Errors
```javascript
// ✅ GOOD - Explicit error handling
const initializeCamera = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' }
    });
    videoElement.srcObject = stream;
    updateCameraStatus(true);
  } catch (error) {
    console.error('Camera error:', error);
    if (error.name === 'NotAllowedError') {
      showNotification('Izin kamera ditolak', 'error');
    } else if (error.name === 'NotFoundError') {
      showNotification('Kamera tidak ditemukan', 'error');
    } else {
      showNotification('Error mengakses kamera', 'error');
    }
    updateCameraStatus(false);
  }
};

// ❌ BAD - No error handling
const initializeCamera = async () => {
  const stream = await navigator.mediaDevices.getUserMedia();
  videoElement.srcObject = stream;
};
```

### User-Friendly Error Messages
```javascript
// ✅ GOOD - Clear, actionable
showNotification('Izin kamera ditolak. Silakan enable di settings.', 'error');

// ❌ BAD - Technical, confusing
showNotification('NotAllowedError: getUserMedia failed', 'error');
```

---

## 10. PERFORMANCE GUIDELINES

### DO:
- ✅ Minify & bundle CSS/JS sebelum production
- ✅ Optimize image size & format
- ✅ Lazy-load resources jika diperlukan
- ✅ Use requestAnimationFrame untuk animation
- ✅ Debounce/throttle event handlers

```javascript
// ✅ Debounce untuk prevent excessive calls
const debouncedOnScan = debounce((resi) => {
  processScan(resi);
}, 500);

videoElement.addEventListener('frame', () => {
  debouncedOnScan(detectedBarcode);
});
```

### DON'T:
- ❌ Long-running operations di main thread (use Web Workers jika diperlukan)
- ❌ Memory leaks (remove listeners, cleanup resources)
- ❌ Unnecessary DOM manipulation (batch updates)
- ❌ Heavy loops di UI rendering

```javascript
// ❌ BAD - Updating DOM setiap iteration
items.forEach(item => {
  listContainer.innerHTML += createItemHTML(item); // Multiple reflows!
});

// ✅ GOOD - Batch DOM update
const html = items.map(item => createItemHTML(item)).join('');
listContainer.innerHTML = html; // Single reflow!
```

---

## 11. DATA PERSISTENCE

### localStorage Usage
```javascript
// ✅ GOOD - Type-safe & error handling
const saveScans = (scans) => {
  try {
    const json = JSON.stringify(scans);
    localStorage.setItem('packageCounter_scans', json);
    return true;
  } catch (e) {
    console.error('Storage error:', e);
    return false;
  }
};

const loadScans = () => {
  try {
    const json = localStorage.getItem('packageCounter_scans');
    return json ? JSON.parse(json) : [];
  } catch (e) {
    console.error('Parse error:', e);
    return [];
  }
};

// ❌ BAD - No error handling
localStorage.setItem('scans', JSON.stringify(scans));
const scans = JSON.parse(localStorage.getItem('scans'));
```

---

## 12. TESTING & DEBUGGING

### Console Logging
```javascript
// ✅ GOOD - Organized logging
console.log('[SCAN] Barcode detected:', resi);
console.log('[STATS] Updated total:', total);
console.error('[ERROR] Camera failed:', error);

// ❌ BAD - Messy logging
console.log('resi');
console.log(barcode);
console.log('total updated');
```

### Dummy/Test Data
```javascript
// ✅ GOOD - Easy to toggle
const USE_DUMMY_DATA = false; // Change untuk testing

if (USE_DUMMY_DATA) {
  appState.scans = getDummyScans();
  updateUI();
}

// ❌ BAD - Comments out code
// appState.scans = getDummyScans();
```

---

## 13. BROWSER COMPATIBILITY

### Supported Browsers (Priority Order)
1. 🟢 Chrome/Chromium Android (Priority)
2. 🟢 Safari iOS (Priority)
3. 🟡 Chrome Desktop (Secondary)
4. 🟡 Firefox Desktop (Secondary)
5. 🔴 IE11 atau older (Not supported)

### Polyfills
```javascript
// ✅ Check API availability sebelum use
if ('mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices) {
  // Safe to use
} else {
  console.warn('Camera API not supported');
  showNotification('Browser tidak support scanning barcode', 'error');
}
```

---

## 14. CODE REVIEW CHECKLIST

Sebelum push/commit code:

- [ ] Kode mengikuti naming convention
- [ ] Tidak ada console.log yang tertinggal (atau hanya untuk debug)
- [ ] Error handling implemented
- [ ] Mobile responsiveness tested
- [ ] No hardcoded values (gunakan constants)
- [ ] Comments clear dan berguna
- [ ] No code duplication (DRY principle)
- [ ] Performance acceptable (no lag)
- [ ] Tested di Chrome Android & Safari iOS
- [ ] Tidak ada breaking changes ke functionality existing

---

## 15. VERSION CONTROL (Git)

### Commit Messages
```bash
✅ GOOD - Clear, descriptive
git commit -m "feat: add barcode duplicate detection validation"
git commit -m "fix: camera permission error handling"
git commit -m "style: improve mobile touch target sizes"
git commit -m "refactor: organize state management functions"

❌ BAD - Vague, unclear
git commit -m "fix bug"
git commit -m "update code"
git commit -m "changes"
```

### Branch Naming
```bash
✅ GOOD
feature/barcode-scanning
fix/camera-permission-error
style/mobile-layout-responsive

❌ BAD
fix1
myfix
newfeature
```

---

## 16. REFACTORING & TECHNICAL DEBT

### When to Refactor
- ✅ Code review identifies improvements
- ✅ Duplicate code yang perlu di-extract
- ✅ Performance bottleneck yang jelas
- ✅ After functionality complete (not during)

### When NOT to Refactor
- ❌ Jika masih di middle of feature development
- ❌ Jika tidak ada test coverage
- ❌ Premature optimization tanpa profiling
- ❌ Jika timeline tight

---

## 17. FEATURE SCOPE BOUNDARIES

### Allowed untuk MVP:
✅ Frontend UI/UX development  
✅ Client-side barcode scanning (via library)  
✅ localStorage data persistence  
✅ LocalStorage export/import  
✅ Mock data untuk testing  
✅ Progressive enhancement  

### NOT Allowed untuk MVP:
❌ Backend REST API  
❌ Database integration  
❌ User authentication  
❌ Server-side processing  
❌ Third-party API integration (kecuali barcode lib)  
❌ Email/SMS notifications  
❌ Cloud storage sync  
❌ Analytics/tracking  

---

## 18. DOCUMENTATION MAINTENANCE

Setiap kali melakukan perubahan:

- [ ] Update requirement.md jika scope berubah
- [ ] Update task.md untuk reflect progress
- [ ] Add NOTES/LIMITATIONS di README jika ada blockers
- [ ] Keep CHANGELOG.md up to date
- [ ] Document tricky decisions atau workaround

---

## 19. FINAL CHECKLIST SEBELUM "DONE"

- [ ] Semua task di task.md sudah ✅ completed
- [ ] Code reviewed & approved
- [ ] No console errors atau warnings
- [ ] Tested di 2+ mobile browsers
- [ ] Performance acceptable (no significant lag)
- [ ] Duplicate detection working
- [ ] Notifications showing correctly
- [ ] Reset function working
- [ ] Camera permission handled gracefully
- [ ] UI responsive di berbagai screen size
- [ ] localStorage data persist setelah refresh
- [ ] README & documentation updated
- [ ] Ready untuk handoff/deployment

---

## 20. DO's & DON'Ts RINGKAS

| DO ✅ | DON'T ❌ |
|---|---|
| Mobile-first thinking | Desktop-first approach |
| Clear variable names | Ambiguous names (i, x, tmp) |
| Organized folder structure | Files everywhere |
| Error handling | Ignoring errors |
| Comments untuk kompleks logic | Over-commenting simple code |
| Single responsibility per function | God functions |
| Tailwind CSS untuk styling | Custom CSS everywhere |
| localStorage untuk state | Scattered global variables |
| Test di real mobile | Hanya test di desktop |
| Consistent code style | Random formatting |

---

**Version:** 1.0  
**Last Updated:** 2026-05-21  
**Maintained By:** Development Team

