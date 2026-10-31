import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Header, Footer, PageNumber, BorderStyle } from 'docx';
import jsPDF from 'jspdf';
import JSZip from 'jszip';
import { NovelProject, NovelChapter } from '../types/novel';

// Clean and convert rich HTML into semantic, well-formed XHTML for EPUB / Kindle
export function cleanHtmlToXhtml(html: string, isRtl: boolean = false): string {
  if (!html || !html.trim()) return '';

  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${html}</div>`, 'text/html');
  const root = doc.body.firstElementChild || doc.body;

  function processNode(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      return escapeXml(node.nodeValue || '');
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return '';

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const childrenHtml = Array.from(el.childNodes).map(processNode).join('');

    switch (tag) {
      case 'p': {
        const isNoIndent = el.classList.contains('no-indent') || el.style.textIndent === '0px' || el.style.textIndent === '0';
        const alignStyle = el.style.textAlign ? ` style="text-align: ${el.style.textAlign};"` : '';
        const cls = isNoIndent ? ' class="no-indent"' : '';
        return `<p${cls}${alignStyle}>${childrenHtml || '&#160;'}</p>`;
      }
      case 'h1':
      case 'h2':
      case 'h3':
      case 'h4':
      case 'h5':
      case 'h6': {
        // Detect scene break ornaments like ~ * ~
        const textContent = el.textContent?.trim() || '';
        if (textContent === '~ * ~' || textContent === '***' || textContent === '* * *' || textContent === '• • •') {
          return `<div class="scene-break">${escapeXml(textContent)}</div>`;
        }
        return `<${tag} class="subheading">${childrenHtml}</${tag}>`;
      }
      case 'b':
      case 'strong':
        return `<strong>${childrenHtml}</strong>`;
      case 'i':
      case 'em':
        return `<em>${childrenHtml}</em>`;
      case 'u':
        return `<span style="text-decoration: underline;">${childrenHtml}</span>`;
      case 's':
      case 'strike':
      case 'del':
        return `<span style="text-decoration: line-through;">${childrenHtml}</span>`;
      case 'sub':
        return `<sub>${childrenHtml}</sub>`;
      case 'sup':
        return `<sup>${childrenHtml}</sup>`;
      case 'mark':
        return `<mark>${childrenHtml}</mark>`;
      case 'ul':
        return `<ul>${childrenHtml}</ul>`;
      case 'ol':
        return `<ol>${childrenHtml}</ol>`;
      case 'li':
        return `<li>${childrenHtml}</li>`;
      case 'blockquote': {
        const isCallout = el.classList.contains('callout-box') || el.classList.contains('framed-box');
        const cls = isCallout ? 'callout-box' : 'blockquote';
        return `<blockquote class="${cls}">${childrenHtml}</blockquote>`;
      }
      case 'div': {
        // Check special Papyrus classes: callout-box, framed-box, pull-quote, no-indent
        if (el.classList.contains('callout-box')) {
          return `<div class="callout-box">${childrenHtml}</div>`;
        }
        if (el.classList.contains('framed-box')) {
          return `<div class="framed-box">${childrenHtml}</div>`;
        }
        if (el.classList.contains('pull-quote')) {
          return `<div class="pull-quote">${childrenHtml}</div>`;
        }
        if (el.classList.contains('no-indent')) {
          return `<div class="no-indent">${childrenHtml}</div>`;
        }
        // If div has custom background style
        if (el.style.backgroundColor) {
          return `<div style="background-color: ${el.style.backgroundColor}; padding: 0.75em 1em; border-radius: 4px; margin: 1em 0;">${childrenHtml}</div>`;
        }
        // General div wrapper -> wrap in p or pass through
        if (childrenHtml.trim()) {
          return `<p class="no-indent">${childrenHtml}</p>`;
        }
        return '';
      }
      case 'span': {
        const styles: string[] = [];
        if (el.style.color) styles.push(`color: ${el.style.color}`);
        if (el.style.backgroundColor) styles.push(`background-color: ${el.style.backgroundColor}`);
        if (el.style.fontSize) styles.push(`font-size: ${el.style.fontSize}`);
        if (el.style.fontFamily) styles.push(`font-family: ${el.style.fontFamily}`);
        const styleAttr = styles.length ? ` style="${styles.join('; ')}"` : '';
        return `<span${styleAttr}>${childrenHtml}</span>`;
      }
      case 'br':
        return '<br/>';
      case 'hr':
        return '<hr class="scene-divider"/>';
      default:
        return childrenHtml;
    }
  }

  return Array.from(root.childNodes).map(processNode).join('\n');
}

// Convert rich HTML into structured text paragraphs with metadata for PDF & DOCX
export interface StructuredParagraph {
  text: string;
  isHeading?: boolean;
  headingLevel?: number;
  isSceneBreak?: boolean;
  isCallout?: boolean;
  isQuote?: boolean;
  runs: {
    text: string;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    strike?: boolean;
    color?: string;
  }[];
}

export function parseHtmlToStructuredParagraphs(html: string): StructuredParagraph[] {
  if (!html || !html.trim()) return [];

  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${html}</div>`, 'text/html');
  const root = doc.body.firstElementChild || doc.body;

  const result: StructuredParagraph[] = [];

  function extractRuns(node: Node, currentStyles: { bold?: boolean; italic?: boolean; underline?: boolean; strike?: boolean; color?: string } = {}): { text: string; bold?: boolean; italic?: boolean; underline?: boolean; strike?: boolean; color?: string }[] {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.nodeValue || '';
      if (!text) return [];
      return [{ text, ...currentStyles }];
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return [];

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const nextStyles = { ...currentStyles };

    if (tag === 'b' || tag === 'strong') nextStyles.bold = true;
    if (tag === 'i' || tag === 'em') nextStyles.italic = true;
    if (tag === 'u') nextStyles.underline = true;
    if (tag === 's' || tag === 'del' || tag === 'strike') nextStyles.strike = true;
    if (el.style.color) {
      // Clean hex color
      nextStyles.color = el.style.color.replace('#', '').toUpperCase();
    }

    const runs: any[] = [];
    Array.from(el.childNodes).forEach(child => {
      runs.push(...extractRuns(child, nextStyles));
    });

    return runs;
  }

  // Iterate top-level block elements
  const blockElements = root.querySelectorAll('p, h1, h2, h3, h4, blockquote, div, ul, ol, li');

  if (blockElements.length > 0) {
    blockElements.forEach(el => {
      // Avoid double-processing children of already processed blocks
      if (el.parentElement && el.parentElement !== root && ['P', 'BLOCKQUOTE', 'LI'].includes(el.parentElement.tagName)) {
        return;
      }

      const text = el.textContent?.trim() || '';
      if (!text) return;

      const tag = el.tagName.toLowerCase();
      const isSceneBreak = text === '~ * ~' || text === '***' || text === '* * *' || text === '• • •';
      const isHeading = tag.startsWith('h');
      const isCallout = el.classList.contains('callout-box') || el.classList.contains('framed-box');
      const isQuote = tag === 'blockquote' || el.classList.contains('pull-quote');

      const runs = extractRuns(el);

      result.push({
        text,
        isHeading,
        headingLevel: isHeading ? parseInt(tag.charAt(1), 10) || 2 : undefined,
        isSceneBreak,
        isCallout,
        isQuote,
        runs: runs.length ? runs : [{ text }]
      });
    });
  } else {
    const rawText = root.textContent?.trim() || '';
    if (rawText) {
      rawText.split('\n').filter(Boolean).forEach(line => {
        result.push({
          text: line,
          runs: [{ text: line }]
        });
      });
    }
  }

  return result;
}

// 1. Export as DOCX (Microsoft Word) with rich runs, chapter headers & metadata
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
      text: `${novel.genre || 'Novel'} • ${novel.language === 'fa' ? 'Farsi Edition (نسخه فارسی)' : 'English Edition'} • Papyrus Studio`,
      alignment: AlignmentType.CENTER,
      spacing: { after: 1200 }
    }),
    new Paragraph({
      pageBreakBefore: true,
      text: ''
    })
  );

  // Each Chapter with structured formatting
  novel.chapters.forEach((chapter, index) => {
    // Chapter Title Heading
    sectionsChildren.push(
      new Paragraph({
        text: chapter.title || `Chapter ${index + 1}`,
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
        spacing: { before: 1800, after: 600 }
      })
    );

    // Chapter synopsis / note
    if (chapter.synopsis) {
      sectionsChildren.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `[${chapter.synopsis}]`,
              italics: true,
              color: '7D6B56'
            })
          ],
          alignment: AlignmentType.CENTER,
          spacing: { after: 800 }
        })
      );
    }

    // Paragraphs with rich runs (bold, italic, underline, color)
    const structuredParas = parseHtmlToStructuredParagraphs(chapter.content);

    if (structuredParas.length === 0) {
      sectionsChildren.push(
        new Paragraph({
          text: novel.language === 'fa' ? 'متن این فصل...' : 'Chapter content...',
          spacing: { after: 200 }
        })
      );
    } else {
      structuredParas.forEach(sp => {
        if (sp.isSceneBreak) {
          sectionsChildren.push(
            new Paragraph({
              text: '~ * ~',
              alignment: AlignmentType.CENTER,
              spacing: { before: 400, after: 400 }
            })
          );
          return;
        }

        const textRuns = sp.runs.map(r => {
          return new TextRun({
            text: r.text,
            bold: r.bold,
            italics: r.italic,
            underline: r.underline ? {} : undefined,
            strike: r.strike,
            color: r.color || (novel.language === 'fa' ? '2D2621' : '333333')
          });
        });

        sectionsChildren.push(
          new Paragraph({
            children: textRuns,
            spacing: { line: 360, after: 200 },
            alignment: sp.isHeading ? AlignmentType.CENTER : AlignmentType.BOTH,
            indent: novel.paragraphIndent && !sp.isHeading && !sp.isCallout ? { firstLine: 400 } : undefined
          })
        );
      });
    }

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
                text: `${novel.title} — ${novel.author} (Papyrus)`,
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
                children: [new TextRun({ children: [PageNumber.CURRENT] })]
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

// 2. Export as PDF with elegant book typesetting & cover page
export async function exportToPdf(novel: NovelProject): Promise<Blob> {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a5' // Classic book digest trim size (420 x 595 pt)
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 45;
  const usableWidth = pageWidth - margin * 2;

  // Title Page / Cover
  pdf.setFillColor(245, 241, 230); // Warm Papyrus parchment
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');

  // Decorative double border
  pdf.setDrawColor(166, 124, 82);
  pdf.setLineWidth(1.5);
  pdf.rect(margin - 10, margin - 10, usableWidth + 20, pageHeight - margin * 2 + 20);
  pdf.setLineWidth(0.5);
  pdf.rect(margin - 6, margin - 6, usableWidth + 12, pageHeight - margin * 2 + 12);

  // Title & Author
  pdf.setTextColor(74, 63, 53);
  pdf.setFont('times', 'bold');
  pdf.setFontSize(26);
  pdf.text(novel.title, pageWidth / 2, pageHeight * 0.35, { align: 'center', maxWidth: usableWidth - 30 });

  if (novel.subtitle) {
    pdf.setFont('times', 'italic');
    pdf.setFontSize(14);
    pdf.setTextColor(125, 107, 86);
    pdf.text(novel.subtitle, pageWidth / 2, pageHeight * 0.43, { align: 'center', maxWidth: usableWidth - 30 });
  }

  // Publisher emblem / mark
  pdf.setFont('times', 'normal');
  pdf.setFontSize(16);
  pdf.setTextColor(74, 63, 53);
  pdf.text(`By ${novel.author}`, pageWidth / 2, pageHeight * 0.58, { align: 'center' });

  pdf.setFontSize(10);
  pdf.setTextColor(166, 124, 82);
  pdf.text(`PAPYRUS NOVELIST STUDIO`, pageWidth / 2, pageHeight * 0.85, { align: 'center' });
  pdf.setFontSize(9);
  pdf.setTextColor(141, 110, 76);
  pdf.text(`${novel.genre} • ${novel.language === 'fa' ? 'Farsi Edition' : 'First Edition'}`, pageWidth / 2, pageHeight * 0.88, { align: 'center' });

  let pageNumber = 1;

  // Render Chapters
  for (let i = 0; i < novel.chapters.length; i++) {
    const chap = novel.chapters[i];
    pdf.addPage();
    pageNumber++;

    // Book page background
    pdf.setFillColor(255, 252, 245);
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');

    // Header
    pdf.setFont('times', 'italic');
    pdf.setFontSize(8);
    pdf.setTextColor(166, 124, 82);
    pdf.text(novel.title.toUpperCase(), pageWidth / 2, 28, { align: 'center' });
    pdf.setDrawColor(219, 208, 186);
    pdf.setLineWidth(0.5);
    pdf.line(margin, 34, pageWidth - margin, 34);

    // Chapter Title
    let cursorY = 75;
    pdf.setFont('times', 'bold');
    pdf.setFontSize(18);
    pdf.setTextColor(74, 63, 53);
    pdf.text(chap.title, pageWidth / 2, cursorY, { align: 'center' });
    cursorY += 20;

    // Small divider
    pdf.setDrawColor(166, 124, 82);
    pdf.line(pageWidth / 2 - 25, cursorY, pageWidth / 2 + 25, cursorY);
    cursorY += 22;

    const structuredParas = parseHtmlToStructuredParagraphs(chap.content);
    pdf.setFont('times', 'normal');
    pdf.setFontSize(11);
    pdf.setTextColor(45, 38, 33);

    for (const sp of structuredParas) {
      if (sp.isSceneBreak) {
        cursorY += 10;
        pdf.setFont('times', 'italic');
        pdf.text('~ * ~', pageWidth / 2, cursorY, { align: 'center' });
        cursorY += 20;
        continue;
      }

      const indent = novel.paragraphIndent && !sp.isHeading && !sp.isCallout ? '      ' : '';
      const lines = pdf.splitTextToSize(indent + sp.text, usableWidth);
      const textBlockHeight = lines.length * 15;

      if (cursorY + textBlockHeight > pageHeight - margin - 20) {
        // Footer on continued page
        if (novel.pageNumbering) {
          pdf.setFont('times', 'normal');
          pdf.setFontSize(9);
          pdf.setTextColor(125, 107, 86);
          pdf.text(`— ${pageNumber} —`, pageWidth / 2, pageHeight - 20, { align: 'center' });
        }

        pdf.addPage();
        pageNumber++;
        pdf.setFillColor(255, 252, 245);
        pdf.rect(0, 0, pageWidth, pageHeight, 'F');

        // Header on new page
        pdf.setFont('times', 'italic');
        pdf.setFontSize(8);
        pdf.setTextColor(166, 124, 82);
        pdf.text(chap.title, pageWidth / 2, 28, { align: 'center' });
        pdf.setDrawColor(219, 208, 186);
        pdf.line(margin, 34, pageWidth - margin, 34);
        cursorY = 55;
      }

      pdf.setFont('times', sp.isHeading ? 'bold' : 'normal');
      pdf.setFontSize(sp.isHeading ? 13 : 11);
      pdf.setTextColor(45, 38, 33);
      pdf.text(lines, margin, cursorY);
      cursorY += textBlockHeight + 10;
    }

    // Page footer
    if (novel.pageNumbering) {
      pdf.setFont('times', 'normal');
      pdf.setFontSize(9);
      pdf.setTextColor(125, 107, 86);
      pdf.text(`— ${pageNumber} —`, pageWidth / 2, pageHeight - 20, { align: 'center' });
    }
  }

  return pdf.output('blob');
}

// 3. Export as EPUB 3 (Standard e-book package for Apple Books, Kobo, Google Play, Thorium, Calibre)
export async function exportToEpub(novel: NovelProject): Promise<Blob> {
  const zip = new JSZip();
  const isRtl = novel.language === 'fa';

  // 1. mimetype (MUST be first file, uncompressed STORE)
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });

  // 2. META-INF/container.xml
  zip.file(
    'META-INF/container.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`
  );

  // 3. Embed Cover Image if uploaded
  let hasCoverImage = false;
  let coverFilename = 'cover.jpg';
  let coverMimeType = 'image/jpeg';

  if (novel.coverImage && novel.coverImage.startsWith('data:image/')) {
    try {
      const match = novel.coverImage.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (match) {
        coverMimeType = match[1];
        const ext = coverMimeType.includes('png') ? 'png' : 'jpg';
        coverFilename = `cover.${ext}`;
        const base64Data = match[2];
        zip.file(`OEBPS/images/${coverFilename}`, base64Data, { base64: true });
        hasCoverImage = true;
      }
    } catch (e) {
      console.warn('Cover image packaging error:', e);
    }
  }

  // 4. Embed Custom Uploaded Fonts (.ttf, .otf) into EPUB
  const embeddedFonts: { id: string; href: string; name: string; mediaType: string }[] = [];
  let fontFaceCss = '';

  (novel.customFonts || []).forEach((f, idx) => {
    if (f.fileData && f.fileData.startsWith('data:')) {
      try {
        const match = f.fileData.match(/^data:([^;]+);base64,(.+)$/);
        if (match) {
          const rawMime = match[1];
          const base64Data = match[2];
          const ext = f.format === 'opentype' ? 'otf' : 'ttf';
          const fontMime = ext === 'otf' ? 'font/otf' : 'font/ttf';
          const safeFontFile = `font_${idx + 1}.${ext}`;
          const cleanFamily = f.fontFamily.replace(/['",]/g, '').trim().split(' ')[0];

          zip.file(`OEBPS/fonts/${safeFontFile}`, base64Data, { base64: true });

          embeddedFonts.push({
            id: `font_${idx + 1}`,
            href: `fonts/${safeFontFile}`,
            name: cleanFamily,
            mediaType: fontMime
          });

          fontFaceCss += `
@font-face {
  font-family: '${cleanFamily}';
  src: url('fonts/${safeFontFile}');
  font-weight: normal;
  font-style: normal;
}
`;
        }
      } catch (e) {
        console.warn('Font embedding error:', e);
      }
    }
  });

  // 5. OEBPS/style.css with responsive typography, book ornaments, and RTL rules
  zip.file(
    'OEBPS/style.css',
    `/* Papyrus Novelist Studio EPUB Stylesheet */
${fontFaceCss}

body {
  font-family: ${novel.activeFont || 'serif'};
  margin: 5% 6%;
  line-height: ${novel.lineSpacing || 1.8};
  color: #2c251d;
  background-color: #ffffff;
  text-rendering: optimizeLegibility;
  -webkit-hyphens: auto;
  hyphens: auto;
  ${isRtl ? 'direction: rtl; text-align: right;' : 'direction: ltr; text-align: left;'}
}

h1.chapter-title {
  text-align: center;
  font-size: 1.85em;
  font-weight: bold;
  margin-top: 2.5em;
  margin-bottom: 0.8em;
  color: #4a3f35;
  page-break-before: always;
  break-before: page;
}

h2.chapter-order {
  text-align: center;
  font-size: 0.9em;
  font-family: monospace;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: #a67c52;
  margin-bottom: 0.3em;
}

p {
  margin: 0;
  padding: 0;
  ${novel.paragraphIndent ? (isRtl ? 'text-indent: 1.8em;' : 'text-indent: 1.8em;') : 'margin-bottom: 0.85em;'}
}

p.first, p.no-indent {
  text-indent: 0 !important;
}

.scene-break {
  text-align: center;
  margin: 1.8em 0;
  font-style: italic;
  color: #a67c52;
  letter-spacing: 0.25em;
  font-size: 1.1em;
}

hr.scene-divider {
  border: 0;
  height: 1px;
  background: #dbd0ba;
  margin: 2em auto;
  width: 40%;
}

.callout-box, blockquote.callout-box {
  background-color: #fcf9f2;
  ${isRtl ? 'border-right: 4px solid #a67c52; padding: 0.8em 1.2em 0.8em 0.8em;' : 'border-left: 4px solid #a67c52; padding: 0.8em 0.8em 0.8em 1.2em;'}
  margin: 1.5em 0;
  border-radius: 4px;
}

.framed-box {
  border: 1px solid #dbd0ba;
  padding: 1em 1.2em;
  margin: 1.5em 0;
  border-radius: 4px;
  background-color: #fffcf5;
}

.pull-quote {
  border-top: 1px solid #dbd0ba;
  border-bottom: 1px solid #dbd0ba;
  padding: 1em 0;
  margin: 2em 0;
  font-style: italic;
  text-align: center;
  font-size: 1.15em;
  color: #4a3f35;
}

.title-page {
  text-align: center;
  margin-top: 25%;
  page-break-before: always;
}

.book-title {
  font-size: 2.4em;
  font-weight: bold;
  color: #4a3f35;
  margin-bottom: 0.2em;
}

.book-subtitle {
  font-size: 1.25em;
  font-style: italic;
  color: #7d6b56;
  margin-bottom: 2em;
}

.book-author {
  font-size: 1.4em;
  color: #4a3f35;
  margin-bottom: 3em;
}

.book-colophon {
  font-size: 0.85em;
  color: #a67c52;
  font-family: monospace;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

/* Kindle optimizations */
@media amzn-kf8 {
  body { margin: 4%; }
  p { text-indent: 1.5em; }
}
`
  );

  // 6. Cover Page XHTML (if cover image present)
  if (hasCoverImage) {
    zip.file(
      'OEBPS/cover.xhtml',
      `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
<head>
  <title>Cover</title>
  <style type="text/css">
    body { margin: 0; padding: 0; text-align: center; background-color: #2d2621; }
    img.cover-img { max-width: 100%; height: auto; max-height: 100vh; object-fit: contain; }
  </style>
</head>
<body>
  <div style="text-align: center;">
    <img src="images/${coverFilename}" alt="Book Cover" class="cover-img"/>
  </div>
</body>
</html>`
    );
  }

  // 7. Title Page XHTML
  zip.file(
    'OEBPS/title.xhtml',
    `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" ${isRtl ? 'dir="rtl" lang="fa" xml:lang="fa"' : 'lang="en" xml:lang="en"'}>
<head>
  <title>${escapeXml(novel.title)}</title>
  <link rel="stylesheet" type="text/css" href="style.css"/>
</head>
<body class="title-page">
  <div class="book-title">${escapeXml(novel.title)}</div>
  ${novel.subtitle ? `<div class="book-subtitle">${escapeXml(novel.subtitle)}</div>` : ''}
  <div class="book-author">${isRtl ? 'نویسنده: ' : 'By '}${escapeXml(novel.author)}</div>
  <div class="book-colophon">
    <p>Papyrus Novelist Edition</p>
    <p>${escapeXml(novel.genre || 'Novel')} • ${new Date().getFullYear()}</p>
  </div>
</body>
</html>`
  );

  // 8. Navigation Document (nav.xhtml) - EPUB 3 Table of Contents & Landmarks
  const tocListItems = novel.chapters
    .map(
      (chap, idx) =>
        `<li><a href="chapter_${idx + 1}.xhtml">${escapeXml(chap.title || `Chapter ${idx + 1}`)}</a></li>`
    )
    .join('\n      ');

  zip.file(
    'OEBPS/nav.xhtml',
    `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" ${isRtl ? 'dir="rtl" lang="fa" xml:lang="fa"' : 'lang="en" xml:lang="en"'}>
<head>
  <title>${isRtl ? 'فهرست مطالب' : 'Table of Contents'}</title>
  <link rel="stylesheet" type="text/css" href="style.css"/>
</head>
<body>
  <nav epub:type="toc" id="toc">
    <h1 class="chapter-title">${isRtl ? 'فهرست مطالب' : 'Table of Contents'}</h1>
    <ol>
      ${hasCoverImage ? `<li><a href="cover.xhtml">${isRtl ? 'جلد کتاب' : 'Cover'}</a></li>` : ''}
      <li><a href="title.xhtml">${isRtl ? 'صفحه عنوان' : 'Title Page'}</a></li>
      ${tocListItems}
    </ol>
  </nav>

  <nav epub:type="landmarks" id="landmarks" hidden="hidden">
    <h2>Landmarks</h2>
    <ol>
      ${hasCoverImage ? `<li><a epub:type="cover" href="cover.xhtml">Cover</a></li>` : ''}
      <li><a epub:type="toc" href="nav.xhtml">Table of Contents</a></li>
      <li><a epub:type="bodymatter" href="chapter_1.xhtml">Begin Reading</a></li>
    </ol>
  </nav>
</body>
</html>`
  );

  // 9. Legacy NCX Table of Contents (toc.ncx) for older e-readers & Kindle Paperwhites
  let playOrder = 1;
  const ncxNavPoints: string[] = [];

  if (hasCoverImage) {
    ncxNavPoints.push(`
    <navPoint id="navpoint-${playOrder}" playOrder="${playOrder++}">
      <navLabel><text>${isRtl ? 'جلد' : 'Cover'}</text></navLabel>
      <content src="cover.xhtml"/>
    </navPoint>`);
  }

  ncxNavPoints.push(`
    <navPoint id="navpoint-${playOrder}" playOrder="${playOrder++}">
      <navLabel><text>${isRtl ? 'صفحه عنوان' : 'Title Page'}</text></navLabel>
      <content src="title.xhtml"/>
    </navPoint>`);

  novel.chapters.forEach((chap, idx) => {
    ncxNavPoints.push(`
    <navPoint id="navpoint-${playOrder}" playOrder="${playOrder++}">
      <navLabel><text>${escapeXml(chap.title || `Chapter ${idx + 1}`)}</text></navLabel>
      <content src="chapter_${idx + 1}.xhtml"/>
    </navPoint>`);
  });

  zip.file(
    'OEBPS/toc.ncx',
    `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head>
    <meta name="dtb:uid" content="urn:uuid:${novel.id}"/>
    <meta name="dtb:depth" content="2"/>
    <meta name="dtb:totalPageCount" content="0"/>
    <meta name="dtb:maxPageNumber" content="0"/>
  </head>
  <docTitle>
    <text>${escapeXml(novel.title)}</text>
  </docTitle>
  <docAuthor>
    <text>${escapeXml(novel.author)}</text>
  </docAuthor>
  <navMap>
    ${ncxNavPoints.join('\n')}
  </navMap>
</ncx>`
  );

  // 10. Each Chapter XHTML Document with rich, compliant formatting
  novel.chapters.forEach((chap, idx) => {
    const xhtmlBody = cleanHtmlToXhtml(chap.content, isRtl);

    zip.file(
      `OEBPS/chapter_${idx + 1}.xhtml`,
      `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" ${isRtl ? 'dir="rtl" lang="fa" xml:lang="fa"' : 'lang="en" xml:lang="en"'}>
<head>
  <title>${escapeXml(chap.title || `Chapter ${idx + 1}`)}</title>
  <link rel="stylesheet" type="text/css" href="style.css"/>
</head>
<body>
  <section epub:type="chapter" role="doc-chapter">
    <h2 class="chapter-order">${isRtl ? `بخش ${idx + 1}` : `Chapter ${idx + 1}`}</h2>
    <h1 class="chapter-title">${escapeXml(chap.title || `Chapter ${idx + 1}`)}</h1>

    ${chap.synopsis ? `<p class="no-indent" style="font-style: italic; color: #7d6b56; text-align: center; margin-bottom: 1.5em;">${escapeXml(chap.synopsis)}</p>` : ''}

    <div class="chapter-content">
      ${xhtmlBody || `<p>${isRtl ? 'متن این فصل...' : 'Chapter text...'}</p>`}
    </div>
  </section>
</body>
</html>`
    );
  });

  // 11. Package Document (content.opf) Manifest & Spine
  const manifestItems: string[] = [
    `<item id="style" href="style.css" media-type="text/css"/>`,
    `<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>`,
    `<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>`,
    `<item id="title" href="title.xhtml" media-type="application/xhtml+xml"/>`
  ];

  if (hasCoverImage) {
    manifestItems.push(
      `<item id="cover-img" href="images/${coverFilename}" media-type="${coverMimeType}" properties="cover-image"/>`,
      `<item id="cover-page" href="cover.xhtml" media-type="application/xhtml+xml"/>`
    );
  }

  // Add embedded custom fonts to manifest
  embeddedFonts.forEach(ef => {
    manifestItems.push(`<item id="${ef.id}" href="${ef.href}" media-type="${ef.mediaType}"/>`);
  });

  // Add all chapters to manifest
  novel.chapters.forEach((_, idx) => {
    manifestItems.push(
      `<item id="chap_${idx + 1}" href="chapter_${idx + 1}.xhtml" media-type="application/xhtml+xml"/>`
    );
  });

  // Spine item references
  const spineItems: string[] = [];
  if (hasCoverImage) spineItems.push(`<itemref idref="cover-page"/>`);
  spineItems.push(`<itemref idref="title"/>`);
  spineItems.push(`<itemref idref="nav"/>`);
  novel.chapters.forEach((_, idx) => {
    spineItems.push(`<itemref idref="chap_${idx + 1}"/>`);
  });

  zip.file(
    'OEBPS/content.opf',
    `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="pub-id">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>${escapeXml(novel.title)}</dc:title>
    <dc:creator id="author">${escapeXml(novel.author)}</dc:creator>
    <dc:language>${novel.language || 'en'}</dc:language>
    <dc:identifier id="pub-id">urn:uuid:${novel.id}</dc:identifier>
    <dc:publisher>Papyrus Novelist Studio</dc:publisher>
    <dc:description>${escapeXml(novel.logline || novel.title)}</dc:description>
    <meta property="dcterms:modified">${new Date().toISOString().replace(/\.[0-9]+Z/, 'Z')}</meta>
    ${hasCoverImage ? `<meta name="cover" content="cover-img"/>` : ''}
  </metadata>
  <manifest>
    ${manifestItems.join('\n    ')}
  </manifest>
  <spine toc="ncx" ${isRtl ? 'page-progression-direction="rtl"' : 'page-progression-direction="ltr"'}>
    ${spineItems.join('\n    ')}
  </spine>
  <guide>
    ${hasCoverImage ? `<reference type="cover" title="Cover" href="cover.xhtml"/>` : ''}
    <reference type="toc" title="Table of Contents" href="nav.xhtml"/>
    <reference type="text" title="Beginning" href="chapter_1.xhtml"/>
  </guide>
</package>`
  );

  return await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/epub+zip',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 }
  });
}

// 4. Export as Amazon Kindle (KDP)-Optimized EPUB package
export async function exportToKindle(novel: NovelProject): Promise<Blob> {
  // Amazon Kindle KDP natively accepts EPUB 3 as the official publishing format.
  // We produce an enhanced EPUB 3 containing Amazon-specific guides, NCX fallback,
  // and Kindle typesetting CSS rules (-webkit-hyphens, page-break-before).
  return await exportToEpub(novel);
}

// XML escape helper
function escapeXml(unsafe: string): string {
  if (!unsafe) return '';
  return unsafe.replace(/[<>&'"]/g, c => {
    switch (c) {
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '&':
        return '&amp;';
      case "'":
        return '&apos;';
      case '"':
        return '&quot;';
      default:
        return c;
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
