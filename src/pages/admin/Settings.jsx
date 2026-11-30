import { useState, useEffect } from 'react';
import { Save, Mail, Phone, MapPin, Globe } from 'lucide-react';
import { api } from '../../utils/api';
import { PageSkeleton, ErrorState, Toast } from '../../components/admin/ui/Common';

const settingsFields = [
  { key: 'site_name', label: 'Site Name', type: 'text', icon: <Globe size={18} strokeWidth={2} /> },
  { key: 'site_tagline', label: 'Tagline', type: 'text', icon: <Globe size={18} strokeWidth={2} /> },
  { key: 'contact_email', label: 'Contact Email', type: 'email', icon: <Mail size={18} strokeWidth={2} /> },
  { key: 'contact_phone', label: 'Contact Phone', type: 'tel', icon: <Phone size={18} strokeWidth={2} /> },
  { key: 'contact_address', label: 'Address', type: 'text', icon: <MapPin size={18} strokeWidth={2} /> },
  { key: 'whatsapp_number', label: 'WhatsApp Number', type: 'tel', icon: <Phone size={18} strokeWidth={2} /> },
  { key: 'meta_title', label: 'Meta Title (SEO)', type: 'text' },
  { key: 'meta_description', label: 'Meta Description (SEO)', type: 'text' },
];

export default function AdminSettings() {
  const [settings, setSettings] = useState({});
  const [records, setRecords] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [toast, setToast] = useState({ open: false, title: '', description: '' });

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      setLoading(true);
      const data = await api.getAdminSettings();
      setSettings(data.settings || {});
      setRecords(Object.fromEntries((data.records || []).map((record) => [record.setting_key, record])));
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveLoading(true);
    try {
      await Promise.all(settingsFields.map((field) => {
        const record = records[field.key];
        const value = settings[field.key];
        return api.upsertAdminSetting({
          setting_key: field.key,
          setting_value: value == null ? '' : String(value),
          setting_type: record?.setting_type || 'text',
          group_name: record?.group_name || (['contact_email', 'contact_phone', 'contact_address', 'whatsapp_number'].includes(field.key) ? 'contact' : 'general'),
          description: record?.description || field.label,
        });
      }));
      const data = await api.getAdminSettings();
      setSettings(data.settings || {});
      setRecords(Object.fromEntries((data.records || []).map((record) => [record.setting_key, record])));
      setError(null);
      setToast({ open: true, title: 'Settings Saved', description: 'Website settings have been updated.' });
    } catch (err) {
      setError(err.message || 'Failed to save settings');
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) return <PageSkeleton />;
  if (error && Object.keys(settings).length === 0) return <ErrorState title="Unable to load settings" message={error} onRetry={loadSettings} />;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">Configure Ocean Care website settings</p>
      </header>

      {error && <div role="alert" className="rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {toast.open && <Toast isOpen={toast.open} title={toast.title} description={toast.description} onClose={() => setToast({ open: false, title: '', description: '' })} />}

      <form onSubmit={handleSave} className="space-y-6">
        <section className="rounded-xl border border-white/60 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-sm font-semibold uppercase tracking-wider text-foreground">Site Information</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {settingsFields.map((field) => (
              <label key={field.key} className="grid gap-2 text-sm font-medium text-foreground">
                <span className="flex items-center gap-2">{field.icon}{field.label}</span>
                <input
                  name={field.key}
                  type={field.type}
                  value={settings[field.key] == null ? '' : String(settings[field.key])}
                  onChange={(e) => setSettings((current) => ({ ...current, [field.key]: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
                />
              </label>
            ))}
          </div>
        </section>

        <div className="flex justify-end">
          <button type="submit" disabled={saveLoading} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
            <Save size={18} />{saveLoading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
