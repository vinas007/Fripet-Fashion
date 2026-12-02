import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export interface ActivityLog {
  id: string;
  user_id: string | null;
  user_email: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  details: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
}

export interface LoginHistoryEntry {
  id: string;
  user_id: string | null;
  user_email: string | null;
  success: boolean;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

export function useActivityLogs(limit: number = 50) {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('activity_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      setLogs(data || []);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, [limit]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  return { logs, isLoading, fetchLogs };
}

export function useLoginHistory(limit: number = 20) {
  const [history, setHistory] = useState<LoginHistoryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchHistory = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('login_history')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      setHistory(data || []);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, [limit]);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  return { history, isLoading, fetchHistory };
}

export async function logActivity(action: string, entityType?: string, entityId?: string, details?: Record<string, unknown>) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('activity_logs').insert({
      user_id: user?.id || null,
      user_email: user?.email || null,
      action,
      entity_type: entityType || null,
      entity_id: entityId || null,
      details: details || null,
    });
  } catch {
    // Silently fail - logging should not block operations
  }
}

export async function logLoginAttempt(email: string, success: boolean) {
  try {
    await supabase.from('login_history').insert({
      user_email: email,
      success,
      user_agent: navigator.userAgent,
    });
  } catch {
    // Silently fail
  }
}
