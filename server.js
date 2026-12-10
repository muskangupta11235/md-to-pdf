const express = require('express');
const PDFDocument = require('pdfkit');
const path = require('path');

const app = express();
const PORT = 3000;

// Allow the server to read JSON sent from the frontend
app.use(express.json({ limit: '1mb' }));

// Serve the frontend files from the "public" folder
app.use(express.static(path.join(__dirname, 'public')));

// Writes one line of text, supporting **bold** words
function writeInline(doc, text, size, options = {}) {
  const parts = text.split(/(\*\*[^*]+\*\*)/).filter((p) => p.length > 0);
  parts.forEach((part, i) => {
    const isBold = part.startsWith('**') && part.endsWith('**') && part.length > 4;
    const clean = (isBold ? part.slice(2, -2) : part)
      .replace(/`/g, '')
      .replace(/\*([^*]+)\*/g, '$1');
    doc
      .font(isBold ? 'Helvetica-Bold' : 'Helvetica')
      .fontSize(size)
      .text(clean, { ...options, continued: i < parts.length - 1 });
  });
}

// The export endpoint
app.post('/api/export', (req, res) => {
  const markdown = req.body.markdown;

  // Basic validation
  if (typeof markdown !== 'string' || markdown.trim() === '') {
    return res.status(400).json({ error: 'Markdown content is required.' });
  }

  // Headers so the browser downloads the file instead of trying to display it
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="export.pdf"');

  const doc = new PDFDocument({ margin: 50 });

  // Stream the PDF directly to the browser (no file saved on the server)
  doc.pipe(res);

  const lines = markdown.split('\n');

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (line === '') {
      doc.moveDown(0.5);
    } else if (line.startsWith('### ')) {
      doc.font('Helvetica-Bold').fontSize(13).text(line.slice(4)).moveDown(0.3);
    } else if (line.startsWith('## ')) {
      doc.font('Helvetica-Bold').fontSize(16).text(line.slice(3)).moveDown(0.3);
    } else if (line.startsWith('# ')) {
      doc.font('Helvetica-Bold').fontSize(22).text(line.slice(2)).moveDown(0.4);
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      writeInline(doc, '•  ' + line.slice(2), 11, { indent: 15 });
      doc.moveDown(0.2);
    } else if (line === '---') {
      const y = doc.y + 5;
      doc.moveTo(50, y).lineTo(doc.page.width - 50, y).stroke('#999999');
      doc.moveDown(1);
    } else {
      writeInline(doc, line, 11);
      doc.moveDown(0.3);
    }
  }

  doc.end(); // finishes the PDF and closes the response
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});