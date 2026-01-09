'use client';

import {
  Box,
  Typography,
  Avatar,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { Email, Phone, Visibility, Edit, MoreVert } from '@mui/icons-material';
import { Employee } from './types';

interface EmployeeTableProps {
  employees: Employee[];
  onView: (employee: Employee) => void;
  onEdit: (employee: Employee) => void;
  onMenuOpen: (event: React.MouseEvent<HTMLElement>, employee: Employee) => void;
}

const getStatutChip = (statut: Employee['statut']) => {
  const config = {
    actif: { label: 'Actif', color: '#099F69', bg: '#E6F5F0' },
    conge: { label: 'En congé', color: '#F68D2A', bg: '#FEEFE1' },
    mission: { label: 'En mission', color: '#3385F0', bg: '#EAF3FD' },
    inactif: { label: 'Inactif', color: '#77878F', bg: '#F4F7F9' },
  };
  const { label, color, bg } = config[statut];
  return <Chip label={label} size="small" sx={{ bgcolor: bg, color, fontWeight: 500, fontSize: '0.7rem', height: 22 }} />;
};

const getInitials = (nom: string, prenom: string) => `${prenom[0]}${nom[0]}`;

export function EmployeeTable({ employees, onView, onEdit, onMenuOpen }: EmployeeTableProps) {
  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Employé</TableCell>
            <TableCell>Poste</TableCell>
            <TableCell>Département</TableCell>
            <TableCell>Contact</TableCell>
            <TableCell>Statut</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {employees.map((employee) => (
            <TableRow key={employee.id} hover onClick={() => onView(employee)} sx={{ cursor: 'pointer' }}>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40 }}>
                    {getInitials(employee.nom, employee.prenom)}
                  </Avatar>
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      {employee.prenom} {employee.nom}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Depuis {employee.dateEmbauche}
                    </Typography>
                  </Box>
                </Box>
              </TableCell>
              <TableCell>
                <Typography variant="body2">{employee.poste}</Typography>
              </TableCell>
              <TableCell>
                <Chip label={employee.departement} size="small" sx={{ height: 22, fontSize: '0.7rem' }} />
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Email sx={{ fontSize: 14, color: 'text.secondary' }} />
                    <Typography variant="caption" color="text.secondary">{employee.email}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Phone sx={{ fontSize: 14, color: 'text.secondary' }} />
                    <Typography variant="caption" color="text.secondary">{employee.telephone}</Typography>
                  </Box>
                </Box>
              </TableCell>
              <TableCell>{getStatutChip(employee.statut)}</TableCell>
              <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                <IconButton size="small" onClick={() => onView(employee)}>
                  <Visibility fontSize="small" />
                </IconButton>
                <IconButton size="small" onClick={() => onEdit(employee)}>
                  <Edit fontSize="small" />
                </IconButton>
                <IconButton size="small" onClick={(e) => onMenuOpen(e, employee)}>
                  <MoreVert fontSize="small" />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
