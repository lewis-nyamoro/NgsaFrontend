'use client';

import { FormModal } from '../../common/modals/FormModal';
import { FormField } from '../../common/forms/FormField';
import { FormSelect } from '../../common/forms/FormSelect';
import { FormRow } from '../../common/forms/FormRow';
import { EmployeeFormData } from './types';
import { departementsOptions } from './data';

interface EmployeeFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
  formData: EmployeeFormData;
  onFormChange: (data: EmployeeFormData) => void;
  isEdit?: boolean;
}

export function EmployeeFormModal({
  open,
  onClose,
  onSubmit,
  formData,
  onFormChange,
  isEdit = false,
}: EmployeeFormModalProps) {
  return (
    <FormModal
      open={open}
      onClose={onClose}
      onSubmit={onSubmit}
      title={isEdit ? 'Modifier l\'employé' : 'Nouvel employé'}
      submitText={isEdit ? 'Enregistrer' : 'Ajouter'}
      submitDisabled={!formData.nom || !formData.prenom}
    >
      <FormRow>
        <FormField
          label="Prénom"
          value={formData.prenom}
          onChange={(e) => onFormChange({ ...formData, prenom: e.target.value })}
          required
        />
        <FormField
          label="Nom"
          value={formData.nom}
          onChange={(e) => onFormChange({ ...formData, nom: e.target.value })}
          required
        />
      </FormRow>
      <FormField
        label="Poste"
        value={formData.poste}
        onChange={(e) => onFormChange({ ...formData, poste: e.target.value })}
      />
      <FormSelect
        label="Département"
        value={formData.departement}
        onChange={(e) => onFormChange({ ...formData, departement: e.target.value as string })}
        options={departementsOptions}
      />
      <FormField
        label="Email"
        type="email"
        value={formData.email}
        onChange={(e) => onFormChange({ ...formData, email: e.target.value })}
      />
      <FormField
        label="Téléphone"
        value={formData.telephone}
        onChange={(e) => onFormChange({ ...formData, telephone: e.target.value })}
      />
    </FormModal>
  );
}
