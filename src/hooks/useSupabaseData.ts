import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

export const useSupabaseData = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const withErrorHandling = useCallback(async <T>(operation: () => Promise<T>): Promise<T | null> => {
    try {
      setLoading(true);
      setError(null);
      const result = await operation();
      return result;
    } catch (err) {
      console.error('Supabase operation error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Employees
  const getEmployees = useCallback(() => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  }), [withErrorHandling]);

  const addEmployee = useCallback((employee: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('employees')
      .insert({
        employee_name: employee.employeeName,
        username: employee.username,
        password_hash: employee.password,
        designation: employee.designation,
        email: employee.email,
        phone: employee.phone,
        address: employee.address,
        aadhar: employee.aadhar,
        pan: employee.pan,
        blood_group: employee.bloodGroup,
        father_name: employee.fatherName,
        father_phone: employee.fatherPhone,
        mother_name: employee.motherName,
        mother_phone: employee.motherPhone,
        education: employee.education,
        experience: employee.experience,
        office_details: employee.officeDetails,
        photo: employee.photo
      })
      .select()
      .single();

    if (error) throw error;

    // Create leave balance for new employee
    if (data) {
      await supabase.from('leave_balances').insert({
        employee_id: data.id,
        paid_leaves_total: 12,
        paid_leaves_used: 0,
        medical_leaves_total: 6,
        medical_leaves_used: 0,
        year: new Date().getFullYear()
      });
    }

    return data;
  }), [withErrorHandling]);

  const updateEmployee = useCallback((id: string, updates: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('employees')
      .update({
        employee_name: updates.employeeName,
        designation: updates.designation,
        email: updates.email,
        phone: updates.phone,
        address: updates.address,
        photo: updates.photo,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  const deleteEmployee = useCallback((id: string) => withErrorHandling(async () => {
    const { error } = await supabase
      .from('employees')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }), [withErrorHandling]);

  // Tasks
  const getTasks = useCallback((employeeId?: string) => withErrorHandling(async () => {
    let query = supabase
      .from('tasks')
      .select('*')
      .order('assigned_at', { ascending: false });

    if (employeeId) {
      query = query.eq('employee_id', employeeId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }), [withErrorHandling]);

  const addTask = useCallback((task: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('tasks')
      .insert({
        employee_id: task.employeeId,
        subject: task.subject,
        description: task.description,
        status: task.status || 'in-progress',
        assigned_by: task.assignedBy
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  const updateTask = useCallback((id: string, updates: any) => withErrorHandling(async () => {
    const updateData: any = {
      updated_at: new Date().toISOString()
    };

    if (updates.subject !== undefined) updateData.subject = updates.subject;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.completed_at !== undefined) updateData.completed_at = updates.completed_at;

    const { data, error } = await supabase
      .from('tasks')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  // Calendar Events
  const getCalendarEvents = useCallback((userId: string) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('user_id', userId)
      .order('event_date', { ascending: true });

    if (error) throw error;
    return data || [];
  }), [withErrorHandling]);

  const addCalendarEvent = useCallback((userId: string, event: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('calendar_events')
      .insert({
        user_id: userId,
        title: event.title,
        event_date: event.date,
        event_time: event.time,
        description: event.description
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  const updateCalendarEvent = useCallback((id: string, updates: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('calendar_events')
      .update({
        title: updates.title,
        event_date: updates.date,
        event_time: updates.time,
        description: updates.description,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  const deleteCalendarEvent = useCallback((id: string) => withErrorHandling(async () => {
    const { error } = await supabase
      .from('calendar_events')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }), [withErrorHandling]);

  // Notes
  const getNotes = useCallback((userId: string) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }), [withErrorHandling]);

  const addNote = useCallback((userId: string, note: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('notes')
      .insert({
        user_id: userId,
        title: note.title,
        content: note.content
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  const deleteNote = useCallback((id: string) => withErrorHandling(async () => {
    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }), [withErrorHandling]);

  // Notices
  const getNotices = useCallback(() => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('notices')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }), [withErrorHandling]);

  const addNotice = useCallback((notice: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('notices')
      .insert({
        type: notice.type,
        title: notice.title,
        description: notice.description,
        target_employees: notice.targetEmployees || notice.target_employees || [],
        created_by: notice.createdBy || notice.created_by
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  // Payments
  const getPayments = useCallback((employeeId?: string) => withErrorHandling(async () => {
    let query = supabase
      .from('payments')
      .select('*')
      .order('created_at', { ascending: false });

    if (employeeId) {
      query = query.eq('employee_id', employeeId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }), [withErrorHandling]);

  const addPayment = useCallback((payment: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('payments')
      .insert({
        employee_id: payment.employeeId || payment.employee_id,
        payment_category: payment.category || payment.payment_category,
        amount: payment.amount,
        payment_date: payment.date || payment.payment_date,
        receipt_link: payment.receiptLink || payment.receipt_link || '#',
        description: payment.description,
        from_location: payment.from || payment.from_location,
        to_location: payment.to || payment.to_location,
        purpose_of_travel: payment.purposeOfTravel || payment.purpose_of_travel
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  // Visitors
  const getVisitors = useCallback(() => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('visitors')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }), [withErrorHandling]);

  const addVisitor = useCallback((visitor: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('visitors')
      .insert({
        visitor_name: visitor.visitorName,
        mobile_number: visitor.mobileNumber,
        organization: visitor.organization,
        whom_to_meet: visitor.whomToMeet,
        purpose_of_meet: visitor.purposeOfMeet,
        purpose_description: visitor.purposeDescription,
        visit_date: visitor.date || new Date().toISOString().split('T')[0]
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  const updateVisitor = useCallback((id: string, updates: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('visitors')
      .update({
        visitor_name: updates.visitorName,
        mobile_number: updates.mobileNumber,
        organization: updates.organization,
        whom_to_meet: updates.whomToMeet,
        purpose_of_meet: updates.purposeOfMeet,
        purpose_description: updates.purposeDescription,
        visit_date: updates.date,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  const deleteVisitor = useCallback((id: string) => withErrorHandling(async () => {
    const { error } = await supabase
      .from('visitors')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }), [withErrorHandling]);

  // Assets
  const getAssets = useCallback(() => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('assets')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }), [withErrorHandling]);

  const addAsset = useCallback((asset: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('assets')
      .insert({
        asset_name: asset.assetName,
        category: asset.category,
        brand_model: asset.brandModel,
        serial_number: asset.serialNumber,
        purchase_date: asset.purchaseDate,
        cost: asset.cost,
        invoice_number: asset.invoiceNumber,
        vendor_name: asset.vendorName,
        warranty_expiry: asset.warrantyExpiry,
        asset_condition: asset.assetCondition,
        image: asset.image,
        assigned_to: asset.assignedTo
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  // Vehicles
  const getVehicles = useCallback(() => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }), [withErrorHandling]);

  const addVehicle = useCallback((vehicle: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('vehicles')
      .insert({
        vehicle_type: vehicle.vehicleType,
        brand: vehicle.brand,
        model: vehicle.model,
        number_plate: vehicle.numberPlate
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  // IT Assets
  const getITAssets = useCallback(() => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('it_assets')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }), [withErrorHandling]);

  const addITAsset = useCallback((asset: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('it_assets')
      .insert({
        asset_type: asset.assetType,
        registration_number: asset.registrationNumber,
        icon: asset.icon,
        brand_name: asset.brandName,
        model: asset.model,
        purchase_date: asset.purchaseDate,
        invoice: asset.invoice,
        serial_number: asset.serialNumber,
        processor: asset.processor,
        ram_size: asset.ramSize,
        ram_sn: asset.ramSN,
        hdd_size: asset.hddSize,
        hdd_sn: asset.hddSN,
        motherboard_model: asset.motherboardModel,
        motherboard_sn: asset.motherboardSN,
        monitor_model: asset.monitorModel,
        monitor_sn: asset.monitorSN,
        mac_address: asset.macAddress,
        warranty_till: asset.warrantyTill,
        assigned_to: asset.assignedTo
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  // Requirements
  const getRequirements = useCallback((employeeId?: string) => withErrorHandling(async () => {
    let query = supabase
      .from('requirements')
      .select('*')
      .order('created_at', { ascending: false });

    if (employeeId) {
      query = query.eq('employee_id', employeeId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }), [withErrorHandling]);

  const addRequirement = useCallback((requirement: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('requirements')
      .insert({
        employee_id: requirement.employeeId,
        title: requirement.title,
        description: requirement.description,
        why_need: requirement.whyNeed,
        link: requirement.link,
        expected_cost: requirement.expectedCost
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  // Contacts
  const getContacts = useCallback((employeeId: string) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('contacts')
      .select('*')
      .eq('employee_id', employeeId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }), [withErrorHandling]);

  const addContact = useCallback((contact: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('contacts')
      .insert({
        employee_id: contact.employeeId || contact.employee_id,
        name: contact.name,
        phone_number: contact.phone || contact.phone_number,
        designation: contact.designation,
        department: contact.department,
        organization: contact.organization,
        email: contact.email
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  const deleteContact = useCallback((id: string) => withErrorHandling(async () => {
    const { error } = await supabase
      .from('contacts')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }), [withErrorHandling]);

  // Leave Requests
  const getLeaveRequests = useCallback((employeeId: string) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('leave_requests')
      .select('*')
      .eq('employee_id', employeeId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }), [withErrorHandling]);

  const addLeaveRequest = useCallback((leaveData: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('leave_requests')
      .insert(leaveData)
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  const getLeaveBalance = useCallback((employeeId: string) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('leave_balances')
      .select('*')
      .eq('employee_id', employeeId)
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  // Reports
  const getReports = useCallback((employeeId: string) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('reports')
      .select('*')
      .eq('employee_id', employeeId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }), [withErrorHandling]);

  const addReport = useCallback((reportData: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('reports')
      .insert(reportData)
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  // Organizations
  const getOrganizations = useCallback(() => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('organizations')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }), [withErrorHandling]);

  const addOrganization = useCallback((org: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('organizations')
      .insert({
        name: org.name,
        address: org.address,
        sector: org.sector,
        email: org.email,
        phone: org.phone,
        notes: org.notes
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  const updateOrganization = useCallback((id: string, updates: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('organizations')
      .update({
        name: updates.name,
        address: updates.address,
        sector: updates.sector,
        email: updates.email,
        phone: updates.phone,
        notes: updates.notes,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  const deleteOrganization = useCallback((id: string) => withErrorHandling(async () => {
    const { error } = await supabase
      .from('organizations')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }), [withErrorHandling]);

  // Products
  const getProducts = useCallback(() => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }), [withErrorHandling]);

  const addProduct = useCallback((product: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('products')
      .insert({
        name: product.name,
        organization: product.organization,
        sector: product.sector,
        cost: product.cost,
        notes: product.notes
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  const updateProduct = useCallback((id: string, updates: any) => withErrorHandling(async () => {
    const { data, error } = await supabase
      .from('products')
      .update({
        name: updates.name,
        organization: updates.organization,
        sector: updates.sector,
        cost: updates.cost,
        notes: updates.notes,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }), [withErrorHandling]);

  const deleteProduct = useCallback((id: string) => withErrorHandling(async () => {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }), [withErrorHandling]);

  return {
    loading,
    error,
    // Employees
    getEmployees,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    // Tasks
    getTasks,
    addTask,
    updateTask,
    // Calendar
    getCalendarEvents,
    addCalendarEvent,
    updateCalendarEvent,
    deleteCalendarEvent,
    // Notes
    getNotes,
    addNote,
    deleteNote,
    // Notices
    getNotices,
    addNotice,
    // Payments
    getPayments,
    addPayment,
    // Visitors
    getVisitors,
    addVisitor,
    updateVisitor,
    deleteVisitor,
    // Assets
    getAssets,
    addAsset,
    // Vehicles
    getVehicles,
    addVehicle,
    // IT Assets
    getITAssets,
    addITAsset,
    // Requirements
    getRequirements,
    addRequirement,
    // Contacts
    getContacts,
    addContact,
    deleteContact,
    // Leave
    getLeaveRequests,
    addLeaveRequest,
    getLeaveBalance,
    // Reports
    getReports,
    addReport,
    // Organizations
    getOrganizations,
    addOrganization,
    updateOrganization,
    deleteOrganization,
    // Products
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct
  };
};