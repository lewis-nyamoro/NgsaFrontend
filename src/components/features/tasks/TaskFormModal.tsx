'use client';

import { FormModal } from '../../common/modals/FormModal';
import { FormField } from '../../common/forms/FormField';
import { FormSelect } from '../../common/forms/FormSelect';
import { FormRow } from '../../common/forms/FormRow';
import { TaskFormData } from './types';
import { priorityOptions, statusOptions, assigneeOptions } from './data';

interface TaskFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
  formData: TaskFormData;
  onFormChange: (data: TaskFormData) => void;
  isEdit?: boolean;
}

export function TaskFormModal({
  open,
  onClose,
  onSubmit,
  formData,
  onFormChange,
  isEdit = false,
}: TaskFormModalProps) {
  return (
    <FormModal
      open={open}
      onClose={onClose}
      onSubmit={onSubmit}
      title={isEdit ? 'Modifier la tâche' : 'Nouvelle tâche'}
      submitText={isEdit ? 'Enregistrer' : 'Créer'}
      submitDisabled={!formData.title}
    >
      <FormField
        label="Titre"
        value={formData.title}
        onChange={(e) => onFormChange({ ...formData, title: e.target.value })}
        required
      />
      <FormField
        label="Description"
        multiline
        rows={3}
        value={formData.description}
        onChange={(e) => onFormChange({ ...formData, description: e.target.value })}
      />
      <FormRow>
        <FormSelect
          label="Statut"
          value={formData.status}
          onChange={(e) => onFormChange({ ...formData, status: e.target.value as TaskFormData['status'] })}
          options={statusOptions}
        />
        <FormSelect
          label="Priorité"
          value={formData.priority}
          onChange={(e) => onFormChange({ ...formData, priority: e.target.value as TaskFormData['priority'] })}
          options={priorityOptions}
        />
      </FormRow>
      <FormRow>
        <FormSelect
          label="Assigné à"
          value={formData.assignee}
          onChange={(e) => onFormChange({ ...formData, assignee: e.target.value as string })}
          options={[{ value: '', label: 'Non assigné' }, ...assigneeOptions]}
        />
        <FormField
          label="Échéance"
          type="date"
          value={formData.dueDate}
          onChange={(e) => onFormChange({ ...formData, dueDate: e.target.value })}
          InputLabelProps={{ shrink: true }}
        />
      </FormRow>
    </FormModal>
  );
}
