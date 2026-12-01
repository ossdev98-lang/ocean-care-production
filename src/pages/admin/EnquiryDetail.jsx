import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../utils/api';
import { PageSkeleton, ErrorState, StatusBadge, Toast } from '../../components/admin/ui/Common';
import { ArrowLeft, Mail, Phone, Clock, Send } from 'lucide-react';

// Temporarily disabled; set true to restore reply and status management.
const SHOW_ENQUIRY_MANAGEMENT_CONTROLS = false;

const statusColors = {
  NEW: 'bg-amber-100 text-amber-700 border-amber-100',
  IN_PROGRESS: 'bg-blue-100 text-blue-700 border-blue-100',
  REPLIED: 'bg-green-100 text-green-700 border-green-100',
  CLOSED: 'bg-gray-100 text-gray-700 border-gray-100',
};

export default function AdminEnquiryDetail() {
  const { id } = useParams();
  const [enquiry, setEnquiry] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);
  const [toast, setToast] = useState({ open: false, type: 'success', title: '', description: '' });
  const navigate = useNavigate();

  const loadEnquiry = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getAdminEnquiry(id);
      setEnquiry(data.enquiry);
      setMessages(data.messages || []);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load enquiry');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadEnquiry();
  }, [loadEnquiry]);

  const handleStatusChange = async (status) => {
    try {
      await api.updateEnquiryStatus(id, status);
      setEnquiry((prev) => prev ? { ...prev, status } : null);
      setToast({ open: true, type: 'success', title: 'Status Updated', description: `Enquiry status changed to ${status.replace('_', ' ')}.` });
    } catch (err) {
      setError(err.message || 'Failed to update status');
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;
    setReplyLoading(true);
    try {
      const result = await api.replyToEnquiry(id, { subject: `Enquiry #${id}`, body: replyMessage.trim() });
      setReplyMessage('');
      await loadEnquiry();
      setToast({
        open: true,
        type: result.emailSent ? 'success' : 'warning',
        title: result.emailSent ? 'Reply Sent' : 'Reply Saved, Email Not Sent',
        description: result.emailSent
          ? 'Your reply has been sent to the customer.'
          : result.error || 'The reply was saved, but delivery was not confirmed.',
      });
    } catch (err) {
      setError(err.message || 'Failed to send reply');
    } finally {
      setReplyLoading(false);
    }
  };

  if (loading) {
    return <PageSkeleton />;
  }

  if (error && !enquiry) {
    return <ErrorState title="Unable to load enquiry" message={error} onRetry={loadEnquiry} />;
  }

  if (!enquiry) {
    return (
      <div className="text-center py-20">
        <h2 className="text-lg font-semibold text-foreground">Enquiry not found</h2>
        <button onClick={() => navigate('/admin/enquiries')} className="mt-4 px-4 py-2 rounded-lg border border-white/60 bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors">
          Back to Enquiries
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/admin/enquiries')} className="p-2 text-muted-foreground hover:text-blue-600">
          <ArrowLeft size={18} strokeWidth={2} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Enquiry Details</h1>
          <p className="text-sm text-muted-foreground">View and respond to customer enquiry</p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-100 bg-red-50/30 p-4 text-red-700 text-sm">{error}</div>
      )}

      {toast.open && (
        <Toast isOpen={toast.open} type={toast.type} title={toast.title} description={toast.description} onClose={() => setToast({ open: false, type: 'success', title: '', description: '' })} autoHide />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          <div className="rounded-xl border border-white/60 bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-white/30">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">Enquiry # {enquiry.id}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <StatusBadge status={enquiry.status} className={statusColors[enquiry.status]} />
                  </div>
                </div>
                {SHOW_ENQUIRY_MANAGEMENT_CONTROLS && (
                  <div className="flex gap-2">
                    <button onClick={() => handleStatusChange('NEW')} className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${enquiry.status === 'NEW' ? 'bg-amber-100 text-amber-700 border-amber-100' : 'bg-white text-muted-foreground border-white/60 hover:bg-amber-50'}`}>New</button>
                    <button onClick={() => handleStatusChange('IN_PROGRESS')} className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${enquiry.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700 border-blue-100' : 'bg-white text-muted-foreground border-white/60 hover:bg-blue-50'}`}>In Progress</button>
                    <button onClick={() => handleStatusChange('REPLIED')} className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${enquiry.status === 'REPLIED' ? 'bg-green-100 text-green-700 border-green-100' : 'bg-white text-muted-foreground border-white/60 hover:bg-green-50'}`}>Replied</button>
                    <button onClick={() => handleStatusChange('CLOSED')} className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${enquiry.status === 'CLOSED' ? 'bg-gray-100 text-gray-700 border-gray-100' : 'bg-white text-muted-foreground border-white/60 hover:bg-gray-50'}`}>Closed</button>
                  </div>
                )}
              </div>
            </div>

            <div className="px-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Customer Name</p>
                  <p className="text-sm text-foreground">{enquiry.customer_name}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email</p>
                  <p className="text-sm text-foreground"><a href={`mailto:${enquiry.email}`} className="text-blue-600 hover:underline">{enquiry.email}</a></p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Phone</p>
                  <p className="text-sm text-foreground">{enquiry.phone || '—'}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Product</p>
                  <p className="text-sm text-foreground">{enquiry.interested_product || 'General Enquiry'}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Received</p>
                  <p className="text-sm text-foreground">{new Date(enquiry.created_at).toLocaleString('en-IN')}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Source</p>
                  <p className="text-sm text-foreground">{enquiry.source || 'Website'}</p>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-2">Customer Message</h3>
                <div className="p-4 rounded-lg border border-white/60 bg-white text-sm text-foreground leading-relaxed whitespace-pre-line">
                  {enquiry.message}
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/30">
                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Conversation</h3>
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                  {messages.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground text-sm">No conversation history yet.</div>
                  ) : messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.direction === 'inbound' ? 'justify-start' : 'justify-end'}`}>
                      <div className={`max-w-[80%] rounded-lg p-4 ${msg.direction === 'inbound' ? 'bg-white/30 border border-white/60' : 'bg-blue-600 text-white'}`}>
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-xs font-medium">{msg.direction === 'inbound' ? 'Customer' : 'You'}</span>
                          <span className="text-xs text-muted-foreground">{new Date(msg.created_at).toLocaleString('en-IN')}</span>
                        </div>
                        <div className="text-sm leading-relaxed">{msg.body}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4">
          {SHOW_ENQUIRY_MANAGEMENT_CONTROLS && (
            <div className="rounded-xl border border-white/60 bg-white shadow-sm overflow-hidden">
              <div className="px-6 py-4">
                <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Reply to Customer</h2>
                <form onSubmit={handleReply} className="space-y-4">
                  <div>
                    <label className="block mb-1 text-sm font-semibold text-foreground">Recipient</label>
                    <input type="email" value={enquiry.email} readOnly className="w-full rounded-lg border border-white/60 bg-white px-3 py-2.5 text-sm text-foreground shadow-sm disabled:opacity-50" />
                  </div>
                  <div>
                    <label className="block mb-1 text-sm font-semibold text-foreground">Subject</label>
                    <input type="text" value={`Re: Enquiry #${enquiry.id}`} readOnly className="w-full rounded-lg border border-white/60 bg-white px-3 py-2.5 text-sm text-foreground shadow-sm disabled:opacity-50" />
                  </div>
                  <div>
                    <label className="block mb-1 text-sm font-semibold text-foreground">Message</label>
                    <textarea
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      rows={6}
                      placeholder="Type your response here..."
                      className="w-full rounded-lg border border-white/60 bg-white px-3 py-2.5 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={replyLoading}
                    className="w-full py-3 rounded-lg border border-white/60 bg-blue-600 text-white font-semibold shadow-sm hover:bg-blue-700 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
                  >
                    {replyLoading ? (
                      <>
                        <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send size={20} strokeWidth={2} />
                        Send Reply
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          )}

          <div className="mt-6 rounded-xl border border-white/60 bg-white shadow-sm p-6">
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Customer Contact</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                  <Mail size={20} strokeWidth={2} />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{enquiry.email}</p>
                  <p className="text-xs text-muted-foreground">Email</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                  <Phone size={20} strokeWidth={2} />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{enquiry.phone || 'Not provided'}</p>
                  <p className="text-xs text-muted-foreground">Phone</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                  <Clock size={20} strokeWidth={2} />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{new Date(enquiry.created_at).toLocaleString('en-IN')}</p>
                  <p className="text-xs text-muted-foreground">Received</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
