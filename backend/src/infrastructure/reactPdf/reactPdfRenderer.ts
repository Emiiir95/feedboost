import { renderToBuffer } from '@react-pdf/renderer';
import { injectable } from 'inversify';
import React from 'react';

import { ReactPdfRendererInterface } from './reactPdfRenderer.interface';

@injectable()
export class ReactPdfRenderer implements ReactPdfRendererInterface {
  async renderToBuffer(document: React.ReactElement): Promise<Buffer> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-argument
    const buffer = await renderToBuffer(document as any);
    return Buffer.from(buffer as unknown as ArrayBuffer);
  }
}
