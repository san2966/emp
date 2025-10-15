import { useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';

export const useRealtimeSync = () => {
  const subscriptionsRef = useRef<any[]>([]);

  useEffect(() => {
    // Set up real-time subscriptions for all tables
    const setupRealtimeSubscriptions = () => {
      const tables = [
        'employees',
        'tasks',
        'calendar_events',
        'notes',
        'notices',
        'payments',
        'visitors',
        'assets',
        'vehicles',
        'it_assets',
        'contacts',
        'requirements',
        'leave_requests',
        'reports',
        'organizations',
        'products',
        'product_sales'
      ];

      tables.forEach(table => {
        const subscription = supabase
          .channel(`${table}_changes`)
          .on('postgres_changes', 
            { event: '*', schema: 'public', table }, 
            (payload) => {
              // Dispatch custom event for components to listen to
              window.dispatchEvent(new CustomEvent(`${table}_updated`, {
                detail: { payload, table }
              }));
              
              // Also dispatch general refresh event
              window.dispatchEvent(new CustomEvent('supabase_refresh', {
                detail: { table, payload }
              }));
            }
          )
          .subscribe();

        subscriptionsRef.current.push(subscription);
      });
    };

    setupRealtimeSubscriptions();

    // Cleanup subscriptions on unmount
    return () => {
      subscriptionsRef.current.forEach(subscription => {
        supabase.removeChannel(subscription);
      });
      subscriptionsRef.current = [];
    };
  }, []);

  return {
    // Utility function to trigger manual refresh
    triggerRefresh: (table?: string) => {
      if (table) {
        window.dispatchEvent(new CustomEvent(`${table}_updated`));
      } else {
        window.dispatchEvent(new CustomEvent('supabase_refresh'));
      }
    }
  };
};