import axios, { AxiosRequestConfig } from 'axios';
import Cookies from 'js-cookie';
import { toast } from 'sonner';

import { AxiosFailedRequestQueue } from './axiosFailedRequestQueue';
import { apiUrl } from './config';
import i18n from './i18n';

import { refreshRequest } from '@/api/lib/auth';

/**
 * Module augmentation for direct axios usage (interceptors, etc.)
 * This works for our own code but not for SDK types (compiled separately).
 */
declare module 'axios' {
  interface AxiosRequestConfig {
    /** If set, displays a loading toast with this message after 400ms */
    progressMessage?: string | null;
    /** If true, the toast will not be displayed */
    skipToast?: boolean;
    /** If true, only the success toast is suppressed (errors still surface) — for chained secondary calls */
    skipSuccessToast?: boolean;
    _progressId?: string;
    _progressTimeout?: NodeJS.Timeout;
    _isRetry?: boolean;
  }
}

/**
 * Type for SDK calls that need explicit casting.
 * Use with `as AxiosConfigWithMeta` when calling SDK functions.
 */
export type AxiosConfigWithMeta = AxiosRequestConfig;

/**
 * If true, adds `ln` query parameter to GET requests for cache busting.
 * Set to false to disable language in URL (only Accept-Language header will be used).
 */
const ADD_LANGUAGE_TO_URL = false;

const skipAuthorizationUrls = ['/api/public/auth/login', '/api/public/auth/refresh'];

const failedQueue = new AxiosFailedRequestQueue();
let isRefreshing = false;
let isConfigured = false;

function isSkipAuthorization(url: string) {
  const normalizedUrl = url.endsWith('/') ? url.slice(0, -1) : url;
  return skipAuthorizationUrls.some(path => path === normalizedUrl);
}

/**
 * Add language query parameter to URL for cache busting
 * Only needed for GET requests since responses are cached by URL
 */
function addLanguageToUrl(url: string, locale: string): string {
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}ln=${locale}`;
}

function generateProgressID(): string {
  return `progress-${Date.now()}-${Math.random()}`;
}

export const configureAxios = ({
  onRefreshError,
  translate: translate,
}: {
  onRefreshError: () => void;
  translate: (key: string) => string;
}) => {
  if (isConfigured) return;
  isConfigured = true;

  axios.defaults.baseURL = apiUrl;
  axios.defaults.headers.common['Content-Type'] = 'application/json';
  axios.defaults.headers.common.Accept = 'application/json';

  axios.interceptors.request.use(config => {
    const token = Cookies.get('at');

    config.headers = config.headers || {};

    if (config.data instanceof FormData) {
      config.headers['Content-Type'] = 'multipart/form-data';
    }

    const locale = i18n.resolvedLanguage || 'fr';
    config.headers['Accept-Language'] = locale;

    // Add ln query param only for GET requests (for cache busting)
    if (ADD_LANGUAGE_TO_URL && config.method?.toLowerCase() === 'get') {
      config.url = addLanguageToUrl(config.url || '', locale);
    }

    if (token && !isSkipAuthorization(config.url || '')) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.progressMessage !== null) {
      const progressId = generateProgressID();
      config._progressId = progressId;

      const message = config.progressMessage || translate('common.processing');

      config._progressTimeout = setTimeout(() => {
        toast.loading(message, {
          id: progressId,
          duration: Infinity,
        });
      }, 400);
    }

    return config;
  });

  axios.interceptors.response.use(
    response => {
      const isSuccess = response.status === 200 || response.status === 201;
      const hasDataMessage = !!response.data?.message;
      const method = response.config.method;
      const progressId = response.config._progressId;
      const progressTimeout = response.config._progressTimeout;
      const skipToast = response.config.skipToast;

      if (progressTimeout) {
        clearTimeout(progressTimeout);
      }

      if (progressId) {
        toast.dismiss(progressId);
      }

      if (isSuccess && hasDataMessage && !skipToast && !response.config.skipSuccessToast) {
        // Use message directly from backend (already translated)
        if (method?.toLowerCase() === 'delete') {
          toast.warning(response.data.message);
        } else {
          toast.success(response.data.message);
        }
      }

      return response;
    },
    async error => {
      const originalRequest = error.config as AxiosRequestConfig | undefined;
      const message = error?.response?.data?.message || translate('errors.common-api');
      const statusCode = error?.response?.status;
      const progressId = originalRequest?._progressId;
      const progressTimeout = originalRequest?._progressTimeout;
      const skipToast = originalRequest?.skipToast;

      // Clear timeout if it hasn't fired yet
      if (progressTimeout) {
        clearTimeout(progressTimeout);
      }

      if (progressId) {
        toast.dismiss(progressId);
      }

      const isRetry = originalRequest?._isRetry;
      const url = error?.config?.url;

      if (statusCode === 401 && isRetry) {
        onRefreshError();
        return Promise.reject(error?.response?.data);
      }

      if (statusCode === 401 && url && !isSkipAuthorization(url) && !isRetry && originalRequest) {
        if (isRefreshing) {
          // If a refresh is already in progress, add this request to the queue
          return new Promise((resolve, reject) => {
            failedQueue.add({ resolve, reject, config: originalRequest });
          });
        }

        isRefreshing = true;

        try {
          await refreshRequest();
          failedQueue.process();
          isRefreshing = false;

          originalRequest._isRetry = true;
          return axios(originalRequest);
        } catch (refreshError) {
          failedQueue.rejectAll();
          onRefreshError();
          isRefreshing = false;
          return Promise.reject(refreshError);
        }
      }

      if (!skipToast) {
        toast.error(message);
      }
      return Promise.reject(error?.response?.data);
    }
  );
};
