<<<<<<< HEAD
# refile-converter
=======
# Word to PDF Converter

A cross-platform React Native mobile app that converts Word documents (.docx) to PDF with high-fidelity formatting preservation — entirely on-device, no internet required.

## Features

- **On-device conversion** — DOCX → HTML → PDF pipeline runs locally
- **High-fidelity formatting** — Preserves tables, headers/footers, page breaks, styles, images
- **Material Design 3 UI** — Beautiful Material You design with light/dark theme support
- **Batch conversion** — Convert multiple documents at once with progress tracking
- **Conversion history** — Searchable history with status, file sizes, and duration
- **PDF preview** — View generated PDFs with page navigation and document info
- **Share & export** — Share PDFs via system share sheet or save to Downloads
- **Configurable output** — Page size (A4/Letter/Legal), orientation, margins, quality

## Architecture

```
src/
├── app/                    # Theme & navigation configuration
│   ├── navigation.tsx      # Stack + bottom tab navigator
│   └── theme.ts           # Material Design 3 light/dark themes
├── components/            # Reusable UI components
│   ├── ConversionProgress.tsx  # Animated progress with stage indicators
│   ├── DocxWebView.tsx    # Hidden WebView for DOCX parsing
│   ├── EmptyState.tsx     # Empty state placeholder
│   ├── ErrorBoundary.tsx  # React error boundary
│   ├── FileCard.tsx       # File info display card
│   └── HistoryItem.tsx    # Conversion record list item
├── screens/               # Screen components
│   ├── HomeScreen.tsx     # Main screen with file picker
│   ├── ConvertScreen.tsx  # Conversion progress screen
│   ├── PreviewScreen.tsx  # PDF viewer with details
│   ├── HistoryScreen.tsx  # Conversion history list
│   ├── BatchScreen.tsx    # Batch conversion queue
│   └── SettingsScreen.tsx # App & PDF settings
├── services/              # Business logic
│   ├── converter.ts       # DOCX → HTML → PDF pipeline
│   ├── fileService.ts     # File picker & I/O operations
│   └── shareService.ts    # Share & export functionality
├── store/                 # Redux state management
│   ├── index.ts           # Store configuration with persistence
│   ├── conversionsSlice.ts # Conversion history state
│   ├── settingsSlice.ts   # App settings state
│   └── hooks.ts           # Typed Redux hooks
└── types/                 # TypeScript type definitions
    └── index.ts           # All shared types & constants
```

## Conversion Pipeline

```
┌─────────────┐    ┌──────────────┐    ┌─────────────┐    ┌──────────┐
│  .docx file │───►│ Read base64  │───►│ docx-preview│───►│ HTML+CSS │
└─────────────┘    └──────────────┘    │ (in WebView)│    └─────┬────┘
                                       └──────────────┘          │
                                                                 ▼
┌──────────┐    ┌────────────────────┐    ┌──────────────────────────┐
│  PDF file│◄───│ react-native-html- │◄───│ Inject page layout CSS   │
│  (.pdf)  │    │ to-pdf (native)    │    │ (@page, margins, breaks) │
└──────────┘    └────────────────────┘    └──────────────────────────┘
```

The conversion uses a WebView internally to run `docx-preview` (which requires DOM APIs), then passes the rendered HTML through `react-native-html-to-pdf` which uses the native WebView rendering engine for high-fidelity PDF output.

## Setup

### Prerequisites

- Node.js >= 18
- React Native CLI
- Xcode (for iOS) / Android Studio (for Android)
- CocoaPods (for iOS)

### Installation

```bash
# Clone the repository
cd Converter

# Install dependencies
npm install

# iOS: Install pods
cd ios && pod install && cd ..

# Start Metro bundler
npm start
```

### Running

```bash
# Android
npm run android

# iOS
npm run ios
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React Native 0.74 |
| UI Library | React Native Paper 5 (Material Design 3) |
| Navigation | React Navigation 6 (Stack + Bottom Tabs) |
| State | Redux Toolkit + redux-persist + AsyncStorage |
| DOCX Parsing | docx-preview (via WebView) |
| PDF Generation | react-native-html-to-pdf |
| PDF Viewing | react-native-pdf |
| File Picker | @react-native-documents/picker |
| File System | react-native-fs |
| Sharing | react-native-share |
| Language | TypeScript (strict mode) |

## Configuration

### PDF Options

Default PDF output settings can be configured in the Settings screen:

- **Page Size**: A4, Letter, Legal
- **Orientation**: Portrait, Landscape
- **Margins**: Normal (25mm), Narrow (13mm), Wide (50mm sides)
- **Quality**: Standard, High

### Theme

Supports Light, Dark, and System (follows device setting) themes.

## Phase 2 Roadmap

- [ ] Cloud storage integration (Google Drive, Dropbox, iCloud)
- [ ] "Open with" handler for .docx files
- [ ] Custom font support
- [ ] Watermark options
- [ ] Password-protected PDF output
- [ ] Document preview before conversion
- [ ] Conversion templates/presets

## License

MIT
>>>>>>> 9455935c9267f2299e5da9a57ccdc0c1baa0cae1
