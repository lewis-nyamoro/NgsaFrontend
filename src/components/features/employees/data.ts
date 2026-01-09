import { Employee } from './types';

export const employeesData: Employee[] = [
  { id: 1, nom: 'Kouassi', prenom: 'Marie', poste: 'Directrice Financière', departement: 'Finance', email: 'marie.k@ngsa.com', telephone: '+225 07 00 00 01', dateEmbauche: '15 Jan 2020', statut: 'actif' },
  { id: 2, nom: 'Diallo', prenom: 'Jean', poste: 'Chef de Projet', departement: 'IT', email: 'jean.d@ngsa.com', telephone: '+225 07 00 00 02', dateEmbauche: '03 Mar 2021', statut: 'actif' },
  { id: 3, nom: 'Mensah', prenom: 'Sophie', poste: 'Responsable RH', departement: 'RH', email: 'sophie.m@ngsa.com', telephone: '+225 07 00 00 03', dateEmbauche: '22 Juin 2019', statut: 'conge' },
  { id: 4, nom: 'Bamba', prenom: 'Paul', poste: 'Développeur Senior', departement: 'IT', email: 'paul.b@ngsa.com', telephone: '+225 07 00 00 04', dateEmbauche: '10 Sep 2022', statut: 'actif' },
  { id: 5, nom: 'Traoré', prenom: 'Claire', poste: 'Commerciale', departement: 'Ventes', email: 'claire.t@ngsa.com', telephone: '+225 07 00 00 05', dateEmbauche: '05 Fév 2023', statut: 'mission' },
  { id: 6, nom: 'Koné', prenom: 'Marc', poste: 'Comptable', departement: 'Finance', email: 'marc.k@ngsa.com', telephone: '+225 07 00 00 06', dateEmbauche: '18 Nov 2021', statut: 'actif' },
];

export const departementsOptions = [
  { value: 'IT', label: 'IT' },
  { value: 'Finance', label: 'Finance' },
  { value: 'RH', label: 'RH' },
  { value: 'Ventes', label: 'Ventes' },
  { value: 'Marketing', label: 'Marketing' },
  { value: 'Logistique', label: 'Logistique' },
  { value: 'Direction', label: 'Direction' },
];

export const departementData = [
  { name: 'IT', value: 12, color: '#3385F0' },
  { name: 'Finance', value: 8, color: '#099F69' },
  { name: 'RH', value: 5, color: '#F68D2A' },
  { name: 'Ventes', value: 10, color: '#A641FA' },
  { name: 'Marketing', value: 6, color: '#0DA6D6' },
];

export const statutOptions = [
  { value: 'actif', label: 'Actif' },
  { value: 'conge', label: 'En congé' },
  { value: 'mission', label: 'En mission' },
  { value: 'inactif', label: 'Inactif' },
];
