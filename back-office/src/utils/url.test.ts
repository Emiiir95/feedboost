import { describe, expect, it } from 'vitest';

import { urlJoin } from './url';

describe('urlJoin', () => {
  it('returns an empty string when called with no arguments', () => {
    expect(urlJoin()).toBe('');
  });

  it('returns an empty string for a single empty-string argument', () => {
    expect(urlJoin('')).toBe('');
  });

  it('joins plain path segments with a single slash', () => {
    expect(urlJoin('a', 'b', 'c')).toBe('a/b/c');
  });

  it('does not prefix a slash-only path that is not a domain', () => {
    expect(urlJoin('path', 'to')).toBe('path/to');
    expect(urlJoin('a/b/c')).toBe('a/b/c');
  });

  it('collapses duplicate slashes between segments', () => {
    expect(urlJoin('a/', '/b')).toBe('a/b');
    expect(urlJoin('a', '/', 'b')).toBe('a/b');
  });

  it('strips trailing slashes', () => {
    expect(urlJoin('a/b/')).toBe('a/b');
    expect(urlJoin('a/b///')).toBe('a/b');
  });

  it('preserves the protocol double slash of an absolute http(s) URL', () => {
    expect(urlJoin('https://example.com', 'path', 'to')).toBe('https://example.com/path/to');
    expect(urlJoin('http://example.com', 'path')).toBe('http://example.com/path');
  });

  it('does not re-prefix a value that already has an http(s) scheme (case-insensitive)', () => {
    expect(urlJoin('HTTP://Example.com', 'x')).toBe('HTTP://Example.com/x');
  });

  it('collapses the triple slash produced by joining a scheme root with a host', () => {
    expect(urlJoin('https://', 'example.com')).toBe('https://example.com');
  });

  it('prefixes https:// for a bare domain', () => {
    expect(urlJoin('example.com')).toBe('https://example.com');
    expect(urlJoin('example.com', 'path')).toBe('https://example.com/path');
  });

  it('throws a TypeError when any argument is not a string', () => {
    expect(() => urlJoin('a', 123 as unknown as string)).toThrow(TypeError);
    expect(() => urlJoin('a', 123 as unknown as string)).toThrow('Arguments must be strings');
  });
});
