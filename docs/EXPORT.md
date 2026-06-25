# Export Engine Specifications (PDF & DOCX)

## PDF Generation
The PDF engine utilizes `puppeteer-core` and `@sparticuz/chromium` for deterministic A4 rendering.

### CSS Safeguards
To prevent pagination catastrophes (widows, orphans, bad page breaks), the following strict CSS is enforced server-side before print:
```css
h1, h2, h3, h4, h5, h6, .page-title, .section-title, .question-heading, .q-heading {
  page-break-after: avoid;
  break-after: avoid;
  page-break-inside: avoid;
  break-inside: avoid;
}

p, li { orphans: 3; widows: 3; }

table, tr, img, figure, pre, .diagram-block, .answer-block, .figure-with-caption, .avoid-break {
  page-break-inside: avoid;
  break-inside: avoid;
}
```

## DOCX Generation
DOCX export uses the `docx` node package, directly translating HTML structure into strict XML Word formatting.
- **`widowControl`**: Set to `true` on every paragraph.
- **`keepNext` & `keepLines`**: Enforced on all `Heading1` through `Heading4` levels.
- **Page Layout**: Hardcoded to `A4` metrics.
- **Table Parsing**: Reconstructs HTML tables into native Word XML `<w:tbl>` elements with accurate 1-point borders.
