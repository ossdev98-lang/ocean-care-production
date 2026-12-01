import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Award, CheckCircle, X, Maximize,
  ExternalLink, Calendar, AlertTriangle,
} from 'lucide-react';
import { useCertificates } from '../hooks/useApi';
import { assetUrl } from '../utils/api';
import GlassCard from '../components/common/GlassCard';
import PdfPreview from '../components/common/PdfPreview';
import SectionReveal from '../components/common/SectionReveal';
import WhatsAppButton from '../components/common/WhatsAppButton';

export default function Certifications() {
  const [selectedCert, setSelectedCert] = useState(null);
  const { data: certificates, loading, error } = useCertificates({ display_status: 'true' });

  const openLightbox = (cert) => setSelectedCert(cert);
  const closeLightbox = () => setSelectedCert(null);

  const certList = loading ? [] : (certificates || []);

  return (
    <div className="min-h-screen bg-bg">
      <WhatsAppButton />

      <section className="site-page-hero relative overflow-hidden">
        <div className="container-max relative z-10 px-4 text-center sm:px-6 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 text-4xl font-extrabold text-white md:text-6xl"
          >
            Quality &amp; Certifications
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mx-auto max-w-2xl text-lg text-cyan-secondary/90 md:text-xl"
          >
            Review our quality certificates, validity dates and certification scopes.
          </motion.p>
        </div>
      </section>

      <section className="bg-white py-12 sm:py-16">
        <div className="container-max px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-primary mb-4"></div>
              <p className="text-text-secondary">Loading certificates...</p>
            </div>
          ) : error ? (
            <div className="text-center py-20">
              <p className="text-red-500 mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="text-cyan-primary hover:underline font-medium"
              >
                Retry
              </button>
            </div>
          ) : (
            <SectionReveal>
                <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2">
                  {certList.map((cert) => (
                    <CertificateCard key={cert.id} cert={cert} onClick={() => openLightbox(cert)} />
                  ))}
                </div>

                <div className="mt-16">
                  <GlassCard padding="p-8">
                    <h3 className="text-xl font-bold text-navy-deep mb-6">Important Notes</h3>
                    <div className="space-y-4">
                      {certList.some((cert) => cert.verified !== true) && (
                        <div className="flex items-start gap-3">
                          <AlertTriangle size={18} className="text-amber-600 mt-0.5 shrink-0" />
                          <p className="text-text-secondary text-sm leading-relaxed">
                            Certificate surveillance dates are tracked separately from expiry dates.
                            Unverified surveillance status should be confirmed before publication.
                          </p>
                        </div>
                      )}
                      <div className="flex items-start gap-3">
                        <CheckCircle size={18} className="text-cyan-primary mt-0.5 shrink-0" />
                        <p className="text-text-secondary text-sm leading-relaxed">
                          ISO certification applies to the company's quality management system and does not
                          automatically imply that every individual product has separate regulatory approval.
                        </p>
                      </div>
                      <div className="flex items-start gap-3">
                        <ExternalLink size={18} className="text-cyan-primary mt-0.5 shrink-0" />
                        <p className="text-text-secondary text-sm leading-relaxed">
                          Certificates can be verified through the respective issuing organizations.
                          Verification details are available on each certificate.
                        </p>
                      </div>
                    </div>
                  </GlassCard>
                </div>
            </SectionReveal>
          )}
        </div>
      </section>

      <AnimatePresence>
        {selectedCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 p-2 backdrop-blur-md sm:p-4"
            onClick={closeLightbox}
          >
            <motion.div
              initial={{ scale: 0.97, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.97, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-7">
                <div className="min-w-0">
                  <h2 className="text-xl font-bold leading-tight text-navy-deep sm:text-2xl">{selectedCert.name}</h2>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <p className="text-sm text-text-secondary">{selectedCert.subtitle || ''}</p>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      selectedCert.verified
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-800'
                    }`}>
                      <CheckCircle size={13} />
                      {selectedCert.verified ? 'Verified' : 'Verification pending'}
                    </span>
                  </div>
                </div>
                <button type="button" onClick={closeLightbox} aria-label="Close certificate details" className="shrink-0 rounded-full p-2 text-text-secondary transition-colors hover:bg-slate-100">
                  <X size={24} strokeWidth={2.5} />
                </button>
              </div>

              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:space-y-5 sm:p-6">
                <div className="relative flex h-[min(55vh,500px)] min-h-[260px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-3 sm:p-5">
                  {selectedCert.certificate_pdf ? (
                    <PdfPreview
                      src={assetUrl(selectedCert.certificate_pdf)}
                      title={`Certificate preview - ${selectedCert.name}`}
                      className="max-w-[360px] bg-white shadow-md"
                    />
                  ) : selectedCert.preview_image ? (
                    <img
                      src={assetUrl(selectedCert.preview_image)}
                      alt={`Certificate preview - ${selectedCert.name}`}
                      className="max-h-full max-w-full rounded-sm object-contain shadow-md"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-text-secondary">
                      <FileText size={36} />
                      <span>Certificate preview not available</span>
                    </div>
                  )}
                  {selectedCert.certificate_pdf && (
                    <a
                      href={assetUrl(selectedCert.certificate_pdf)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute right-4 top-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy-primary shadow-sm transition-colors hover:bg-slate-50"
                    >
                      <ExternalLink size={14} />
                      Open PDF
                    </a>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <InfoPanel title="Certificate information" icon={<FileText size={19} />}>
                    <InfoRow label="Certificate number" value={selectedCert.certificate_number} />
                    <InfoRow label="Issued by" value={selectedCert.issuing_organization} />
                    <InfoRow label="Date of certification" value={formatCertificateDate(selectedCert.registration_date)} />
                    <InfoRow label="Certificate expiry" value={formatCertificateDate(selectedCert.expiry_date)} />
                  </InfoPanel>
                  <InfoPanel title="Surveillance audit due dates" icon={<Calendar size={19} />}>
                    <InfoRow label="1st audit due" value={formatCertificateDate(selectedCert.first_surveillance_date)} />
                    <InfoRow label="2nd audit due" value={formatCertificateDate(selectedCert.second_surveillance_date)} />
                    {!selectedCert.verified && (
                      <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
                        <AlertTriangle size={15} className="shrink-0" />
                        Surveillance status pending client verification
                      </div>
                    )}
                  </InfoPanel>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <InfoPanel title="Scope of certification" icon={<Award size={19} />}>
                    <p className="text-sm leading-6 text-text-secondary">{selectedCert.scope || 'Not specified'}</p>
                    {selectedCert.verification_notes && (
                      <p className="border-t border-slate-100 pt-3 text-sm leading-6 text-text-secondary">
                        {selectedCert.verification_notes}
                      </p>
                    )}
                  </InfoPanel>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CertificateCard({ cert, onClick }) {
  return (
    <GlassCard
      className="group min-w-0 hover:border-cyan-primary/50 hover:shadow-cyan-glow/50"
      padding="p-4 sm:p-5"
    >
      <div className="grid gap-5 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-6">
        <CertificatePreview cert={cert} onClick={onClick} />

        <div className="flex min-w-0 flex-col">
          <div className="mb-4 flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-primary/10 text-cyan-primary">
              <Award size={18} strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <h3 className="break-words text-lg font-bold leading-snug text-navy-deep sm:text-xl">{cert.name}</h3>
              <p className="mt-1 text-xs leading-5 text-text-secondary sm:text-sm">{cert.subtitle || ''}</p>
            </div>
          </div>

          <div className="mb-4 space-y-3">
            <CertRow label="Certificate No." value={cert.certificate_number} />
            <CertRow label="Issued By" value={cert.issuing_organization} />
            <CertRow label="Date of Certification" value={formatCertificateDate(cert.registration_date)} />
            <CertRow label="Certificate Expiry" value={formatCertificateDate(cert.expiry_date)} />
          </div>

          {!cert.verified && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/60 px-3 py-3 text-xs font-medium leading-5 text-amber-800">
              <AlertTriangle size={16} strokeWidth={2} className="mt-0.5 shrink-0" />
              <span>Surveillance status pending client verification</span>
            </div>
          )}

          <button
            type="button"
            onClick={onClick}
            className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-navy-primary transition-colors hover:bg-emerald-100"
          >
            View certificate details <Maximize size={16} strokeWidth={2} />
          </button>
        </div>
      </div>
    </GlassCard>
  );
}

function CertificatePreview({ cert, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`View ${cert.name} certificate`}
      className="group/preview relative flex h-[260px] min-w-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-3 transition-colors hover:border-cyan-primary/50 md:h-[320px]"
    >
      {cert.preview_image ? (
        <img
          src={assetUrl(cert.preview_image)}
          alt={`${cert.name} certificate`}
          className="h-full w-full object-contain"
          loading="lazy"
        />
      ) : cert.certificate_pdf ? (
        <PdfPreview
          src={assetUrl(cert.certificate_pdf)}
          title={`${cert.name} certificate preview`}
          className="bg-white"
        />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 text-text-secondary">
          <FileText size={32} className="text-cyan-primary" />
          <span className="text-sm">Certificate preview not available</span>
        </div>
      )}
      <span className="absolute inset-x-3 bottom-3 inline-flex items-center justify-center gap-2 rounded-lg bg-white/95 px-3 py-2 text-xs font-semibold text-navy-primary opacity-0 shadow-sm transition-opacity group-hover/preview:opacity-100 group-focus-visible/preview:opacity-100">
        View certificate <Maximize size={14} />
      </span>
    </button>
  );
}

function InfoPanel({ title, icon, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-navy-deep sm:text-lg">
        <span className="text-cyan-primary">{icon}</span>
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <span className="text-text-secondary">{label}</span>
      <span className="text-right font-medium text-navy-primary">{value || '—'}</span>
    </div>
  );
}

function formatCertificateDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(date);
}

function CertRow({ label, value }) {
  return (
    <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-start gap-2 text-xs sm:text-sm">
      <span className="text-text-secondary">{label}</span>
      <span className="break-words text-right font-medium text-navy-primary">{value}</span>
    </div>
  );
}
