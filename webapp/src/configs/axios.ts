import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import type { GetServerSidePropsContext } from 'next';

import { apiUrl } from './config';
import { getCookie } from '@/utils/cookie';

const ADD_LANGUAGE_TO_URL = true;

function addLanguageToUrl(url: string, locale: string): string {
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}ln=${locale}`;
}

const createAxiosInstance = (): AxiosInstance => {
  const instance = axios.create({
    baseURL: apiUrl,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  instance.interceptors.request.use(
    config => {
      const locale = getCookie('NEXT_LOCALE') || 'fr';
      config.headers['Accept-Language'] = locale;

      if (ADD_LANGUAGE_TO_URL && config.method?.toLowerCase() === 'get') {
        config.url = addLanguageToUrl(config.url || '', locale);
      }

      return config;
    },
    error => {
      return Promise.reject(error);
    }
  );

  instance.interceptors.response.use(
    response => response,
    error => {
      if (error.response) {
        return Promise.reject(error.response.data);
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

export const axiosInstance = createAxiosInstance();

export const createSSRAxiosConfig = (context: GetServerSidePropsContext): AxiosRequestConfig => {
  const locale = context.locale || 'fr';
  return {
    baseURL: apiUrl,
    timeout: 10000,
    headers: {
      'Accept-Language': locale,
      'Content-Type': 'application/json',
    },
    params: {
      ln: locale,
    },
  };
};
