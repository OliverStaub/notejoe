/**
 * PDF text extraction utilities
 * Handles the extraction of text from PDF files using pdf2json
 */

interface PDFText {
  R: Array<{ T: string }>;
}

interface PDFPage {
  Texts: PDFText[];
}

interface PDFData {
  Pages: PDFPage[];
}

/**
 * Extracts text from a PDF buffer, returning an array of strings (one per page)
 */
export async function extractPDFPages(buffer: Buffer): Promise<string[]> {
  console.log('📚 Starting PDF processing with pdf2json...');
  
  const PDFParser = (await import('pdf2json')).default;
  const pdfParser = new PDFParser();
  
  return new Promise((resolve, reject) => {
    const pageTexts: string[] = [];
    
    pdfParser.on('pdfParser_dataError', () => {
      console.error('❌ PDF parsing error');
      reject(new Error('Failed to parse PDF'));
    });
    
    pdfParser.on('pdfParser_dataReady', (pdfData: PDFData) => {
      console.log(`📄 PDF loaded, pages: ${pdfData.Pages.length}`);
      
      // Extract text from each page separately
      pdfData.Pages.forEach((page: PDFPage, pageIndex: number) => {
        console.log(`📄 Processing page ${pageIndex + 1}/${pdfData.Pages.length}`);
        let pageText = '';
        
        if (page.Texts && page.Texts.length > 0) {
          page.Texts.forEach((text: PDFText) => {
            if (text.R && text.R.length > 0) {
              text.R.forEach((r: { T: string }) => {
                if (r.T) {
                  pageText += decodeURIComponent(r.T) + ' ';
                }
              });
            }
          });
        }
        
        pageTexts.push(pageText);
      });
      
      console.log(`✅ PDF text extracted from ${pdfData.Pages.length} pages`);
      resolve(pageTexts);
    });
    
    pdfParser.parseBuffer(buffer);
  });
}

/**
 * Extracts only the first N pages from a PDF (for testing/preview)
 */
export async function extractFirstNPages(buffer: Buffer, n: number = 2): Promise<string> {
  const pages = await extractPDFPages(buffer);
  const pagesToProcess = Math.min(n, pages.length);
  const extractedPages = pages.slice(0, pagesToProcess);
  
  return extractedPages.join('\n\n--- PAGE BREAK ---\n\n');
}
