/**
 * @fileoverview Documents Feature Module
 */

// Types
export * from './types';

// Services
export { documentService } from './services';

// Hooks
export { useDocuments, useDocument, useSharedDocuments } from './hooks';

// Components
export {
  DocumentsList,
  DocumentsTable,
  DocumentViewModal,
  DocumentUploadModal,
  DocumentShareModal,
  DocumentSidebar,
  DocumentContextMenu,
} from './components';

// Component Types
export type {
  DocumentViewModalProps,
  DocumentUploadModalProps,
  UploadFormData,
  DocumentShareModalProps,
  ShareFormData,
  SharePermission,
  DocumentSidebarProps,
  StorageData,
  CategoryData,
  DocumentContextMenuProps,
  DocumentsTableProps,
} from './components';
