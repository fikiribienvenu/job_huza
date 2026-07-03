import pdfParse from 'pdf-parse';
import fs from 'fs';

export async function extractTextFromPdf(filePath: string): Promise<string> {
  try {
    const buffer = fs.readFileSync(filePath);
    const data = await pdfParse(buffer);
    return data.text || '';
  } catch {
    return '';
  }
}
