import { writeFile } from 'fs/promises';

import { getTempFilePath } from './file.utils';

export interface CsvHeaderInterface<T> {
  key: keyof T;
  label: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  format?: (value: any) => string;
}

export function formatDateExcel(date: string | Date): string {
  if (!date) {
    return '';
  }
  const d = typeof date === 'string' ? new Date(date) : date;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/**
 * Generates a CSV file from an array of objects and a header mapping.
 * @param rows Array of objects to export
 * @param headers Column mapping (object key, CSV label, optional format)
 * @returns Path of the generated temporary file
 */
export async function generateCsvFileOld<T>(rows: T[], headers: CsvHeaderInterface<T>[]): Promise<string> {
  const headerLine = headers.map((h) => h.label).join(';');

  const dataLines = rows.map((row) =>
    headers
      .map((h) => {
        const raw = row[h.key];
        const value = h.format ? h.format(raw) : raw ?? '';
        return `"${String(value)}"`;
      })
      .join(';'),
  );

  // Add BOM for Excel
  const csv = '\uFEFF' + [headerLine, ...dataLines].join('\n');

  const tempFile = getTempFilePath(`temp-${Date.now()}.csv`);
  await writeFile(tempFile, csv, 'utf-8');
  return tempFile;
}

export async function generateCsvFile(content: string[]): Promise<string> {
  const tempFile = getTempFilePath(`temp-${Date.now()}.csv`);
  await writeFile(tempFile, content, 'utf-8');
  return tempFile;
}

/**
 * Adds the UTF-8 BOM at the beginning of a text content for Excel compatibility.
 * @param content Raw CSV content (without BOM)
 * @returns Content encoded with BOM
 */
export function encodeWithBom(content: string): string {
  return '\uFEFF' + content;
}

export function toUtf16LeWithBom(str: string): ArrayBuffer {
  const buf = new ArrayBuffer((str.length + 1) * 2); // +1 pour BOM
  const view = new DataView(buf);
  view.setUint16(0, 0xfeff, true); // BOM UTF-16LE
  for (let i = 0; i < str.length; i++) {
    view.setUint16(2 + i * 2, str.charCodeAt(i), true);
  }
  return buf;
}
