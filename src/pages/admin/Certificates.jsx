import { useState, useEffect, useCallback, useRef } from 'react';
import { api, assetUrl } from '../../utils/api';
import { Modal, PageSkeleton, StatusBadge, Toast } from '../../components/admin/ui/Common';
import PdfPreview from '../../components/common/PdfPreview';
import { Edit, Plus, Trash2 } from 'lucide-react';

const emptyCertificate = {
  name: '',
  subtitle: '',
  issuing_organization: '',
  certificate_number: '',
  registration_date: '',
  first_surveillance_date: '',
  second_surveillance_date: '',
  expiry_date: '',
  scope: '',
  display_status: true,
  verified: false,
  verification_notes: '',
  certificate_pdf: '',
};

function dateInputValue(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : '';
}

export default function AdminCertificates() {
  const [certificates, setCertificates] = useState([]);
  const [form, setForm] = useState(emptyCertificate);
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState('');
  const pdfPreviewUrlRef = useRef('');
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState({ open: false, type: 'success', title: '', description: '' });

  const loadCertificates = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getAdminCertificates();
      setCertificates(data.certificates || []);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load certificates');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCertificates();
  }, [loadCertificates]);

  useEffect(() => () => {
    if (pdfPreviewUrlRef.current) URL.revokeObjectURL(pdfPreviewUrlRef.current);
  }, []);

  const selectPdf = (file) => {
    if (pdfPreviewUrlRef.current) URL.revokeObjectURL(pdfPreviewUrlRef.current);
    const previewUrl = file ? URL.createObjectURL(file) : '';
    pdfPreviewUrlRef.current = previewUrl;
    setPdfFile(file);
    setPdfPreviewUrl(previewUrl);
  };

  const resetForm = () => {
    setForm(emptyCertificate);
    selectPdf(null);
    setEditingId(null);
    setFormOpen(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        registration_date: form.registration_date || undefined,
        first_surveillance_date: form.first_surveillance_date || undefined,
        second_surveillance_date: form.second_surveillance_date || undefined,
        expiry_date: form.expiry_date || undefined,
      };
      const result = editingId
        ? await api.updateAdminCertificate(editingId, payload)
        : await api.createAdminCertificate(payload);
      const certificateId = editingId || result.certificate.id;

      if (pdfFile) {
        const upload = new FormData();
        upload.append('certificate_pdf', pdfFile);
        try {
          await api.uploadAdminCertificateDocument(certificateId, upload);
        } catch (uploadError) {
          setEditingId(certificateId);
          setError(`Certificate details were saved, but the PDF upload failed: ${uploadError.message}`);
          await loadCertificates();
          return;
        }
      }

      resetForm();
      setToast({
        open: true,
        type: 'success',
        title: editingId ? 'Certificate Updated' : 'Certificate Added',
        description: pdfFile ? 'Certificate details and PDF saved.' : 'Certificate details saved.',
      });
      await loadCertificates();
    } catch (err) {
      setError(err.message || 'Failed to save certificate');
      if (editingId) await loadCertificates();
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (certificate) => {
    setEditingId(certificate.id);
    selectPdf(null);
    setForm({
      ...emptyCertificate,
      ...certificate,
      registration_date: dateInputValue(certificate.registration_date),
      first_surveillance_date: dateInputValue(certificate.first_surveillance_date),
      second_surveillance_date: dateInputValue(certificate.second_surveillance_date),
      expiry_date: dateInputValue(certificate.expiry_date),
    });
    setFormOpen(true);
  };

  const handleDelete = async (certificate) => {
    if (!window.confirm(`Delete "${certificate.name}"?`)) return;
    try {
      await api.deleteAdminCertificate(certificate.id);
      setToast({ open: true, type: 'success', title: 'Certificate Deleted', description: 'Certificate removed.' });
      await loadCertificates();
    } catch (err) {
      setError(err.message || 'Failed to delete certificate');
    }
  };

  if (loading) return <PageSkeleton />;

  const setField = (event) => {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Certifications</h1>
          <p className="text-sm text-muted-foreground">Manage quality and compliance certificates</p>
        </div>
        <button type="button" onClick={() => { resetForm(); setError(null); setFormOpen(true); }} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
          <Plus size={18} />Add Certificate
        </button>
      </header>

      {error && <div role="alert" className="rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {toast.open && (
        <Toast
          isOpen={toast.open}
          type={toast.type}
          title={toast.title}
          description={toast.description}
          onClose={() => setToast({ open: false, type: 'success', title: '', description: '' })}
        />
      )}

      <Modal isOpen={formOpen} title={editingId ? 'Edit Certificate' : 'Add Certificate'} onClose={resetForm} className="max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && <div role="alert" className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            ['name', 'Certificate Name', true],
            ['subtitle', 'Subtitle'],
            ['issuing_organization', 'Issuing Organization', true],
            ['certificate_number', 'Certificate Number', true],
            ['registration_date', 'Registration Date', false, 'date'],
            ['first_surveillance_date', 'First Surveillance Date', false, 'date'],
            ['second_surveillance_date', 'Second Surveillance Date', false, 'date'],
            ['expiry_date', 'Expiry Date', false, 'date'],
          ].map(([name, label, required, type = 'text']) => (
            <label key={name} className="grid gap-1.5 text-sm font-medium text-foreground">
              {label}{required && ' *'}
              <input
                type={type}
                name={name}
                value={form[name] || ''}
                onChange={setField}
                required={required}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
              />
            </label>
          ))}
          <label className="grid gap-1.5 text-sm font-medium text-foreground md:col-span-2">
            Scope
            <textarea name="scope" value={form.scope || ''} onChange={setField} rows={3} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm" />
          </label>
          <label className="grid gap-1.5 text-sm font-medium text-foreground md:col-span-2">
            Public Verification Note (optional)
            <textarea name="verification_notes" value={form.verification_notes || ''} onChange={setField} rows={2} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm" />
            <span className="text-xs font-normal text-muted-foreground">Shown on the public certificate details.</span>
          </label>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" name="display_status" checked={form.display_status === true} onChange={setField} />
            Display on website
          </label>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" name="verified" checked={form.verified === true} onChange={setField} />
            Verified
          </label>
          <div className="grid gap-1.5 text-sm font-medium text-foreground md:col-span-2">
            <label htmlFor="certificate-pdf">Certificate PDF</label>
            <input
              id="certificate-pdf"
              type="file"
              accept="application/pdf,.pdf"
              onChange={(event) => selectPdf(event.target.files?.[0] || null)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
            />
            <span className="text-xs font-normal text-muted-foreground">
              {pdfFile?.name || (form.certificate_pdf ? `Current file: ${form.certificate_pdf}` : 'PDF only')}
            </span>
          </div>
          {(pdfFile || form.certificate_pdf) && (
            <CertificatePdfPreview
              src={pdfFile ? pdfPreviewUrl : assetUrl(form.certificate_pdf)}
            />
          )}
        </div>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={resetForm} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-foreground">Cancel</button>
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
            <Plus size={16} />{saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Certificate'}
          </button>
        </div>
        </form>
      </Modal>

      <section className="overflow-hidden rounded-xl border border-white/60 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-slate-100">
              <tr>
                {['Preview', 'Certificate', 'Number', 'Organization', 'Registration', 'Expiry', 'Visibility', 'Actions'].map((heading) => (
                  <th key={heading} className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {certificates.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-sm text-muted-foreground">No certificates found</td></tr>
              ) : certificates.map((certificate) => (
                <tr key={certificate.id}>
                  <td className="px-4 py-3">
                    <div className="h-20 w-14 overflow-hidden rounded border border-slate-200 bg-slate-50">
                      {certificate.certificate_pdf ? (
                        <PdfPreview
                          src={assetUrl(certificate.certificate_pdf)}
                          title={`${certificate.name} certificate thumbnail`}
                          className="bg-white"
                        />
                      ) : certificate.preview_image ? (
                        <img
                          src={assetUrl(certificate.preview_image)}
                          alt={`${certificate.name} certificate`}
                          className="h-full w-full object-contain"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">—</div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-foreground">
                    {certificate.name}
                    {certificate.certificate_pdf && <a className="ml-2 text-xs text-blue-600 hover:underline" href={assetUrl(certificate.certificate_pdf)} target="_blank" rel="noreferrer">PDF</a>}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{certificate.certificate_number}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{certificate.issuing_organization}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{certificate.registration_date ? dateInputValue(certificate.registration_date) : '—'}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{certificate.expiry_date ? dateInputValue(certificate.expiry_date) : '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={certificate.display_status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => handleEdit(certificate)} className="rounded p-2 text-blue-600 hover:bg-blue-50" aria-label={`Edit ${certificate.name}`}><Edit size={16} /></button>
                      <button type="button" onClick={() => handleDelete(certificate)} className="rounded p-2 text-red-600 hover:bg-red-50" aria-label={`Delete ${certificate.name}`}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function CertificatePdfPreview({ src }) {
  return (
    <div className="md:col-span-2 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 p-2">
      <PdfPreview
        src={src}
        title="Certificate PDF preview"
        className="h-[320px] bg-white"
      />
    </div>
  );
}
