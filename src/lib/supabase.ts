import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          username: string;
          password_hash: string;
          role: 'director' | 'hr' | 'accounts' | 'employee' | 'admin' | 'ithead';
          profile: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          username: string;
          password_hash: string;
          role: 'director' | 'hr' | 'accounts' | 'employee' | 'admin' | 'ithead';
          profile?: any;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          password_hash?: string;
          role?: 'director' | 'hr' | 'accounts' | 'employee' | 'admin' | 'ithead';
          profile?: any;
          created_at?: string;
          updated_at?: string;
        };
      };
      employees: {
        Row: {
          id: string;
          employee_name: string;
          username: string;
          password_hash: string;
          designation: string;
          email: string;
          phone: string;
          address: string;
          aadhar: string | null;
          pan: string | null;
          blood_group: string | null;
          father_name: string | null;
          father_phone: string | null;
          mother_name: string | null;
          mother_phone: string | null;
          education: any;
          experience: any;
          office_details: any;
          photo: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          employee_name: string;
          username: string;
          password_hash: string;
          designation: string;
          email: string;
          phone: string;
          address: string;
          aadhar?: string | null;
          pan?: string | null;
          blood_group?: string | null;
          father_name?: string | null;
          father_phone?: string | null;
          mother_name?: string | null;
          mother_phone?: string | null;
          education?: any;
          experience?: any;
          office_details?: any;
          photo?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          employee_name?: string;
          username?: string;
          password_hash?: string;
          designation?: string;
          email?: string;
          phone?: string;
          address?: string;
          aadhar?: string | null;
          pan?: string | null;
          blood_group?: string | null;
          father_name?: string | null;
          father_phone?: string | null;
          mother_name?: string | null;
          mother_phone?: string | null;
          education?: any;
          experience?: any;
          office_details?: any;
          photo?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      tasks: {
        Row: {
          id: string;
          employee_id: string;
          subject: string;
          description: string;
          status: 'in-progress' | 'completed' | 'failed';
          assigned_by: string;
          assigned_at: string;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          subject: string;
          description: string;
          status?: 'in-progress' | 'completed' | 'failed';
          assigned_by: string;
          assigned_at?: string;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          employee_id?: string;
          subject?: string;
          description?: string;
          status?: 'in-progress' | 'completed' | 'failed';
          assigned_by?: string;
          assigned_at?: string;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      calendar_events: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          event_date: string;
          event_time: string;
          description: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          event_date: string;
          event_time: string;
          description?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          event_date?: string;
          event_time?: string;
          description?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      notes: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          content: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          content: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          content?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      notices: {
        Row: {
          id: string;
          type: 'notice' | 'announcement';
          title: string;
          description: string;
          target_employees: string[];
          created_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          type: 'notice' | 'announcement';
          title: string;
          description: string;
          target_employees?: string[];
          created_by: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          type?: 'notice' | 'announcement';
          title?: string;
          description?: string;
          target_employees?: string[];
          created_by?: string;
          created_at?: string;
        };
      };
      payments: {
        Row: {
          id: string;
          employee_id: string;
          payment_category: 'travel' | 'miscellaneous' | 'voucher';
          amount: number;
          payment_date: string;
          receipt_link: string;
          description: string;
          from_location: string | null;
          to_location: string | null;
          purpose_of_travel: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          payment_category: 'travel' | 'miscellaneous' | 'voucher';
          amount: number;
          payment_date: string;
          receipt_link?: string;
          description: string;
          from_location?: string | null;
          to_location?: string | null;
          purpose_of_travel?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          employee_id?: string;
          payment_category?: 'travel' | 'miscellaneous' | 'voucher';
          amount?: number;
          payment_date?: string;
          receipt_link?: string;
          description?: string;
          from_location?: string | null;
          to_location?: string | null;
          purpose_of_travel?: string | null;
          created_at?: string;
        };
      };
      contacts: {
        Row: {
          id: string;
          employee_id: string;
          name: string;
          phone_number: string;
          designation: string | null;
          department: string | null;
          organization: string;
          email: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          name: string;
          phone_number: string;
          designation?: string | null;
          department?: string | null;
          organization: string;
          email?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          employee_id?: string;
          name?: string;
          phone_number?: string;
          designation?: string | null;
          department?: string | null;
          organization?: string;
          email?: string | null;
          created_at?: string;
        };
      };
      requirements: {
        Row: {
          id: string;
          employee_id: string;
          title: string;
          description: string;
          why_need: string;
          link: string | null;
          expected_cost: number | null;
          status: 'pending' | 'approved' | 'rejected';
          created_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          title: string;
          description: string;
          why_need: string;
          link?: string | null;
          expected_cost?: number | null;
          status?: 'pending' | 'approved' | 'rejected';
          created_at?: string;
        };
        Update: {
          id?: string;
          employee_id?: string;
          title?: string;
          description?: string;
          why_need?: string;
          link?: string | null;
          expected_cost?: number | null;
          status?: 'pending' | 'approved' | 'rejected';
          created_at?: string;
        };
      };
      leave_requests: {
        Row: {
          id: string;
          employee_id: string;
          leave_type: 'paid' | 'medical' | 'exchange';
          leave_date: string;
          reason: string;
          medical_certificate: string | null;
          working_date: string | null;
          reason_for_working: string | null;
          leave_date_exchange: string | null;
          status: 'pending' | 'approved' | 'rejected';
          created_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          leave_type: 'paid' | 'medical' | 'exchange';
          leave_date: string;
          reason: string;
          medical_certificate?: string | null;
          working_date?: string | null;
          reason_for_working?: string | null;
          leave_date_exchange?: string | null;
          status?: 'pending' | 'approved' | 'rejected';
          created_at?: string;
        };
        Update: {
          id?: string;
          employee_id?: string;
          leave_type?: 'paid' | 'medical' | 'exchange';
          leave_date?: string;
          reason?: string;
          medical_certificate?: string | null;
          working_date?: string | null;
          reason_for_working?: string | null;
          leave_date_exchange?: string | null;
          status?: 'pending' | 'approved' | 'rejected';
          created_at?: string;
        };
      };
      leave_balances: {
        Row: {
          id: string;
          employee_id: string;
          paid_leaves_total: number;
          paid_leaves_used: number;
          medical_leaves_total: number;
          medical_leaves_used: number;
          year: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          paid_leaves_total?: number;
          paid_leaves_used?: number;
          medical_leaves_total?: number;
          medical_leaves_used?: number;
          year?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          employee_id?: string;
          paid_leaves_total?: number;
          paid_leaves_used?: number;
          medical_leaves_total?: number;
          medical_leaves_used?: number;
          year?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      reports: {
        Row: {
          id: string;
          employee_id: string;
          report_date: string;
          office_department: string;
          task: string;
          status: 'completed' | 'pending';
          description: string;
          additional_info: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          report_date: string;
          office_department: string;
          task: string;
          status: 'completed' | 'pending';
          description: string;
          additional_info?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          employee_id?: string;
          report_date?: string;
          office_department?: string;
          task?: string;
          status?: 'completed' | 'pending';
          description?: string;
          additional_info?: string | null;
          created_at?: string;
        };
      };
    };
  };
}