export type UserRole =
  | 'school_owner'
  | 'school_manager'
  | 'principal'
  | 'teacher'
  | 'student'
  | 'parent'
  | 'accountant'
  | 'receptionist'
  | 'librarian'
  | 'hr'
  | 'driver';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  schoolId: string;
}