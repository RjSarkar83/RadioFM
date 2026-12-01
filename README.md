# iRadio — India FM Radio (Offline-capable PWA, Day + Night Mode)

Live Indian & Bengali FM radio stations from the original `RadioFM.html`, upgraded to an installable, offline-capable Progressive Web App with **iOS-style Day Mode** and the original dark **Night Mode**.

## Day / Night Mode

- **Auto mode (default):** theme khud time ke hisab se badalta hai — **6 AM se 7 PM tak Day mode, 7 PM se 6 AM tak Night mode**. Kisi button dabane ki zaroorat nahi; app chalte-chalte bhi boundary cross hote hi switch ho jata hai (har minute + app dobara khulne pe).
- Toggle: top-right circular button. Tap karne pe cycle hota hai: **Auto 🕐 → Day ☀️ → Night 🌙 → Auto**. Har tap pe toast se confirm hota hai.
- Manual choice (Day/Night) `localStorage` me save hota hai; Auto bhi yaad rehta hai.
- `theme-color` meta aur Apple status-bar style bhi theme ke saath update hote hain.

## Cross-device & OS support

| Layer | Support |
|---|---|
| iPhone (Safari) | `apple-touch-icon`, status-bar meta (auto light/dark), `viewport-fit=cover` + safe-area insets (notch/home bar), `100svh`, `-webkit-backdrop-filter`, SF system font |
| Android (Chrome) | Dynamic `theme-color`, PWA install prompt, media-session lock-screen controls |
| Desktop (Chrome/Edge/Firefox/Safari) | Hover states, custom scrollbars, `system-ui` fonts, centered layout |
| Media keys / lock screen | `navigator.mediaSession` — play/pause/prev/next + station name & icon as metadata |
| Short / landscape screens | Antenna auto-hides (≤620px height), compact EQ + station list, page scrolls safely |
| Tiny phones | Down to 280px width (Fold closed) — no horizontal overflow |
| Motion sensitivity | `prefers-reduced-motion` respected globally |
| Theme default | **Auto — time-based** (6 AM–7 PM day); manual toggle cycles Auto → Day → Night, persists |

Verified with headless Chromium on: 280×653 (Fold), 320×568 (iPhone SE), 360×800 (Galaxy S20), 393×852 (iPhone 15), 740×360 (landscape), 768×1024 & 1024×768 (iPad), 1440×900 (desktop) — **zero horizontal overflow, zero console errors** on every viewport.

## Kya-kya offline kaam karta hai?

| Feature | Offline? |
|---|---|
| App ka UI / shell (page, icons, styling) | ✅ Haan — service worker cache se load hota hai |
| Station list | ✅ Haan — last fetched list localStorage me save hoti hai |
| Station Browser API refresh | ⚠️ Online hone pe auto-refresh; offline pe cache use hota hai |
| **Live audio streams** | ❌ **Nahi** — streams internet se hi aate hain (koi bhi hosting inhe offline nahi bana sakti, GitHub Pages bhi nahi) |
| Asli offline radio | Sirf FM tuner hardware (RTL-SDR / phone ka FM chip) se possible hai |

> Yaad rakhiye: PWA ≠ streams ka offline hona. PWA ka matlab — app khulega, last station list dikhega, sabkuch cached rahega; bas audio ke liye net chahiye.

## File structure

```
radio-fm/
├── index.html              # Main app (UI + logic, offline cache support)
├── sw.js                   # Service worker (app shell cache + API cache)
├── manifest.webmanifest    # PWA manifest
├── icons/
│   ├── icon.svg            # Vector icon (any size)
│   ├── icon-192.png
│   ├── icon-512.png
│   ├── icon-maskable.svg   # Maskable variant (Android adaptive icons)
│   ├── icon-maskable-192.png
│   ├── icon-maskable-512.png
│   └── apple-touch-icon.png
└── README.md
```

## Local testing

Service worker `file://` pe register nahi hota — local server chahiye:

```bash
cd radio-fm
python3 -m http.server 8080
# kholein: http://localhost:8080
```

Phir DevTools → Application tab me manifest + service worker check karein. "Add to Home Screen" prompt bhi wahin se test hoga.

## GitHub Pages pe deploy kaise karein

```bash
cd radio-fm
git init
git add .
git commit -m "iRadio FM — offline-capable PWA"

# GitHub pe naya repo banayein (e.g. 'iradio-fm'), phir:
git branch -M main
git remote add origin https://github.com/<aapka-username>/iradio-fm.git
git push -u origin main
```

Phir GitHub pe:

1. Repo → **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: **main** / folder: **/ (root)** → **Save**
4. 1–2 minute me link milega: `https://<aapka-username>.github.io/iradio-fm/`

HTTPS automatic milta hai, isliye PWA install + service worker wahan perfectly kaam karenge. (Local 10.x.x.x HTTP pe SW nahi chalega — HTTPS ya localhost zaroori hai.)

## Install (PWA)

- **Android (Chrome):** Site kholein → menu (⋮) → **Add to Home screen / Install app**
- **iPhone (Safari):** Share button → **Add to Home Screen**
- **Desktop (Chrome/Edge):** Address bar ka install icon → **Install**

Install hone ke baad app standalone window me khulta hai, offline bhi open hota hai, aur home screen pe apna icon (iRadio FM) dikhata hai.

## Updating

`sw.js` me `const VERSION = 'v1'` ko har deploy pe `'v2'`, `'v3'`… badhte jayein — purane caches automatically delete ho jayenge.
