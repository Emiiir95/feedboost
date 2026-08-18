import { getAdminApiCollection, getProtectedApiCollection, getPublicApiCollection } from '@packages/sdk/src';
import axios from 'axios';

export const AdminApi = getAdminApiCollection(axios);
export const ProtectedApi = getProtectedApiCollection(axios);
export const PublicApi = getPublicApiCollection(axios);
