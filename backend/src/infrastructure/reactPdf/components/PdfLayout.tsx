// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck - @react-pdf/renderer class components incompatible with React 19 JSX types
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment */
import { Document, Page, StyleSheet } from '@react-pdf/renderer';

const defaultStyles = StyleSheet.create({
  page: {
    paddingTop: 40,
    paddingBottom: 40,
    paddingLeft: 50,
    paddingRight: 50,
    fontFamily: 'Helvetica',
    fontSize: 11,
    color: '#333',
  },
});

interface PdfLayoutPropsInterface {
  children: any;
  pageStyle?: Record<string, any>;
}

export function PdfLayout({ children, pageStyle }: PdfLayoutPropsInterface) {
  const mergedPageStyle = pageStyle ? [defaultStyles.page, pageStyle] : defaultStyles.page;

  return (
    <Document>
      <Page style={mergedPageStyle as any}>{children}</Page>
    </Document>
  );
}
