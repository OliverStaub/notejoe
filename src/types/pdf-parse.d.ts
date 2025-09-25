declare module 'pdf-parse' {
  interface PDFInfo {
    [key: string]: string | number | boolean | undefined;
  }

  interface PDFMetadata {
    [key: string]: string | number | boolean | undefined;
  }

  interface PDFData {
    numpages: number;
    numrender: number;
    info: PDFInfo;
    metadata: PDFMetadata;
    text: string;
    version: string;
  }

  function pdf(dataBuffer: Buffer | ArrayBuffer | Uint8Array): Promise<PDFData>;
  
  export = pdf;
}
