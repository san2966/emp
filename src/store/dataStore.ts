import { Employee, Task, Organization, Product, Notice, Requirement, CalendarEvent, Note, Payment } from '../types';

class DataStore {
  private listeners: (() => void)[] = [];

  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(listener => listener());
  }

  // Employees
  getEmployees(): Employee[] {
    const employees = localStorage.getItem('employees');
    return employees ? JSON.parse(employees) : [];
  }

  addEmployee(employee: Employee) {
    const employees = this.getEmployees();
    employees.push(employee);
    localStorage.setItem('employees', JSON.stringify(employees));
    this.notify();
  }

  updateEmployee(id: string, updates: Partial<Employee>) {
    const employees = this.getEmployees();
    const index = employees.findIndex(emp => emp.id === id);
    if (index !== -1) {
      employees[index] = { ...employees[index], ...updates };
      localStorage.setItem('employees', JSON.stringify(employees));
      this.notify();
    }
  }

  deleteEmployee(id: string) {
    const employees = this.getEmployees();
    const filtered = employees.filter(emp => emp.id !== id);
    localStorage.setItem('employees', JSON.stringify(filtered));
    this.notify();
  }

  // Tasks
  getTasks(): Task[] {
    const tasks = localStorage.getItem('tasks');
    return tasks ? JSON.parse(tasks) : [];
  }

  addTask(task: Task) {
    const tasks = this.getTasks();
    tasks.push(task);
    localStorage.setItem('tasks', JSON.stringify(tasks));
    this.notify();
  }

  updateTask(id: string, updates: Partial<Task>) {
    const tasks = this.getTasks();
    const index = tasks.findIndex(task => task.id === id);
    if (index !== -1) {
      tasks[index] = { ...tasks[index], ...updates };
      localStorage.setItem('tasks', JSON.stringify(tasks));
      this.notify();
    }
  }

  deleteTask(id: string) {
    const tasks = this.getTasks();
    const filtered = tasks.filter(task => task.id !== id);
    localStorage.setItem('tasks', JSON.stringify(filtered));
    this.notify();
  }

  // Organizations
  getOrganizations(): Organization[] {
    const orgs = localStorage.getItem('organizations');
    return orgs ? JSON.parse(orgs) : [];
  }

  addOrganization(org: Organization) {
    const organizations = this.getOrganizations();
    organizations.push(org);
    localStorage.setItem('organizations', JSON.stringify(organizations));
    this.notify();
  }

  updateOrganization(id: string, updates: Partial<Organization>) {
    const organizations = this.getOrganizations();
    const index = organizations.findIndex(org => org.id === id);
    if (index !== -1) {
      organizations[index] = { ...organizations[index], ...updates };
      localStorage.setItem('organizations', JSON.stringify(organizations));
      this.notify();
    }
  }

  deleteOrganization(id: string) {
    const organizations = this.getOrganizations();
    const filtered = organizations.filter(org => org.id !== id);
    localStorage.setItem('organizations', JSON.stringify(filtered));
    this.notify();
  }

  // Products
  getProducts(): Product[] {
    const products = localStorage.getItem('products');
    return products ? JSON.parse(products) : [];
  }

  addProduct(product: Product) {
    const products = this.getProducts();
    products.push(product);
    localStorage.setItem('products', JSON.stringify(products));
    this.notify();
  }

  updateProduct(id: string, updates: Partial<Product>) {
    const products = this.getProducts();
    const index = products.findIndex(prod => prod.id === id);
    if (index !== -1) {
      products[index] = { ...products[index], ...updates };
      localStorage.setItem('products', JSON.stringify(products));
      this.notify();
    }
  }

  deleteProduct(id: string) {
    const products = this.getProducts();
    const filtered = products.filter(prod => prod.id !== id);
    localStorage.setItem('products', JSON.stringify(filtered));
    this.notify();
  }

  // Notices
  getNotices(): Notice[] {
    const notices = localStorage.getItem('notices');
    return notices ? JSON.parse(notices) : [];
  }

  addNotice(notice: Notice) {
    const notices = this.getNotices();
    notices.push(notice);
    localStorage.setItem('notices', JSON.stringify(notices));
    this.notify();
  }

  // Requirements
  getRequirements(): Requirement[] {
    const requirements = localStorage.getItem('requirements');
    return requirements ? JSON.parse(requirements) : [];
  }

  addRequirement(requirement: Requirement) {
    const requirements = this.getRequirements();
    requirements.push(requirement);
    localStorage.setItem('requirements', JSON.stringify(requirements));
    this.notify();
  }

  // Calendar Events
  getCalendarEvents(): CalendarEvent[] {
    const events = localStorage.getItem('calendarEvents');
    return events ? JSON.parse(events) : [];
  }

  addCalendarEvent(event: CalendarEvent) {
    const events = this.getCalendarEvents();
    events.push(event);
    localStorage.setItem('calendarEvents', JSON.stringify(events));
    this.notify();
  }

  updateCalendarEvent(id: string, updates: Partial<CalendarEvent>) {
    const events = this.getCalendarEvents();
    const index = events.findIndex(event => event.id === id);
    if (index !== -1) {
      events[index] = { ...events[index], ...updates };
      localStorage.setItem('calendarEvents', JSON.stringify(events));
      this.notify();
    }
  }

  deleteCalendarEvent(id: string) {
    const events = this.getCalendarEvents();
    const filtered = events.filter(event => event.id !== id);
    localStorage.setItem('calendarEvents', JSON.stringify(filtered));
    this.notify();
  }

  // Notes
  getNotes(): Note[] {
    const notes = localStorage.getItem('notes');
    return notes ? JSON.parse(notes) : [];
  }

  addNote(note: Note) {
    const notes = this.getNotes();
    notes.push(note);
    localStorage.setItem('notes', JSON.stringify(notes));
    this.notify();
  }

  updateNote(id: string, updates: Partial<Note>) {
    const notes = this.getNotes();
    const index = notes.findIndex(note => note.id === id);
    if (index !== -1) {
      notes[index] = { ...notes[index], ...updates };
      localStorage.setItem('notes', JSON.stringify(notes));
      this.notify();
    }
  }

  deleteNote(id: string) {
    const notes = this.getNotes();
    const filtered = notes.filter(note => note.id !== id);
    localStorage.setItem('notes', JSON.stringify(filtered));
    this.notify();
  }

  // Payments
  getPayments(): Payment[] {
    const payments = localStorage.getItem('payments');
    return payments ? JSON.parse(payments) : [];
  }

  addPayment(payment: Payment) {
    const payments = this.getPayments();
    payments.push(payment);
    localStorage.setItem('payments', JSON.stringify(payments));
    this.notify();
  }
}

export const dataStore = new DataStore();