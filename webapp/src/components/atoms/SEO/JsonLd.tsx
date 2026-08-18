import Head from 'next/head';

type JsonLdProps = {
  id: string;
  data: object;
};

// Escape "<" so admin-controlled strings cannot break out of the </script> tag (stored XSS).
export const serializeJsonLd = (data: object): string => JSON.stringify(data).replace(/</g, '\\u003c');

// Renders a schema.org JSON-LD script. Build `data` with the per-type buildXxxJsonLd helpers.
export const JsonLd = ({ id, data }: JsonLdProps) => (
  <Head>
    <script
      key={`ld-${id}`}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  </Head>
);
