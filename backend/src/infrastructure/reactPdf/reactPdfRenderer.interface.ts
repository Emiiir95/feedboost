import React from 'react';

export interface ReactPdfRendererInterface {
  renderToBuffer: (document: React.ReactElement) => Promise<Buffer>;
}
