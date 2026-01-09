'use client';

/**
 * REFACTORED EMPLOYEES PAGE
 * Reduced from ~718 lines to ~200 lines
 */

import { useState } from 'react';
import { Box, Paper, Tabs, Tab, TextField, InputAdornment, Stack, Typography, Avatar } from '@mui/material';
import { Search, FilterList, PersonAdd, People, Work, CalendarToday, Business, Visibility, Edit, Delete, CheckCircle, FlightTakeoff, EventAvailable, Block } from '@mui/icons-material';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

// Hooks
import { useModal } from '@/hooks/useModal';
import { useSnackbar } from '@/hooks/useSnackbar';
import { useCrud } from '@/hooks/useCrud';

// Common Components
import { PageContainer } from '@/components/common/layout/PageContainer';
import { PageHeader } from '@/components/common/layout/PageHeader';
import { ContentGrid } from '@/components/common/layout/ContentGrid';
import { StatCard } from '@/components/common/cards/StatCard';
import { AppSnackbar } from '@/components/common/feedback/AppSnackbar';
import { ConfirmModal } from '@/components/common/modals/ConfirmModal';
import { FormModal } from '@/components/common/modals/FormModal';
import { ActionMenu, ActionMenuItem } from '@/components/common/menus/ActionMenu';
import { FormSelect } from '@/components/common/forms/FormSelect';

// Feature Components
import { EmployeeTable } from '@/components/features/employees/EmployeeTable';
import { EmployeeViewModal } from '@/components/features/employees/EmployeeViewModal';
import { EmployeeFormModal } from '@/components/features/employees/EmployeeFormModal';
import { Employee, EmployeeFormData, initialEmployeeForm } from '@/components/features/employees/types';
import { employeesData, departementsOptions, departementData } from '@/components/features/employees/data';

export default function EmployeesPage() {
  // State
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState<EmployeeFormData>(initialEmployeeForm);

  // CRUD
  const { items: employees, add, update, remove } = useCrud<Employee>(employeesData);

  // Modals
  const viewModal = useModal<Employee>();
  const createModal = useModal();
  const editModal = useModal<Employee>();
  const deleteModal = useModal<Employee>();
  const filterModal = useModal();

  // Menu
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuEmployee, setMenuEmployee] = useState<Employee | null>(null);

  // Snackbar
  const snackbar = useSnackbar();

  // Stats
  const stats = [
    { label: 'Total Employés', value: employees.length, icon: <People />, color: '#3385F0', bgColor: '#EAF3FD' },
    { label: 'En activité', value: employees.filter(e => e.statut === 'actif').length, icon: <Work />, color: '#099F69', bgColor: '#E6F5F0' },
    { label: 'En congé', value: employees.filter(e => e.statut === 'conge').length, icon: <CalendarToday />, color: '#F68D2A', bgColor: '#FEEFE1' },
    { label: 'En mission', value: employees.filter(e => e.statut === 'mission').length, icon: <Business />, color: '#A641FA', bgColor: '#F2E4FE' },
  ];

  // Handlers
  const handleCreate = () => {
    const nouveau: Employee = {
      id: Date.now(),
      ...formData,
      dateEmbauche: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
      statut: 'actif',
    };
    add(nouveau);
    createModal.close();
    setFormData(initialEmployeeForm);
    snackbar.showSuccess('Employé ajouté avec succès');
  };

  const handleChangeStatus = (status: Employee['statut']) => {
    if (menuEmployee) {
      update(menuEmployee.id, { statut: status });
      snackbar.showSuccess(`Statut modifié: ${status}`);
    }
    setMenuAnchor(null);
  };

  const handleDelete = () => {
    if (deleteModal.data) {
      remove(deleteModal.data.id);
      deleteModal.close();
      snackbar.showInfo('Employé supprimé');
    }
  };

  // Menu items
  const menuItems: ActionMenuItem[] = [
    { id: 'view', label: 'Voir profil', icon: <Visibility fontSize="small" />, onClick: () => { if (menuEmployee) viewModal.open(menuEmployee); setMenuAnchor(null); } },
    { id: 'edit', label: 'Modifier', icon: <Edit fontSize="small" />, onClick: () => { if (menuEmployee) editModal.open(menuEmployee); setMenuAnchor(null); }, dividerAfter: true },
    { id: 'actif', label: 'Marquer actif', icon: <CheckCircle fontSize="small" />, onClick: () => handleChangeStatus('actif') },
    { id: 'conge', label: 'Mettre en congé', icon: <EventAvailable fontSize="small" />, onClick: () => handleChangeStatus('conge') },
    { id: 'mission', label: 'Mettre en mission', icon: <FlightTakeoff fontSize="small" />, onClick: () => handleChangeStatus('mission') },
    { id: 'inactif', label: 'Désactiver', icon: <Block fontSize="small" />, onClick: () => handleChangeStatus('inactif'), dividerAfter: true },
    { id: 'delete', label: 'Supprimer', icon: <Delete fontSize="small" />, color: 'error.main', onClick: () => { if (menuEmployee) deleteModal.open(menuEmployee); setMenuAnchor(null); } },
  ];

  // Filter employees
  const filteredEmployees = employees.filter(e => {
    if (activeTab === 1) return e.statut === 'actif';
    if (activeTab === 2) return e.statut === 'conge';
    if (activeTab === 3) return e.statut === 'mission';
    return true;
  }).filter(e => 
    searchQuery === '' || 
    `${e.prenom} ${e.nom}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.poste.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Sidebar
  const sidebar = (
    <>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Par Département</Typography>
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
        <Stack spacing={1}>
          {departementData.map((item) => (
            <Box key={item.name} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.color }} />
                <Typography variant="body2">{item.name}</Typography>
              </Box>
              <Typography variant="body2" fontWeight={600}>{item.value}</Typography>
            </Box>
          ))}
        </Stack>
      </Paper>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Anniversaires ce mois</Typography>
        <Stack spacing={2}>
          {[{ nom: 'Marie Kouassi', date: '15 Déc', years: 4 }, { nom: 'Paul Bamba', date: '22 Déc', years: 2 }].map((item, index) => (
            <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: '0.8rem' }}>
                {item.nom.split(' ').map(n => n[0]).join('')}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" fontWeight={500}>{item.nom}</Typography>
                <Typography variant="caption" color="text.secondary">{item.date} • {item.years} ans</Typography>
              </Box>
            </Box>
          ))}
        </Stack>
      </Paper>
    </>
  );

  return (
    <PageContainer>
      <PageHeader
        title="Annuaire des Employés"
        subtitle="Gestion des profils et informations du personnel"
        actions={[{ label: 'Nouvel employé', icon: <PersonAdd />, onClick: () => createModal.open() }]}
      />

      {/* Stats */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2, mb: 3 }}>
        {stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
      </Box>

      {/* Main Content */}
      <ContentGrid sidebar={sidebar} sidebarWidth={300}>
        <Paper sx={{ overflow: 'hidden' }}>
          {/* Toolbar */}
          <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', gap: 2 }}>
            <TextField
              size="small"
              placeholder="Rechercher un employé..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
              sx={{ width: 280 }}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer' }} onClick={() => filterModal.open()}>
              <FilterList fontSize="small" />
              <Typography variant="body2">Filtrer</Typography>
            </Box>
          </Box>

          {/* Tabs */}
          <Box sx={{ px: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}>
              <Tab label="Tous" />
              <Tab label="Actifs" />
              <Tab label="En congé" />
              <Tab label="En mission" />
            </Tabs>
          </Box>

          {/* Table */}
          <EmployeeTable
            employees={filteredEmployees}
            onView={(e) => viewModal.open(e)}
            onEdit={(e) => editModal.open(e)}
            onMenuOpen={(event, e) => { setMenuAnchor(event.currentTarget); setMenuEmployee(e); }}
          />
        </Paper>
      </ContentGrid>

      {/* Modals */}
      <EmployeeViewModal
        open={viewModal.isOpen}
        onClose={viewModal.close}
        employee={viewModal.data}
        onEdit={(e) => editModal.open(e)}
      />

      <EmployeeFormModal
        open={createModal.isOpen}
        onClose={createModal.close}
        onSubmit={handleCreate}
        formData={formData}
        onFormChange={setFormData}
      />

      <EmployeeFormModal
        open={editModal.isOpen}
        onClose={editModal.close}
        onSubmit={() => { editModal.close(); snackbar.showSuccess('Employé modifié'); }}
        formData={editModal.data ? { nom: editModal.data.nom, prenom: editModal.data.prenom, poste: editModal.data.poste, departement: editModal.data.departement, email: editModal.data.email, telephone: editModal.data.telephone } : initialEmployeeForm}
        onFormChange={setFormData}
        isEdit
      />

      <ConfirmModal
        open={deleteModal.isOpen}
        onClose={deleteModal.close}
        onConfirm={handleDelete}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer ${deleteModal.data?.prenom} ${deleteModal.data?.nom} ?`}
        variant="danger"
        confirmText="Supprimer"
      />

      {/* Filter Modal */}
      <FormModal open={filterModal.isOpen} onClose={filterModal.close} onSubmit={filterModal.close} title="Filtrer les employés" submitText="Appliquer" maxWidth="xs">
        <FormSelect label="Département" options={[{ value: '', label: 'Tous' }, ...departementsOptions]} />
        <FormSelect label="Statut" options={[{ value: '', label: 'Tous' }, { value: 'actif', label: 'Actif' }, { value: 'conge', label: 'En congé' }, { value: 'mission', label: 'En mission' }]} />
      </FormModal>

      {/* Menu & Snackbar */}
      <ActionMenu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)} items={menuItems} />
      <AppSnackbar state={snackbar.state} onClose={snackbar.close} />
    </PageContainer>
  );
}
