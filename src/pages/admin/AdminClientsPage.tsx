import React, { useState, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Users,
  Mail,
  Phone,
  Calendar,
  Star,
  Trash2,
  ChevronDown,
  Search,
  Clock,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AdminLayout, AdminPageHeader, AdminCard, AdminLoading, AdminEmptyState } from '../../components/admin';
import { cn } from '../../lib/utils';
import { supabase } from '../../lib/supabase';

interface ClientProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  appointment_count: number;
  message_count: number;
  last_appointment_date: string | null;
  last_message_date: string | null;
  created_at: string;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function AdminClientsPage() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const [clients, setClients] = useState<ClientProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchClients = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [appointmentsResult, messagesResult] = await Promise.all([
        supabase.from('appointments').select('id, name, email, phone, scheduled_date, created_at'),
        supabase.from('contact_submissions').select('id, name, email, phone, created_at'),
      ]);

      if (appointmentsResult.error) throw appointmentsResult.error;
      if (messagesResult.error) throw messagesResult.error;

      const clientMap = new Map<string, ClientProfile>();

      const addOrUpdate = (name: string, email: string, phone: string | null, date: string, type: 'apt' | 'msg') => {
        const key = email.toLowerCase();
        if (!clientMap.has(key)) {
          clientMap.set(key, {
            id: key,
            name,
            email,
            phone,
            appointment_count: 0,
            message_count: 0,
            last_appointment_date: null,
            last_message_date: null,
            created_at: date,
          });
        }
        const client = clientMap.get(key)!;
        if (type === 'apt') {
          client.appointment_count++;
          if (!client.last_appointment_date || date > client.last_appointment_date) client.last_appointment_date = date;
        } else {
          client.message_count++;
          if (!client.last_message_date || date > client.last_message_date) client.last_message_date = date;
        }
        if (date < client.created_at) client.created_at = date;
        if (phone && !client.phone) client.phone = phone;
      };

      (appointmentsResult.data || []).forEach((a: Record<string, unknown>) => {
        addOrUpdate(a.name as string, a.email as string, a.phone as string, a.created_at as string, 'apt');
      });
      (messagesResult.data || []).forEach((m: Record<string, unknown>) => {
        addOrUpdate(m.name as string, m.email as string, m.phone as string, m.created_at as string, 'msg');
      });

      setClients(Array.from(clientMap.values()).sort((a, b) => b.created_at.localeCompare(a.created_at)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load clients');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchClients(); }, [fetchClients]);

  if (authLoading) return <AdminLoading />;
  if (!user || !isAdmin) return <Navigate to="/login" replace />;

  const filtered = clients.filter((c) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q);
  });

  return (
    <AdminLayout>
      <div className="p-6 lg:p-10 max-w-5xl mx-auto">
        <AdminPageHeader
          title="Clients"
          subtitle={`${clients.length} client profiles`}
          breadcrumbs={[{ label: 'Dashboard', path: '/admin' }, { label: 'Clients' }]}
        />

        {/* Toolbar */}
        <AdminCard className="p-5 mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
            <input type="text" placeholder="Search clients by name or email..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors" />
          </div>
        </AdminCard>

        {isLoading ? (
          <AdminLoading />
        ) : error ? (
          <AdminEmptyState icon={Users} title="Failed to load" description={error} />
        ) : filtered.length === 0 ? (
          <AdminEmptyState icon={Users} title="No clients found" description="Client profiles are built from appointments and messages automatically." />
        ) : (
          <div className="grid gap-3">
            {filtered.map((client) => {
              const isExpanded = expandedId === client.id;
              return (
                <AdminCard key={client.id} hover className="overflow-hidden">
                  <div className="p-5 cursor-pointer" onClick={() => setExpandedId(isExpanded ? null : client.id)}>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-gradient-gold flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-semibold text-white">{client.name.charAt(0).toUpperCase()}</span>
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display text-base font-semibold text-white truncate">{client.name}</h3>
                          <p className="text-xs text-neutral-500 truncate">{client.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 flex-shrink-0">
                        <div className="hidden sm:flex items-center gap-3 text-xs">
                          <span className="flex items-center gap-1 text-neutral-400"><Calendar className="w-3.5 h-3.5 text-gold-500/60" /> {client.appointment_count}</span>
                          <span className="flex items-center gap-1 text-neutral-400"><MessageSquare className="w-3.5 h-3.5 text-gold-500/60" /> {client.message_count}</span>
                        </div>
                        <ChevronDown className={cn('w-4 h-4 text-neutral-500 transition-transform', isExpanded && 'rotate-180')} />
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-5 pb-5 border-t border-neutral-800/50 pt-4">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <h4 className="text-xs text-neutral-500 uppercase tracking-wide font-medium">Contact</h4>
                          <a href={`mailto:${client.email}`} className="flex items-center gap-2 text-sm text-neutral-300 hover:text-gold-500 transition-colors">
                            <Mail className="w-4 h-4 text-neutral-600" /> {client.email}
                          </a>
                          {client.phone && (
                            <a href={`tel:${client.phone}`} className="flex items-center gap-2 text-sm text-neutral-300 hover:text-gold-500 transition-colors">
                              <Phone className="w-4 h-4 text-neutral-600" /> {client.phone}
                            </a>
                          )}
                          <p className="flex items-center gap-2 text-sm text-neutral-400">
                            <Clock className="w-4 h-4 text-neutral-600" /> Client since {formatDate(client.created_at)}
                          </p>
                        </div>
                        <div className="space-y-3">
                          <h4 className="text-xs text-neutral-500 uppercase tracking-wide font-medium">Activity</h4>
                          <p className="text-sm text-neutral-300 flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gold-500/60" /> {client.appointment_count} {client.appointment_count === 1 ? 'appointment' : 'appointments'}
                          </p>
                          {client.last_appointment_date && (
                            <p className="text-xs text-neutral-500 ml-6">Last: {formatDate(client.last_appointment_date)}</p>
                          )}
                          <p className="text-sm text-neutral-300 flex items-center gap-2">
                            <MessageSquare className="w-4 h-4 text-gold-500/60" /> {client.message_count} {client.message_count === 1 ? 'message' : 'messages'}
                          </p>
                          {client.last_message_date && (
                            <p className="text-xs text-neutral-500 ml-6">Last: {formatDate(client.last_message_date)}</p>
                          )}
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t border-neutral-800/50">
                        <p className="text-xs text-neutral-500 flex items-center gap-2">
                          <Star className="w-3.5 h-3.5 text-neutral-600" />
                          Favourite Designs and Measurement History will be available in a future update.
                        </p>
                      </div>
                    </div>
                  )}
                </AdminCard>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
