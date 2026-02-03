/**
 * @fileoverview Documents Components Barrel Export
 */

// List & Table
export { DocumentsList } from './DocumentsList';
export { DocumentsTable } from './DocumentsTable';
export type { DocumentsTableProps } from './DocumentsTable';
export { DocumentGridView } from './DocumentGridView';

// DataGrid (nouveau composant avec filtres MUI intégrés)
export { DocumentsDataGrid } from './DocumentsDataGrid';
export type { DocumentsDataGridProps } from './DocumentsDataGrid';

// Badge pour nouveaux documents
export { NewDocumentsBadge } from './NewDocumentsBadge';
export type { NewDocumentsBadgeProps } from './NewDocumentsBadge';

// Exemple d'utilisation des tabs avec badges
export { DocumentsTabsExample } from './DocumentsTabsExample';

// Page complète avec tabs et fonctionnalités avancées
export { DocumentsPageWithTabs } from './DocumentsPageWithTabs';

// Menu d'actions pour documents
export { DocumentActionsMenu, DocumentActionsButton } from './DocumentActionsMenu';
export type { DocumentActionsMenuProps, DocumentActionsButtonProps } from './DocumentActionsMenu';

// Badges et indicateurs visuels
export { DocumentBadges, getDocumentBadges } from './DocumentBadges';
export type { DocumentBadgesProps, DocumentBadgeConfig } from './DocumentBadges';

// Filtres avancés
export { DocumentFilters } from './DocumentFilters';
export type { DocumentFiltersProps, DocumentFiltersState } from './DocumentFilters';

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

// Folder Management
export { FolderBreadcrumb } from './FolderBreadcrumb';
export { FolderList } from './FolderList';
export { FolderGridView } from './FolderGridView';
export { default as FolderListView } from './FolderListView';
export { FolderContentView } from './FolderContentView';
export { FolderFormModal } from './FolderFormModal';
export { ViewModeSwitch } from './ViewModeSwitch';
export type { ViewType } from './ViewModeSwitch';

// Document-Folder Operations
export { MoveToFolderModal } from './MoveToFolderModal';
export type { MoveToFolderModalProps, DocumentToMove } from './MoveToFolderModal';

// Toolbar & Stats
export { DocumentsToolbar } from './DocumentsToolbar';
export { DocumentsStats } from './DocumentsStats';
export type { StatItem } from './DocumentsStats';

// Content Section
export { DocumentsContentSection } from './DocumentsContentSection';

// Modals Container (Note: Nécessite ajustements des props des modales existantes)
// export { DocumentsModalsContainer } from './DocumentsModalsContainer';
