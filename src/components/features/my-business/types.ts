// My Business Types

export interface BusinessProfile {
  id: string;
  name: string;
  type: 'sarl' | 'sa' | 'sas' | 'ei' | 'auto' | 'association' | 'other';
  sector: string;
  description: string;
  logo?: string;
  createdAt: string;
  status: 'pending' | 'active' | 'suspended';
}

export interface ConfigurationStep {
  id: string;
  title: string;
  description: string;
  category: 'marketing' | 'finance' | 'hr' | 'legal' | 'tech';
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  required: boolean;
  progress: number;
  icon: string;
}

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  whatsapp?: string;
  role: string;
  department: string;
  status: 'pending' | 'active' | 'inactive';
  avatar?: string;
  invitedAt?: string;
  connectedAt?: string;
}

export interface MarketingConfig {
  activityDescription: string;
  productsDescription: string;
  catalogUrl?: string;
  website?: string;
  websiteStatus: 'none' | 'external' | 'creating' | 'active';
  logo?: string;
  contactEmail: string;
  contactPhone: string;
  socialMedia: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    twitter?: string;
    tiktok?: string;
  };
  googleBusiness: boolean;
  googleMaps: boolean;
}

export interface FinanceConfig {
  dohoneAccount?: string;
  dohoneStatus: 'pending' | 'active' | 'none';
  bankAccounts: BankAccount[];
  operatingCapital: number;
  savingsGoal: number;
  currency: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountType: 'current' | 'savings' | 'blocked';
  isPrimary: boolean;
}

export interface OnboardingProgress {
  overall: number;
  marketing: number;
  finance: number;
  hr: number;
  legal: number;
  tech: number;
}

export type BusinessType = {
  value: string;
  label: string;
  description: string;
  minEmployees: string[];
};
