/**
 * @fileoverview Configuration Modals for My Business
 * Various modal components for business configuration
 */

'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  IconButton,
  Typography,
  Stack,
  Divider,
} from '@mui/material';
import {
  Close,
  Language,
  Facebook,
  Instagram,
  Twitter,
  AccountBalance,
  AttachMoney,
  Description,
  Payment,
  Settings,
} from '@mui/icons-material';

// ============================================
// TYPES
// ============================================

interface BaseModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
}

// ============================================
// WEBSITE CONFIG MODAL
// ============================================

export function WebsiteConfigModal({ open, onClose, onSave }: BaseModalProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    onSave({
      url: formData.get('url'),
      description: formData.get('description'),
    });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center" gap={1}>
            <Language color="primary" />
            <Typography variant="h6">Configuration du site web</Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={3}>
            <TextField
              name="url"
              label="URL du site web"
              placeholder="https://www.example.com"
              fullWidth
              required
            />
            <TextField
              name="description"
              label="Description"
              placeholder="Description de votre site web"
              multiline
              rows={3}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Annuler</Button>
          <Button type="submit" variant="contained">
            Enregistrer
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

// ============================================
// SOCIAL MEDIA CONFIG MODAL
// ============================================

export function SocialMediaConfigModal({ open, onClose, onSave }: BaseModalProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    onSave({
      facebook: formData.get('facebook'),
      instagram: formData.get('instagram'),
      twitter: formData.get('twitter'),
      linkedin: formData.get('linkedin'),
    });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center" gap={1}>
            <Facebook color="primary" />
            <Typography variant="h6">Réseaux sociaux</Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={3}>
            <TextField
              name="facebook"
              label="Facebook"
              placeholder="https://facebook.com/..."
              fullWidth
              InputProps={{
                startAdornment: <Facebook sx={{ mr: 1, color: 'action.active' }} />,
              }}
            />
            <TextField
              name="instagram"
              label="Instagram"
              placeholder="https://instagram.com/..."
              fullWidth
              InputProps={{
                startAdornment: <Instagram sx={{ mr: 1, color: 'action.active' }} />,
              }}
            />
            <TextField
              name="twitter"
              label="Twitter"
              placeholder="https://twitter.com/..."
              fullWidth
              InputProps={{
                startAdornment: <Twitter sx={{ mr: 1, color: 'action.active' }} />,
              }}
            />
            <TextField
              name="linkedin"
              label="LinkedIn"
              placeholder="https://linkedin.com/..."
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Annuler</Button>
          <Button type="submit" variant="contained">
            Enregistrer
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

// ============================================
// BANK ACCOUNTS CONFIG MODAL
// ============================================

export function BankAccountsConfigModal({ open, onClose, onSave }: BaseModalProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    onSave({
      bankName: formData.get('bankName'),
      accountNumber: formData.get('accountNumber'),
      iban: formData.get('iban'),
      swift: formData.get('swift'),
    });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center" gap={1}>
            <AccountBalance color="primary" />
            <Typography variant="h6">Comptes bancaires</Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={3}>
            <TextField
              name="bankName"
              label="Nom de la banque"
              placeholder="Ex: Banque Atlantique"
              fullWidth
              required
            />
            <TextField
              name="accountNumber"
              label="Numéro de compte"
              placeholder="Ex: 123456789"
              fullWidth
              required
            />
            <TextField
              name="iban"
              label="IBAN"
              placeholder="Ex: CM21 1234 5678 9012 3456 7890 12"
              fullWidth
            />
            <TextField
              name="swift"
              label="Code SWIFT/BIC"
              placeholder="Ex: ABCMCMCX"
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Annuler</Button>
          <Button type="submit" variant="contained">
            Enregistrer
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

// ============================================
// CAPITAL CONFIG MODAL
// ============================================

export function CapitalConfigModal({ open, onClose, onSave }: BaseModalProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    onSave({
      amount: formData.get('amount'),
      currency: formData.get('currency'),
      shares: formData.get('shares'),
    });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center" gap={1}>
            <AttachMoney color="primary" />
            <Typography variant="h6">Capital social</Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={3}>
            <TextField
              name="amount"
              label="Montant du capital"
              type="number"
              placeholder="Ex: 1000000"
              fullWidth
              required
            />
            <TextField
              name="currency"
              label="Devise"
              placeholder="Ex: XAF"
              fullWidth
              required
            />
            <TextField
              name="shares"
              label="Nombre d'actions"
              type="number"
              placeholder="Ex: 1000"
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Annuler</Button>
          <Button type="submit" variant="contained">
            Enregistrer
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

// ============================================
// PROCEDURES CONFIG MODAL
// ============================================

export function ProceduresConfigModal({ open, onClose, onSave }: BaseModalProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    onSave({
      title: formData.get('title'),
      description: formData.get('description'),
      category: formData.get('category'),
    });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center" gap={1}>
            <Description color="primary" />
            <Typography variant="h6">Procédures</Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={3}>
            <TextField
              name="title"
              label="Titre de la procédure"
              placeholder="Ex: Procédure de validation des factures"
              fullWidth
              required
            />
            <TextField
              name="category"
              label="Catégorie"
              placeholder="Ex: Finance, RH, Admin"
              fullWidth
            />
            <TextField
              name="description"
              label="Description"
              placeholder="Décrivez la procédure..."
              multiline
              rows={4}
              fullWidth
              required
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Annuler</Button>
          <Button type="submit" variant="contained">
            Enregistrer
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

// ============================================
// DOHONE CONFIG MODAL
// ============================================

export function DohoneConfigModal({ open, onClose, onSave }: BaseModalProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    onSave({
      merchantKey: formData.get('merchantKey'),
      apiKey: formData.get('apiKey'),
      webhookUrl: formData.get('webhookUrl'),
    });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center" gap={1}>
            <Payment color="primary" />
            <Typography variant="h6">Configuration Dohone</Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={3}>
            <TextField
              name="merchantKey"
              label="Merchant Key"
              placeholder="Votre clé marchand Dohone"
              fullWidth
              required
            />
            <TextField
              name="apiKey"
              label="API Key"
              type="password"
              placeholder="Votre clé API"
              fullWidth
              required
            />
            <TextField
              name="webhookUrl"
              label="Webhook URL"
              placeholder="https://votre-site.com/webhook"
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Annuler</Button>
          <Button type="submit" variant="contained">
            Enregistrer
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

// ============================================
// GENERIC CONFIG MODAL
// ============================================

export function GenericConfigModal({ open, onClose, onSave }: BaseModalProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    onSave({
      key: formData.get('key'),
      value: formData.get('value'),
    });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center" gap={1}>
            <Settings color="primary" />
            <Typography variant="h6">Configuration générale</Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={3}>
            <TextField
              name="key"
              label="Clé"
              placeholder="Ex: email_notifications"
              fullWidth
              required
            />
            <TextField
              name="value"
              label="Valeur"
              placeholder="Ex: true"
              fullWidth
              required
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Annuler</Button>
          <Button type="submit" variant="contained">
            Enregistrer
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
