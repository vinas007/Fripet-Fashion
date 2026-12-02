import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export interface AdminAppointment {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  appointment_type: string;
  scheduled_date: string;
  scheduled_time: string;
  notes: string | null;
  status: string;
  created_at: string;
  occasion: string | null;
  preferred_style: string | null;
  confirmation_code: string | null;
}

export interface AdminMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  status: string;
  created_at: string;
}

export function useAdminAppointments() {
  const [appointments, setAppointments] = useState<AdminAppointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAppointments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('appointments')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setAppointments((data || []) as AdminAppointment[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load appointments');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const updateStatus = async (id: string, status: string) => {
    const allowed = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!allowed.includes(status)) throw new Error('Invalid status');
    const { error: updateError } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', id);
    if (updateError) throw updateError;
    await fetchAppointments();
  };

  const deleteAppointment = async (id: string) => {
    const { error: deleteError } = await supabase.from('appointments').delete().eq('id', id);
    if (deleteError) throw deleteError;
    await fetchAppointments();
  };

  return { appointments, isLoading, error, fetchAppointments, updateStatus, deleteAppointment };
}

export function useAdminMessages() {
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMessages = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('contact_submissions')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setMessages((data || []) as AdminMessage[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load messages');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const updateStatus = async (id: string, status: string) => {
    const allowed = ['new', 'read', 'replied', 'archived'];
    if (!allowed.includes(status)) throw new Error('Invalid status');
    const { error: updateError } = await supabase
      .from('contact_submissions')
      .update({ status })
      .eq('id', id);
    if (updateError) throw updateError;
    await fetchMessages();
  };

  const deleteMessage = async (id: string) => {
    const { error: deleteError } = await supabase.from('contact_submissions').delete().eq('id', id);
    if (deleteError) throw deleteError;
    await fetchMessages();
  };

  return { messages, isLoading, error, fetchMessages, updateStatus, deleteMessage };
}
