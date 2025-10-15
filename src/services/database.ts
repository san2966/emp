import { supabase } from '../lib/supabase';

// Authentication Service
export const authService = {
  async login(username: string, password: string) {
    try {
      // Use Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email: username,
        password: password
      });

      if (error) {
        console.error('Auth error:', error);
        return { user: null, error: 'Invalid credentials' };
      }

      if (data.user) {
        // Load user profile
        const { data: userData } = await supabase
          .from('users')
          .select('*')
          .eq('username', username)
          .maybeSingle();

        if (userData) {
          return {
            user: {
              id: userData.id,
              username: userData.username,
              role: userData.role,
              profile: userData.profile
            },
            error: null
          };
        }

        // Check employees table
        const { data: employeeData } = await supabase
          .from('employees')
          .select('*')
          .eq('username', username)
          .maybeSingle();

        if (employeeData) {
          return {
            user: {
              id: employeeData.id,
              username: employeeData.username,
              role: 'employee' as const,
              profile: {
                firstName: employeeData.employee_name.split(' ')[0] || '',
                lastName: employeeData.employee_name.split(' ').slice(1).join(' ') || '',
                email: employeeData.email,
                phone: employeeData.phone,
                designation: employeeData.designation,
                profileImage: employeeData.photo
              }
            },
            error: null
          };
        }
      }

      return { user: null, error: 'User not found' };
    } catch (error) {
      console.error('Login error:', error);
      return { user: null, error: 'Login failed' };
    }
  },

  async updateProfile(userId: string, updates: any) {
    const { error } = await supabase
      .from('users')
      .update({ profile: updates, updated_at: new Date().toISOString() })
      .eq('id', userId);

    return { error };
  }
};

// Employee Service
export const employeeService = {
  async getAll() {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .order('created_at', { ascending: false });

    return { data: data || [], error };
  },

  async create(employee: any) {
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
      .maybeSingle();

    return { data, error };
  },

  async update(id: string, updates: any) {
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
      .maybeSingle();

    return { data, error };
  },

  async delete(id: string) {
    const { error } = await supabase
      .from('employees')
      .delete()
      .eq('id', id);

    return { error };
  }
};

// Task Service
export const taskService = {
  async getAll() {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('assigned_at', { ascending: false });

    return { data: data || [], error };
  },

  async getByEmployee(employeeId: string) {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('employee_id', employeeId)
      .order('assigned_at', { ascending: false });

    return { data: data || [], error };
  },

  async create(task: any) {
    const { data, error } = await supabase
      .from('tasks')
      .insert({
        employee_id: task.employee_id || task.employeeId,
        subject: task.subject,
        description: task.description,
        status: task.status || 'in-progress',
        assigned_by: task.assigned_by || task.assignedBy
      })
      .select()
      .maybeSingle();

    return { data, error };
  },

  async update(id: string, updates: any) {
    const updateData: any = {
      updated_at: new Date().toISOString()
    };

    if (updates.subject !== undefined) updateData.subject = updates.subject;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.completedAt !== undefined) updateData.completed_at = updates.completedAt;

    const { data, error } = await supabase
      .from('tasks')
      .update(updateData)
      .eq('id', id)
      .select()
      .maybeSingle();

    return { data, error };
  },

  async delete(id: string) {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);

    return { error };
  }
};

// Organization Service
export const organizationService = {
  async getAll() {
    const { data, error } = await supabase
      .from('organizations')
      .select('*')
      .order('created_at', { ascending: false });

    return { data: data || [], error };
  },

  async create(org: any) {
    const { data, error } = await supabase
      .from('organizations')
      .insert({
        name: org.name,
        type: org.type,
        ministry: org.ministry,
        status: org.status
      })
      .select()
      .maybeSingle();

    return { data, error };
  },

  async update(id: string, updates: any) {
    const { data, error } = await supabase
      .from('organizations')
      .update({
        status: updates.status,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .maybeSingle();

    return { data, error };
  }
};

// Notice Service
export const noticeService = {
  async getAll() {
    const { data, error } = await supabase
      .from('notices')
      .select('*')
      .order('created_at', { ascending: false });

    return { data: data || [], error };
  },

  async create(notice: any) {
    const { data, error } = await supabase
      .from('notices')
      .insert({
        type: notice.type,
        title: notice.title,
        description: notice.description,
        target_employees: notice.targetEmployees,
        created_by: notice.createdBy
      })
      .select()
      .maybeSingle();

    return { data, error };
  }
};

// Calendar Event Service
export const calendarService = {
  async getAll(userId: string) {
    const { data, error } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('user_id', userId)
      .order('event_date', { ascending: true });

    return { data: data || [], error };
  },

  async create(userId: string, event: any) {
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
      .maybeSingle();

    return { data, error };
  },

  async update(id: string, updates: any) {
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
      .maybeSingle();

    return { data, error };
  },

  async delete(id: string) {
    const { error } = await supabase
      .from('calendar_events')
      .delete()
      .eq('id', id);

    return { error };
  }
};

// Notes Service
export const notesService = {
  async getAll(userId: string) {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    return { data: data || [], error };
  },

  async create(userId: string, note: any) {
    const { data, error } = await supabase
      .from('notes')
      .insert({
        user_id: userId,
        title: note.title,
        content: note.content
      })
      .select()
      .maybeSingle();

    return { data, error };
  },

  async delete(id: string) {
    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', id);

    return { error };
  }
};

// Leave Service
export const leaveService = {
  async getAll(employeeId: string) {
    const { data, error } = await supabase
      .from('leave_requests')
      .select('*')
      .eq('employee_id', employeeId)
      .order('created_at', { ascending: false });

    return { data: data || [], error };
  },

  async create(leaveData: any) {
    const { data, error } = await supabase
      .from('leave_requests')
      .insert(leaveData)
      .select()
      .maybeSingle();

    return { data, error };
  },

  async getBalance(employeeId: string) {
    const { data, error } = await supabase
      .from('leave_balances')
      .select('*')
      .eq('employee_id', employeeId)
      .maybeSingle();

    return { data, error };
  },

  async createBalance(employeeId: string) {
    const { data, error } = await supabase
      .from('leave_balances')
      .insert({
        employee_id: employeeId,
        paid_leaves_total: 12,
        paid_leaves_used: 0,
        medical_leaves_total: 6,
        medical_leaves_used: 0,
        year: new Date().getFullYear()
      })
      .select()
      .maybeSingle();

    return { data, error };
  },

  async updateBalance(employeeId: string, updates: any) {
    const { data, error } = await supabase
      .from('leave_balances')
      .update(updates)
      .eq('employee_id', employeeId)
      .select()
      .maybeSingle();

    return { data, error };
  }
};

// Reports Service
export const reportsService = {
  async getAll(employeeId: string) {
    const { data, error } = await supabase
      .from('reports')
      .select('*')
      .eq('employee_id', employeeId)
      .order('created_at', { ascending: false });

    return { data: data || [], error };
  },

  async create(reportData: any) {
    const { data, error } = await supabase
      .from('reports')
      .insert(reportData)
      .select()
      .maybeSingle();

    return { data, error };
  }
};

// Contacts Service
export const contactsService = {
  async getAll(employeeId: string) {
    const { data, error } = await supabase
      .from('contacts')
      .select('*')
      .eq('employee_id', employeeId)
      .order('created_at', { ascending: false });

    return { data: data || [], error };
  },

  async create(contactData: any) {
    const { data, error } = await supabase
      .from('contacts')
      .insert(contactData)
      .select()
      .maybeSingle();

    return { data, error };
  },

  async delete(id: string) {
    const { error } = await supabase
      .from('contacts')
      .delete()
      .eq('id', id);

    return { error };
  }
};

// Requirements Service
export const requirementsService = {
  async getAll(employeeId: string) {
    const { data, error } = await supabase
      .from('requirements')
      .select('*')
      .eq('employee_id', employeeId)
      .order('created_at', { ascending: false });

    return { data: data || [], error };
  },

  async create(requirementData: any) {
    const { data, error } = await supabase
      .from('requirements')
      .insert(requirementData)
      .select()
      .maybeSingle();

    return { data, error };
  }
};

// Payments Service
export const paymentsService = {
  async getAll(employeeId?: string) {
    let query = supabase
      .from('payments')
      .select('*')
      .order('created_at', { ascending: false });

    if (employeeId) {
      query = query.eq('employee_id', employeeId);
    }

    const { data, error } = await query;
    return { data: data || [], error };
  },

  async create(paymentData: any) {
    const { data, error } = await supabase
      .from('payments')
      .insert(paymentData)
      .select()
      .maybeSingle();

    return { data, error };
  }
};

// Visitor Service
export const visitorService = {
  async getAll() {
    const { data, error } = await supabase
      .from('visitors')
      .select('*')
      .order('created_at', { ascending: false });

    return { data: data || [], error };
  },

  async create(visitor: any) {
    const { data, error } = await supabase
      .from('visitors')
      .insert({
        visitor_name: visitor.visitorName,
        mobile_number: visitor.mobileNumber,
        organization: visitor.organization,
        whom_to_meet: visitor.whomToMeet,
        purpose_of_meet: visitor.purposeOfMeet,
        purpose_description: visitor.purposeDescription,
        visit_date: visitor.date
      })
      .select()
      .maybeSingle();

    return { data, error };
  },

  async update(id: string, updates: any) {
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
      .maybeSingle();

    return { data, error };
  },

  async delete(id: string) {
    const { error } = await supabase
      .from('visitors')
      .delete()
      .eq('id', id);

    return { error };
  }
};

// Usage tracking service
export const usageService = {
  async getUserSessions() {
    const { data, error } = await supabase
      .from('user_sessions')
      .select('*')
      .order('login_time', { ascending: false });

    return { data: data || [], error };
  }
};