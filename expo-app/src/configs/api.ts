import { getPublicApiCollection, getProtectedApiCollection } from '@packages/sdk/src';
import { axiosInstance } from './axios';

export const PublicApi = getPublicApiCollection(axiosInstance);
export const ProtectedApi = getProtectedApiCollection(axiosInstance);
