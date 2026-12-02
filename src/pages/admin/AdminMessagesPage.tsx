import React, { useState, useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Mail,
  Phone,
  Trash2,
  MailOpen,
  ChevronDown,
  Filter,
  Search,
  MessageSquare,
  Reply,
  Archive,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAdminMessages } from '../../hooks/useAdminCommunications';
import { AdminLayout, AdminPageHeader, AdminCard, AdminLoading, AdminEmptyState } from '../../components/admin';
import { cn } from '../../lib/utils';

const statusConfig: Record<string, { label: string; className: string }> = {
  new: { label: 'New', className: 'text-blue-400 bg-blue-500/10' },
  read: { label: 'Read', className: 'text-neutral-400 bg-neutral-500/10' },
  replied: { label: 'Replied', className: 'text-emerald-400 bg-emerald-500/10' },
  archived: { label: 'Archived', className: 'text-neutral-500 bg-neutral-700/30' },
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export function AdminMessagesPage() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const { messages, isLoading, error, updateStatus, deleteMessage } = useAdminMessages();
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  if (authLoading) return <AdminLoading />;
  if (!user || !isAdmin) return <Navigate to="/login" replace />;

  const filtered = useMemo(() => {
    return messages.filter((m) => {
      const matchesStatus = statusFilter === 'all' || m.status === statusFilter;
      const matchesSearch = !searchQuery ||
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.subject || '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [messages, statusFilter, searchQuery]);

  const handleStatusChange = async (id: string, status: string) => {
    setActionError(null);
    try { await updateStatus(id, status); }
    catch (err) { setActionError(err instanceof Error ? err.message : 'Failed to update status'); }
  };

  const handleDelete = async (id: string) => {
    setActionError(null);
    try { await deleteMessage(id); }
    catch (err) { setActionError(err instanceof Error ? err.message : 'Failed to delete message'); }
    finally { setDeleteId(null); }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
    if (messages.find((m) => m.id === id)?.status === 'new') {
      handleStatusChange(id, 'read');
    }
  };

  const unreadCount = messages.filter((m) => m.status === 'new').length;

  return (
    <AdminLayout>
      <div className="p-6 lg:p-10 max-w-5xl mx-auto">
        <AdminPageHeader
          title="Messages"
          subtitle={`${messages.length} total messages · ${unreadCount} unread`}
          breadcrumbs={[{ label: 'Dashboard', path: '/admin' }, { label: 'Messages' }]}
        />

        {actionError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400">{actionError}</div>
        )}

        {/* Toolbar */}
        <AdminCard className="p-5 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input type="text" placeholder="Search by name, email, or subject..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors" />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 pr-8 py-2.5 text-sm bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 focus:outline-none focus:border-gold-500/50 appearance-none cursor-pointer transition-colors">
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="read">Read</option>
                <option value="replied">Replied</option>
                <option value="archived">Archived</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
            </div>
          </div>
        </AdminCard>

        {isLoading ? (
          <AdminLoading />
        ) : error ? (
          <AdminEmptyState icon={MessageSquare} title="Failed to load" description={error} />
        ) : filtered.length === 0 ? (
          <AdminEmptyState icon={MessageSquare} title="No messages found" description="Messages from the contact form will appear here." />
        ) : (
          <div className="grid gap-3">
            {filtered.map((msg) => {
              const config = statusConfig[msg.status] || statusConfig.new;
              const isExpanded = expandedId === msg.id;
              return (
                <AdminCard key={msg.id} hover className={cn('transition-all', msg.status === 'new' && 'border-blue-500/30')}>
                  <div className="p-5 cursor-pointer" onClick={() => toggleExpand(msg.id)}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        {msg.status === 'new' ? (
                          <Mail className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                        ) : (
                          <MailOpen className="w-5 h-5 text-neutral-600 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className={cn('font-medium', msg.status === 'new' ? 'text-white' : 'text-neutral-300')}>{msg.name}</p>
                            <span className={cn('inline-flex px-2 py-0.5 rounded-full text-xs font-medium', config.className)}>{config.label}</span>
                          </div>
                          {msg.subject && <p className="text-sm font-medium text-neutral-400 mt-1">{msg.subject}</p>}
                          <p className={cn('text-sm text-neutral-500 mt-1', !isExpanded && 'line-clamp-2')}>{msg.message}</p>
                          <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-neutral-600">
                            <a href={`mailto:${msg.email}`} onClick={(e) => e.stopPropagation()} className="flex items-center gap-1 hover:text-gold-500 transition-colors">
                              <Mail className="w-3 h-3" /> {msg.email}
                            </a>
                            {msg.phone && (
                              <a href={`tel:${msg.phone}`} onClick={(e) => e.stopPropagation()} className="flex items-center gap-1 hover:text-gold-500 transition-colors">
                                <Phone className="w-3 h-3" /> {msg.phone}
                              </a>
                            )}
                            <span>{formatDate(msg.created_at)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Expanded actions */}
                  {isExpanded && (
                    <div className="px-5 pb-5 flex items-center gap-2 border-t border-neutral-800/50 pt-4">
                      <a href={`mailto:${encodeURIComponent(msg.email)}?subject=${encodeURIComponent('RE: ' + (msg.subject || 'Your enquiry'))}&body=${encodeURIComponent('Dear ' + msg.name + ',\n\nThank you for contacting FRIPET Fashion.')}`}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gold-500/10 text-gold-500 hover:bg-gold-500/20 text-sm font-medium transition-all">
                        <Reply className="w-4 h-4" /> Reply
                      </a>
                      <button onClick={() => handleStatusChange(msg.id, 'read')} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-800/50 text-neutral-400 hover:text-white hover:bg-neutral-800 text-sm font-medium transition-all">
                        <CheckCircle2 className="w-4 h-4" /> Mark Read
                      </button>
                      <button onClick={() => handleStatusChange(msg.id, 'archived')} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-800/50 text-neutral-400 hover:text-white hover:bg-neutral-800 text-sm font-medium transition-all">
                        <Archive className="w-4 h-4" /> Archive
                      </button>
                      <button onClick={() => setDeleteId(msg.id)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 text-sm font-medium transition-all ml-auto">
                        <Trash2 className="w-4 h-4" /> Delete
                      </button>
                    </div>
                  )}
                </AdminCard>
              );
            })}
          </div>
        )}
      </div>

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setDeleteId(null)}>
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 max-w-sm mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-lg font-semibold text-white mb-2">Delete message?</h3>
            <p className="text-sm text-neutral-400 mb-6">This action cannot be undone. The message will be permanently removed.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 px-4 py-2.5 rounded-xl bg-neutral-800 text-neutral-300 hover:bg-neutral-700 text-sm font-medium transition-all">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 px-4 py-2.5 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 text-sm font-medium transition-all">Delete</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
