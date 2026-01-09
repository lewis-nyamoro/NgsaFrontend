/**
 * @fileoverview Transaction Form Modal Component
 * Modal for creating transactions
 */

'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  IconButton,
  Typography,
  Stack,
  InputAdornment,
} from '@mui/material';
import { Close } from '@mui/icons-material';
import { Transaction, TransactionType, Caisse } from '../types';

// ============================================
// TYPES
// ============================================

export interface TransactionFormData {
  type: TransactionType;
  montant: number;
  description: string;
  caisseId: string;
  caisseDestinationId?: string;
  categorie: string;
}

export interface TransactionFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: TransactionFormData) => void;
  caisses: Caisse[];
  transaction?: Transaction | null;
  isLoading?: boolean;
}

// ============================================
// CONSTANTS
// ============================================

const categories = [
  'Ventes',
  'Achats',
  'Salaires',
  'Charges',
  'Investissements',
  'Remboursements',
  'Autres',
];

// ============================================
// COMPONENT
// ============================================

export function TransactionFormModal({
  open,
  onClose,
  onSubmit,
  caisses,
  transaction,
  isLoading = false,
}: TransactionFormModalProps) {
  const [formData, setFormData] = useState<TransactionFormData>({
    type: 'entree',
    montant: 0,
    description: '',
    caisseId: '',
    caisseDestinationId: '',
    categorie: '',
  });

  useEffect(() => {
    if (transaction) {
      setFormData({
        type: transaction.type,
        montant: transaction.montant,
        description: transaction.description,
        caisseId: String(transaction.caisseId),
        categorie: transaction.categorie || '',
      });
    } else {
      setFormData({
        type: 'entree',
        montant: 0,
        description: '',
        caisseId: caisses[0]?.id ? String(caisses[0].id) : '',
        caisseDestinationId: '',
        categorie: '',
      });
    }
  }, [transaction, open, caisses]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" fontWeight={600}>
          {transaction ? 'Modifier la transaction' : 'Nouvelle transaction'}
        </Typography>
        <IconButton onClick={onClose} size="small">
          <Close />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={3}>
            <FormControl fullWidth required>
              <InputLabel>Type de transaction</InputLabel>
              <Select
                value={formData.type}
                label="Type de transaction"
                onChange={(e) => setFormData({ ...formData, type: e.target.value as TransactionType })}
              >
                <MenuItem value="entree">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main' }} />
                    Entrée
                  </Box>
                </MenuItem>
                <MenuItem value="sortie">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'error.main' }} />
                    Sortie
                  </Box>
                </MenuItem>
                <MenuItem value="transfert">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'info.main' }} />
                    Transfert
                  </Box>
                </MenuItem>
              </Select>
            </FormControl>

            <TextField
              label="Montant"
              type="number"
              value={formData.montant}
              onChange={(e) => setFormData({ ...formData, montant: Number(e.target.value) })}
              required
              fullWidth
              InputProps={{
                startAdornment: <InputAdornment position="start">XAF</InputAdornment>,
              }}
            />

            <FormControl fullWidth required>
              <InputLabel>Caisse {formData.type === 'transfert' ? 'source' : ''}</InputLabel>
              <Select
                value={formData.caisseId}
                label={`Caisse ${formData.type === 'transfert' ? 'source' : ''}`}
                onChange={(e) => setFormData({ ...formData, caisseId: e.target.value })}
              >
                {caisses.map((caisse) => (
                  <MenuItem key={caisse.id} value={String(caisse.id)}>
                    {caisse.nom}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {formData.type === 'transfert' && (
              <FormControl fullWidth required>
                <InputLabel>Caisse destination</InputLabel>
                <Select
                  value={formData.caisseDestinationId}
                  label="Caisse destination"
                  onChange={(e) => setFormData({ ...formData, caisseDestinationId: e.target.value })}
                >
                  {caisses
                    .filter((c) => String(c.id) !== formData.caisseId)
                    .map((caisse) => (
                      <MenuItem key={caisse.id} value={String(caisse.id)}>
                        {caisse.nom}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            )}

            <TextField
              label="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              multiline
              rows={2}
              fullWidth
            />

            <FormControl fullWidth>
              <InputLabel>Catégorie</InputLabel>
              <Select
                value={formData.categorie}
                label="Catégorie"
                onChange={(e) => setFormData({ ...formData, categorie: e.target.value })}
              >
                {categories.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} disabled={isLoading}>
            Annuler
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isLoading || !formData.montant || !formData.description || !formData.caisseId}
          >
            {isLoading ? 'Enregistrement...' : transaction ? 'Modifier' : 'Créer'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
