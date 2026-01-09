'use client';

import { useState } from 'react';
import { 
  Box, 
  Paper, 
  Typography, 
  Tabs, 
  Tab, 
  Button, 
  Avatar, 
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  alpha,
  Tooltip
} from '@mui/material';
import { 
  Business, 
  Add, 
  PersonAdd, 
  Settings, 
  Visibility,
  Campaign,
  AccountBalance,
  People,
  Gavel,
  Computer,
  Send,
  CheckCircle,
  Schedule,
  MoreVert,
  Refresh
} from '@mui/icons-material';

// Components
import { PageContainer } from '@/components/common/layout/PageContainer';
import { PageHeader } from '@/components/common/layout/PageHeader';
import { AppSnackbar } from '@/components/common/feedback/AppSnackbar';
import { useSnackbar } from '@/hooks/useSnackbar';
import { useModal } from '@/hooks/useModal';

// Feature Components
import { OnboardingProgress } from '@/components/features/my-business/OnboardingProgress';
import { ConfigurationCard } from '@/components/features/my-business/ConfigurationCard';
import { EmployeeInviteModal, EmployeeInviteData } from '@/components/features/my-business/EmployeeInviteModal';
import { BusinessSetupWizard, BusinessSetupData } from '@/components/features/my-business/BusinessSetupWizard';
import { AICapabilitiesSection } from '@/components/features/my-business/AICapabilitiesSection';
import {
  WebsiteConfigModal,
  SocialMediaConfigModal,
  BankAccountsConfigModal,
  CapitalConfigModal,
  ProceduresConfigModal,
  DohoneConfigModal,
  GenericConfigModal,
} from '@/components/features/my-business/ConfigurationModals';
import { 
  configurationSteps, 
  sampleEmployees, 
  sampleProgress 
} from '@/components/features/my-business/data';
import { ConfigurationStep, Employee } from '@/components/features/my-business/types';

const categoryTabs = [
  { label: 'Tout', value: 'all', icon: <Settings /> },
  { label: 'Marketing', value: 'marketing', icon: <Campaign /> },
  { label: 'Finance', value: 'finance', icon: <AccountBalance /> },
  { label: 'RH', value: 'hr', icon: <People /> },
  { label: 'Juridique', value: 'legal', icon: <Gavel /> },
  { label: 'Technique', value: 'tech', icon: <Computer /> },
];

export default function MyBusinessPage() {
  // State
  const [activeTab, setActiveTab] = useState(0);
  const [steps, setSteps] = useState<ConfigurationStep[]>(configurationSteps);
  const [employees, setEmployees] = useState<Employee[]>(sampleEmployees);
  const [showVitrine, setShowVitrine] = useState(false);

  // Modals
  const inviteModal = useModal();
  const setupWizard = useModal();
  const [activeConfigStep, setActiveConfigStep] = useState<ConfigurationStep | null>(null);
  
  // Configuration Modals State
  const [websiteModalOpen, setWebsiteModalOpen] = useState(false);
  const [socialModalOpen, setSocialModalOpen] = useState(false);
  const [banksModalOpen, setBanksModalOpen] = useState(false);
  const [capitalModalOpen, setCapitalModalOpen] = useState(false);
  const [proceduresModalOpen, setProceduresModalOpen] = useState(false);
  const [dohoneModalOpen, setDohoneModalOpen] = useState(false);
  const [genericModalOpen, setGenericModalOpen] = useState(false);

  // Snackbar
  const snackbar = useSnackbar();

  // Filter steps by category
  const filteredSteps = activeTab === 0 
    ? steps 
    : steps.filter(s => s.category === categoryTabs[activeTab].value);

  // Handlers
  const handleStepClick = (step: ConfigurationStep) => {
    setActiveConfigStep(step);
    
    // Open the appropriate modal based on step id
    switch (step.id) {
      case 'website':
        setWebsiteModalOpen(true);
        break;
      case 'social':
        setSocialModalOpen(true);
        break;
      case 'banks':
        setBanksModalOpen(true);
        break;
      case 'capital':
        setCapitalModalOpen(true);
        break;
      case 'procedures':
        setProceduresModalOpen(true);
        break;
      case 'dohone':
        setDohoneModalOpen(true);
        break;
      default:
        setGenericModalOpen(true);
        break;
    }
  };

  const markStepCompleted = (stepId: string) => {
    setSteps(prev => prev.map(s => 
      s.id === stepId ? { ...s, status: 'completed' as const, progress: 100 } : s
    ));
    snackbar.showSuccess(`Configuration terminée !`);
  };

  const handleInvite = (data: EmployeeInviteData) => {
    const newEmployee: Employee = {
      id: String(Date.now()),
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      whatsapp: data.whatsapp,
      role: data.role,
      department: data.department,
      status: 'pending',
      invitedAt: new Date().toISOString().split('T')[0],
    };
    setEmployees(prev => [...prev, newEmployee]);
    snackbar.showSuccess(`Invitation envoyée à ${data.firstName} ${data.lastName}`);
  };

  const handleSetupComplete = (data: BusinessSetupData) => {
    snackbar.showSuccess(`Entreprise "${data.businessName}" enregistrée avec succès !`);
  };

  const handleResendInvite = (employee: Employee) => {
    snackbar.showInfo(`Invitation renvoyée à ${employee.firstName}`);
  };

  // Stats
  const completedSteps = steps.filter(s => s.status === 'completed').length;
  const requiredSteps = steps.filter(s => s.required);
  const completedRequired = requiredSteps.filter(s => s.status === 'completed').length;

  return (
    <PageContainer>
      <PageHeader
        title="My Business"
        subtitle="Configuration et gestion de votre entreprise"
        actions={[
          { label: 'Inviter un collaborateur', icon: <PersonAdd />, onClick: () => inviteModal.open(), variant: 'outlined' },
          { label: 'Nouvelle entreprise', icon: <Add />, onClick: () => setupWizard.open() },
        ]}
      />

      {/* Toggle Vitrine */}
      <Box sx={{ mb: 3 }}>
        <Button 
          variant={showVitrine ? 'contained' : 'outlined'}
          onClick={() => setShowVitrine(!showVitrine)}
          startIcon={<Visibility />}
        >
          {showVitrine ? 'Masquer la vitrine' : 'Voir la vitrine Nyamoro'}
        </Button>
      </Box>

      {/* Vitrine Section */}
      {showVitrine && <AICapabilitiesSection />}

      {/* Progress Overview */}
      <OnboardingProgress 
        progress={sampleProgress}
        businessName="Ma Société SARL"
        businessType="SARL - Commerce & Distribution"
      />

      {/* Quick Stats */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2, mb: 3 }}>
        <Paper sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: alpha('#3385F0', 0.1), color: '#3385F0' }}>
            <Settings />
          </Avatar>
          <Box>
            <Typography variant="h5" fontWeight={700}>{completedSteps}/{steps.length}</Typography>
            <Typography variant="body2" color="text.secondary">Configurations terminées</Typography>
          </Box>
        </Paper>
        <Paper sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: alpha('#D02241', 0.1), color: '#D02241' }}>
            <CheckCircle />
          </Avatar>
          <Box>
            <Typography variant="h5" fontWeight={700}>{completedRequired}/{requiredSteps.length}</Typography>
            <Typography variant="body2" color="text.secondary">Étapes requises</Typography>
          </Box>
        </Paper>
        <Paper sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: alpha('#099F69', 0.1), color: '#099F69' }}>
            <People />
          </Avatar>
          <Box>
            <Typography variant="h5" fontWeight={700}>{employees.filter(e => e.status === 'active').length}/{employees.length}</Typography>
            <Typography variant="body2" color="text.secondary">Collaborateurs connectés</Typography>
          </Box>
        </Paper>
      </Box>

      {/* Configuration Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs 
          value={activeTab} 
          onChange={(_, v) => setActiveTab(v)}
          sx={{ borderBottom: '1px solid', borderColor: 'divider', px: 2 }}
        >
          {categoryTabs.map((tab, index) => (
            <Tab 
              key={tab.value} 
              label={tab.label} 
              icon={tab.icon} 
              iconPosition="start"
              sx={{ minHeight: 56 }}
            />
          ))}
        </Tabs>

        {/* Configuration Cards Grid */}
        <Box sx={{ p: 2 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }, gap: 2 }}>
            {filteredSteps.map((step) => (
              <ConfigurationCard 
                key={step.id} 
                step={step} 
                onClick={() => handleStepClick(step)} 
              />
            ))}
          </Box>
        </Box>
      </Paper>

      {/* Team Section */}
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box>
            <Typography variant="h6" fontWeight={600}>Équipe</Typography>
            <Typography variant="body2" color="text.secondary">
              Gérez les accès de vos collaborateurs
            </Typography>
          </Box>
          <Button 
            variant="outlined" 
            startIcon={<PersonAdd />}
            onClick={() => inviteModal.open()}
          >
            Inviter
          </Button>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Collaborateur</TableCell>
                <TableCell>Rôle</TableCell>
                <TableCell>Contact</TableCell>
                <TableCell>Statut</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {employees.map((employee) => (
                <TableRow key={employee.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: '0.85rem' }}>
                        {employee.firstName[0]}{employee.lastName[0]}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={500}>
                          {employee.firstName} {employee.lastName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {employee.department}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{employee.role}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{employee.email}</Typography>
                    <Typography variant="caption" color="text.secondary">{employee.phone}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={employee.status === 'active' ? 'Connecté' : employee.status === 'pending' ? 'En attente' : 'Inactif'}
                      size="small"
                      color={employee.status === 'active' ? 'success' : employee.status === 'pending' ? 'warning' : 'default'}
                      icon={employee.status === 'active' ? <CheckCircle /> : <Schedule />}
                    />
                  </TableCell>
                  <TableCell align="right">
                    {employee.status === 'pending' && (
                      <Tooltip title="Renvoyer l'invitation">
                        <IconButton size="small" onClick={() => handleResendInvite(employee)}>
                          <Refresh fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    <IconButton size="small">
                      <MoreVert fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Modals */}
      <EmployeeInviteModal 
        open={inviteModal.isOpen}
        onClose={inviteModal.close}
        onInvite={handleInvite}
      />

      <BusinessSetupWizard
        open={setupWizard.isOpen}
        onClose={setupWizard.close}
        onComplete={handleSetupComplete}
      />

      {/* Configuration Modals */}
      <WebsiteConfigModal
        open={websiteModalOpen}
        onClose={() => setWebsiteModalOpen(false)}
        onSave={(data) => {
          console.log('Website config:', data);
          markStepCompleted('website');
        }}
      />

      <SocialMediaConfigModal
        open={socialModalOpen}
        onClose={() => setSocialModalOpen(false)}
        onSave={(data) => {
          console.log('Social media config:', data);
          markStepCompleted('social');
        }}
      />

      <BankAccountsConfigModal
        open={banksModalOpen}
        onClose={() => setBanksModalOpen(false)}
        onSave={(data) => {
          console.log('Bank accounts:', data);
          markStepCompleted('banks');
        }}
      />

      <CapitalConfigModal
        open={capitalModalOpen}
        onClose={() => setCapitalModalOpen(false)}
        onSave={(data) => {
          console.log('Capital config:', data);
          markStepCompleted('capital');
        }}
      />

      <ProceduresConfigModal
        open={proceduresModalOpen}
        onClose={() => setProceduresModalOpen(false)}
        onSave={(data) => {
          console.log('Procedures config:', data);
          markStepCompleted('procedures');
        }}
      />

      <DohoneConfigModal
        open={dohoneModalOpen}
        onClose={() => setDohoneModalOpen(false)}
        onSave={(data) => {
          console.log('Dohone config:', data);
          markStepCompleted('dohone');
        }}
      />

      <GenericConfigModal
        open={genericModalOpen}
        onClose={() => setGenericModalOpen(false)}
        onSave={() => {
          if (activeConfigStep) {
            markStepCompleted(activeConfigStep.id);
          }
        }}
        step={activeConfigStep}
      />

      <AppSnackbar state={snackbar.state} onClose={snackbar.close} />
    </PageContainer>
  );
}
