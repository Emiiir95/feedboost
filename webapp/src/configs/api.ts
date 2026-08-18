import { getPublicApiCollection } from '@packages/sdk/src';
import { axiosInstance } from './axios';

export const PublicApi = getPublicApiCollection(axiosInstance);
