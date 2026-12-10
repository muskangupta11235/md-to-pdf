# Markdown to PDF Exporter

A live Markdown editor with an HTML preview. Click **Export PDF** and the backend generates a PDF in memory and sends it to the browser as a download.

**Author:** Muskan Gupta | Section CS-16 | Roll No. 25051707

## Features

- Live editor on the left, styled HTML preview on the right
- Export button sends the Markdown to the server with a `POST` request
- Server builds the PDF in memory with PDFKit (no temporary files saved on disk)
- Correct download headers so the browser saves the file instead of displaying it
- Supports headings (`#`, `##`, `###`), bullet lists, **bold** text and `---` divider lines
- Input validation: returns `400` if the Markdown is empty

## Tech Stack

| Part | Technology |
|------|------------|
| Frontend | HTML, CSS, JavaScript, [marked](https://marked.js.org/) (for the preview) |
| Backend | Node.js, Express |
| PDF generation | PDFKit |

## Project Structure

```
md-to-pdf/
├── server.js          # Express server and PDF generation
├── package.json
├── package-lock.json
├── README.md
└── public/
    └── index.html     # Editor, preview and export button
```

## How to Run

1. Install [Node.js](https://nodejs.org) (LTS version).
2. Clone or download this repository and open a terminal in the project folder.
3. Install dependencies:
   ```
   npm install
   ```
4. Start the server:
   ```
   node server.js
   ```
5. Open http://localhost:3000 in your browser.

## API

### `POST /api/export`

Request body (JSON):

```json
{ "markdown": "# Hello\n- item one\n- **bold item**" }
```

Response:

- `200 OK` with the PDF as binary data
- `Content-Type: application/pdf`
- `Content-Disposition: attachment; filename="export.pdf"`
- `400 Bad Request` with `{ "error": "Markdown content is required." }` if the body is empty

## How It Works

1. The frontend sends the Markdown text as JSON to `/api/export`.
2. The backend reads it line by line and writes headings, bullets and bold text into a PDFKit document.
3. The PDF is streamed straight to the response with `doc.pipe(res)`, so nothing is written to the server's disk.
4. The browser receives the binary data, turns it into a `Blob`, and triggers the download.
