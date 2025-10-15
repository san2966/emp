import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { CalendarEvent, Note, Contact, Requirement, Payment, LeaveRequest, Report } from '../types';

export const useEmployeeData = () => {
  const { user } = useAuth();
  const [, setUpdateTrigger] = useState({});

  const getStorageKey = (type: string) => `employee_${user?.id}_${type}`;

  const notify = () => setUpdateTrigger({});

  // Calendar Events
  const getCalendarEvents = (): CalendarEvent[] => {
    const events = localStorage.getItem(getStorageKey('calendar'));
    return events ? JSON.parse(events) : [];
  };

  const addCalendarEvent = (event: CalendarEvent) => {
    const events = getCalendarEvents();
    events.push(event);
    localStorage.setItem(getStorageKey('calendar'), JSON.stringify(events));
    notify();
  };

  const updateCalendarEvent = (id: string, updates: Partial<CalendarEvent>) => {
    const events = getCalendarEvents();
    const index = events.findIndex(event => event.id === id);
    if (index !== -1) {
      events[index] = { ...events[index], ...updates };
      localStorage.setItem(getStorageKey('calendar'), JSON.stringify(events));
      notify();
    }
  };

  const deleteCalendarEvent = (id: string) => {
    const events = getCalendarEvents();
    const filtered = events.filter(event => event.id !== id);
    localStorage.setItem(getStorageKey('calendar'), JSON.stringify(filtered));
    notify();
  };

  // Notes
  const getNotes = (): Note[] => {
    const notes = localStorage.getItem(getStorageKey('notes'));
    return notes ? JSON.parse(notes) : [];
  };

  const addNote = (note: Note) => {
    const notes = getNotes();
    notes.push(note);
    localStorage.setItem(getStorageKey('notes'), JSON.stringify(notes));
    notify();
  };

  const deleteNote = (id: string) => {
    const notes = getNotes();
    const filtered = notes.filter(note => note.id !== id);
    localStorage.setItem(getStorageKey('notes'), JSON.stringify(filtered));
    notify();
  };

  // Contacts
  const getContacts = (): Contact[] => {
    const contacts = localStorage.getItem(getStorageKey('contacts'));
    return contacts ? JSON.parse(contacts) : [];
  };

  const addContact = (contact: Contact) => {
    const contacts = getContacts();
    contacts.push(contact);
    localStorage.setItem(getStorageKey('contacts'), JSON.stringify(contacts));
    notify();
  };

  const deleteContact = (id: string) => {
    const contacts = getContacts();
    const filtered = contacts.filter(contact => contact.id !== id);
    localStorage.setItem(getStorageKey('contacts'), JSON.stringify(filtered));
    notify();
  };

  // Requirements
  const getRequirements = (): Requirement[] => {
    const requirements = localStorage.getItem(getStorageKey('requirements'));
    return requirements ? JSON.parse(requirements) : [];
  };

  const addRequirement = (requirement: Requirement) => {
    const requirements = getRequirements();
    requirements.push(requirement);
    localStorage.setItem(getStorageKey('requirements'), JSON.stringify(requirements));
    
    // Also add to global requirements
    const globalRequirements = localStorage.getItem('requirements');
    const allRequirements = globalRequirements ? JSON.parse(globalRequirements) : [];
    allRequirements.push(requirement);
    localStorage.setItem('requirements', JSON.stringify(allRequirements));
    
    notify();
  };

  // Payments
  const getPayments = (): Payment[] => {
    const payments = localStorage.getItem(getStorageKey('payments'));
    return payments ? JSON.parse(payments) : [];
  };

  const addPayment = (payment: Payment) => {
    const payments = getPayments();
    payments.push(payment);
    localStorage.setItem(getStorageKey('payments'), JSON.stringify(payments));
    
    // Also add to global payments
    const globalPayments = localStorage.getItem('payments');
    const allPayments = globalPayments ? JSON.parse(globalPayments) : [];
    allPayments.push(payment);
    localStorage.setItem('payments', JSON.stringify(allPayments));
    
    notify();
  };

  // Leave Requests
  const getLeaveRequests = (): LeaveRequest[] => {
    const leaves = localStorage.getItem(getStorageKey('leaves'));
    return leaves ? JSON.parse(leaves) : [];
  };

  const addLeaveRequest = (leave: LeaveRequest) => {
    const leaves = getLeaveRequests();
    leaves.push(leave);
    localStorage.setItem(getStorageKey('leaves'), JSON.stringify(leaves));
    notify();
  };

  // Reports
  const getReports = (): Report[] => {
    const reports = localStorage.getItem(getStorageKey('reports'));
    return reports ? JSON.parse(reports) : [];
  };

  const addReport = (report: Report) => {
    const reports = getReports();
    reports.push(report);
    localStorage.setItem(getStorageKey('reports'), JSON.stringify(reports));
    notify();
  };

  return {
    // Calendar
    calendarEvents: getCalendarEvents(),
    addCalendarEvent,
    updateCalendarEvent,
    deleteCalendarEvent,

    // Notes
    notes: getNotes(),
    addNote,
    deleteNote,

    // Contacts
    contacts: getContacts(),
    addContact,
    deleteContact,

    // Requirements
    requirements: getRequirements(),
    addRequirement,

    // Payments
    payments: getPayments(),
    addPayment,

    // Leave Requests
    leaveRequests: getLeaveRequests(),
    addLeaveRequest,

    // Reports
    reports: getReports(),
    addReport,
  };
};