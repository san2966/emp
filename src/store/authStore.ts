import { User } from '../types';

class AuthStore {
  private currentUser: User | null = null;
  private listeners: (() => void)[] = [];

  constructor() {
    // Load user from localStorage on initialization
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      this.currentUser = JSON.parse(savedUser);
    }
  }

  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(listener => listener());
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  login(username: string, password: string): boolean {
    // Refresh employee users from localStorage
    const users = [...this.getDefaultUsers(), ...this.getEmployeeUsers()];
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
      this.currentUser = user;
      localStorage.setItem('currentUser', JSON.stringify(user));
      this.notify();
      return true;
    }
    return false;
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem('currentUser');
    this.notify();
  }

  updateProfile(updates: Partial<User['profile']>) {
    if (this.currentUser) {
      this.currentUser.profile = { ...this.currentUser.profile, ...updates };
      localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
      this.notify();
    }
  }

  private getDefaultUsers(): User[] {
    return [
      {
        id: '1',
        username: 'director@vmcc-india.com',
        password: 'Director@100',
        role: 'director',
        profile: {
          firstName: 'Director',
          lastName: 'User',
          email: 'director@vmcc-india.com',
          phone: '',
          designation: 'Director',
        }
      },
      {
        id: '2',
        username: 'HR@vmcc-india.com',
        password: 'Hr@12345',
        role: 'hr',
        profile: {
          firstName: 'HR',
          lastName: 'User',
          email: 'HR@vmcc-india.com',
          phone: '',
          designation: 'Human Resources',
        }
      },
      {
        id: '3',
        username: 'accounts@vmcc-india.com',
        password: 'Account@1',
        role: 'accounts',
        profile: {
          firstName: 'Accounts',
          lastName: 'User',
          email: 'accounts@vmcc-india.com',
          phone: '',
          designation: 'Accounts Manager',
        }
      },
      {
        id: '4',
        username: 'admin@vmcc-india.com',
        password: 'Admin@100',
        role: 'admin',
        profile: {
          firstName: 'Admin',
          lastName: 'User',
          email: 'admin@vmcc-india.com',
          phone: '',
          designation: 'Administrator',
        }
      },
      {
        id: '5',
        username: 'it-head@vmcc-india.com',
        password: 'IT-Head@100',
        role: 'ithead',
        profile: {
          firstName: 'IT Head',
          lastName: 'User',
          email: 'ithead@vmcc-india.com',
          phone: '',
          designation: 'IT Head',
        }
      },
      // Add employee users based on HR data
      ...this.getEmployeeUsers()
    ];
  }

  private getEmployeeUsers(): User[] {
    const employees = localStorage.getItem('employees');
    if (!employees) return [];
    
    const employeeData = JSON.parse(employees);
    return employeeData.map((emp: any) => ({
      id: emp.id,
      username: emp.username,
      password: emp.password,
      role: 'employee' as const,
      profile: {
        firstName: emp.employeeName.split(' ')[0] || '',
        lastName: emp.employeeName.split(' ').slice(1).join(' ') || '',
        email: emp.email,
        phone: emp.phone,
        designation: emp.designation,
        profileImage: emp.photo
      }
    }));
  }
}

export const authStore = new AuthStore();