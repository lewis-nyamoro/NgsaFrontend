// Employee Types
export interface Employee {
  id: number;
  nom: string;
  prenom: string;
  poste: string;
  departement: string;
  email: string;
  telephone: string;
  dateEmbauche: string;
  statut: 'actif' | 'conge' | 'mission' | 'inactif';
  avatar?: string;
}

export interface EmployeeFormData {
  nom: string;
  prenom: string;
  poste: string;
  departement: string;
  email: string;
  telephone: string;
}

export const initialEmployeeForm: EmployeeFormData = {
  nom: '',
  prenom: '',
  poste: '',
  departement: '',
  email: '',
  telephone: '',
};
