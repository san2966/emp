import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { User } from '../types';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session in localStorage
    const checkStoredSession = () => {
      try {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      } catch (error) {
        console.error('Error loading stored session:', error);
        localStorage.removeItem('currentUser');
      } finally {
        setLoading(false);
      }
    };

    checkStoredSession();
  }, []);

  const loadUserProfile = async (username: string, userData: any, isEmployee: boolean = false) => {
    try {
      if (isEmployee) {
        const userProfile: User = {
          id: userData.id,
          username: userData.username,
          password: userData.password_hash,
          role: 'employee',
          profile: {
            firstName: userData.employee_name.split(' ')[0] || '',
            lastName: userData.employee_name.split(' ').slice(1).join(' ') || '',
            email: userData.email,
            phone: userData.phone,
            designation: userData.designation,
            profileImage: userData.photo
          }
        };
        setUser(userProfile);
        localStorage.setItem('currentUser', JSON.stringify(userProfile));

        // Create leave balance if not exists
        const { data: existingBalance } = await supabase
          .from('leave_balances')
          .select('*')
          .eq('employee_id', userData.id)
          .maybeSingle();

        if (!existingBalance) {
          await supabase.from('leave_balances').upsert({
            employee_id: userData.id,
            paid_leaves_total: 12,
            paid_leaves_used: 0,
            medical_leaves_total: 6,
            medical_leaves_used: 0,
            year: new Date().getFullYear()
          }, {
            onConflict: 'employee_id'
          });
        }

        // Track user session
        await supabase.from('user_sessions').insert({
          user_id: userData.id,
          role: 'employee'
        });
      } else {
        const userProfile: User = {
          id: userData.id,
          username: userData.username,
          password: userData.password_hash,
          role: userData.role,
          profile: userData.profile || {}
        };
        setUser(userProfile);
        localStorage.setItem('currentUser', JSON.stringify(userProfile));

        // Track user session
        await supabase.from('user_sessions').insert({
          user_id: userData.id,
          role: userData.role
        });
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
  };

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      // First check if user exists in our tables
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .eq('password_hash', password)
        .maybeSingle();

      if (userData) {
        await loadUserProfile(username, userData, false);
        return true;
      }

      // Check employees table
      const { data: employeeData, error: employeeError } = await supabase
        .from('employees')
        .select('*')
        .eq('username', username)
        .eq('password_hash', password)
        .maybeSingle();

      if (employeeData) {
        await loadUserProfile(username, employeeData, true);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      setUser(null);
      localStorage.removeItem('currentUser');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const updateProfile = async (updates: Partial<User['profile']>) => {
    if (!user) return;

    try {
      const newProfile = { ...user.profile, ...updates };
      
      if (user.role === 'employee') {
        await supabase
          .from('employees')
          .update({ 
            employee_name: `${newProfile.firstName} ${newProfile.lastName}`,
            phone: newProfile.phone,
            photo: newProfile.profileImage,
            updated_at: new Date().toISOString()
          })
          .eq('id', user.id);
      } else {
        await supabase
          .from('users')
          .update({ 
            profile: newProfile,
            updated_at: new Date().toISOString()
          })
          .eq('id', user.id);
      }

      const updatedUser = { ...user, profile: newProfile };
      setUser(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Profile update error:', error);
    }
  };

  return {
    user,
    login,
    logout,
    updateProfile,
    isAuthenticated: !!user,
    loading
  };
};