# Document Editor Tooling

The core editor (`DocumentEditor.js`) has been upgraded from a naive `contentEditable` div into a full "A4 Canvas" architecture.

## Page Setup
A dedicated right-side panel allows the user to dynamically adjust:
- **Margins**: Narrow (0.5 inch), Normal (1 inch), Wide (2 inch).
- **Fonts**: Inter (Sans), Times New Roman (Serif), JetBrains (Mono).
- **Line Spacing**: 1.0, 1.15, 1.5, 2.0.
- **Page Border**: None, Solid (1px), Thick Solid (2px), Double (4px), Dashed.

## Editor Canvas Features
- **Physical Layout**: The editor forces a fixed `210mm` width and `297mm` min-height to simulate real-world pagination visually.
- **Floating Toolbar**: When in "Edit Mode", a sticky formatting toolbar allows rapid bold, italic, and underline operations using `document.execCommand`.
- **Page Ordering**: Each generated section includes floating action buttons (↑, ↓, ✕) to reorder or delete blocks prior to export.
- **AI Assist Integration**: Selecting an individual block surfaces the `AIAssistantModal` for isolated AI rewriting.
