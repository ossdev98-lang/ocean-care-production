import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Phone, MapPin, Send, AlertCircle, CheckCircle,
  Building2,
} from 'lucide-react';
import { useSettings } from '../hooks/useApi';
import WhatsAppIcon from '../components/common/WhatsAppIcon';
import WhatsAppButton from '../components/common/WhatsAppButton';
import GlassCard from '../components/common/GlassCard';
import SectionReveal from '../components/common/SectionReveal';
import { api } from '../utils/api';

export default function Contact() {
  const [formData, setFormData] = useState({
    fullName: '',
    companyName: '',
    email: '',
    mobileNumber: '',
    interestedProduct: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const { data: settings, loading: settingsLoading } = useSettings({ group_name: 'contact' });

  useEffect(() => {
    if (!submitStatus) return undefined;

    const timeoutId = window.setTimeout(() => setSubmitStatus(null), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [submitStatus]);

  const getSetting = (key, fallback = '') => {
    if (!settings) return fallback;
    return settings[key] || fallback;
  };

  const phone = getSetting('phone', '+91 9111221331');
  const email = getSetting('email', 'aandhmedicare@gmail.com');
  const whatsapp = getSetting('whatsapp', '+91 9111221331');
  const address = getSetting('address', 'PLOT NO 75/2, FIRST FLOOR SK COMPOUND, LASUDIA MORI, DEWAS NAKA, INDORE – 452010, MADHYA PRADESH, INDIA.');
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email address';
    if (!formData.mobileNumber.trim()) newErrors.mobileNumber = 'Mobile number is required';
    if (!formData.message.trim()) newErrors.message = 'Message is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);

    try {
      const result = await api.submitEnquiry({
        customer_name: formData.fullName,
        company_name: formData.companyName || '',
        email: formData.email,
        phone: formData.mobileNumber,
        interested_product: formData.interestedProduct || '',
        message: formData.message,
        source: 'website',
      });
      const emailDelivery = result.emailDelivery || {};
      if (emailDelivery.contactNotificationSent && emailDelivery.acknowledgementSent) {
        setSubmitStatus('success');
      } else if (emailDelivery.acknowledgementSent) {
        setSubmitStatus('partial');
      } else {
        setSubmitStatus('email-warning');
      }
      setFormData({
        fullName: '', companyName: '', email: '', mobileNumber: '', interestedProduct: '', message: '',
      });
    } catch (err) {
      setSubmitStatus('error');
      console.error('Enquiry error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg">
      <WhatsAppButton />

      {settingsLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-primary mb-4"></div>
          <p className="text-text-secondary">Loading contact info...</p>
        </div>
      ) : (
        <>
          <section className="page-header site-page-hero">
            <div className="container-max px-4 sm:px-6 lg:px-8">
              <p className="eyebrow"><span className="eyebrow-mark" />A &amp; H MEDICARE <span className="eyebrow-divider">·</span> INDORE</p>
              <h1>Contact Us</h1>
              <p>Talk to our team about Ocean Care products, quotations or business enquiries.</p>
            </div>
          </section>

          <section className="bg-white py-10 lg:py-12">
            <div className="container-max px-4 sm:px-6 lg:px-8">
              <div className="grid items-start gap-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-9">
                <div>
                  <SectionReveal>
                    <div>
                      <h2 className="mb-2 text-xl font-bold text-navy-deep">Contact information</h2>
                      <p className="mb-4 max-w-xl text-[15px] leading-relaxed text-text-secondary">
                        Have questions about Ocean Care products? Reach out to our team for product enquiries, quotations, or business partnerships.
                      </p>
                      <div className="space-y-2">
                        <ContactInfoCard
                          icon={<MapPin size={17} strokeWidth={2} />}
                          title="Company Address"
                          value={address}
                        />
                        <ContactInfoCard
                          icon={<Phone size={17} strokeWidth={2} />}
                          title="Customer Care"
                          value={phone}
                          href={`tel:${phone.replace(/\D/g, '')}`}
                        />
                        <ContactInfoCard
                          icon={<Mail size={17} strokeWidth={2} />}
                          title="Official Email"
                          value={email}
                          href={`mailto:${email}`}
                        />
                        <ContactInfoCard
                          icon={<WhatsAppIcon size={17} />}
                          title="WhatsApp Enquiry"
                          value={whatsapp}
                          href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
                          external
                        />
                      </div>
                    </div>
                  </SectionReveal>

                  <SectionReveal delay={0.1}>
                    <GlassCard hoverable={false} padding="p-4">
                      <h3 className="mb-1 text-base font-bold text-navy-deep">Send WhatsApp Message</h3>
                      <p className="mb-3 text-sm text-text-secondary">
                        Quickly enquire about any product via WhatsApp.
                      </p>
                      <a
                        href={`https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent('Hello A & H MEDICARE, I am interested in your Ocean Care products. Please share product details and quotation.')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="whatsapp-cta flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-colors"
                      >
                        <WhatsAppIcon size={16} />
                        Message on WhatsApp
                      </a>
                    </GlassCard>
                  </SectionReveal>
                </div>

                <div>
                  <SectionReveal delay={0.1}>
                    <GlassCard hoverable={false} padding="p-0" className="!rounded-xl">
                      <div className="p-4 sm:p-5">
                        <h2 className="mb-4 text-xl font-bold text-navy-deep">Send us a message</h2>
                        <form onSubmit={handleSubmit} className="space-y-3">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <FormField
                              label="Full Name *"
                              name="fullName"
                              type="text"
                              value={formData.fullName}
                              onChange={handleChange}
                              error={errors.fullName}
                              placeholder="John Doe"
                            />
                            <FormField
                              label="Company Name"
                              name="companyName"
                              type="text"
                              value={formData.companyName}
                              onChange={handleChange}
                              placeholder="ABC Healthcare (optional)"
                            />
                          </div>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <FormField
                              label="Email *"
                              name="email"
                              type="email"
                              value={formData.email}
                              onChange={handleChange}
                              error={errors.email}
                              placeholder="john@example.com"
                            />
                            <FormField
                              label="Mobile Number *"
                              name="mobileNumber"
                              type="tel"
                              value={formData.mobileNumber}
                              onChange={handleChange}
                              error={errors.mobileNumber}
                              placeholder="+91 98765 43210"
                            />
                          </div>
                          <FormField
                            label="Interested Product (optional)"
                            name="interestedProduct"
                            type="text"
                            value={formData.interestedProduct}
                            onChange={handleChange}
                            placeholder="e.g. Nebulizer, Gloves, Bandages"
                          />
                          <FormField
                            label="Message *"
                            name="message"
                            type="textarea"
                            value={formData.message}
                            onChange={handleChange}
                            error={errors.message}
                            placeholder="Tell us about your requirements..."
                            rows={3}
                          />
                          <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#eaf2ed] py-2.5 text-xs font-semibold text-navy-deep transition-colors hover:bg-[#dce9e0] disabled:opacity-60"
                          >
                            {isSubmitting ? (
                              <>
                                <svg className="w-5 h-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Sending...
                              </>
                            ) : (
                              'Send Message'
                            )}
                            <Send size={15} strokeWidth={2} />
                          </button>
                        </form>
                      </div>
                    </GlassCard>
                  </SectionReveal>
                </div>
              </div>
            </div>
          </section>

          <section className="py-20 bg-soft-blue">
            <div className="container-max px-4 sm:px-6 lg:px-8">
              <SectionReveal>
                <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
                  <div className="order-2 lg:order-2">
                    <div className="relative h-[400px] rounded-2xl overflow-hidden border border-white/60 shadow-soft">
                      <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3678.5818268868898!2d75.90724747625708!3d22.780895179344817!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39631d589dd861e1%3A0x4eb7a23a56e97d91!2sA%20%26%20H%20Medicare!5e0!3m2!1sen!2sin!4v1796134871719!5m2!1sen!2sin"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen=""
                        loading="lazy"
                        referrerPolicy="strict-origin-when-cross-origin"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-navy-deep/90 to-transparent p-4 text-white text-sm">
                        A & H MEDICARE - Plot No 75/2, First Floor SK Compound, Lasudia Mori, Dewas Naka, Indore - 452010
                      </div>
                    </div>
                    <p className="mt-4 text-[12px] text-text-secondary">
                      View the A &amp; H Medicare location in Google Maps.
                    </p>
                  </div>
                  <div className="order-1 lg:order-1">
                    <h2 className="text-2xl font-bold text-navy-deep mb-4">Visit Our Office</h2>
                    <p className="text-text-secondary leading-relaxed mb-6">
                      We welcome business partners, distributors and customers to visit our office at Indore, 
                      Madhya Pradesh. Please call ahead to schedule an appointment.
                    </p>
                    <div className="space-y-4">
                      <div className="flex items-start gap-4">
                        <Building2 size={20} className="text-cyan-primary shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-navy-deep">A & H MEDICARE</p>
                          <p className="text-text-secondary text-sm leading-relaxed">{address}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4">
                        <Phone size={20} className="text-cyan-primary shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-navy-deep">Customer Care</p>
                          <a href={`tel:${phone.replace(/\D/g, '')}`} className="text-cyan-primary hover:underline">{phone}</a>
                        </div>
                      </div>
                      <div className="flex items-start gap-4">
                        <Mail size={20} className="text-cyan-primary shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-navy-deep">Email</p>
                          <a href={`mailto:${email}`} className="text-cyan-primary hover:underline">{email}</a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </SectionReveal>
            </div>
          </section>
        </>
      )}

      {submitStatus && (
        <AnimatePresence>
          {submitStatus === 'success' ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="contact-submit-toast fixed top-24 right-6 z-50 bg-cyan-primary text-white px-6 py-4 rounded-xl shadow-lg flex items-center gap-3"
            >
              <CheckCircle size={20} strokeWidth={2} />
              <span className="font-medium">Thank you! Your enquiry was submitted and a confirmation email was sent to you.</span>
            </motion.div>
          ) : submitStatus === 'error' ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="fixed top-24 right-6 z-50 bg-red-500 text-white px-6 py-4 rounded-xl shadow-lg flex items-center gap-3"
            >
              <AlertCircle size={20} strokeWidth={2} />
              <span className="font-medium">Failed to submit your enquiry. Please try again.</span>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="fixed top-24 right-6 z-50 bg-amber-500 text-white px-6 py-4 rounded-xl shadow-lg flex items-center gap-3"
            >
              <AlertCircle size={20} strokeWidth={2} />
              <span className="font-medium">
                {submitStatus === 'partial'
                  ? 'Your enquiry was received and confirmation sent, but our team notification failed. We will follow up soon.'
                  : 'Your enquiry was received, but we could not send a confirmation email. We will get back to you soon.'}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}

function ContactInfoCard({ icon, title, value, href, external }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white px-2.5 py-2 hover:border-cyan-primary/50 smooth-transition">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-cyan-primary/10 text-cyan-primary">
        {icon}
      </div>
      <div className="min-w-0 pt-0.5">
        <p className="text-[10px] text-text-secondary uppercase tracking-widest font-semibold">{title}</p>
        {href ? (
          <a
            href={href}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="break-words text-xs leading-5 text-navy-primary font-semibold hover:text-cyan-primary smooth-transition"
          >
            {value}
          </a>
        ) : (
          <p className="break-words text-xs leading-5 text-navy-primary font-semibold">{value}</p>
        )}
      </div>
    </div>
  );
}

function FormField({ label, name, type, value, onChange, error, placeholder, rows }) {
  return (
    <div className="space-y-1">
      <label htmlFor={name} className="block text-xs font-medium text-navy-deep">{label}</label>
      {rows ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          rows={rows}
          className={`w-full rounded-lg border px-3 py-2 text-sm ${error ? 'border-red-500' : 'border-navy-primary/20'} bg-white focus:ring-2 focus:ring-cyan-primary focus:border-transparent outline-none text-navy-deep`}
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full rounded-lg border px-3 py-2 text-sm ${error ? 'border-red-500' : 'border-navy-primary/20'} bg-white focus:ring-2 focus:ring-cyan-primary focus:border-transparent outline-none text-navy-deep`}
        />
      )}
      {error && <p className="text-[10px] text-red-500">{error}</p>}
    </div>
  );
}
