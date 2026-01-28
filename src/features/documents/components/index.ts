/**
 * @fileoverview Documents Components Barrel Export
 */

// List & Table
export { DocumentsList } from './DocumentsList';
export { DocumentsTable } from './DocumentsTable';
export type { DocumentsTableProps } from './DocumentsTable';

// Modals
export { DocumentViewModal } from './DocumentViewModal';
export type { DocumentViewModalProps } from './DocumentViewModal';

export { DocumentUploadModal } from './DocumentUploadModal';
export type { DocumentUploadModalProps, UploadFormData } from './DocumentUploadModal';

export { DocumentShareModal } from './DocumentShareModal';
export type { DocumentShareModalProps, ShareFormData, SharePermission } from './DocumentShareModal';

export { DocumentEditModal } from './DocumentEditModal';
export type { DocumentEditModalProps, EditFormData } from './DocumentEditModal';

// Sidebar & Menu
export { DocumentSidebar } from './DocumentSidebar';
export type { DocumentSidebarProps, StorageData, CategoryData } from './DocumentSidebar';

export { DocumentContextMenu } from './DocumentContextMenu';
export type { DocumentContextMenuProps } from './DocumentContextMenu';

// Access Control & Share Links
export { DocumentAccessControlModal } from './DocumentAccessControlModal';
export { DocumentShareLinkModal } from './DocumentShareLinkModal';
export { EnhancedDocumentShareModal } from './EnhancedDocumentShareModal';
export { TeamSharedDocumentsView } from './TeamSharedDocumentsView';
