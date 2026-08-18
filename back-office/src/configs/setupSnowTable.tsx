/**
 * SnowTable Configuration for Back-Office
 *
 * This file configures SnowTable with:
 * - i18next translations (direct function)
 * - react-router-dom Link
 *
 * Confirm dialogs are handled by consumers using the confirm() helper from ConfirmDialog.
 * This provides better control and avoids the pointer-events bug.
 *
 * Import this file once at app initialization (e.g., in main.tsx or App.tsx)
 */

import { setupSnowTable } from '@snowpact/snowtable';
import '@snowpact/snowtable/styles.css';
import { Link } from 'react-router-dom';

import i18n from '@/configs/i18n';

// =============================================================================
// Setup
// =============================================================================

let isSetup = false;

/**
 * Initialize SnowTable with translations and link component
 * Call this once at app startup
 */
export function setupSnowTableConfig(): void {
  if (isSetup) {
    return;
  }

  setupSnowTable({
    // Link component from react-router-dom
    LinkComponent: Link,

    // Translation - direct function via i18n instance
    translate: (key: string) => i18n.t(key),

    // Custom styles to match project's input components
    styles: {
      searchBar: 'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
    },

    // Static translations for dataTable UI
    translations: {
      'dataTable.search': i18n.t('dataTable.search'),
      'dataTable.elements': i18n.t('dataTable.elements'),
      'dataTable.paginationSize': i18n.t('dataTable.paginationSize'),
      'dataTable.columnsConfiguration': i18n.t('dataTable.columnsConfiguration'),
      'dataTable.resetFilters': i18n.t('dataTable.resetFilters'),
      'dataTable.resetColumns': i18n.t('dataTable.resetColumns'),
      'dataTable.searchFilters': i18n.t('dataTable.searchFilters'),
      'dataTable.searchEmpty': i18n.t('dataTable.searchEmpty'),
      'dataTable.selectFilter': i18n.t('dataTable.selectFilter'),
    },
  });

  isSetup = true;
}
