import { getWithProtocol } from '@/utils/url';

export const isProd = process.env.NODE_ENV === 'production';
export const isLocal = process.env.NODE_ENV === 'development';

const publicApiUrl = process.env.NEXT_PUBLIC_API_URL ?? getWithProtocol(process.env.BACKEND_API_URL) ?? '/';

// SSR hits the co-located backend on the loopback (SERVER_API_ORIGIN, not NEXT_PUBLIC_) instead of the public LB.
export const apiUrl =
  typeof window === 'undefined' ? (process.env.SERVER_API_ORIGIN ?? publicApiUrl) : publicApiUrl;
export const websiteUrl = process.env.NEXT_PUBLIC_SITE_URL || '';
