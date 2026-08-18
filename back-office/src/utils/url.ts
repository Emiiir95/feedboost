export function urlJoin(...parts: string[]): string {
  if (parts.length === 0) {
    return '';
  }

  const joined: string[] = [];

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];

    if (typeof part !== 'string') {
      throw new TypeError('Arguments must be strings');
    }

    joined.push(part);
  }

  let result = joined.join('/');

  result = result
    .replace(/([^:]\/)\/+/g, '$1') // Remplace les doubles slashes sauf après un :
    .replace(/\/+$/, ''); // Enlève les slashes à la fin

  if (!/^https?:\/\//i.test(result) && /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(result)) {
    result = 'https://' + result;
  }
  return result;
}
