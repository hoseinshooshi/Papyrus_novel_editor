import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Header, Footer, PageNumber } from 'docx';
import jsPDF from 'jspdf';
import JSZip from 'jszip';
import { NovelProject, NovelChapter } from '../types/novel';

// Clean HTML tags into text paragraphs
function htmlToParagraphs(html: string): string[] {
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  const pTags = tempDiv.querySelectorAll('p, h1, h2, h3, div');
  if (pTags.length > 0) {
    const list: string[] = [];
    pTags.forEach(p => {
      const text = p.textContent?.trim();
      if (text) list.push(text);
    });
    return list.length ? list : [tempDiv.textContent || ''];
  }
  return (tempDiv.textContent || '').split('\n').filter(s => s.trim().length > 0);
}

// 1. Export as DOCX (Microsoft Word)
export async function exportToDocx(novel: NovelProject): Promise<Blob> {
  const sectionsChildren: any[] = [];

  // Book Title Page
  sectionsChildren.push(
    new Paragraph({
      text: novel.title,
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { before: 2400, after: 300 }
    }),
    new Paragraph({
      text: novel.subtitle || '',
      alignment: AlignmentType.CENTER,
      spacing: { after: 1200 }
    }),
    new Paragraph({
      text: `By ${novel.author}`,
      alignment: AlignmentType.CENTER,
      spacing: { after: 2400 }
    }),
    new Paragraph({
      text: `${novel.genre || 'Novel'} • ${novel.language === 'fa' ? 'Farsi Edition' : 'English Edition'}`,
      alignment: AlignmentType.CENTER,
      spacing: { after: 1200 }
    }),
    new Paragraph({
      pageBreakBefore: true,
      text: ''
    })
  );

  // Each Chapter
  novel.chapters.forEach((chapter, index) => {
    // Chapter Title
    sectionsChildren.push(
      new Paragraph({
        text: chapter.title || `Chapter ${index + 1}`,
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
        spacing: { before: 1800, after: 800 }
      })
    );

    // Chapter synopsis / subtitle if any
    if (chapter.synopsis) {
      sectionsChildren.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `[Note: ${chapter.synopsis}]`,
              italics: true,
              color: '7D6B56'
            })
          ],
          alignment: AlignmentType.CENTER,
          spacing: { after: 600 }
        })
      );
    }

    // Paragraphs
    const paras = htmlToParagraphs(chapter.content);
    paras.forEach((pText) => {
      sectionsChildren.push(
        new Paragraph({
          text: pText,
          spacing: { line: 360, after: 200 },
          indent: novel.paragraphIndent ? { firstLine: 400 } : undefined
        })
      );
    });

    // Page break after chapter except last
    if (index < novel.chapters.length - 1) {
      sectionsChildren.push(
        new Paragraph({
          pageBreakBefore: true,
          text: ''
        })
      );
    }
  });

  const doc = new Document({
    title: novel.title,
    creator: novel.author,
    description: novel.logline,
    sections: [
      {
        properties: {
          page: {
            pageNumbers: {
              start: 1,
              formatType: 'decimal'
            }
          }
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                text: `${novel.title} — ${novel.author}`,
                alignment: AlignmentType.RIGHT
              })
            ]
          })
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    children: [PageNumber.CURRENT]
                  })
                ]
              })
            ]
          })
        },
        children: sectionsChildren
      }
    ]
  });

  return await Packer.toBlob(doc);
}

// 2. Export as PDF with elegant book layout
export async function exportToPdf(novel: NovelProject): Promise<Blob> {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4'
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 54; // 0.75 inch
  const usableWidth = pageWidth - margin * 2;

  // Title Page
  pdf.setFillColor(245, 241, 230); // Cream antique background
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');

  // Decorative border
  pdf.setDrawColor(166, 124, 82);
  pdf.setLineWidth(1.5);
  pdf.rect(margin - 10, margin - 10, usableWidth + 20, pageHeight - margin * 2 + 20);

  // Title
  pdf.setTextColor(74, 63, 53);
  pdf.setFont('times', 'bold');
  pdf.setFontSize(28);
  pdf.text(novel.title, pageWidth / 2, pageHeight * 0.35, { align: 'center', maxWidth: usableWidth - 40 });

  if (novel.subtitle) {
    pdf.setFont('times', 'italic');
    pdf.setFontSize(16);
    pdf.setTextColor(125, 107, 86);
    pdf.text(novel.subtitle, pageWidth / 2, pageHeight * 0.42, { align: 'center', maxWidth: usableWidth - 40 });
  }

  // Author
  pdf.setFont('times', 'normal');
  pdf.setFontSize(18);
  pdf.setTextColor(74, 63, 53);
  pdf.text(`By ${novel.author}`, pageWidth / 2, pageHeight * 0.58, { align: 'center' });

  // Details
  pdf.setFontSize(11);
  pdf.setTextColor(141, 110, 76);
  pdf.text(`${novel.genre} • Novelist Studio Edition`, pageWidth / 2, pageHeight * 0.85, { align: 'center' });

  let pageNumber = 1;

  // Render Chapters
  for (let i = 0; i < novel.chapters.length; i++) {
    const chap = novel.chapters[i];
    pdf.addPage();
    pageNumber++;

    // Cream background for pages
    pdf.setFillColor(255, 252, 245);
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');

    // Header
    pdf.setFont('times', 'italic');
    pdf.setFontSize(9);
    pdf.setTextColor(166, 124, 82);
    pdf.text(novel.title.toUpperCase(), pageWidth / 2, 35, { align: 'center' });
    pdf.setDrawColor(219, 208, 186);
    pdf.setLineWidth(0.5);
    pdf.line(margin, 42, pageWidth - margin, 42);

    // Chapter Title
    let cursorY = 90;
    pdf.setFont('times', 'bold');
    pdf.setFontSize(20);
    pdf.setTextColor(74, 63, 53);
    pdf.text(chap.title, pageWidth / 2, cursorY, { align: 'center' });
    cursorY += 28;

    // Small divider
    pdf.setDrawColor(166, 124, 82);
    pdf.line(pageWidth / 2 - 30, cursorY, pageWidth / 2 + 30, cursorY);
    cursorY += 25;

    // Content paragraphs
    const paragraphs = htmlToParagraphs(chap.content);
    pdf.setFont('times', 'normal');
    pdf.setFontSize(novel.fontSize ? Math.min(novel.fontSize, 13) : 12);
    pdf.setTextColor(40, 32, 26);

    for (const p of paragraphs) {
      const indent = novel.paragraphIndent ? '     ' : '';
      const lines = pdf.splitTextToSize(indent + p, usableWidth);
      const textBlockHeight = lines.length * 17;

      if (cursorY + textBlockHeight > pageHeight - margin) {
        // Page footer for previous page
        if (novel.pageNumbering) {
          pdf.setFont('times', 'normal');
          pdf.setFontSize(10);
          pdf.setTextColor(125, 107, 86);
          pdf.text(`${pageNumber}`, pageWidth / 2, pageHeight - 30, { align: 'center' });
        }

        pdf.addPage();
        pageNumber++;
        pdf.setFillColor(255, 252, 245);
        pdf.rect(0, 0, pageWidth, pageHeight, 'F');

        // Header on continued page
        pdf.setFont('times', 'italic');
        pdf.setFontSize(9);
        pdf.setTextColor(166, 124, 82);
        pdf.text(chap.title, pageWidth / 2, 35, { align: 'center' });
        pdf.setDrawColor(219, 208, 186);
        pdf.line(margin, 42, pageWidth - margin, 42);
        cursorY = 70;
      }

      pdf.setFont('times', 'normal');
      pdf.setFontSize(novel.fontSize ? Math.min(novel.fontSize, 13) : 12);
      pdf.setTextColor(40, 32, 26);
      pdf.text(lines, margin, cursorY);
      cursorY += textBlockHeight + 10;
    }

    // Page footer
    if (novel.pageNumbering) {
      pdf.setFont('times', 'normal');
      pdf.setFontSize(10);
      pdf.setTextColor(125, 107, 86);
      pdf.text(`${pageNumber}`, pageWidth / 2, pageHeight - 30, { align: 'center' });
    }
  }

  return pdf.output('blob');
}

// 3. Export as EPUB (Zip archive with standard EPUB 3 structure)
export async function exportToEpub(novel: NovelProject): Promise<Blob> {
  const zip = new JSZip();

  // EPUB standard files
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });

  // META-INF
  zip.file(
    'META-INF/container.xml',
    `<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`
  );

  // OEBPS/style.css
  zip.file(
    'OEBPS/style.css',
    `body {
  font-family: serif;
  margin: 5%;
  line-height: 1.8;
  color: #333333;
}
h1 {
  text-align: center;
  margin-top: 2em;
  margin-bottom: 1.5em;
  font-size: 1.8em;
}
h2 {
  text-align: center;
  color: #777;
}
p {
  text-indent: 1.5em;
  margin: 0;
  padding: 0;
}
p.first {
  text-indent: 0;
}
.cover-title {
  font-size: 2.2em;
  text-align: center;
  margin-top: 30%;
}
.cover-author {
  font-size: 1.4em;
  text-align: center;
  margin-top: 2em;
}`
  );

  // Title Page XHTML
  zip.file(
    'OEBPS/title.xhtml',
    `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <title>${escapeXml(novel.title)}</title>
  <link rel="stylesheet" type="text/css" href="style.css"/>
</head>
<body>
  <div class="cover-title">${escapeXml(novel.title)}</div>
  <h2>${escapeXml(novel.subtitle || '')}</h2>
  <div class="cover-author">By ${escapeXml(novel.author)}</div>
</body>
</html>`
  );

  // Each Chapter XHTML
  novel.chapters.forEach((chap, idx) => {
    const paras = htmlToParagraphs(chap.content);
    const paraHtml = paras.map((p, pIdx) => `<p class="${pIdx === 0 ? 'first' : ''}">${escapeXml(p)}</p>`).join('\n');

    zip.file(
      `OEBPS/chapter_${idx + 1}.xhtml`,
      `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" ${novel.language === 'fa' ? 'dir="rtl" lang="fa"' : 'lang="en"'}>
<head>
  <title>${escapeXml(chap.title)}</title>
  <link rel="stylesheet" type="text/css" href="style.css"/>
</head>
<body>
  <h1>${escapeXml(chap.title)}</h1>
  ${paraHtml}
</body>
</html>`
    );
  });

  // Package Manifest (content.opf)
  const manifestItems = [
    `<item id="style" href="style.css" media-type="text/css"/>`,
    `<item id="title" href="title.xhtml" media-type="application/xhtml+xml"/>`,
    ...novel.chapters.map((_, idx) => `<item id="chap_${idx + 1}" href="chapter_${idx + 1}.xhtml" media-type="application/xhtml+xml"/>`)
  ].join('\n    ');

  const spineRefs = [
    `<itemref idref="title"/>`,
    ...novel.chapters.map((_, idx) => `<itemref idref="chap_${idx + 1}"/>`)
  ].join('\n    ');

  zip.file(
    'OEBPS/content.opf',
    `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="pub-id">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>${escapeXml(novel.title)}</dc:title>
    <dc:creator>${escapeXml(novel.author)}</dc:creator>
    <dc:language>${novel.language}</dc:language>
    <dc:identifier id="pub-id">urn:uuid:${novel.id}</dc:identifier>
    <meta property="dcterms:modified">${new Date().toISOString().replace(/\.[0-9]+Z/, 'Z')}</meta>
  </metadata>
  <manifest>
    ${manifestItems}
  </manifest>
  <spine>
    ${spineRefs}
  </spine>
</package>`
  );

  return await zip.generateAsync({ type: 'blob', mimeType: 'application/epub+zip' });
}

// 4. Kindle Format (MOBI/Kindle-ready package / HTML Book Package)
export async function exportToKindle(novel: NovelProject): Promise<Blob> {
  // Kindle (Amazon KDP) natively accepts .EPUB, .DOCX, or zipped HTML book bundles.
  // We produce a dedicated Kindle-optimized EPUB package (Amazon's recommended format for modern Kindle devices)
  return await exportToEpub(novel);
}

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

// Helper to trigger browser download
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
