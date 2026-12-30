import React, { useState } from 'react';
import { Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Button, Input, Textarea } from '../components/common/UI';

const Contact = () => {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/contact', form);
      toast.success(data.message);
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">Get in Touch</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Contact JobSphere</h1>
        <p className="mt-3 text-sm sm:text-base text-slate-500">
          Questions about job listings, partnerships, or feedback? Send us a message and our team will reply promptly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          {[
            { icon: Mail, label: 'Email Us', value: 'hello@jobsphere.com' },
            { icon: Phone, label: 'Call Us', value: '+91 80 4123 9876' },
            { icon: MapPin, label: 'Office', value: 'Outer Ring Road, Bengaluru, India' },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-4">
              <div className="h-10 w-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{label}</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          {submitted ? (
            <div className="py-12 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto mb-3" />
              <h2 className="text-xl font-bold text-slate-900">Message Received</h2>
              <p className="text-sm text-slate-500 mt-1.5">Thank you for contacting JobSphere. We saved your inquiry.</p>
              <Button className="mt-6" variant="outline" onClick={() => setSubmitted(false)}>
                Send Another Message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Full Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
                <Input label="Email Address" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
              </div>
              <Input label="Subject" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="How can we help?" />
              <Textarea label="Message" rows={5} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Write your message here..." />
              <Button type="submit" variant="accent" size="lg" loading={loading}>
                <Send className="h-4 w-4" /> Send Message
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Contact;
