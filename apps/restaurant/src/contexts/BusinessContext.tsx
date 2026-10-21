import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../../../../packages/auth/supabaseClient';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'manager' | 'cashier' | 'waiter' | 'kitchen' | 'inventory' | 'driver';
  branch_id: number | null;
  business_id: string | null;
}

interface Branch {
  id: number;
  name: string;
  location: string;
  currency: string;
}

interface BusinessContextType {
  user: UserProfile | null;
  branch: Branch | null;
  branches: Branch[];
  setBranch: (branch: Branch) => void;
  loading: boolean;
  logout: () => void;
}

const BusinessContext = createContext<BusinessContextType | undefined>(undefined);

export function BusinessProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [branch, setBranch] = useState<Branch | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUserData() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const { data: userData } = await supabase
            .from('users')
            .select('*, branches(*)')
            .eq('id', session.user.id)
            .single();

          if (userData) {
            setUser({
              id: userData.id,
              name: userData.name,
              email: session.user.email || '',
              role: userData.role || 'cashier',
              branch_id: userData.branch_id,
              business_id: userData.business_id,
            });

            const { data: branchesData } = await supabase.from('branches').select('*');
            setBranches(branchesData || []);

            if (userData.branch_id && branchesData) {
              const currentB = branchesData.find((b: Branch) => b.id === userData.branch_id);
              setBranch(currentB || branchesData[0]);
            } else if (branchesData && branchesData.length > 0) {
              setBranch(branchesData[0]);
            }
          }
        }
      } catch (error) {
        console.error('Error loading business context:', error);
      } finally {
        setLoading(false);
      }
    }
    loadUserData();
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setBranch(null);
  };

  return (
    <BusinessContext.Provider value={{ user, branch, branches, setBranch, loading, logout }}>
      {children}
    </BusinessContext.Provider>
  );
}

export function useBusiness() {
  const context = useContext(BusinessContext);
  if (!context) throw new Error('useBusiness must be used within a BusinessProvider');
  return context;
}
