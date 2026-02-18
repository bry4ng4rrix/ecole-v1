import { User, Student, Teacher, Class, Subject, Grade, Attendance } from './types';
import { 
  userStorage, studentStorage, teacherStorage, 
  classStorage, subjectStorage, gradeStorage, attendanceStorage, storage 
} from './storage';

const generateId = () => Math.random().toString(36).substr(2, 9);
const generateMatricule = (role: string) => {
  const prefix = role === 'prof' ? 'PRF' : role === 'eleve' ? 'ELV' : 'USR';
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
};

export const initializeData = () => {
  // Check if data is already initialized
  if (userStorage.getAll().length > 0) {
    return;
  }

  // Create classes first
  const classes: Class[] = [
    {
      id: generateId(),
      nom: '6ème A',
      niveau: '6',
      niveauEtudes: 'Sixième',
      nombreEleves: 0,
      professeurResponsable: '',
    },
    {
      id: generateId(),
      nom: '6ème B',
      niveau: '6',
      niveauEtudes: 'Sixième',
      nombreEleves: 0,
      professeurResponsable: '',
    },
    {
      id: generateId(),
      nom: '5ème A',
      niveau: '5',
      niveauEtudes: 'Cinquième',
      nombreEleves: 0,
      professeurResponsable: '',
    },
    {
      id: generateId(),
      nom: '5ème B',
      niveau: '5',
      niveauEtudes: 'Cinquième',
      nombreEleves: 0,
      professeurResponsable: '',
    },
    {
      id: generateId(),
      nom: '4ème A',
      niveau: '4',
      niveauEtudes: 'Quatrième',
      nombreEleves: 0,
      professeurResponsable: '',
    },
    {
      id: generateId(),
      nom: '4ème B',
      niveau: '4',
      niveauEtudes: 'Quatrième',
      nombreEleves: 0,
      professeurResponsable: '',
    },
    {
      id: generateId(),
      nom: '3ème A',
      niveau: '3',
      niveauEtudes: 'Troisième',
      nombreEleves: 0,
      professeurResponsable: '',
    },
    {
      id: generateId(),
      nom: '3ème B',
      niveau: '3',
      niveauEtudes: 'Troisième',
      nombreEleves: 0,
      professeurResponsable: '',
    },
  ];

  classes.forEach(c => classStorage.add(c));

  // Create subjects
  const subjects: Subject[] = [
    { id: generateId(), nom: 'Mathématiques', coefficient: 3 },
    { id: generateId(), nom: 'Français', coefficient: 3 },
    { id: generateId(), nom: 'Malagasy', coefficient: 2 },
    { id: generateId(), nom: 'SVT', coefficient: 3 },
    { id: generateId(), nom: 'Physique-Chimie', coefficient: 3 },
    { id: generateId(), nom: 'Histoire-Géographie', coefficient: 2 },
    { id: generateId(), nom: 'Anglais', coefficient: 2 },
    { id: generateId(), nom: 'EPS', coefficient: 1 },
    { id: generateId(), nom: 'Technologie', coefficient: 1 },
    { id: generateId(), nom: 'Philosophie', coefficient: 2 },
    { id: generateId(), nom: 'Arts Plastiques', coefficient: 1 },
    { id: generateId(), nom: 'Musique', coefficient: 1 },
  ];

  subjects.forEach(s => subjectStorage.add(s));

  // Create admin user
  const adminUser: User = {
    id: generateId(),
    nom: 'Dupont',
    prenom: 'Jean',
    email: 'admin@school.local',
    telephone: '06.00.00.00.00',
    role: 'admin',
    matricule: generateMatricule('admin'),
    dateCreation: new Date().toISOString(),
    statut: 'actif',
    password: 'admin123',
  };
  userStorage.add(adminUser);

  // Create teachers
  const teacherUsers: User[] = [
    {
      id: generateId(),
      nom: 'Moreau',
      prenom: 'Sophie',
      email: 'sophie.moreau@school.local',
      telephone: '06.11.11.11.11',
      role: 'prof',
      matricule: generateMatricule('prof'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'prof123',
    },
    {
      id: generateId(),
      nom: 'Bernard',
      prenom: 'Pierre',
      email: 'pierre.bernard@school.local',
      telephone: '06.22.22.22.22',
      role: 'prof',
      matricule: generateMatricule('prof'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'prof123',
    },
    {
      id: generateId(),
      nom: 'Richard',
      prenom: 'Marie',
      email: 'marie.richard@school.local',
      telephone: '06.33.33.33.33',
      role: 'prof',
      matricule: generateMatricule('prof'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'prof123',
    },
    {
      id: generateId(),
      nom: 'Lefebvre',
      prenom: 'Thomas',
      email: 'thomas.lefebvre@school.local',
      telephone: '06.44.44.44.44',
      role: 'prof',
      matricule: generateMatricule('prof'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'prof123',
    },
    {
      id: generateId(),
      nom: 'Garcia',
      prenom: 'Elena',
      email: 'elena.garcia@school.local',
      telephone: '06.55.55.55.55',
      role: 'prof',
      matricule: generateMatricule('prof'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'prof123',
    },
    {
      id: generateId(),
      nom: 'Martin',
      prenom: 'David',
      email: 'david.martin@school.local',
      telephone: '06.66.66.66.66',
      role: 'prof',
      matricule: generateMatricule('prof'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'prof123',
    },
  ];

  teacherUsers.forEach(u => userStorage.add(u));

  // Create teachers records with diverse subjects and classes
  const teachers: Teacher[] = [
    {
      id: generateId(),
      userId: teacherUsers[0].id, // Sophie Moreau - Mathématiques
      matieres: [subjects[0].id], // Mathématiques
      classes: [classes[0].id, classes[2].id, classes[4].id], // 6èmeA, 5èmeA, 4èmeA
      salaire: 2800,
      dateEmbauche: new Date(2022, 0, 1).toISOString(),
    },
    {
      id: generateId(),
      userId: teacherUsers[1].id, // Pierre Bernard - Français
      matieres: [subjects[1].id], // Français
      classes: [classes[1].id, classes[3].id, classes[5].id], // 6èmeB, 5èmeB, 4èmeB
      salaire: 2700,
      dateEmbauche: new Date(2022, 0, 1).toISOString(),
    },
    {
      id: generateId(),
      userId: teacherUsers[2].id, // Marie Richard - Sciences
      matieres: [subjects[2].id], // Sciences
      classes: [classes[0].id, classes[1].id, classes[6].id], // 6èmeA, 6èmeB, 3èmeA
      salaire: 2750,
      dateEmbauche: new Date(2022, 0, 1).toISOString(),
    },
    {
      id: generateId(),
      userId: teacherUsers[3].id, // Thomas Lefebvre - Anglais
      matieres: [subjects[5].id, subjects[7].id], // Anglais, Espagnol
      classes: [classes[2].id, classes[3].id, classes[6].id, classes[7].id], // 5èmeA, 5èmeB, 3èmeA, 3èmeB
      salaire: 2600,
      dateEmbauche: new Date(2023, 0, 1).toISOString(),
    },
    {
      id: generateId(),
      userId: teacherUsers[4].id, // Elena Garcia - Physique-Chimie
      matieres: [subjects[6].id], // Physique-Chimie
      classes: [classes[4].id, classes[5].id, classes[6].id], // 4èmeA, 4èmeB, 3èmeA
      salaire: 2750,
      dateEmbauche: new Date(2023, 0, 1).toISOString(),
    },
    {
      id: generateId(),
      userId: teacherUsers[5].id, // David Martin - EPS
      matieres: [subjects[4].id, subjects[8].id], // EPS, Technologie
      classes: classes.map(c => c.id), // Toutes les classes
      salaire: 2500,
      dateEmbauche: new Date(2021, 0, 1).toISOString(),
    },
  ];

  teachers.forEach(t => teacherStorage.add(t));

  // Create parent users
  const parentUsers: User[] = [
    {
      id: generateId(),
      nom: 'Dupuis',
      prenom: 'Luc',
      email: 'luc.dupuis@email.com',
      telephone: '06.44.44.44.44',
      role: 'parent',
      matricule: generateMatricule('parent'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'parent123',
    },
    {
      id: generateId(),
      nom: 'Laurent',
      prenom: 'Anne',
      email: 'anne.laurent@email.com',
      telephone: '06.55.55.55.55',
      role: 'parent',
      matricule: generateMatricule('parent'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'parent123',
    },
  ];

  parentUsers.forEach(u => userStorage.add(u));

  // Create bureau users
  const bureauUser: User = {
    id: generateId(),
    nom: 'Martin',
    prenom: 'Claire',
    email: 'claire.martin@school.local',
    telephone: '06.66.66.66.66',
    role: 'bureau',
    matricule: generateMatricule('bureau'),
    dateCreation: new Date().toISOString(),
    statut: 'actif',
    password: 'bureau123',
  };
  userStorage.add(bureauUser);

  // Create student users and students
  const studentUsers: User[] = [
    {
      id: generateId(),
      nom: 'Durand',
      prenom: 'Léa',
      email: 'lea.durand@student.local',
      telephone: '06.77.77.77.77',
      role: 'eleve',
      matricule: generateMatricule('eleve'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'eleve123',
    },
    {
      id: generateId(),
      nom: 'Marchand',
      prenom: 'Thomas',
      email: 'thomas.marchand@student.local',
      telephone: '06.88.88.88.88',
      role: 'eleve',
      matricule: generateMatricule('eleve'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'eleve123',
    },
    {
      id: generateId(),
      nom: 'Leclerc',
      prenom: 'Julie',
      email: 'julie.leclerc@student.local',
      telephone: '06.99.99.99.99',
      role: 'eleve',
      matricule: generateMatricule('eleve'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'eleve123',
    },
    {
      id: generateId(),
      nom: 'Petit',
      prenom: 'Marc',
      email: 'marc.petit@student.local',
      telephone: '07.00.00.00.00',
      role: 'eleve',
      matricule: generateMatricule('eleve'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'eleve123',
    },
    {
      id: generateId(),
      nom: 'Fontaine',
      prenom: 'Alice',
      email: 'alice.fontaine@student.local',
      telephone: '07.11.11.11.11',
      role: 'eleve',
      matricule: generateMatricule('eleve'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'eleve123',
    },
    {
      id: generateId(),
      nom: 'Rousseau',
      prenom: 'Paul',
      email: 'paul.rousseau@student.local',
      telephone: '07.22.22.22.22',
      role: 'eleve',
      matricule: generateMatricule('eleve'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'eleve123',
    },
    {
      id: generateId(),
      nom: 'Berger',
      prenom: 'Camille',
      email: 'camille.berger@student.local',
      telephone: '07.33.33.33.33',
      role: 'eleve',
      matricule: generateMatricule('eleve'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'eleve123',
    },
    {
      id: generateId(),
      nom: 'Garnier',
      prenom: 'Nicolas',
      email: 'nicolas.garnier@student.local',
      telephone: '07.44.44.44.44',
      role: 'eleve',
      matricule: generateMatricule('eleve'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'eleve123',
    },
    {
      id: generateId(),
      nom: 'Chevalier',
      prenom: 'Emma',
      email: 'emma.chevalier@student.local',
      telephone: '07.55.55.55.55',
      role: 'eleve',
      matricule: generateMatricule('eleve'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'eleve123',
    },
    {
      id: generateId(),
      nom: 'Robert',
      prenom: 'Lucas',
      email: 'lucas.robert@student.local',
      telephone: '07.66.66.66.66',
      role: 'eleve',
      matricule: generateMatricule('eleve'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'eleve123',
    },
    {
      id: generateId(),
      nom: 'Fournier',
      prenom: 'Chloé',
      email: 'chloe.fournier@student.local',
      telephone: '07.77.77.77.77',
      role: 'eleve',
      matricule: generateMatricule('eleve'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'eleve123',
    },
    {
      id: generateId(),
      nom: 'Girard',
      prenom: 'Hugo',
      email: 'hugo.girard@student.local',
      telephone: '07.88.88.88.88',
      role: 'eleve',
      matricule: generateMatricule('eleve'),
      dateCreation: new Date().toISOString(),
      statut: 'actif',
      password: 'eleve123',
    },
  ];

  studentUsers.push(...students);

// Create student users and students
const studentUsers: User[] = [
  {
    id: generateId(),
    nom: 'Durand',
    prenom: 'Léa',
    email: 'lea.durand@student.local',
    telephone: '06.77.77.77.77',
    role: 'eleve',
    matricule: generateMatricule('eleve'),
    dateCreation: new Date().toISOString(),
    statut: 'actif',
    password: 'eleve123',
  },
  {
    id: generateId(),
    nom: 'Marchand',
    prenom: 'Thomas',
    email: 'thomas.marchand@student.local',
    telephone: '06.88.88.88.88',
    role: 'eleve',
    matricule: generateMatricule('eleve'),
    dateCreation: new Date().toISOString(),
    statut: 'actif',
    password: 'eleve123',
  },
  {
    id: generateId(),
    nom: 'Leclerc',
    prenom: 'Julie',
    email: 'julie.leclerc@student.local',
    telephone: '06.99.99.99.99',
    role: 'eleve',
    matricule: generateMatricule('eleve'),
    dateCreation: new Date().toISOString(),
    statut: 'actif',
    password: 'eleve123',
  },
  {
    id: generateId(),
    nom: 'Petit',
    prenom: 'Marc',
    email: 'marc.petit@student.local',
    telephone: '07.00.00.00.00',
    role: 'eleve',
    matricule: generateMatricule('eleve'),
    dateCreation: new Date().toISOString(),
    statut: 'actif',
    password: 'eleve123',
  },
  {
    id: generateId(),
    nom: 'Fontaine',
    prenom: 'Alice',
    email: 'alice.fontaine@student.local',
    telephone: '07.11.11.11.11',
    role: 'eleve',
    matricule: generateMatricule('eleve'),
    dateCreation: new Date().toISOString(),
    statut: 'actif',
    password: 'eleve123',
  },
  {
    id: generateId(),
    nom: 'Rousseau',
    prenom: 'Paul',
    email: 'paul.rousseau@student.local',
    telephone: '07.22.22.22.22',
    role: 'eleve',
    matricule: generateMatricule('eleve'),
    dateCreation: new Date().toISOString(),
    statut: 'actif',
    password: 'eleve123',
  },
  {
    id: generateId(),
    nom: 'Berger',
    prenom: 'Camille',
    email: 'camille.berger@student.local',
    telephone: '07.33.33.33.33',
    role: 'eleve',
    matricule: generateMatricule('eleve'),
    dateCreation: new Date().toISOString(),
    statut: 'actif',
    password: 'eleve123',
  },
  {
    id: generateId(),
    nom: 'Garnier',
    prenom: 'Nicolas',
    email: 'nicolas.garnier@student.local',
    telephone: '07.44.44.44.44',
    role: 'eleve',
    matricule: generateMatricule('eleve'),
    dateCreation: new Date().toISOString(),
    statut: 'actif',
    password: 'eleve123',
  },
  {
    id: generateId(),
    nom: 'Chevalier',
    prenom: 'Emma',
    email: 'emma.chevalier@student.local',
    telephone: '07.55.55.55.55',
    role: 'eleve',
    matricule: generateMatricule('eleve'),
    dateCreation: new Date().toISOString(),
    statut: 'actif',
    password: 'eleve123',
  },
  {
    id: generateId(),
    nom: 'Robert',
    prenom: 'Lucas',
    email: 'lucas.robert@student.local',
    telephone: '07.66.66.66.66',
    role: 'eleve',
    matricule: generateMatricule('eleve'),
    dateCreation: new Date().toISOString(),
    statut: 'actif',
    password: 'eleve123',
  },
  {
    id: generateId(),
    nom: 'Fournier',
    prenom: 'Chloé',
    email: 'chloe.fournier@student.local',
    telephone: '07.77.77.77.77',
    role: 'eleve',
    matricule: generateMatricule('eleve'),
    dateCreation: new Date().toISOString(),
    statut: 'actif',
    password: 'eleve123',
  },
  {
    id: generateId(),
    nom: 'Girard',
    prenom: 'Hugo',
    email: 'hugo.girard@student.local',
    telephone: '07.88.88.88.88',
    role: 'eleve',
    matricule: generateMatricule('eleve'),
    dateCreation: new Date().toISOString(),
    statut: 'actif',
    password: 'eleve123',
  },
];

studentUsers.forEach(u => userStorage.add(u));

// Create students
const students: Student[] = []
const studentUsers: User[] = []

// Generate more students for better demo data
const firstNames = ['Jean', 'Marie', 'Pierre', 'Sophie', 'Lucas', 'Emma', 'Mohamed', 'Amina', 'Rabe', 'Nirina', 'Andry', 'Feno', 'Mialy', 'Tiana', 'Sahondra', 'Hery', 'Voahary', 'Fitia', 'Rakoto', 'Razafy']
const lastNames = ['Dupont', 'Martin', 'Bernard', 'Robert', 'Richard', 'Durand', 'Moreau', 'Laurent', 'Simon', 'Michel', 'Rakoto', 'Razafindrabe', 'Andriamialisoa', 'Ramananarivo', 'Randrianarisoa', 'Rasolohery', 'Ravelonarivo', 'Rajaonarivelo', 'Rakotomalala', 'Razafimahaleo']

for (let i = 0; i < 20; i++) { // 20 students instead of 10
  const firstName = firstNames[i % firstNames.length]
  const lastName = lastNames[i % lastNames.length]
  const classIndex = i % classes.length

  const studentUser: User = {
    id: generateId(),
    nom: lastName,
    prenom: firstName,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@school.local`,
    telephone: `07.12.34.${String(i).padStart(2, '0')}.${String(i).padStart(2, '0')}`,
    role: 'eleve',
    matricule: generateMatricule('eleve'),
    dateCreation: new Date().toISOString(),
    statut: 'actif',
    password: 'eleve123',
    studentStorage.add(student)
  }

  // Update class with number of students
  classes.forEach(c => {
    const count = students.filter(s => s.classe === c.id).length;
    const prof = teachers.find(t => t.classes.includes(c.id));
    classStorage.update(c.id, { 
      nombreEleves: count,
      professeurResponsable: prof?.userId || '',
    });
  });

  // Create sample grades data
  const sampleGrades: Grade[] = []
  
  // Generate grades for each student across all subjects and trimesters
  students.forEach(student => {
    subjects.forEach(subject => {
      // Generate 2-4 grades per subject per trimester
      for (let trimestre = 1; trimestre <= 3; trimestre++) {
        const gradeCount = Math.floor(Math.random() * 3) + 2 // 2-4 grades per trimester
        
        for (let i = 0; i < gradeCount; i++) {
          // Generate realistic grade distribution (centered around 12-14)
          const baseNote = 13 + (Math.random() - 0.5) * 8
          const note = Math.max(1, Math.min(20, Math.round(baseNote * 2) / 2))
          
          const gradeTypes: ('controle' | 'devoir' | 'examen' | 'tp' | 'oral')[] = 
            ['controle', 'devoir', 'examen', 'tp', 'oral']
          const type = gradeTypes[Math.floor(Math.random() * gradeTypes.length)]
          
          sampleGrades.push({
            id: generateId(),
            eleveId: student.id,
            matiereId: subject.id,
            trimestre: trimestre as 1 | 2 | 3,
            note,
            type
          })
        }
      }
    })
  })
  
  // Add some specific high/low performing scenarios
  // Top performing student
  if (students.length > 0) {
    const topStudent = students[0]
    subjects.forEach(subject => {
      for (let trimestre = 1; trimestre <= 3; trimestre++) {
        sampleGrades.push({
          id: generateId(),
          eleveId: topStudent.id,
          matiereId: subject.id,
          trimestre: trimestre as 1 | 2 | 3,
          note: 16 + Math.random() * 4, // 16-20
          type: 'examen'
        })
      }
    })
  }
  
  // Struggling student
  if (students.length > 1) {
    const strugglingStudent = students[1]
    subjects.forEach(subject => {
      for (let trimestre = 1; trimestre <= 3; trimestre++) {
        sampleGrades.push({
          id: generateId(),
          eleveId: strugglingStudent.id,
          matiereId: subject.id,
          trimestre: trimestre as 1 | 2 | 3,
          note: 8 + Math.random() * 4, // 8-12
          type: 'controle'
        })
      }
    })
  }

  sampleGrades.forEach(grade => gradeStorage.add(grade));

  // Create sample attendance data
  const attendanceData: Attendance[] = []
  const currentYear = new Date().getFullYear()
  
  // Generate random attendance for each student
  students.forEach(student => {
    // Generate attendance for the last 2 months
    for (let month = 9; month <= 10; month++) {
      for (let day = 1; day <= 28; day++) {
        const date = new Date(currentYear, month, day)
        // Skip weekends
        if (date.getDay() === 0 || date.getDay() === 6) continue
        
        // Random attendance: 85% present, 10% absent, 5% absent with justification
        const random = Math.random()
        let present: boolean
        let justifie: boolean | undefined
        
        if (random < 0.85) {
          present = true
          justifie = undefined
        } else if (random < 0.95) {
          present = false
          justifie = false
        } else {
          present = false
          justifie = true
        }
        
        attendanceData.push({
          id: generateId(),
          eleveId: student.id,
          date: date.toISOString(),
          present,
          justifie
        })
      }
    }
  })
  
  attendanceData.forEach(att => attendanceStorage.add(att));
};
