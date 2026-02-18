// User Types
export type UserRole = 'admin' | 'bureau' | 'prof' | 'parent' | 'eleve';
export type UserStatus = 'actif' | 'inactif' | 'suspendu';

export interface User {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  role: UserRole;
  matricule: string;
  dateCreation: string;
  statut: UserStatus;
  password?: string;
}

// Student Types
export type StudentStatus = 'inscrit' | 'en_attente' | 'refusé';
export type PaymentStatus = 'payé' | 'partiel' | 'impayé';

export interface Student {
  id: string;
  userId: string;
  classe: string;
  dateInscription: string;
  statut: StudentStatus;
  paiementStatut: PaymentStatus;
  parentId: string;
  dateNaissance?: string;
}

// Teacher Types
export interface Teacher {
  id: string;
  userId: string;
  matieres: string[];
  classes: string[];
  salaire: number;
  dateEmbauche: string;
  disponibilites?: string[];
}

// Class Types
export interface Class {
  id: string;
  nom: string;
  niveau: string;
  niveauEtudes: string;
  nombreEleves: number;
  professeurResponsable: string;
}

// Payment Types
export type PaymentType = 'payé' | 'en_attente';

export interface Payment {
  id: string;
  eleveId: string;
  montant: number;
  date: string;
  statut: PaymentType;
  description: string;
}

// Grade Types
export interface Grade {
  id: string;
  eleveId: string;
  matiereId: string;
  trimestre: 1 | 2 | 3;
  note: number;
  type: 'controle' | 'devoir' | 'examen' | 'tp' | 'oral';
}

// Bulletin Types
export interface Bulletin {
  id: string;
  eleveId: string;
  trimestre: 1 | 2 | 3;
  annee: number;
  notes: Array<{
    matiereId: string;
    note: number;
    moyenne: number;
  }>;
  observations: string;
}

// Message Types
export interface Message {
  id: string;
  expediteur: string;
  destinataire: string;
  sujet: string;
  contenu: string;
  dateEnvoi: string;
  lu: boolean;
}

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  titre: string;
  message: string;
  dateCreation: string;
  lu: boolean;
  type: 'info' | 'success' | 'warning' | 'error';
}

// Auth Context
export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

// Subject Types
export interface Subject {
  id: string;
  nom: string;
  coefficient: number;
}

// Attendance Types
export interface Attendance {
  id: string;
  eleveId: string;
  date: string;
  present: boolean;
  justifie?: boolean;
}
