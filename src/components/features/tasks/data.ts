import { Task } from './types';

export const tasksData: Task[] = [
  { id: 1, title: 'Finaliser le rapport Q4', status: 'in_progress', priority: 'urgent', assignee: { name: 'Marie K.' }, dueDate: '15 Déc', progress: 75, tags: ['Finance', 'Rapport'] },
  { id: 2, title: 'Révision contrat fournisseur', status: 'todo', priority: 'high', assignee: { name: 'Jean D.' }, dueDate: '18 Déc', tags: ['Juridique'] },
  { id: 3, title: 'Mise à jour site web', status: 'review', priority: 'medium', assignee: { name: 'Paul B.' }, dueDate: '20 Déc', progress: 90, tags: ['IT', 'Marketing'] },
  { id: 4, title: 'Formation équipe ventes', status: 'done', priority: 'medium', assignee: { name: 'Sophie M.' }, dueDate: '10 Déc', tags: ['RH', 'Formation'] },
  { id: 5, title: 'Audit sécurité IT', status: 'in_progress', priority: 'high', assignee: { name: 'Marc K.' }, dueDate: '22 Déc', progress: 40, tags: ['IT', 'Sécurité'] },
  { id: 6, title: 'Préparation budget 2025', status: 'todo', priority: 'urgent', assignee: { name: 'Marie K.' }, dueDate: '31 Déc', tags: ['Finance'] },
  { id: 7, title: 'Recrutement développeur', status: 'review', priority: 'high', assignee: { name: 'Sophie M.' }, dueDate: '25 Déc', tags: ['RH'] },
  { id: 8, title: 'Optimisation processus', status: 'done', priority: 'low', assignee: { name: 'Jean D.' }, tags: ['Opérations'] },
];

export const columns = [
  { title: 'À faire', status: 'todo', color: '#77878F' },
  { title: 'En cours', status: 'in_progress', color: '#3385F0' },
  { title: 'En revue', status: 'review', color: '#F68D2A' },
  { title: 'Terminé', status: 'done', color: '#099F69' },
];

export const priorityOptions = [
  { value: 'low', label: 'Basse' },
  { value: 'medium', label: 'Moyenne' },
  { value: 'high', label: 'Haute' },
  { value: 'urgent', label: 'Urgente' },
];

export const statusOptions = [
  { value: 'todo', label: 'À faire' },
  { value: 'in_progress', label: 'En cours' },
  { value: 'review', label: 'En revue' },
  { value: 'done', label: 'Terminé' },
];

export const assigneeOptions = [
  { value: 'Marie K.', label: 'Marie K.' },
  { value: 'Jean D.', label: 'Jean D.' },
  { value: 'Paul B.', label: 'Paul B.' },
  { value: 'Sophie M.', label: 'Sophie M.' },
  { value: 'Marc K.', label: 'Marc K.' },
];
