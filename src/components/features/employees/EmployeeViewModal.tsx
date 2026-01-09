'use client';

import { Box, Typography, Avatar, Chip, Button, Divider } from '@mui/material';
import { Email, Phone, Business, CalendarToday, Badge, Edit } from '@mui/icons-material';
import { BaseModal } from '../../common/modals/BaseModal';
import { Employee } from './types';

interface EmployeeViewModalProps {
  open: boolean;
  onClose: () => void;
  employee: Employee | null;
  onEdit?: (employee: Employee) => void;
}

const getStatutChip = (statut: Employee['statut']) => {
  const config = {
    actif: { label: 'Actif', color: '#099F69', bg: '#E6F5F0' },
    conge: { label: 'En congé', color: '#F68D2A', bg: '#FEEFE1' },
    mission: { label: 'En mission', color: '#3385F0', bg: '#EAF3FD' },
    inactif: { label: 'Inactif', color: '#77878F', bg: '#F4F7F9' },
  };
  const { label, color, bg } = config[statut];
  return <Chip label={label} size="small" sx={{ bgcolor: bg, color, fontWeight: 500 }} />;
};

export function EmployeeViewModal({ open, onClose, employee, onEdit }: EmployeeViewModalProps) {
  if (!employee) return null;

  const getInitials = (nom: string, prenom: string) => `${prenom[0]}${nom[0]}`;

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ width: 48, height: 48, bgcolor: 'primary.main', fontSize: '1.2rem' }}>
            {getInitials(employee.nom, employee.prenom)}
          </Avatar>
          <Box>
            <Typography variant="h6" fontWeight={600}>
              {employee.prenom} {employee.nom}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {employee.poste}
            </Typography>
          </Box>
        </Box>
      }
      maxWidth="sm"
      actions={
        <>
          <Button variant="outlined" onClick={onClose}>Fermer</Button>
          <Button variant="contained" startIcon={<Edit />} onClick={() => { onClose(); onEdit?.(employee); }}>
            Modifier
          </Button>
        </>
      }
    >
      {/* Info Grid */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ bgcolor: '#EAF3FD', width: 40, height: 40 }}>
            <Business sx={{ color: '#3385F0' }} />
          </Avatar>
          <Box>
            <Typography variant="caption" color="text.secondary">Département</Typography>
            <Typography variant="body2" fontWeight={500}>{employee.departement}</Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ bgcolor: '#FEEFE1', width: 40, height: 40 }}>
            <CalendarToday sx={{ color: '#F68D2A' }} />
          </Avatar>
          <Box>
            <Typography variant="caption" color="text.secondary">Date d'embauche</Typography>
            <Typography variant="body2" fontWeight={500}>{employee.dateEmbauche}</Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ bgcolor: '#F2E4FE', width: 40, height: 40 }}>
            <Email sx={{ color: '#A641FA' }} />
          </Avatar>
          <Box>
            <Typography variant="caption" color="text.secondary">Email</Typography>
            <Typography variant="body2" fontWeight={500}>{employee.email}</Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ bgcolor: '#E6F5F0', width: 40, height: 40 }}>
            <Phone sx={{ color: '#099F69' }} />
          </Avatar>
          <Box>
            <Typography variant="caption" color="text.secondary">Téléphone</Typography>
            <Typography variant="body2" fontWeight={500}>{employee.telephone}</Typography>
          </Box>
        </Box>
      </Box>

      <Divider sx={{ my: 2 }} />

      {/* Status */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Typography variant="body2" color="text.secondary">Statut:</Typography>
        {getStatutChip(employee.statut)}
      </Box>
    </BaseModal>
  );
}
