export const joinUrl = (...paths: string[]) => {
  const filteredPaths = paths.filter(path => path !== '' && path !== null && path !== undefined);

  const joinedPath = filteredPaths
    .map(path => {
      return path.replace(/\/+$/, '');
    })
    .join('/');

  const formattedPath = joinedPath.replace(/([^:]\/)\/+/g, '$1');
  const lastSlashRemoved = formattedPath.replace(/\/$/, '');

  return lastSlashRemoved;
};

type GenerateI18nURLOptions = {
  host: string;
  locale: string;
  page: string;
};

export const generateI18nUrl = ({ host, locale, page }: GenerateI18nURLOptions): string => {
  return joinUrl(host, locale, stripQueryParams(page));
};

export const stripQueryParams = (url?: string | null) => {
  if (!url) {
    return '';
  }
  return url.split('?')[0];
};

export const getWithProtocol = (url: string | undefined | null): string | null => {
  if (!url) {
    return null;
  }
  if (url.startsWith('http')) {
    return url;
  }
  return `//${url}`;
};
