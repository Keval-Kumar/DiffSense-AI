# DiffSense AI – Intelligent Document & Universal Code Difference Analyzer

DiffSense AI is a browser-first, privacy-focused web application built for intelligent **Document & Text Comparison** and **Universal Programming Code Comparison**.

## Features

- **Engine A – Document & Text Comparison Studio (`/documents`)**
  - Extract and compare **PDF**, **DOCX**, **PPTX**, **TXT**, **MD**, **CSV**, **LOG**, and **Images (PNG/JPG/WEBP via Tesseract.js OCR)**.
  - Scanned PDF OCR fallback and dedicated **Camera Capture OCR** (`navigator.mediaDevices.getUserMedia`, requested only on user click).
  - NLP pipeline: Unicode normalization, word tokenization, sentence segmentation & alignment, rule-based Named Entity change tracking (dates, numbers, proper entities), and normalized similarity scoring.
  - Page-by-page (PDF) and slide-by-slide (PPTX) comparison navigation when page/slide boundaries are preserved.
  - Interactive side-by-side red/green/amber highlighting, change filters, Prev/Next change navigation, and downloadable `.txt` reports.

- **Engine B – Universal Code Comparison Studio (`/code`)**
  - Dual **Monaco Editor** panels with syntax highlighting, line numbers, file upload with automatic language detection, swap editors, and sample code selector.
  - Language-independent line-level and character-level diffing (`diffLines` + `diffChars`) preserving indentation and whitespace.
  - Side-by-side and Unified Diff views, change filters, Prev/Next navigation, `.diff` patch download, and `.txt` report export.
  - Reports textual and structural differences only (never executes user code or claims runtime bug detection).

## Supported Document Formats

- PDF (`.pdf`, including scanned PDF OCR fallback)
- Microsoft Word (`.docx`)
- Microsoft PowerPoint (`.pptx`, slide-by-slide)
- Plain Text & Markdown (`.txt`, `.md`, `.markdown`, `.csv`, `.log`)
- Images via OCR (`.png`, `.jpg`, `.jpeg`, `.webp`, `.bmp`)

## Supported Programming Languages (22+)

Python, JavaScript, TypeScript, Java, C, C++, C#, HTML, CSS, PHP, Go, Rust, Ruby, Kotlin, Swift, SQL, R, Shell / Bash, JSON, XML, YAML, Markdown.

## Local Development

```bash
npm install
npm run dev
```

Run automated tests:

```bash
npm test
```

Build for production:

```bash
npm run build
```

## Netlify Deployment

The repository includes `netlify.toml` configured for Vite + React Router SPA redirects and Netlify Functions:

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Connect the repository in Netlify.
3. Netlify automatically uses:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Functions directory:** `netlify/functions`
4. Optional: Set `VITE_SEMANTIC_API_URL` in Netlify environment variables if you connect an external Sentence Transformer microservice.

## Known Limitations

- **Semantic Comparison:** Without an external Sentence Transformer service configured via `VITE_SEMANTIC_API_URL`, DiffSense AI clearly reports that semantic analysis is unavailable and relies on exact NLP textual comparison.
- **DOCX Page Numbers:** `.docx` files are flow-based and do not store fixed page boundaries; DiffSense AI preserves paragraph structure instead of fabricating page numbers.
- **OCR Accuracy:** Client-side Tesseract.js OCR quality depends on image resolution, lighting, and contrast.
