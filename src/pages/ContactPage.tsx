import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Mail, MapPin, Phone, MessageCircle } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useSchool } from '../context/SchoolContext';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import { PageHead } from '../components/PageHead';
import { BLUEPRINT_LIMITS } from '../types/school';

export function ContactPage() {
  const { settings } = useSchool();
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSent(false);

    if (senderName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!senderEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 2) {
      setError('Please enter a subject for your inquiry.');
      return;
    }
    if (message.trim().length < 5) {
      setError('Please enter your message (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    const msgId = `msg-${crypto.randomUUID()}`;
    try {
      await setDoc(doc(db, 'contact_messages', msgId), {
        senderName: senderName.trim().slice(0, 120),
        senderEmail: senderEmail.trim().slice(0, 120),
        senderPhone: senderPhone.trim().slice(0, 40),
        subject: subject.trim().slice(0, 160),
        message: message.trim().slice(0, BLUEPRINT_LIMITS.messageMax),
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setSent(true);
      setSenderName('');
      setSenderEmail('');
      setSenderPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError('Unable to send message right now. Please verify your entries and try again.');
      handleFirestoreError(err, OperationType.CREATE, `contact_messages/${msgId}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHead
        title="Contact Us"
        description={`Reach the admissions office and school administration of ${settings.schoolName}.`}
      />

      <section className="bg-[#0B3B20] text-white py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs uppercase tracking-[0.18em] text-[#A7F3D0] font-semibold mb-2">
            Get in Touch
          </p>
          <h1 className="font-serif text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.1]">
            Contact {settings.schoolName}
          </h1>
          <p className="text-sm sm:text-base text-white/85 mt-3 max-w-2xl">
            We welcome campus visit inquiries, admissions questions, and parent feedback.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Official School Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#D4E2D8] rounded-2xl p-7 space-y-6">
              <h2 className="font-serif text-2xl font-semibold text-[#0B3B20]">
                Campus Contact Information
              </h2>

              <div className="space-y-5 text-sm text-[#33473A]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#0B3B20]">School Address</p>
                    <p className="mt-0.5 leading-relaxed">{settings.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#0B3B20]">Telephone</p>
                    <a href="tel:+2349022282401" className="mt-0.5 block tabular-nums hover:text-[#15803D]">{settings.phone}</a>
                    <a href="https://wa.me/2349022282401" target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 text-[#15803D] font-semibold"><MessageCircle className="w-4 h-4" /> Chat with us on WhatsApp</a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#0B3B20]">Official Email &amp; Admissions</p>
                    <a href={`mailto:${settings.email}`} className="mt-0.5 block break-all hover:text-[#15803D]">{settings.email}</a>
                    <p className="mt-0.5 break-all text-xs text-[#5C7163]">
                      Admissions: {settings.admissionsEmail}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#0B3B20]">School Office Hours</p>
                    <p className="mt-0.5">{settings.officeHours}</p>
                    <p className="mt-1 text-xs text-[#5C7163]">Established September 2015</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Inquiry Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-[#D4E2D8] rounded-2xl p-6 sm:p-8 space-y-5"
              noValidate
            >
              <h2 className="font-serif text-2xl font-semibold text-[#0B3B20]">
                Send an Inquiry
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    Your Full Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    Email Address <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={120}
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    maxLength={40}
                    value={senderPhone}
                    onChange={(e) => setSenderPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    Subject <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    placeholder="e.g. Campus Visit / Nursery Inquiry"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                  Message <span className="text-red-600">*</span>
                </label>
                <textarea
                  rows={5}
                  required
                  maxLength={BLUEPRINT_LIMITS.messageMax}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              {sent && (
                <div className="flex items-center gap-2 text-sm text-[#15803D] bg-[#EFF5F0] border border-[#15803D]/30 rounded-lg px-4 py-3">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    Thank you! Your inquiry has been delivered to the school administration desk.
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#0B3B20] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Sending Message...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
