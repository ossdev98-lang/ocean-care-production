import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Shield, LogOut } from 'lucide-react';
import { api } from "../../utils/api";
import { PageSkeleton, ErrorState } from '../../components/admin/ui/Common';

export default function AdminProfile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      setLoading(true);
      const data = await api.adminMe();
      setUser(data.user || data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const handleLogout = async () => {
    try {
      await api.adminLogout();
      navigate('/admin/login');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <PageSkeleton />;
  if (error && !user) return <ErrorState title="Unable to load profile" message={error} onRetry={loadProfile} />;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground">Admin account information</p>
      </header>

      {error && <div role="alert" className="rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      <section className="max-w-3xl rounded-xl border border-white/60 bg-white p-6 shadow-sm">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 place-items-center rounded-full bg-blue-50 text-xl font-bold text-blue-700">
              {(user?.full_name || user?.name || user?.email || 'A').charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">{user?.full_name || user?.name || 'Administrator'}</h2>
              <p className="text-sm text-muted-foreground">{user?.email || 'No email available'}</p>
            </div>
          </div>
          <button type="button" onClick={handleLogout} className="inline-flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 hover:bg-red-100">
            <LogOut size={17} />Sign Out
          </button>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <User size={18} className="mt-0.5 text-blue-600" />
            <div><p className="text-xs uppercase tracking-wide text-muted-foreground">Full Name</p><p className="mt-1 text-sm font-medium text-foreground">{user?.full_name || user?.name || 'Administrator'}</p></div>
          </div>
          <div className="flex items-start gap-3">
            <Mail size={18} className="mt-0.5 text-blue-600" />
            <div><p className="text-xs uppercase tracking-wide text-muted-foreground">Email Address</p><p className="mt-1 text-sm font-medium text-foreground">{user?.email || '—'}</p></div>
          </div>
          <div className="flex items-start gap-3">
            <Shield size={18} className="mt-0.5 text-blue-600" />
            <div><p className="text-xs uppercase tracking-wide text-muted-foreground">Role</p><p className="mt-1 text-sm font-medium text-foreground">Administrator</p></div>
          </div>
        </div>

        <p className="mt-6 border-t border-slate-100 pt-4 text-xs text-muted-foreground">
          Profile editing and password changes are not currently available from the backend.
        </p>
      </section>
    </div>
  );
}
