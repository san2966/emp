import { useState, useEffect, useCallback } from 'react';
import { useSupabaseData } from './useSupabaseData';

export const useData = () => {
  const supabaseData = useSupabaseData();
  const [employees, setEmployees] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [notices, setNotices] = useState<any[]>([]);
  const [requirements, setRequirements] = useState<any[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);

  const loadData = useCallback(async () => {
    const [
      employeesData,
      tasksData,
      organizationsData,
      productsData,
      noticesData,
      requirementsData
    ] = await Promise.all([
      supabaseData.getEmployees(),
      supabaseData.getTasks(),
      supabaseData.getOrganizations(),
      supabaseData.getProducts(),
      supabaseData.getNotices(),
      supabaseData.getRequirements()
    ]);

    if (employeesData) setEmployees(employeesData);
    if (tasksData) setTasks(tasksData);
    if (organizationsData) setOrganizations(organizationsData);
    if (productsData) setProducts(productsData);
    if (noticesData) setNotices(noticesData);
    if (requirementsData) setRequirements(requirementsData);
  }, [supabaseData]);

  useEffect(() => {
    loadData();

    const handleRefresh = (e: Event) => {
      const customEvent = e as CustomEvent;
      const table = customEvent.detail?.table;

      if (!table || table === 'employees') supabaseData.getEmployees().then(data => data && setEmployees(data));
      if (!table || table === 'tasks') supabaseData.getTasks().then(data => data && setTasks(data));
      if (!table || table === 'organizations') supabaseData.getOrganizations().then(data => data && setOrganizations(data));
      if (!table || table === 'products') supabaseData.getProducts().then(data => data && setProducts(data));
      if (!table || table === 'notices') supabaseData.getNotices().then(data => data && setNotices(data));
      if (!table || table === 'requirements') supabaseData.getRequirements().then(data => data && setRequirements(data));
    };

    window.addEventListener('supabase_refresh', handleRefresh);
    window.addEventListener('employees_updated', handleRefresh);
    window.addEventListener('tasks_updated', handleRefresh);
    window.addEventListener('organizations_updated', handleRefresh);
    window.addEventListener('products_updated', handleRefresh);
    window.addEventListener('notices_updated', handleRefresh);
    window.addEventListener('requirements_updated', handleRefresh);

    return () => {
      window.removeEventListener('supabase_refresh', handleRefresh);
      window.removeEventListener('employees_updated', handleRefresh);
      window.removeEventListener('tasks_updated', handleRefresh);
      window.removeEventListener('organizations_updated', handleRefresh);
      window.removeEventListener('products_updated', handleRefresh);
      window.removeEventListener('notices_updated', handleRefresh);
      window.removeEventListener('requirements_updated', handleRefresh);
    };
  }, [loadData, supabaseData]);

  const addEmployee = useCallback(async (employee: any) => {
    const result = await supabaseData.addEmployee(employee);
    if (result) await loadData();
    return result;
  }, [supabaseData, loadData]);

  const updateEmployee = useCallback(async (id: string, updates: any) => {
    const result = await supabaseData.updateEmployee(id, updates);
    if (result) await loadData();
    return result;
  }, [supabaseData, loadData]);

  const deleteEmployee = useCallback(async (id: string) => {
    const result = await supabaseData.deleteEmployee(id);
    if (result) await loadData();
    return result;
  }, [supabaseData, loadData]);

  const addTask = useCallback(async (task: any) => {
    const result = await supabaseData.addTask(task);
    if (result) await loadData();
    return result;
  }, [supabaseData, loadData]);

  const updateTask = useCallback(async (id: string, updates: any) => {
    const result = await supabaseData.updateTask(id, updates);
    if (result) await loadData();
    return result;
  }, [supabaseData, loadData]);

  const deleteTask = useCallback(async (id: string) => {
    const result = await supabaseData.updateTask(id, { status: 'deleted' });
    if (result) await loadData();
    return result;
  }, [supabaseData, loadData]);

  const addOrganization = useCallback(async (org: any) => {
    const result = await supabaseData.addOrganization(org);
    if (result) await loadData();
    return result;
  }, [supabaseData, loadData]);

  const updateOrganization = useCallback(async (id: string, updates: any) => {
    const result = await supabaseData.updateOrganization(id, updates);
    if (result) await loadData();
    return result;
  }, [supabaseData, loadData]);

  const deleteOrganization = useCallback(async (id: string) => {
    const result = await supabaseData.deleteOrganization(id);
    if (result) await loadData();
    return result;
  }, [supabaseData, loadData]);

  const addProduct = useCallback(async (product: any) => {
    const result = await supabaseData.addProduct(product);
    if (result) await loadData();
    return result;
  }, [supabaseData, loadData]);

  const updateProduct = useCallback(async (id: string, updates: any) => {
    const result = await supabaseData.updateProduct(id, updates);
    if (result) await loadData();
    return result;
  }, [supabaseData, loadData]);

  const deleteProduct = useCallback(async (id: string) => {
    const result = await supabaseData.deleteProduct(id);
    if (result) await loadData();
    return result;
  }, [supabaseData, loadData]);

  const addNotice = useCallback(async (notice: any) => {
    const result = await supabaseData.addNotice(notice);
    if (result) await loadData();
    return result;
  }, [supabaseData, loadData]);

  const addRequirement = useCallback(async (requirement: any) => {
    const result = await supabaseData.addRequirement(requirement);
    if (result) await loadData();
    return result;
  }, [supabaseData, loadData]);

  const addCalendarEvent = useCallback(async (userId: string, event: any) => {
    const result = await supabaseData.addCalendarEvent(userId, event);
    return result;
  }, [supabaseData]);

  const updateCalendarEvent = useCallback(async (id: string, updates: any) => {
    const result = await supabaseData.updateCalendarEvent(id, updates);
    return result;
  }, [supabaseData]);

  const deleteCalendarEvent = useCallback(async (id: string) => {
    const result = await supabaseData.deleteCalendarEvent(id);
    return result;
  }, [supabaseData]);

  const addNote = useCallback(async (userId: string, note: any) => {
    const result = await supabaseData.addNote(userId, note);
    return result;
  }, [supabaseData]);

  const updateNote = useCallback(async (id: string, updates: any) => {
    return null;
  }, []);

  const deleteNote = useCallback(async (id: string) => {
    const result = await supabaseData.deleteNote(id);
    return result;
  }, [supabaseData]);

  const addPayment = useCallback(async (payment: any) => {
    const result = await supabaseData.addPayment(payment);
    return result;
  }, [supabaseData]);

  return {
    loading: supabaseData.loading,
    error: supabaseData.error,
    employees,
    tasks,
    organizations,
    products,
    notices,
    requirements,
    calendarEvents,
    notes,
    payments,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    addTask,
    updateTask,
    deleteTask,
    addOrganization,
    updateOrganization,
    deleteOrganization,
    addProduct,
    updateProduct,
    deleteProduct,
    addNotice,
    addRequirement,
    addCalendarEvent,
    updateCalendarEvent,
    deleteCalendarEvent,
    addNote,
    updateNote,
    deleteNote,
    addPayment
  };
};
