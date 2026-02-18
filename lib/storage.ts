import { 
  User, Student, Teacher, Class, Payment, Message, 
  Bulletin, Grade, Subject, Notification, Attendance 
} from './types';

const STORAGE_KEYS = {
  USERS: 'school_users',
  STUDENTS: 'school_students',
  TEACHERS: 'school_teachers',
  CLASSES: 'school_classes',
  PAYMENTS: 'school_payments',
  MESSAGES: 'school_messages',
  BULLETINS: 'school_bulletins',
  GRADES: 'school_grades',
  AUTH: 'school_auth',
  SETTINGS: 'school_settings',
  SUBJECTS: 'school_subjects',
  NOTIFICATIONS: 'school_notifications',
  ATTENDANCE: 'school_attendance',
};

// Generic storage functions
export const storage = {
  get: <T>(key: string): T[] => {
    if (typeof window === 'undefined') return [];
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  set: <T>(key: string, data: T[]) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error(`Error saving to ${key}:`, error);
    }
  },

  clear: () => {
    if (typeof window === 'undefined') return;
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  },
};

// User operations
export const userStorage = {
  getAll: () => storage.get<User>(STORAGE_KEYS.USERS),
  
  getById: (id: string) => {
    return userStorage.getAll().find(u => u.id === id);
  },

  getByEmail: (email: string) => {
    return userStorage.getAll().find(u => u.email === email);
  },

  add: (user: User) => {
    const users = userStorage.getAll();
    users.push(user);
    storage.set(STORAGE_KEYS.USERS, users);
    return user;
  },

  update: (id: string, updates: Partial<User>) => {
    const users = userStorage.getAll();
    const index = users.findIndex(u => u.id === id);
    if (index !== -1) {
      users[index] = { ...users[index], ...updates };
      storage.set(STORAGE_KEYS.USERS, users);
    }
    return users[index];
  },

  delete: (id: string) => {
    const users = userStorage.getAll();
    const filtered = users.filter(u => u.id !== id);
    storage.set(STORAGE_KEYS.USERS, filtered);
  },
};

// Student operations
export const studentStorage = {
  getAll: () => storage.get<Student>(STORAGE_KEYS.STUDENTS),
  
  getById: (id: string) => {
    return studentStorage.getAll().find(s => s.id === id);
  },

  getByUserId: (userId: string) => {
    return studentStorage.getAll().find(s => s.userId === userId);
  },

  getByParentId: (parentId: string) => {
    return studentStorage.getAll().filter(s => s.parentId === parentId);
  },

  getByClasse: (classe: string) => {
    return studentStorage.getAll().filter(s => s.classe === classe);
  },

  add: (student: Student) => {
    const students = studentStorage.getAll();
    students.push(student);
    storage.set(STORAGE_KEYS.STUDENTS, students);
    return student;
  },

  update: (id: string, updates: Partial<Student>) => {
    const students = studentStorage.getAll();
    const index = students.findIndex(s => s.id === id);
    if (index !== -1) {
      students[index] = { ...students[index], ...updates };
      storage.set(STORAGE_KEYS.STUDENTS, students);
    }
    return students[index];
  },

  delete: (id: string) => {
    const students = studentStorage.getAll();
    const filtered = students.filter(s => s.id !== id);
    storage.set(STORAGE_KEYS.STUDENTS, filtered);
  },
};

// Teacher operations
export const teacherStorage = {
  getAll: () => storage.get<Teacher>(STORAGE_KEYS.TEACHERS),
  
  getById: (id: string) => {
    return teacherStorage.getAll().find(t => t.id === id);
  },

  getByUserId: (userId: string) => {
    return teacherStorage.getAll().find(t => t.userId === userId);
  },

  getByClasse: (classe: string) => {
    return teacherStorage.getAll().filter(t => t.classes.includes(classe));
  },

  add: (teacher: Teacher) => {
    const teachers = teacherStorage.getAll();
    teachers.push(teacher);
    storage.set(STORAGE_KEYS.TEACHERS, teachers);
    return teacher;
  },

  update: (id: string, updates: Partial<Teacher>) => {
    const teachers = teacherStorage.getAll();
    const index = teachers.findIndex(t => t.id === id);
    if (index !== -1) {
      teachers[index] = { ...teachers[index], ...updates };
      storage.set(STORAGE_KEYS.TEACHERS, teachers);
    }
    return teachers[index];
  },

  delete: (id: string) => {
    const teachers = teacherStorage.getAll();
    const filtered = teachers.filter(t => t.id !== id);
    storage.set(STORAGE_KEYS.TEACHERS, filtered);
  },
};

// Class operations
export const classStorage = {
  getAll: () => storage.get<Class>(STORAGE_KEYS.CLASSES),
  
  getById: (id: string) => {
    return classStorage.getAll().find(c => c.id === id);
  },

  add: (classe: Class) => {
    const classes = classStorage.getAll();
    classes.push(classe);
    storage.set(STORAGE_KEYS.CLASSES, classes);
    return classe;
  },

  update: (id: string, updates: Partial<Class>) => {
    const classes = classStorage.getAll();
    const index = classes.findIndex(c => c.id === id);
    if (index !== -1) {
      classes[index] = { ...classes[index], ...updates };
      storage.set(STORAGE_KEYS.CLASSES, classes);
    }
    return classes[index];
  },

  delete: (id: string) => {
    const classes = classStorage.getAll();
    const filtered = classes.filter(c => c.id !== id);
    storage.set(STORAGE_KEYS.CLASSES, filtered);
  },
};

// Payment operations
export const paymentStorage = {
  getAll: () => storage.get<Payment>(STORAGE_KEYS.PAYMENTS),
  
  getById: (id: string) => {
    return paymentStorage.getAll().find(p => p.id === id);
  },

  getByEleveId: (eleveId: string) => {
    return paymentStorage.getAll().filter(p => p.eleveId === eleveId);
  },

  add: (payment: Payment) => {
    const payments = paymentStorage.getAll();
    payments.push(payment);
    storage.set(STORAGE_KEYS.PAYMENTS, payments);
    return payment;
  },

  update: (id: string, updates: Partial<Payment>) => {
    const payments = paymentStorage.getAll();
    const index = payments.findIndex(p => p.id === id);
    if (index !== -1) {
      payments[index] = { ...payments[index], ...updates };
      storage.set(STORAGE_KEYS.PAYMENTS, payments);
    }
    return payments[index];
  },

  delete: (id: string) => {
    const payments = paymentStorage.getAll();
    const filtered = payments.filter(p => p.id !== id);
    storage.set(STORAGE_KEYS.PAYMENTS, filtered);
  },
};

// Message operations
export const messageStorage = {
  getAll: () => storage.get<Message>(STORAGE_KEYS.MESSAGES),
  
  getById: (id: string) => {
    return messageStorage.getAll().find(m => m.id === id);
  },

  getByUserId: (userId: string) => {
    const messages = messageStorage.getAll();
    return messages.filter(m => m.destinataire === userId || m.expediteur === userId);
  },

  getInbox: (userId: string) => {
    const messages = messageStorage.getAll();
    return messages.filter(m => m.destinataire === userId);
  },

  getOutbox: (userId: string) => {
    const messages = messageStorage.getAll();
    return messages.filter(m => m.expediteur === userId);
  },

  add: (message: Message) => {
    const messages = messageStorage.getAll();
    messages.push(message);
    storage.set(STORAGE_KEYS.MESSAGES, messages);
    return message;
  },

  update: (id: string, updates: Partial<Message>) => {
    const messages = messageStorage.getAll();
    const index = messages.findIndex(m => m.id === id);
    if (index !== -1) {
      messages[index] = { ...messages[index], ...updates };
      storage.set(STORAGE_KEYS.MESSAGES, messages);
    }
    return messages[index];
  },

  delete: (id: string) => {
    const messages = messageStorage.getAll();
    const filtered = messages.filter(m => m.id !== id);
    storage.set(STORAGE_KEYS.MESSAGES, filtered);
  },
};

// Grade operations
export const gradeStorage = {
  getAll: () => storage.get<Grade>(STORAGE_KEYS.GRADES),
  
  getByEleveId: (eleveId: string) => {
    return gradeStorage.getAll().filter(g => g.eleveId === eleveId);
  },

  add: (grade: Grade) => {
    const grades = gradeStorage.getAll();
    grades.push(grade);
    storage.set(STORAGE_KEYS.GRADES, grades);
    return grade;
  },

  update: (id: string, updates: Partial<Grade>) => {
    const grades = gradeStorage.getAll();
    const index = grades.findIndex(g => g.id === id);
    if (index !== -1) {
      grades[index] = { ...grades[index], ...updates };
      storage.set(STORAGE_KEYS.GRADES, grades);
    }
    return grades[index];
  },

  delete: (id: string) => {
    const grades = gradeStorage.getAll();
    const filtered = grades.filter(g => g.id !== id);
    storage.set(STORAGE_KEYS.GRADES, filtered);
  },
};

// Bulletin operations
export const bulletinStorage = {
  getAll: () => storage.get<Bulletin>(STORAGE_KEYS.BULLETINS),
  
  getByEleveId: (eleveId: string) => {
    return bulletinStorage.getAll().filter(b => b.eleveId === eleveId);
  },

  add: (bulletin: Bulletin) => {
    const bulletins = bulletinStorage.getAll();
    bulletins.push(bulletin);
    storage.set(STORAGE_KEYS.BULLETINS, bulletins);
    return bulletin;
  },

  update: (id: string, updates: Partial<Bulletin>) => {
    const bulletins = bulletinStorage.getAll();
    const index = bulletins.findIndex(b => b.id === id);
    if (index !== -1) {
      bulletins[index] = { ...bulletins[index], ...updates };
      storage.set(STORAGE_KEYS.BULLETINS, bulletins);
    }
    return bulletins[index];
  },

  delete: (id: string) => {
    const bulletins = bulletinStorage.getAll();
    const filtered = bulletins.filter(b => b.id !== id);
    storage.set(STORAGE_KEYS.BULLETINS, filtered);
  },
};

// Subject operations
export const subjectStorage = {
  getAll: () => storage.get<Subject>(STORAGE_KEYS.SUBJECTS),

  add: (subject: Subject) => {
    const subjects = subjectStorage.getAll();
    subjects.push(subject);
    storage.set(STORAGE_KEYS.SUBJECTS, subjects);
    return subject;
  },
};

// Notification operations
export const notificationStorage = {
  getAll: () => storage.get<Notification>(STORAGE_KEYS.NOTIFICATIONS),

  getByUserId: (userId: string) => {
    return notificationStorage.getAll().filter(n => n.userId === userId);
  },

  add: (notification: Notification) => {
    const notifications = notificationStorage.getAll();
    notifications.push(notification);
    storage.set(STORAGE_KEYS.NOTIFICATIONS, notifications);
    return notification;
  },

  markAsRead: (id: string) => {
    return notificationStorage.update(id, { lu: true });
  },

  update: (id: string, updates: Partial<Notification>) => {
    const notifications = notificationStorage.getAll();
    const index = notifications.findIndex(n => n.id === id);
    if (index !== -1) {
      notifications[index] = { ...notifications[index], ...updates };
      storage.set(STORAGE_KEYS.NOTIFICATIONS, notifications);
    }
    return notifications[index];
  },

  delete: (id: string) => {
    const notifications = notificationStorage.getAll();
    const filtered = notifications.filter(n => n.id !== id);
    storage.set(STORAGE_KEYS.NOTIFICATIONS, filtered);
  },
};

// Attendance operations
export const attendanceStorage = {
  getAll: () => storage.get<Attendance>(STORAGE_KEYS.ATTENDANCE),

  getByEleveId: (eleveId: string) => {
    return attendanceStorage.getAll().filter(a => a.eleveId === eleveId);
  },

  add: (attendance: Attendance) => {
    const attendances = attendanceStorage.getAll();
    attendances.push(attendance);
    storage.set(STORAGE_KEYS.ATTENDANCE, attendances);
    return attendance;
  },

  update: (id: string, updates: Partial<Attendance>) => {
    const attendances = attendanceStorage.getAll();
    const index = attendances.findIndex(a => a.id === id);
    if (index !== -1) {
      attendances[index] = { ...attendances[index], ...updates };
      storage.set(STORAGE_KEYS.ATTENDANCE, attendances);
    }
    return attendances[index];
  },
};

// Auth operations
export const authStorage = {
  setCurrentUser: (user: User) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(user));
    }
  },

  getCurrentUser: (): User | null => {
    if (typeof window === 'undefined') return null;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.AUTH);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEYS.AUTH);
    }
  },
};

// Settings operations
export const settingsStorage = {
  getDarkMode: (): boolean => {
    if (typeof window === 'undefined') return false;
    const data = localStorage.getItem(`${STORAGE_KEYS.SETTINGS}_darkmode`);
    return data ? JSON.parse(data) : false;
  },

  setDarkMode: (enabled: boolean) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${STORAGE_KEYS.SETTINGS}_darkmode`, JSON.stringify(enabled));
    }
  },
};
