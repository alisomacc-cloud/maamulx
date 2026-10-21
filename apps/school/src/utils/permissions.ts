import { UserRole } from '../types/auth';

type Permission = 
  | 'manage_school'
  | 'manage_finances'
  | 'manage_classes'
  | 'manage_users'
  | 'view_grades'
  | 'take_attendance'
  | 'manage_library'
  | 'manage_transport'
  | 'view_dashboard';

const rolePermissions: Record<UserRole, Permission[]> = {
  school_owner: ['manage_school', 'manage_finances', 'manage_classes', 'manage_users', 'view_grades', 'take_attendance', 'manage_library', 'manage_transport', 'view_dashboard'],
  school_manager: ['manage_classes', 'manage_users', 'view_grades', 'take_attendance', 'manage_library', 'manage_transport', 'view_dashboard'],
  principal: ['manage_classes', 'manage_users', 'view_grades', 'take_attendance', 'view_dashboard'],
  teacher: ['view_grades', 'take_attendance', 'view_dashboard'],
  student: ['view_dashboard'],
  parent: ['view_dashboard'],
  accountant: ['manage_finances', 'view_dashboard'],
  receptionist: ['view_dashboard'],
  librarian: ['manage_library', 'view_dashboard'],
  hr: ['manage_users', 'view_dashboard'],
  driver: ['manage_transport', 'view_dashboard'],
};

export const hasPermission = (role: UserRole, permission: Permission): boolean => {
  return rolePermissions[role]?.includes(permission) || false;
};