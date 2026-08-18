export const downloadCsv = (content: ArrayBuffer | Blob | string, filename: string): void => {
  // Backend CSV exports use UTF-16LE with BOM (ArrayBuffer); plain strings use UTF-8.
  const charset = content instanceof ArrayBuffer ? 'utf-16le' : 'utf-8';
  const blob = new Blob([content], { type: `text/csv;charset=${charset};` });
  const url = window.URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${sanitizeFilename(filename)}.csv`);

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.URL.revokeObjectURL(url);
};

export const downloadPdf = (content: ArrayBuffer | Blob | string, filename: string): void => {
  const blob = new Blob([content], { type: 'application/pdf' });
  const url = window.URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${sanitizeFilename(filename)}.pdf`);

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.URL.revokeObjectURL(url);
};

export const downloadZip = (content: ArrayBuffer | Blob | string, filename: string): void => {
  const blob = new Blob([content], { type: 'application/zip' });
  const url = window.URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${sanitizeFilename(filename)}.zip`);

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.URL.revokeObjectURL(url);
};

const sanitizeFilename = (filename: string): string => {
  return filename.replace(/[^a-z0-9]/gi, '_').toLowerCase();
};
