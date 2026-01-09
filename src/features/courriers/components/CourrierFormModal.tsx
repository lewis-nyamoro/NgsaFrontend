'use client';

import { Avatar, Box, Typography, Button, Alert, Stack } from '@mui/material';
import { Inbox, Send, CloudUpload, Forward, Reply as ReplyIcon } from '@mui/icons-material';
import { FormModal } from '../../../components/common/modals/FormModal';
import { FormField } from '../../../components/common/forms/FormField';
import { FormSelect } from '../../../components/common/forms/FormSelect';
import { Courrier } from '@/features/courriers/types';
import { CourrierFormData } from '../types';

// Create/Edit Modal
interface CourrierCreateModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
  type: 'entrant' | 'sortant';
  formData: CourrierFormData;
  onFormChange: (data: CourrierFormData) => void;
}

export function CourrierCreateModal({
  open,
  onClose,
  onSubmit,
  type,
  formData,
  onFormChange,
}: CourrierCreateModalProps) {
  return (
    <FormModal
      open={open}
      onClose={onClose}
      onSubmit={onSubmit}
      title={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ bgcolor: type === 'entrant' ? '#EAF3FD' : '#E6F5F0' }}>
            {type === 'entrant' ? <Inbox sx={{ color: '#3385F0' }} /> : <Send sx={{ color: '#099F69' }} />}
          </Avatar>
          <Typography variant="h6" fontWeight={600}>
            Nouveau courrier {type}
          </Typography>
        </Box>
      }
      submitText="Enregistrer"
      submitDisabled={!formData.objet}
    >
      <FormField
        label="Objet"
        value={formData.objet}
        onChange={(e) => onFormChange({ ...formData, objet: e.target.value })}
        required
      />
      {type === 'entrant' ? (
        <FormField
          label="Expéditeur"
          value={formData.expediteur}
          onChange={(e) => onFormChange({ ...formData, expediteur: e.target.value })}
          required
        />
      ) : (
        <FormField
          label="Destinataire"
          value={formData.destinataire}
          onChange={(e) => onFormChange({ ...formData, destinataire: e.target.value })}
          required
        />
      )}
     <FormSelect
        label="Service"
        value={formData.service}
        onChange={(e) => onFormChange({ ...formData, service: e.target.value as string })}
        options={}
      />
      <FormSelect
        label="Priorité"
        value={formData.priorite}
        onChange={(e) => onFormChange({ ...formData, priorite: e.target.value as 'normale' | 'urgente' })}
        options={prioriteOptions}
      />
      <FormField
        label="Contenu"
        multiline
        rows={4}
        value={formData.contenu}
        onChange={(e) => onFormChange({ ...formData, contenu: e.target.value })}
      />
      <Button variant="outlined" startIcon={<CloudUpload />} sx={{ alignSelf: 'flex-start' }}>
        Ajouter des pièces jointes
      </Button>
    </FormModal>
  );
}

// Forward Modal
interface CourrierForwardModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
  courrier: Courrier | null;
}

export function CourrierForwardModal({
  open,
  onClose,
  onSubmit,
  courrier,
}: CourrierForwardModalProps) {
  if (!courrier) return null;

  return (
    <FormModal
      open={open}
      onClose={onClose}
      onSubmit={onSubmit}
      title="Transférer le courrier"
      submitText="Transférer"
      titleIcon={<Forward />}
    >
      <Alert severity="info">
        Courrier: <strong>{courrier.reference || courrier.id}</strong> - {courrier.objet || courrier.subject}
      </Alert>
      <FormSelect
        label="Service destinataire"
        options={servicesOptions}
      />
      <FormField
        label="Commentaire"
        multiline
        rows={3}
        placeholder="Ajoutez un commentaire pour le destinataire..."
      />
    </FormModal>
  );
}

// Reply Modal
interface CourrierReplyModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
  courrier: Courrier | null;
}

export function CourrierReplyModal({
  open,
  onClose,
  onSubmit,
  courrier,
}: CourrierReplyModalProps) {
  if (!courrier) return null;

  return (
    <FormModal
      open={open}
      onClose={onClose}
      onSubmit={onSubmit}
      title="Répondre au courrier"
      submitText="Envoyer"
      titleIcon={<ReplyIcon />}
    >
      <Alert severity="info">
        En réponse à: <strong>{courrier.reference || courrier.id}</strong>
      </Alert>
      <FormField
        label="Destinataire"
        defaultValue={courrier.type === 'entrant' ? (courrier.expediteur || courrier.sender) : (courrier.destinataire || 'Non spécifié')}
        InputProps={{ readOnly: true }}
      />
      <FormField
        label="Objet"
        defaultValue={`RE: ${courrier.objet || courrier.subject}`}
      />
      <FormField
        label="Contenu de la réponse"
        multiline
        rows={5}
        placeholder="Rédigez votre réponse..."
      />
      <Button variant="outlined" startIcon={<CloudUpload />} sx={{ alignSelf: 'flex-start' }}>
        Ajouter des pièces jointes
      </Button>
    </FormModal>
  );
}

// Export all
export { CourrierCreateModal as CourrierFormModal };
