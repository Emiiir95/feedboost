import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { downloadCsv, downloadPdf, downloadZip } from './download';

// These helpers trigger a browser download via a temporary <a>; jsdom lacks
// URL.createObjectURL/revokeObjectURL, so we stub them and capture the anchor
// to assert the Blob MIME type and the sanitized download filename.
describe('download utils', () => {
  let createObjectURL: ReturnType<typeof vi.fn>;
  let revokeObjectURL: ReturnType<typeof vi.fn>;
  let createElementSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    createObjectURL = vi.fn(() => 'blob:mock-url');
    revokeObjectURL = vi.fn();
    window.URL.createObjectURL = createObjectURL as unknown as typeof window.URL.createObjectURL;
    window.URL.revokeObjectURL = revokeObjectURL as unknown as typeof window.URL.revokeObjectURL;
    // jsdom logs "Not implemented: navigation" when an <a download> is clicked.
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    createElementSpy = vi.spyOn(document, 'createElement');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const getAnchor = (): HTMLAnchorElement => {
    const anchor = createElementSpy.mock.results
      .map((result: { value: unknown }) => result.value)
      .find((el: unknown): el is HTMLAnchorElement => el instanceof HTMLAnchorElement);
    if (!anchor) throw new Error('no anchor element was created');
    return anchor;
  };

  const getBlob = (): Blob => createObjectURL.mock.calls[0][0] as Blob;

  describe('downloadCsv', () => {
    it('uses utf-8 charset for a string payload and appends .csv', () => {
      downloadCsv('a,b,c', 'report');

      expect(getBlob().type).toBe('text/csv;charset=utf-8;');
      expect(getAnchor().getAttribute('download')).toBe('report.csv');
    });

    it('uses utf-16le charset for an ArrayBuffer payload (backend BOM export)', () => {
      const buffer = new Uint8Array([1, 2, 3]).buffer;

      downloadCsv(buffer, 'export');

      expect(getBlob().type).toBe('text/csv;charset=utf-16le;');
      expect(getAnchor().getAttribute('download')).toBe('export.csv');
    });

    it('uses utf-8 charset for a Blob payload (not an ArrayBuffer)', () => {
      downloadCsv(new Blob(['data']), 'blobby');

      expect(getBlob().type).toBe('text/csv;charset=utf-8;');
    });
  });

  describe('downloadPdf', () => {
    it('sets application/pdf and appends .pdf', () => {
      downloadPdf('%PDF-1.4', 'invoice');

      expect(getBlob().type).toBe('application/pdf');
      expect(getAnchor().getAttribute('download')).toBe('invoice.pdf');
    });
  });

  describe('downloadZip', () => {
    it('sets application/zip and appends .zip', () => {
      downloadZip(new Uint8Array([0x50, 0x4b]).buffer, 'archive');

      expect(getBlob().type).toBe('application/zip');
      expect(getAnchor().getAttribute('download')).toBe('archive.zip');
    });
  });

  describe('filename sanitization (via the download attribute)', () => {
    it.each([
      ['My File 2024!', 'my_file_2024_.csv'],
      ['report2024', 'report2024.csv'],
      ['Café-Über', 'caf___ber.csv'],
      ['a.b_c', 'a_b_c.csv'],
      ['', '.csv'],
      ['UPPER lower', 'upper_lower.csv'],
      ['a/b\\c', 'a_b_c.csv'],
    ])('sanitizes %j to %j', (filename, expected) => {
      downloadCsv('x', filename);

      expect(getAnchor().getAttribute('download')).toBe(expected);
    });
  });

  describe('object URL lifecycle', () => {
    it('points the anchor at the created object URL then revokes it', () => {
      downloadPdf('x', 'file');

      expect(getAnchor().getAttribute('href')).toBe('blob:mock-url');
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
    });

    it('clicks the anchor and detaches it from the document', () => {
      const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click');

      downloadCsv('x', 'file');

      expect(clickSpy).toHaveBeenCalledTimes(1);
      expect(getAnchor().isConnected).toBe(false);
    });
  });
});
