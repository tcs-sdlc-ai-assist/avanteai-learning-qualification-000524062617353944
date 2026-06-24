export const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export const ROLES = {
  ADMIN: 'Admin',
  LEARNING_MANAGER: 'LearningManager',
  QUALIFICATIONS_TEAM: 'QualificationsTeam',
  SHARED_SERVICES: 'SharedServices',
  AUDITOR: 'Auditor',
  MANAGER: 'Manager',
};

export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  UPLOAD: '/upload',
  EVIDENCE: '/evidence',
  EXCEPTIONS: '/exceptions',
  AUDIT_LOG: '/audit-log',
  EXPORT: '/export',
  PROGRAMS: '/programs',
  PROGRAM_DETAIL: '/programs/:id',
};
