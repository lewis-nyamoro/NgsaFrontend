'use client';

/**
 * REFACTORED EMPLOYEES PAGE
 * 
 * This is an example of how to refactor pages using the new reusable components.
 * Key improvements:
 * - Uses custom hooks (useModal, useSnackbar, useCrud)
 * - Uses reusable UI components (PageContainer, PageHeader, DataTable, etc.)
 * - Cleaner separation of concerns
 * - More maintainable and scalable code
 */

import { useState } from 'react';
import { Paper, Avatar, Box, Typography, Button } from '@mui/material';
import { PersonAdd, People, Work, CalendarToday, Business, Email, Phone } from '@mui/icons-material';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

// Custom Hooks
import { useModal, useModals } from '@/hooks/useModal';
import { useSnackbar } from '@/hooks/useSnackbar';
import { useCrud } from '@/hooks/useCrud';

// Reusable Components
import { PageContainer } from '@/components/common/layout/PageContainer';
import { PageHeader } from '@/components/common/layout/PageHeader';
import { ContentGrid } from '@/components/common/layout/ContentGrid';
import { StatCard } from '@/components/common/cards/StatCard';
import { DataTable, Column } from '@/components/common/tables/DataTable';
import { TableActions } from '@/components/common/tables/TableActions';
import { StatusChip } from '@/components/common/feedback/StatusChip';
import { AppSnackbar } from '@/components/common/feedback/AppSnackbar';
import { FormModal } from '@/components/common/modals/FormModal';
import { ViewModal, ViewModalField } from '@/components/common/modals/ViewModal';
import { ConfirmModal } from '@/components/common/modals/ConfirmModal';
import { ActionMenu, ActionMenuItem } from '@/components/common/menus/ActionMenu';
import { FormField } from '@/components/common/forms/FormField';
import { FormSelect } from '@/components/common/forms/FormSelect';
import { FormRow } from '@/components/common/forms/FormRow';

// Types
import { Employee } from '@/types';

// Demo Data
const initialEmployees: Employee[] = [
  { id: 1, nom: 'Kouassi', prenom: 'Marie', poste: 'Directrice Financière', departement: 'Finance', email: 'marie.k@ngsa.com', telephone: '+225 07 00 00 01', dateEmbauche: '15 Jan 2020', statut: 'actif' },
  { id: 2, nom: 'Diallo', prenom: 'Jean', poste: 'Chef de Projet', departement: 'IT', email: 'jean.d@ngsa.com', telephone: '+225 07 00 00 02', dateEmbauche: '03 Mar 2021', statut: 'actif' },
  { id: 3, nom: 'Mensah', prenom: 'Sophie', poste: 'Responsable RH', departement: 'RH', email: 'sophie.m@ngsa.com', telephone: '+225 07 00 00 03', dateEmbauche: '22 Juin 2019', statut: 'conge' },
  { id: 4, nom: 'Bamba', prenom: 'Paul', poste: 'Développeur Senior', departement: 'IT', email: 'paul.b@ngsa.com', telephone: '+225 07 00 00 04', dateEmbauche: '10 Sep 2022', statut: 'actif' },
  { id: 5, nom: 'Traoré', prenom: 'Claire', poste: 'Commerciale', departement: 'Ventes', email: 'claire.t@ngsa.com', telephone: '+225 07 00 00 05', dateEmbauche: '05 Fév 2023', statut: 'mission' },
];

const departementOptions = [
  { value: 'IT', label: 'IT' },
  { value: 'Finance', label: 'Finance' },
  { value: 'RH', label: 'RH' },
  { value: 'Ventes', label: 'Ventes' },
  { value: 'Marketing', label: 'Marketing' },
];

const departementData = [
  { name: 'IT', value: 12, color: '#3385F0' },
  { name: 'Finance', value: 8, color: '#099F69' },
  { name: 'RH', value: 5, color: '#F68D2A' },
  { name: 'Ventes', value: 10, color: '#A641FA' },
];

export default function EmployeesPageRefactored() {
  // State management with custom hooks
  const { items: employees, add, update, remove } = useCrud<Employee>(initialEmployees);
  const snackbar = useSnackbar();
  
  // Modal management
  const viewModal = useModal<Employee>();
  const createModal = useModal();
  const editModal = useModal<Employee>();
  const deleteModal = useModal<Employee>();
  
  // Menu state
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuEmployee, setMenuEmployee] = useState<Employee | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    nom: '', prenom: '', poste: '', departement: '', email: '', telephone: ''
  });

  // Computed stats
  const stats = [
    { label: 'Total Employés', value: employees.length, icon: <People />, color: '#3385F0', bgColor: '#EAF3FD' },
    { label: 'En activité', value: employees.filter(e => e.statut === 'actif').length, icon: <Work />, color: '#099F69', bgColor: '#E6F5F0' },
    { label: 'En congé', value: employees.filter(e => e.statut === 'conge').length, icon: <CalendarToday />, color: '#F68D2A', bgColor: '#FEEFE1' },
    { label: 'En mission', value: employees.filter(e => e.statut === 'mission').length, icon: <Business />, color: '#A641FA', bgColor: '#F2E4FE' },
  ];

  // Table columns
  const columns: Column<Employee>[] = [
    {
      id: 'employee',
      label: 'Employé',
      render: (row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40 }}>
            {row.prenom[0]}{row.nom[0]}
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight={600}>
              {row.prenom} {row.nom}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Depuis {row.dateEmbauche}
            </Typography>
          </Box>
        </Box>
      ),
    },
    { id: 'poste', label: 'Poste' },
    { id: 'departement', label: 'Département' },
    {
      id: 'contact',
      label: 'Contact',
      render: (row) => (
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Email sx={{ fontSize: 14 }} /> {row.email}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Phone sx={{ fontSize: 14 }} /> {row.telephone}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'statut',
      label: 'Statut',
      render: (row) => <StatusChip status={row.statut} />,
    },
    {
      id: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <TableActions
          onView={() => viewModal.open(row)}
          onEdit={() => editModal.open(row)}
          onMore={(e) => { setMenuAnchor(e.currentTarget); setMenuEmployee(row); }}
        />
      ),
    },
  ];

  // View modal fields
  const getViewFields = (employee: Employee): ViewModalField[] => [
    { label: 'Département', value: employee.departement, icon: <Business />, iconBgColor: '#EAF3FD', iconColor: '#3385F0' },
    { label: "Date d'embauche", value: employee.dateEmbauche, icon: <CalendarToday />, iconBgColor: '#FEEFE1', iconColor: '#F68D2A' },
    { label: 'Email', value: employee.email, icon: <Email />, iconBgColor: '#F2E4FE', iconColor: '#A641FA' },
    { label: 'Téléphone', value: employee.telephone, icon: <Phone />, iconBgColor: '#E6F5F0', iconColor: '#099F69' },
  ];

  // Menu items
  const menuItems: ActionMenuItem[] = [
    { id: 'view', label: 'Voir profil', onClick: () => menuEmployee && viewModal.open(menuEmployee) },
    { id: 'edit', label: 'Modifier', onClick: () => menuEmployee && editModal.open(menuEmployee), dividerAfter: true },
    { id: 'delete', label: 'Supprimer', onClick: () => menuEmployee && deleteModal.open(menuEmployee), color: 'error.main' },
  ];

  // Handlers
  const handleCreate = () => {
    const newEmployee: Employee = {
      id: Date.now(),
      ...formData,
      dateEmbauche: new Date().toLocaleDateString('fr-FR'),
      statut: 'actif',
    };
    add(newEmployee);
    createModal.close();
    setFormData({ nom: '', prenom: '', poste: '', departement: '', email: '', telephone: '' });
    snackbar.showSuccess('Employé ajouté avec succès');
  };

  const handleDelete = () => {
    if (deleteModal.data) {
      remove(deleteModal.data.id);
      deleteModal.close();
      snackbar.showInfo('Employé supprimé');
    }
  };

  // Sidebar content
  const sidebar = (
    <>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
          Répartition par département
        </Typography>
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie data={departementData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={4} dataKey="value">
              {departementData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </Paper>
    </>
  );

  return (
    <PageContainer>
      {/* Header */}
      <PageHeader
        title="Annuaire des Employés"
        subtitle="Gestion des profils et informations du personnel"
        actions={[
          { label: 'Nouvel employé', icon: <PersonAdd />, onClick: () => createModal.open() },
        ]}
      />

      {/* Stats */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2, mb: 3 }}>
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </Box>

      {/* Main Content */}
      <ContentGrid sidebar={sidebar}>
        <Paper>
          <DataTable
            columns={columns}
            data={employees}
            keyExtractor={(row) => row.id}
            onRowClick={(row) => viewModal.open(row)}
            emptyMessage="Aucun employé"
            emptyAction={{ label: 'Ajouter un employé', onClick: () => createModal.open() }}
          />
        </Paper>
      </ContentGrid>

      {/* View Modal */}
      <ViewModal
        open={viewModal.isOpen}
        onClose={viewModal.close}
        title={viewModal.data ? `${viewModal.data.prenom} ${viewModal.data.nom}` : ''}
        subtitle={viewModal.data?.poste}
        avatar={
          viewModal.data && (
            <Avatar sx={{ width: 48, height: 48, bgcolor: 'primary.main' }}>
              {viewModal.data.prenom[0]}{viewModal.data.nom[0]}
            </Avatar>
          )
        }
        fields={viewModal.data ? getViewFields(viewModal.data) : []}
        status={viewModal.data && <StatusChip status={viewModal.data.statut} />}
        actions={
          <>
            <Button variant="outlined" onClick={() => { viewModal.close(); editModal.open(viewModal.data!); }}>
              Modifier
            </Button>
            <Button variant="contained" startIcon={<Email />}>
              Envoyer un email
            </Button>
          </>
        }
      />

      {/* Create Modal */}
      <FormModal
        open={createModal.isOpen}
        onClose={createModal.close}
        onSubmit={handleCreate}
        title="Nouvel employé"
        submitText="Ajouter"
        submitDisabled={!formData.nom || !formData.prenom}
      >
        <FormRow>
          <FormField label="Prénom" value={formData.prenom} onChange={(e) => setFormData({ ...formData, prenom: e.target.value })} required />
          <FormField label="Nom" value={formData.nom} onChange={(e) => setFormData({ ...formData, nom: e.target.value })} required />
        </FormRow>
        <FormField label="Poste" value={formData.poste} onChange={(e) => setFormData({ ...formData, poste: e.target.value })} />
        <FormSelect label="Département" value={formData.departement} onChange={(e) => setFormData({ ...formData, departement: e.target.value as string })} options={departementOptions} />
        <FormField label="Email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
        <FormField label="Téléphone" value={formData.telephone} onChange={(e) => setFormData({ ...formData, telephone: e.target.value })} />
      </FormModal>

      {/* Delete Modal */}
      <ConfirmModal
        open={deleteModal.isOpen}
        onClose={deleteModal.close}
        onConfirm={handleDelete}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer ${deleteModal.data?.prenom} ${deleteModal.data?.nom} ?`}
        confirmText="Supprimer"
        variant="danger"
      />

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
