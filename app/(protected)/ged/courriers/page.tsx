'use client';

/**
 * REFACTORED COURRIERS PAGE
 * 
 * Reduced from ~925 lines to ~250 lines using reusable components
 */

import { useState } from 'react';
import { Box, Paper, Tabs, Tab, Badge, Button, TextField, InputAdornment } from '@mui/material';
import { Search, FilterList, Inbox, Send, Schedule, Archive, Visibility, Reply, Forward, MarkEmailRead, Print, Delete } from '@mui/icons-material';

// Hooks
import { useModal } from '@/hooks/useModal';
import { useSnackbar } from '@/hooks/useSnackbar';
import { useCourriers } from '@/features/courriers/hooks/useCourriers';

// Common Components
import { PageContainer } from '@/components/common/layout/PageContainer';
import { PageHeader } from '@/components/common/layout/PageHeader';
import { StatCard } from '@/components/common/cards/StatCard';
import { AppSnackbar } from '@/components/common/feedback/AppSnackbar';
import { ConfirmModal } from '@/components/common/modals/ConfirmModal';
import { FormModal } from '@/components/common/modals/FormModal';
import { ActionMenu, ActionMenuItem } from '@/components/common/menus/ActionMenu';
import { FormSelect } from '@/components/common/forms/FormSelect';
import { StatCardSkeleton } from '@/components/common/loaders/StatCardSkeleton';

// Feature Components
import { CourrierTable } from '@/features/courriers/components/CourrierTable';
import { CourrierViewModal } from '@/features/courriers/components/CourrierViewModal';
import { CourrierCreateModal } from '@/features/courriers/components/CourrierCreateModal';
import { CourrierReplyModal } from '@/features/courriers/components/CourrierReplyModal';
import { CourrierForwardModal } from '@/features/courriers/components/CourrierForwardModal';
import { Courrier, CourrierFormData, initialCourrierForm } from '@/features/courriers/types';

export default function CourriersPage() {
  // State
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [courrierType, setCourrierType] = useState<'entrant' | 'sortant'>('entrant');
  const [formData, setFormData] = useState<CourrierFormData>(initialCourrierForm);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  // CRUD avec API
  const { 
    courriers, 
    meta, 
    isLoading, 
    error, 
    refetch,
    markAsProcessed,
    markAsRead,
    archiveCourrier,
    deleteCourrier,
    transferCourrier,
    replyToCourrier,
    toggleFavorite,
    isMarkingProcessed,
    isArchiving,
    isDeleting,
    isTransferring,
    isReplying,
    isTogglingFavorite
  } = useCourriers({ page, size: rowsPerPage });

  // Modals
  const viewModal = useModal<Courrier>();
  const createModal = useModal();
  const forwardModal = useModal<Courrier>();
  const replyModal = useModal<Courrier>();
  const deleteModal = useModal<Courrier>();
  const filterModal = useModal();

  // Menu
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuCourrier, setMenuCourrier] = useState<Courrier | null>(null);

  // Snackbar
  const snackbar = useSnackbar();

  // Stats calculées depuis les données réelles
  const stats = [
    { label: 'Entrants', value: meta.totalElements, icon: <Inbox />, color: '#3385F0', bgColor: '#EAF3FD' },
    { label: 'Sortants', value: 0, icon: <Send />, color: '#099F69', bgColor: '#E6F5F0' },
    { label: 'En attente', value: courriers.filter(c => c.statut === 'nouveau' || c.statut === 'en_cours').length, icon: <Schedule />, color: '#F68D2A', bgColor: '#FEEFE1' },
    { label: 'Archivés', value: courriers.filter(c => c.statut === 'archive').length, icon: <Archive />, color: '#77878F', bgColor: '#F4F7F9' },
  ];

  // Handlers
  const handleCreateCourrier = (type: 'entrant' | 'sortant') => {
    setCourrierType(type);
    setFormData(initialCourrierForm);
    createModal.open();
  };

  const handleSaveCourrier = async (data: CourrierFormData & { type: 'entrant' | 'sortant' }) => {
    try {
      // TODO: Implémenter l'appel API pour créer un courrier
      // await courrierService.createCourrier(data);
      
      // Pour l'instant, simulation
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      createModal.close();
      await refetch(); // Rafraîchir la liste
      snackbar.showSuccess('Courrier créé avec succès');
    } catch (error) {
      console.error('Erreur lors de la création du courrier:', error);
      snackbar.showError(
        error instanceof Error 
          ? error.message 
          : 'Erreur lors de la création du courrier'
      );
    }
  };

  const handleToggleStar = async (courrier: Courrier) => {
    try {
      await toggleFavorite(courrier.id);
      snackbar.showSuccess(
        courrier.starred ? 'Retiré des favoris' : 'Ajouté aux favoris'
      );
    } catch (error) {
      console.error('Erreur lors de la mise à jour des favoris:', error);
      snackbar.showError(
        error instanceof Error
          ? error.message
          : 'Erreur lors de la mise à jour'
      );
    }
  };

  const handleMarkAsRead = async (courrier: Courrier) => {
    try {
      const id = courrier.id;
      const isRead = true;
      await markAsRead({id, isRead});
      snackbar.showSuccess('Marqué comme traité');
      viewModal.close()
    } catch (error) {
      console.error('Erreur lors du traitement:', error);
      snackbar.showError(
        error instanceof Error
          ? error.message
          : 'Erreur lors du traitement'
      );
    }
  };

  const handleArchive = async () => {
    if (!menuCourrier) return;
    
    try {
      await archiveCourrier(menuCourrier.id);
      setMenuAnchor(null);
      snackbar.showSuccess('Courrier archivé');
    } catch (error) {
      console.error('Erreur lors de l\'archivage:', error);
      snackbar.showError(
        error instanceof Error
          ? error.message
          : 'Erreur lors de l\'archivage'
      );
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.data) return;
    
    try {
      await deleteCourrier(deleteModal.data.id);
      deleteModal.close();
      snackbar.showInfo('Courrier supprimé');
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      snackbar.showError(
        error instanceof Error
          ? error.message
          : 'Erreur lors de la suppression'
      );
    }
  };

  const handleReply = async (data: { content: string; attachments?: File[] }) => {
    if (!replyModal.data) return;
    
    try {
      await replyToCourrier({ id: replyModal.data.id, content: data.content });
      replyModal.close();
      snackbar.showSuccess('Réponse envoyée avec succès');
    } catch (error) {
      console.error('Erreur lors de l\'envoi de la réponse:', error);
      snackbar.showError(
        error instanceof Error
          ? error.message
          : 'Erreur lors de l\'envoi de la réponse'
      );
    }
  };

  const handleForward = async (data: { destination: string; comment?: string; attachments?: File[] }) => {
    if (!forwardModal.data) return;
    
    try {
      await transferCourrier({ 
        id: forwardModal.data.id, 
        destination: data.destination,
        comment: data.comment 
      });
      forwardModal.close();
      snackbar.showSuccess('Courrier transféré avec succès');
    } catch (error) {
      console.error('Erreur lors du transfert:', error);
      snackbar.showError(
        error instanceof Error
          ? error.message
          : 'Erreur lors du transfert'
      );
    }
  };

  // Menu items
  const menuItems: ActionMenuItem[] = [
    { id: 'view', label: 'Voir détails', icon: <Visibility fontSize="small" />, onClick: () => { if (menuCourrier) viewModal.open(menuCourrier); setMenuAnchor(null); } },
    { id: 'reply', label: 'Répondre', icon: <Reply fontSize="small" />, onClick: () => { if (menuCourrier) replyModal.open(menuCourrier); setMenuAnchor(null); } },
    { id: 'forward', label: 'Transférer', icon: <Forward fontSize="small" />, onClick: () => { if (menuCourrier) forwardModal.open(menuCourrier); setMenuAnchor(null); }, dividerAfter: true },
    { id: 'markRead', label: 'Marquer traité', icon: <MarkEmailRead fontSize="small" />, onClick: () => { if (menuCourrier) handleMarkAsRead(menuCourrier); setMenuAnchor(null); } },
    { id: 'archive', label: 'Archiver', icon: <Archive fontSize="small" />, onClick: handleArchive },
    { id: 'print', label: 'Imprimer', icon: <Print fontSize="small" />, onClick: () => setMenuAnchor(null), dividerAfter: true },
    { id: 'delete', label: 'Supprimer', icon: <Delete fontSize="small" />, color: 'error.main', onClick: () => { if (menuCourrier) deleteModal.open(menuCourrier); setMenuAnchor(null); } },
  ];

  // Filter courriers based on tab
  const filteredCourriers = courriers.filter(c => {
    if (activeTab === 1) return c.statut === 'nouveau';
    if (activeTab === 2) return c.type === 'entrant';
    if (activeTab === 3) return c.type === 'sortant';
    if (activeTab === 4) return c.statut === 'archive';
    return true;
  }).filter(c => 
    searchQuery === '' || 
    (c.objet && c.objet.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (c.subject && c.subject.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (c.reference && c.reference.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (c.id && c.id.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <PageContainer>
      {/* Header */}
      <PageHeader
        title="Gestion des Courriers"
        subtitle="Suivi des correspondances entrantes et sortantes"
        actions={[
          { label: 'Nouveau entrant', icon: <Inbox />, variant: 'outlined', onClick: () => handleCreateCourrier('entrant') },
          { label: 'Nouveau sortant', icon: <Send />, onClick: () => handleCreateCourrier('sortant') },
        ]}
      />

      {/* Stats */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2, mb: 3 }}>
        {isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <StatCardSkeleton key={index} />
          ))
        ) : (
          stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))
        )}
      </Box>

      {/* Main Content */}
      <Paper sx={{ overflow: 'hidden' }}>
        {/* Toolbar */}
        <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', gap: 2, alignItems: 'center' }}>
          <TextField
            size="small"
            placeholder="Rechercher un courrier..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
            sx={{ width: 280 }}
          />
          <Button variant="outlined" startIcon={<FilterList />} size="small" onClick={() => filterModal.open()}>
            Filtrer
          </Button>
        </Box>

        {/* Tabs */}
        <Box sx={{ px: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}>
            <Tab label="Tous" />
            <Tab label={<Badge badgeContent={courriers.filter(c => c.statut === 'nouveau').length} color="error">Nouveaux</Badge>} />
            <Tab label="Entrants" />
            <Tab label="Sortants" />
            <Tab label="Archivés" />
          </Tabs>
        </Box>

        {/* Table */}
        <CourrierTable
          courriers={filteredCourriers}
          isLoading={isLoading}
          meta={meta}
          onView={(c) => viewModal.open(c)}
          onReply={(c) => replyModal.open(c)}
          onForward={(c) => forwardModal.open(c)}
          onToggleStar={handleToggleStar}
          onMenuOpen={(e, c) => { setMenuAnchor(e.currentTarget); setMenuCourrier(c); }}
          onPageChange={(newPage) => setPage(newPage)}
          onRowsPerPageChange={(newRowsPerPage) => {
            setRowsPerPage(newRowsPerPage);
            setPage(0);
          }}
        />
      </Paper>

      {/* Modals */}
      <CourrierViewModal
        open={viewModal.isOpen}
        onClose={viewModal.close}
        courrier={viewModal.data}
        onReply={(c) => replyModal.open(c)}
        onMarkAsRead={handleMarkAsRead}
        isMarkingAsRead={isMarkingProcessed}
      />

      <CourrierCreateModal
        open={createModal.isOpen}
        onClose={createModal.close}
        onSubmit={handleSaveCourrier}
        type={courrierType}
        formData={formData}
        onFormChange={setFormData}
      />

      <CourrierForwardModal
        open={forwardModal.isOpen}
        onClose={forwardModal.close}
        onSubmit={handleForward}
        courrier={forwardModal.data}
      />

      <CourrierReplyModal
        open={replyModal.isOpen}
        onClose={replyModal.close}
        onSubmit={handleReply}
        courrier={replyModal.data}
      />

      <ConfirmModal
        open={deleteModal.isOpen}
        onClose={deleteModal.close}
        onConfirm={handleDelete}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer le courrier ${deleteModal.data?.reference} ? Cette action est irréversible.`}
        variant="danger"
        confirmText="Supprimer"
      />

      {/* Filter Modal */}
       {/* <FormModal
        open={filterModal.isOpen}
        onClose={filterModal.close}
        onSubmit={filterModal.close}
        title="Filtrer les courriers"
        submitText="Appliquer"
        cancelText="Réinitialiser"
        maxWidth="xs"
      >
        <FormSelect label="Type" options={[{ value: '', label: 'Tous' }, ...typeOptions]} />
        <FormSelect label="Statut" options={[{ value: '', label: 'Tous' }, ...statutOptions]} />
        <FormSelect label="Priorité" options={[{ value: '', label: 'Toutes' }, ...prioriteOptions]} />
        <FormSelect label="Service" options={[{ value: '', label: 'Tous' }, ...servicesOptions]} />
      </FormModal>*/}

      {/* Context Menu */}
      <ActionMenu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        items={menuItems}
      />

      {/* Snackbar */}
      <AppSnackbar state={snackbar.state} onClose={snackbar.close} />
    </PageContainer>
  );
}
