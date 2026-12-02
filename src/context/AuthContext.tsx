import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAdmin: boolean;
  adminExists: boolean;
  setupLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  createInitialAdmin: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminExists, setAdminExists] = useState(true);
  const [setupLoading, setSetupLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      setSession(session);
      setUser(session?.user ?? null);
      const role = (session?.user?.app_metadata?.role as string) || null;
      setIsAdmin(role === 'admin');
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setSession(session);
      setUser(session?.user ?? null);
      const role = (session?.user?.app_metadata?.role as string) || null;
      setIsAdmin(role === 'admin');
      setIsLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    async function checkAdminExists() {
      try {
        const { data, error } = await supabase.rpc('admin_exists');
        if (!mounted) return;
        if (error) {
          setAdminExists(true);
        } else {
          setAdminExists(!!data);
        }
      } catch {
        if (mounted) setAdminExists(true);
      } finally {
        if (mounted) setSetupLoading(false);
      }
    }

    checkAdminExists();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) return { error };

      const role = (data.user?.app_metadata?.role as string) || null;
      if (role !== 'admin') {
        await supabase.auth.signOut();
        return { error: new Error('This account does not have administrator access.') };
      }

      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const createInitialAdmin = async (email: string, password: string) => {
    try {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });
      if (signUpError) return { error: signUpError };

      const { error: promoteError } = await supabase.rpc('promote_initial_admin');
      if (promoteError) {
        return { error: new Error('Failed to set up administrator account. Please try again.') };
      }

      const role = (signUpData.user?.app_metadata?.role as string) || null;
      setIsAdmin(role === 'admin');
      setAdminExists(true);

      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isAdmin,
        adminExists,
        setupLoading,
        signIn,
        createInitialAdmin,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
