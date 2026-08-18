import { describe, expect, it } from 'vitest';

import { serializeJsonLd } from './JsonLd';

describe('serializeJsonLd', () => {
  it('escapes < so a </script> in the data cannot break out of the script tag', () => {
    const out = serializeJsonLd({ '@type': 'Thing', name: 'a</script><script>alert(1)</script>b' });

    expect(out).not.toContain('</script>');
    expect(out).toContain('\\u003c/script');
    expect(JSON.parse(out).name).toBe('a</script><script>alert(1)</script>b');
  });
});
