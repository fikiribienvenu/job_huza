import { parse } from 'csv-parse/sync';
import fs from 'fs';

export async function parseCsvCandidates(filePath: string): Promise<any[]> {
  const content = fs.readFileSync(filePath, 'utf-8');
  const records = parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });
  return records;
}
