import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Shield,
  Activity,
  LogIn,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  XCircle,
  User,
  Clock,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useActivityLogs, useLoginHistory } from '../../hooks/useSecurity';
import { AdminLayout, AdminPageHeader, AdminCard, AdminLoading, AdminEmptyState } from '../../components/admin';
import { Button } from '../../components/ui';
import { cn } from '../../lib/utils';
import { supabase } from '../../lib/supabase';

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

const actionColors: Record<string, string> = {
  create: 'text-emerald-400 bg-emerald-500/10',
  update: 'text-blue-400 bg-blue-500/10',
  delete: 'text-red-400 bg-red-500/10',
  login: 'text-gold-500 bg-gold-500/10',
  logout: 'text-neutral-400 bg-neutral-500/10',
};

export function AdminSecurityPage() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const { logs, isLoading: logsLoading } = useActivityLogs(50);
  const { history, isLoading: historyLoading } = useLoginHistory(20);
  const [activeTab, setActiveTab] = useState<'activity' | 'logins' | 'password'>('activity');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  if (authLoading) return <AdminLoading />;
  if (!user || !isAdmin) return <Navigate to="/login" replace />;

  const handleChangePassword = async () => {
    setPasswordError(null);
    setPasswordSuccess(false);
    if (newPassword.length < 6) { setPasswordError('New password must be at least 6 characters'); return; }
    if (newPassword !== confirmPassword) { setPasswordError('Passwords do not match'); return; }
    setIsChangingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setPasswordSuccess(true);
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      setTimeout(() => setPasswordSuccess(false), 3000);
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Failed to change password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const tabs = [
    { id: 'activity' as const, label: 'Activity Log', icon: Activity },
    { id: 'logins' as const, label: 'Login History', icon: LogIn },
    { id: 'password' as const, label: 'Password', icon: Lock },
  ];

  return (
    <AdminLayout>
      <div className="p-6 lg:p-10 max-w-4xl mx-auto">
        <AdminPageHeader
          title="Security"
          subtitle="Monitor activity, login history, and manage your account"
          breadcrumbs={[{ label: 'Dashboard', path: '/admin' }, { label: 'Security' }]}
        />

        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={cn('flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all',
                  activeTab === tab.id ? 'bg-neutral-800 text-white' : 'bg-neutral-900 text-neutral-500 hover:text-neutral-300')}>
                <Icon className="w-4 h-4" strokeWidth={1.5} /> {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === 'activity' && (
          <AdminCard className="p-6">
            <h2 className="font-display text-lg font-semibold text-white mb-1">Activity Log</h2>
            <p className="text-sm text-neutral-500 mb-5">Recent admin actions across FRIPET Studio</p>
            {logsLoading ? (
              <AdminLoading />
            ) : logs.length === 0 ? (
              <AdminEmptyState icon={Activity} title="No activity yet" description="Admin actions will be logged here for audit purposes." />
            ) : (
              <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                {logs.map((log) => {
                  const colorClass = actionColors[log.action.toLowerCase()] || 'text-neutral-400 bg-neutral-500/10';
                  return (
                    <div key={log.id} className="flex items-start gap-3 p-3 bg-neutral-800/30 rounded-xl">
                      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', colorClass)}>
                        <Activity className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-neutral-200">
                          <span className="font-medium capitalize">{log.action}</span>
                          {log.entity_type && <span className="text-neutral-500"> on {log.entity_type}</span>}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-neutral-500 mt-0.5">
                          {log.user_email && <span>{log.user_email}</span>}
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {formatDate(log.created_at)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </AdminCard>
        )}

        {activeTab === 'logins' && (
          <AdminCard className="p-6">
            <h2 className="font-display text-lg font-semibold text-white mb-1">Login History</h2>
            <p className="text-sm text-neutral-500 mb-5">Recent login attempts to the admin panel</p>
            {historyLoading ? (
              <AdminLoading />
            ) : history.length === 0 ? (
              <AdminEmptyState icon={LogIn} title="No login history" description="Login attempts will be recorded here." />
            ) : (
              <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                {history.map((entry) => (
                  <div key={entry.id} className="flex items-center gap-3 p-3 bg-neutral-800/30 rounded-xl">
                    <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', entry.success ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400')}>
                      {entry.success ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-neutral-200">{entry.user_email || 'Unknown'}</p>
                      <div className="flex items-center gap-3 text-xs text-neutral-500 mt-0.5">
                        <span className={entry.success ? 'text-emerald-500' : 'text-red-500'}>{entry.success ? 'Success' : 'Failed'}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {formatDate(entry.created_at)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>
        )}

        {activeTab === 'password' && (
          <AdminCard className="p-6 max-w-lg">
            <h2 className="font-display text-lg font-semibold text-white mb-1">Change Password</h2>
            <p className="text-sm text-neutral-500 mb-5">Update your admin account password</p>
            {passwordError && (
              <div className="mb-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" /> {passwordError}
              </div>
            )}
            {passwordSuccess && (
              <div className="mb-4 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-sm text-emerald-400">
                Password changed successfully.
              </div>
            )}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">New Password</label>
                <div className="relative">
                  <input type={showPasswords ? 'text' : 'password'} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password"
                    className="w-full px-4 py-3 pr-11 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors" />
                  <button onClick={() => setShowPasswords(!showPasswords)} className="absolute inset-y-0 right-0 pr-4 text-neutral-500 hover:text-neutral-300">
                    {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Confirm New Password</label>
                <input type={showPasswords ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password"
                  className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-xl text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-gold-500/50 transition-colors" />
              </div>
              <Button variant="gold" onClick={handleChangePassword} disabled={isChangingPassword || !newPassword || !confirmPassword}
                leftIcon={isChangingPassword ? <Lock className="w-4 h-4 animate-pulse" /> : <Shield className="w-4 h-4" />}>
                {isChangingPassword ? 'Updating...' : 'Update Password'}
              </Button>
            </div>
            <div className="mt-6 pt-6 border-t border-neutral-800/50">
              <h3 className="text-sm font-medium text-neutral-300 mb-3 flex items-center gap-2">
                <User className="w-4 h-4 text-gold-500" /> Account
              </h3>
              <p className="text-sm text-neutral-500">Signed in as <span className="text-neutral-300">{user.email}</span></p>
              <p className="text-xs text-neutral-600 mt-2">Role management will be available in a future update for multi-admin support.</p>
            </div>
          </AdminCard>
        )}
      </div>
    </AdminLayout>
  );
}
