import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  FileText,
  ImagePlus,
  Inbox,
  LogOut,
  Newspaper,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { DEMO_GALLERY_ITEMS, DEMO_NEWS_ITEMS, SCHOOL_LOGO_URL } from '../data/demoContent';
import { useSchool } from '../context/SchoolContext';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import { uploadSchoolFile } from '../lib/upload';
import { PageHead } from '../components/PageHead';
import { SafeImage } from '../components/SafeImage';
import {
  BLUEPRINT_LIMITS,
  GALLERY_CATEGORIES,
  NEWS_CATEGORIES,
  type AdmissionApplication,
  type ContactMessage,
  type GalleryCategory,
  type GalleryPhoto,
  type NewsArticle,
  type NewsCategory,
  type PaymentStatus,
  type PaymentSubmission,
  type ReviewStatus,
  type SchoolSettings,
} from '../types/school';

type AdminTab = 'admissions' | 'gallery' | 'news' | 'messages' | 'settings';

export function AdminPage() {
  const {
    user,
    authReady,
    isAdmin,
    adminCheckLoading,
    signInWithEmail,
    signOutUser,
    settings,
  } = useSchool();

  const [activeTab, setActiveTab] = useState<AdminTab>('admissions');
  const [authError, setAuthError] = useState('');
  const [loginEmail, setLoginEmail] = useState('iruoghenedemonstrationschool@gmail.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  if (!authReady || adminCheckLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <PageHead title="Admin Portal" description="School Administration Portal" />
        <p className="text-sm text-[#5C7163]">Verifying administrator session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 sm:py-24">
        <PageHead title="Admin Login" description="Secure school administrator sign-in" />
        <div className="bg-white border border-[#D4E2D8] rounded-2xl p-8 text-center">
          <img
            src={SCHOOL_LOGO_URL}
            alt={`${settings.schoolName} crest`}
            className="w-16 h-16 rounded-full mx-auto mb-4 border border-[#D4E2D8] object-cover"
            referrerPolicy="no-referrer"
          />
          <h1 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-2">
            School Administrator Portal
          </h1>
          <p className="text-sm text-[#33473A] leading-relaxed mb-6">
            Sign in with your authorized school administrator email and password to manage gallery photographs, publish news, review admissions, verify fees, and update school details.
          </p>
          {authError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
              {authError}
            </p>
          )}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setAuthError('');
              setSigningIn(true);
              try {
                await signInWithEmail(loginEmail, loginPassword);
              } catch (err) {
                setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
              } finally {
                setSigningIn(false);
              }
            }}
            className="space-y-3 text-left"
          >
            <label className="block text-sm font-medium text-[#0B3B20]">
              Administrator email
              <input type="email" autoComplete="username" required value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D4E2D8] px-3 py-3 text-sm" />
            </label>
            <label className="block text-sm font-medium text-[#0B3B20]">
              Password
              <input type={showLoginPassword ? "text" : "password"} autoComplete="current-password" required value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D4E2D8] px-3 py-3 text-sm" />
              <button type="button" onClick={() => setShowLoginPassword((v) => !v)} className="mt-2 text-xs font-semibold text-[#15803D] underline">{showLoginPassword ? "Hide password" : "Show password"}</button>
            </label>
            <button type="submit" disabled={signingIn}
              className="w-full py-3 px-5 rounded-lg bg-[#0B3B20] text-white text-sm font-semibold hover:bg-[#15803D] disabled:opacity-60 transition-colors cursor-pointer">
              {signingIn ? 'Signing in…' : 'Sign in with email'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 sm:py-24">
        <PageHead title="Admin Access Restricted" description="Administrator verification required" />
        <div className="bg-white border border-[#D4E2D8] rounded-2xl p-8 text-center">
          <h1 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-2">
            Administrator Access Required
          </h1>
          <p className="text-sm text-[#33473A] leading-relaxed mb-4">
            Signed in as <strong>{user.email}</strong>, which is not currently listed as an authorized administrator for {settings.schoolName}.
          </p>
          <div className="bg-[#EFF5F0] border border-[#D4E2D8] rounded-lg p-3 text-xs font-mono text-[#0B3B20] mb-6 break-all">
            Account UID: {user.uid}
          </div>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="px-5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm font-semibold text-[#0B3B20] hover:bg-[#EFF5F0] cursor-pointer"
          >
            Sign Out &amp; Switch Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAF8] min-h-[80vh]">
      <PageHead
        title="Admin Dashboard"
        description={`Administration dashboard for ${settings.schoolName}.`}
      />

      {/* Dashboard Top Bar */}
      <div className="bg-[#0B3B20] text-white border-b border-[#155E34]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#A7F3D0] font-semibold">
              Administrator Console
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold mt-1">
              {settings.schoolName} Management
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-left sm:text-right text-xs">
              <div className="font-semibold text-white">{user.displayName || user.email}</div>
              <div className="text-[#A7F3D0]">{user.email}</div>
            </div>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/25 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-[#D4E2D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto py-3">
          {[
            { id: 'admissions', label: 'Admissions & Fees', icon: Users },
            { id: 'gallery', label: 'Gallery Manager', icon: ImagePlus },
            { id: 'news', label: 'News & Events', icon: Newspaper },
            { id: 'messages', label: 'Inquiries', icon: Inbox },
            { id: 'settings', label: 'School Info', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0B3B20] text-white'
                    : 'text-[#33473A] hover:bg-[#EFF5F0]'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'admissions' && <AdmissionsAdminTab />}
        {activeTab === 'gallery' && <GalleryAdminTab adminUid={user.uid} />}
        {activeTab === 'news' && <NewsAdminTab adminUid={user.uid} />}
        {activeTab === 'messages' && <MessagesAdminTab />}
        {activeTab === 'settings' && <SettingsAdminTab adminUid={user.uid} />}
      </div>
    </div>
  );
}

/* ---------------- 1. ADMISSIONS & PAYMENT VERIFICATION TAB ---------------- */
function AdmissionsAdminTab() {
  const [applications, setApplications] = useState<AdmissionApplication[]>([]);
  const [submissions, setSubmissions] = useState<PaymentSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sectionFilter, setSectionFilter] = useState('All');
  const [selectedApp, setSelectedApp] = useState<AdmissionApplication | null>(null);

  const [editReviewStatus, setEditReviewStatus] = useState<ReviewStatus>('submitted');
  const [editPaymentStatus, setEditPaymentStatus] = useState<PaymentStatus>('unpaid');
  const [editAdminNotes, setEditAdminNotes] = useState('');
  const [editStatusNote, setEditStatusNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    const q = query(
      collection(db, 'admissions'),
      orderBy('createdAt', 'desc'),
      limit(100),
    );
    const unsubApps = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          ...(d.data() as Omit<AdmissionApplication, 'id'>),
          id: d.id,
        }));
        setApplications(list);
        setLoading(false);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'admissions'),
    );

    const subQ = query(
      collection(db, 'payment_submissions'),
      orderBy('createdAt', 'desc'),
      limit(100),
    );
    const unsubSubs = onSnapshot(
      subQ,
      (snap) => {
        setSubmissions(
          snap.docs.map((d) => ({
            ...(d.data() as Omit<PaymentSubmission, 'id'>),
            id: d.id,
          })),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'payment_submissions'),
    );

    return () => {
      unsubApps();
      unsubSubs();
    };
  }, []);

  function openApplication(app: AdmissionApplication) {
    setSelectedApp(app);
    setEditReviewStatus(app.reviewStatus);
    setEditPaymentStatus(app.paymentStatus);
    setEditAdminNotes(app.adminNotes || '');
    setEditStatusNote(
      app.paymentStatus === 'paid'
        ? '₦5,000 admission fee verified.'
        : 'Application received. Pending fee verification.',
    );
    setSaveMessage('');
  }

  async function handleSaveApplicationUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedApp) return;
    setSaving(true);
    setSaveMessage('');
    try {
      const batch = writeBatch(db);
      const appRef = doc(db, 'admissions', selectedApp.id);
      const statusRef = doc(db, 'admission_status', selectedApp.referenceCode);

      batch.update(appRef, {
        reviewStatus: editReviewStatus,
        paymentStatus: editPaymentStatus,
        adminNotes: editAdminNotes.trim().slice(0, BLUEPRINT_LIMITS.adminNotesMax),
        updatedAt: serverTimestamp(),
      });

      batch.update(statusRef, {
        reviewStatus: editReviewStatus,
        paymentStatus: editPaymentStatus,
        statusNote: editStatusNote.trim().slice(0, BLUEPRINT_LIMITS.statusNoteMax),
        updatedAt: serverTimestamp(),
      });

      // Sync linked payment submissions if marked paid
      const linkedSubs = submissions.filter((s) => s.applicationId === selectedApp.id);
      if (editPaymentStatus === 'paid') {
        for (const sub of linkedSubs) {
          if (sub.verificationState !== 'verified') {
            batch.update(doc(db, 'payment_submissions', sub.id), {
              verificationState: 'verified',
            });
          }
        }
      }

      await batch.commit();
      setSelectedApp({
        ...selectedApp,
        reviewStatus: editReviewStatus,
        paymentStatus: editPaymentStatus,
        adminNotes: editAdminNotes.trim(),
      });
      setSaveMessage('Application and public status tracker updated.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `admissions/${selectedApp.id}`);
    } finally {
      setSaving(false);
    }
  }

  const filtered = applications.filter((a) => {
    const matchesSection = sectionFilter === 'All' || a.section === sectionFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesQuery =
      !q ||
      a.referenceCode.toLowerCase().includes(q) ||
      `${a.studentFirstName} ${a.studentLastName}`.toLowerCase().includes(q) ||
      a.parentName.toLowerCase().includes(q);
    return matchesSection && matchesQuery;
  });

  const paidCount = applications.filter((a) => a.paymentStatus === 'paid').length;
  const pendingSubsCount = submissions.filter(
    (s) => s.verificationState === 'pending_verification',
  ).length;

  return (
    <div className="space-y-6">
      {/* KPI Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#D4E2D8] rounded-xl p-5">
          <p className="text-xs text-[#5C7163]">Total Applications</p>
          <p className="font-mono text-2xl font-semibold text-[#0B3B20] tabular-nums mt-1">
            {applications.length}
          </p>
        </div>
        <div className="bg-white border border-[#D4E2D8] rounded-xl p-5">
          <p className="text-xs text-[#5C7163]">Verified Paid Applications (₦5,000)</p>
          <p className="font-mono text-2xl font-semibold text-[#15803D] tabular-nums mt-1">
            {paidCount}
          </p>
        </div>
        <div className="bg-white border border-[#D4E2D8] rounded-xl p-5">
          <p className="text-xs text-[#5C7163]">Payment Receipts Awaiting Review</p>
          <p className="font-mono text-2xl font-semibold text-amber-800 tabular-nums mt-1">
            {pendingSubsCount}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-[#D4E2D8] rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-[#5C7163] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search reference code, student, or parent..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D4E2D8] text-sm"
          />
        </div>
        <select
          value={sectionFilter}
          onChange={(e) => setSectionFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#D4E2D8] text-sm bg-white"
        >
          <option value="All">All Sections</option>
          <option value="Nursery School">Nursery School</option>
          <option value="Primary School">Primary School</option>
          <option value="Secondary School">Secondary School</option>
        </select>
      </div>

      {/* Split Table + Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-[#D4E2D8] rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-sm text-[#5C7163]">Loading applications...</div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#5C7163]">
              No admission applications match your filter yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#EFF5F0] text-xs uppercase text-[#5C7163] border-b border-[#D4E2D8]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Reference</th>
                    <th className="px-4 py-3 font-semibold">Applicant</th>
                    <th className="px-4 py-3 font-semibold">Section</th>
                    <th className="px-4 py-3 font-semibold">Payment</th>
                    <th className="px-4 py-3 font-semibold">Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF5F0]">
                  {filtered.map((app) => {
                    const hasPendingReceipt = submissions.some(
                      (s) =>
                        s.applicationId === app.id &&
                        s.verificationState === 'pending_verification',
                    );
                    const isSelected = selectedApp?.id === app.id;
                    return (
                      <tr
                        key={app.id}
                        onClick={() => openApplication(app)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#EFF5F0]' : 'hover:bg-[#F8FAF8]'
                        }`}
                      >
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0B3B20]">
                          {app.referenceCode}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-[#0B3B20]">
                            {app.studentFirstName} {app.studentLastName}
                          </div>
                          <div className="text-xs text-[#5C7163]">{app.parentName}</div>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#33473A]">
                          <div>{app.section}</div>
                          <div className="text-[#5C7163]">{app.classApplyingFor}</div>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <span
                            className={`font-semibold ${
                              app.paymentStatus === 'paid'
                                ? 'text-[#15803D]'
                                : hasPendingReceipt
                                  ? 'text-amber-700'
                                  : 'text-[#5C7163]'
                            }`}
                          >
                            {app.paymentStatus === 'paid'
                              ? 'Paid'
                              : hasPendingReceipt
                                ? 'Receipt Submitted'
                                : 'Unpaid'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs capitalize text-[#33473A]">
                          {app.reviewStatus.replace('_', ' ')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-[#D4E2D8] rounded-xl p-6">
          {!selectedApp ? (
            <div className="text-center py-10 text-sm text-[#5C7163]">
              Select an application row to inspect student details, view uploaded documents, and verify payment.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-[#E5EFE8] pb-4">
                <div>
                  <p className="font-mono text-xs text-[#15803D] font-semibold">
                    {selectedApp.referenceCode}
                  </p>
                  <h2 className="font-serif text-xl font-semibold text-[#0B3B20]">
                    {selectedApp.studentFirstName} {selectedApp.studentMiddleName}{' '}
                    {selectedApp.studentLastName}
                  </h2>
                  <p className="text-xs text-[#5C7163]">
                    {selectedApp.section} &middot; {selectedApp.classApplyingFor} &middot;{' '}
                    {selectedApp.gender} &middot; DOB: {selectedApp.dateOfBirth}
                  </p>
                </div>
                {selectedApp.passportPhotoUrl && (
                  <img
                    src={selectedApp.passportPhotoUrl}
                    alt="Student passport"
                    className="w-16 h-16 rounded-lg object-cover border border-[#D4E2D8] shrink-0"
                  />
                )}
              </div>

              <div className="text-xs space-y-1.5 text-[#33473A]">
                <div>
                  <strong>Parent/Guardian:</strong> {selectedApp.parentName} (
                  {selectedApp.parentRelationship})
                </div>
                <div>
                  <strong>Phone &amp; Email:</strong> {selectedApp.parentPhone} &middot;{' '}
                  {selectedApp.parentEmail}
                </div>
                <div>
                  <strong>Address:</strong> {selectedApp.homeAddress}
                </div>
                <div>
                  <strong>State / Nationality:</strong> {selectedApp.stateOfOrigin},{' '}
                  {selectedApp.nationality}
                </div>
                {selectedApp.previousSchool && (
                  <div>
                    <strong>Previous School:</strong> {selectedApp.previousSchool}
                  </div>
                )}
                {selectedApp.medicalNotes && (
                  <div>
                    <strong>Medical Notes:</strong> {selectedApp.medicalNotes}
                  </div>
                )}
              </div>

              {/* Uploaded Documents */}
              <div className="border-t border-[#E5EFE8] pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5C7163] mb-2.5">
                  Uploaded Documents
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedApp.passportPhotoUrl && (
                    <a
                      href={selectedApp.passportPhotoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4E2D8] text-xs font-medium text-[#0B3B20] hover:bg-[#EFF5F0]"
                    >
                      <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Passport Photo</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                  {selectedApp.birthCertUrl && (
                    <a
                      href={selectedApp.birthCertUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4E2D8] text-xs font-medium text-[#0B3B20] hover:bg-[#EFF5F0]"
                    >
                      <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Birth Certificate</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                  {selectedApp.reportCardUrl && (
                    <a
                      href={selectedApp.reportCardUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4E2D8] text-xs font-medium text-[#0B3B20] hover:bg-[#EFF5F0]"
                    >
                      <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Report Card</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>

              {/* Linked Payment Submissions */}
              {submissions.filter((s) => s.applicationId === selectedApp.id).length > 0 && (
                <div className="border-t border-[#E5EFE8] pt-4 space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5C7163]">
                    Submitted Payment Evidence
                  </h3>
                  {submissions
                    .filter((s) => s.applicationId === selectedApp.id)
                    .map((sub) => (
                      <div
                        key={sub.id}
                        className="bg-[#F8FAF8] border border-[#D4E2D8] rounded-lg p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#0B3B20] uppercase">
                            {sub.paymentMethod.replace('_', ' ')}
                          </span>
                          <span className="font-mono">{sub.paymentReference}</span>
                        </div>
                        <div>Payer: {sub.payerName}</div>
                        {sub.receiptUrl && (
                          <a
                            href={sub.receiptUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[#15803D] font-semibold hover:underline"
                          >
                            <span>View Uploaded Receipt</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    ))}
                </div>
              )}

              {/* Update Controls */}
              <form
                onSubmit={handleSaveApplicationUpdate}
                className="border-t border-[#E5EFE8] pt-4 space-y-4"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
                      Payment Status
                    </label>
                    <select
                      value={editPaymentStatus}
                      onChange={(e) => setEditPaymentStatus(e.target.value as PaymentStatus)}
                      className="w-full px-3 py-2 rounded-lg border border-[#D4E2D8] text-xs bg-white"
                    >
                      <option value="unpaid">Unpaid</option>
                      <option value="pending_verification">Pending Verification</option>
                      <option value="paid">Paid (Verified)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
                      Review Stage
                    </label>
                    <select
                      value={editReviewStatus}
                      onChange={(e) => setEditReviewStatus(e.target.value as ReviewStatus)}
                      className="w-full px-3 py-2 rounded-lg border border-[#D4E2D8] text-xs bg-white"
                    >
                      <option value="submitted">Submitted</option>
                      <option value="under_review">Under Review</option>
                      <option value="interview_scheduled">Interview Scheduled</option>
                      <option value="admitted">Admitted</option>
                      <option value="waitlisted">Waitlisted</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
                    Public Status Note (visible to parent on Status Lookup)
                  </label>
                  <input
                    type="text"
                    maxLength={BLUEPRINT_LIMITS.statusNoteMax}
                    value={editStatusNote}
                    onChange={(e) => setEditStatusNote(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D4E2D8] text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
                    Internal Admin Notes
                  </label>
                  <textarea
                    rows={2}
                    maxLength={BLUEPRINT_LIMITS.adminNotesMax}
                    value={editAdminNotes}
                    onChange={(e) => setEditAdminNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D4E2D8] text-xs"
                  />
                </div>

                {saveMessage && (
                  <p className="text-xs text-[#15803D] bg-[#EFF5F0] rounded-lg px-3 py-2">
                    {saveMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#0B3B20] disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving Changes...' : 'Save Application Decision & Payment Status'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- 2. GALLERY MANAGER TAB ---------------- */
function GalleryAdminTab({ adminUid }: { adminUid: string }) {
  const { galleryPhotos, usingDemoGallery } = useSchool();
  const [uploadCategory, setUploadCategory] = useState<GalleryCategory>('Classroom Activities');
  const [uploadDate, setUploadDate] = useState(new Date().toISOString().slice(0, 10));
  const [uploadTitlePrefix, setUploadTitlePrefix] = useState('');
  const [uploadCaption, setUploadCaption] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [editingPhoto, setEditingPhoto] = useState<GalleryPhoto | null>(null);
  const [seeding, setSeeding] = useState(false);

  async function handleBatchUpload(e: React.FormEvent) {
    e.preventDefault();
    if (selectedFiles.length === 0) return;

    setUploading(true);
    setUploadStatus('');
    try {
      let count = 0;
      for (const file of selectedFiles) {
        const uploaded = await uploadSchoolFile(file, 'gallery');
        const cleanFileTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');
        const title = uploadTitlePrefix.trim()
          ? selectedFiles.length > 1
            ? `${uploadTitlePrefix.trim()} (${count + 1})`
            : uploadTitlePrefix.trim()
          : cleanFileTitle || `${uploadCategory} Photograph`;

        const caption =
          uploadCaption.trim() ||
          `${title} — ${uploadCategory} at Irugene Demonstration School.`;

        const photoId = `photo-${crypto.randomUUID()}`;
        await setDoc(doc(db, 'gallery_photos', photoId), {
          title: title.slice(0, BLUEPRINT_LIMITS.titleMax),
          caption: caption.slice(0, BLUEPRINT_LIMITS.captionMax),
          category: uploadCategory,
          imageUrl: uploaded.url,
          eventDate: uploadDate || new Date().toISOString().slice(0, 10),
          isDemo: false,
          createdBy: adminUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        count += 1;
      }
      setSelectedFiles([]);
      setUploadTitlePrefix('');
      setUploadCaption('');
      setUploadStatus(
        `${count} photograph${count > 1 ? 's' : ''} uploaded and published to ${uploadCategory}.`,
      );
    } catch (err) {
      setUploadStatus(err instanceof Error ? err.message : 'Batch upload failed.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingPhoto) return;
    try {
      await updateDoc(doc(db, 'gallery_photos', editingPhoto.id), {
        title: editingPhoto.title.trim().slice(0, BLUEPRINT_LIMITS.titleMax),
        caption: editingPhoto.caption.trim().slice(0, BLUEPRINT_LIMITS.captionMax),
        category: editingPhoto.category,
        eventDate: editingPhoto.eventDate,
        imageUrl: editingPhoto.imageUrl,
        isDemo: editingPhoto.isDemo,
        updatedAt: serverTimestamp(),
      });
      setEditingPhoto(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `gallery_photos/${editingPhoto.id}`);
    }
  }

  async function handleDeletePhoto(id: string) {
    try {
      await deleteDoc(doc(db, 'gallery_photos', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `gallery_photos/${id}`);
    }
  }

  async function handleImportDemoItems() {
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      for (const item of DEMO_GALLERY_ITEMS) {
        batch.set(doc(db, 'gallery_photos', item.id), {
          title: item.title,
          caption: item.caption,
          category: item.category,
          imageUrl: item.imageUrl,
          eventDate: item.eventDate,
          isDemo: true,
          createdBy: adminUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      setUploadStatus('Demonstration gallery imported into database for editing or replacement.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'gallery_photos');
    } finally {
      setSeeding(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Multi-Photo Upload Form */}
      <form
        onSubmit={handleBatchUpload}
        className="bg-white border border-[#D4E2D8] rounded-2xl p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5EFE8] pb-4">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#0B3B20]">
              Upload Gallery Photographs (Single or Multiple)
            </h2>
            <p className="text-xs text-[#5C7163] mt-0.5">
              Select one or multiple photos at once; they appear immediately in the public School Gallery category.
            </p>
          </div>
          {usingDemoGallery && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleImportDemoItems}
              className="px-4 py-2 rounded-lg border border-[#D4E2D8] text-xs font-semibold text-[#0B3B20] hover:bg-[#EFF5F0] cursor-pointer whitespace-nowrap"
            >
              {seeding ? 'Importing...' : 'Import Demo Gallery to Edit/Delete'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
              Gallery Category
            </label>
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value as GalleryCategory)}
              className="w-full px-3 py-2 rounded-lg border border-[#D4E2D8] text-sm bg-white"
            >
              {GALLERY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
              Event Date
            </label>
            <input
              type="date"
              value={uploadDate}
              onChange={(e) => setUploadDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#D4E2D8] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
              Title / Event Name
            </label>
            <input
              type="text"
              maxLength={BLUEPRINT_LIMITS.titleMax}
              placeholder="e.g. Inter-House Athletics Relay"
              value={uploadTitlePrefix}
              onChange={(e) => setUploadTitlePrefix(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#D4E2D8] text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
            Caption / Event Description
          </label>
          <textarea
            rows={2}
            maxLength={BLUEPRINT_LIMITS.captionMax}
            placeholder="Describe the school activity, pupils, or event..."
            value={uploadCaption}
            onChange={(e) => setUploadCaption(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#D4E2D8] text-sm"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D4E2D8] bg-[#F8FAF8] text-xs font-semibold text-[#0B3B20] hover:bg-[#EFF5F0] cursor-pointer">
            <ImagePlus className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
            <span>
              {selectedFiles.length > 0
                ? `${selectedFiles.length} photograph(s) selected`
                : 'Select One or Multiple Photos'}
            </span>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
            />
          </label>

          <button
            type="submit"
            disabled={uploading || selectedFiles.length === 0}
            className="px-6 py-2.5 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#0B3B20] disabled:opacity-50 cursor-pointer"
          >
            {uploading ? 'Uploading Photographs...' : 'Upload & Publish to Gallery'}
          </button>
        </div>

        {uploadStatus && (
          <p className="text-xs text-[#15803D] bg-[#EFF5F0] border border-[#15803D]/30 rounded-lg px-4 py-2.5">
            {uploadStatus}
          </p>
        )}
      </form>

      {/* Edit Modal */}
      {editingPhoto && (
        <form
          onSubmit={handleSaveEdit}
          className="bg-white border-2 border-[#15803D] rounded-2xl p-6 space-y-4"
        >
          <h3 className="font-serif text-lg font-semibold text-[#0B3B20]">
            Edit Photograph Details
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.titleMax}
              value={editingPhoto.title}
              onChange={(e) => setEditingPhoto({ ...editingPhoto, title: e.target.value })}
              className="px-3 py-2 rounded-lg border border-[#D4E2D8] text-sm"
            />
            <select
              value={editingPhoto.category}
              onChange={(e) =>
                setEditingPhoto({
                  ...editingPhoto,
                  category: e.target.value as GalleryCategory,
                })
              }
              className="px-3 py-2 rounded-lg border border-[#D4E2D8] text-sm bg-white"
            >
              {GALLERY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={editingPhoto.eventDate}
              onChange={(e) => setEditingPhoto({ ...editingPhoto, eventDate: e.target.value })}
              className="px-3 py-2 rounded-lg border border-[#D4E2D8] text-sm"
            />
          </div>
          <textarea
            rows={2}
            required
            maxLength={BLUEPRINT_LIMITS.captionMax}
            value={editingPhoto.caption}
            onChange={(e) => setEditingPhoto({ ...editingPhoto, caption: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#D4E2D8] text-sm"
          />
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#0B3B20] text-white text-xs font-semibold cursor-pointer"
            >
              Save Updates
            </button>
            <button
              type="button"
              onClick={() => setEditingPhoto(null)}
              className="px-4 py-2 rounded-lg border border-[#D4E2D8] text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Existing Photos Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {galleryPhotos.map((photo) => (
          <div
            key={photo.id}
            className="bg-white border border-[#D4E2D8] rounded-xl overflow-hidden flex flex-col"
          >
            <div className="aspect-[4/3] bg-[#EFF5F0]">
              <SafeImage
                src={photo.imageUrl}
                alt={photo.title}
                className="w-full h-full object-cover"
                objectPosition="center 20%"
              />
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <div className="text-xs text-[#5C7163] mb-1">
                {photo.category} &middot; {photo.eventDate}
              </div>
              <h3 className="font-serif text-base font-semibold text-[#0B3B20] mb-1">
                {photo.title}
              </h3>
              <p className="text-xs text-[#33473A] line-clamp-2 mb-4 flex-1">
                {photo.caption}
              </p>

              {usingDemoGallery ? (
                <p className="text-xs text-[#5C7163] italic">
                  Demo item — click &ldquo;Import Demo Gallery&rdquo; above to edit or delete.
                </p>
              ) : (
                <div className="flex items-center gap-2 pt-3 border-t border-[#EFF5F0]">
                  <button
                    type="button"
                    onClick={() => setEditingPhoto(photo)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#D4E2D8] text-xs font-semibold text-[#0B3B20] hover:bg-[#EFF5F0] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeletePhoto(photo.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- 3. NEWS & EVENTS TAB ---------------- */
function NewsAdminTab({ adminUid }: { adminUid: string }) {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<NewsCategory>('Announcement');
  const [eventDate, setEventDate] = useState(new Date().toISOString().slice(0, 10));
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [published, setPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const q = query(
      collection(db, 'news_events'),
      orderBy('eventDate', 'desc'),
      limit(50),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setArticles(
          snap.docs.map((d) => ({
            ...(d.data() as Omit<NewsArticle, 'id'>),
            id: d.id,
          })),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'news_events'),
    );
    return unsub;
  }, []);

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 3 || summary.trim().length < 10 || body.trim().length < 10) {
      setStatusMsg('Please provide a title, summary (10+ chars), and article body.');
      return;
    }

    setSaving(true);
    setStatusMsg('');
    const articleId = `news-${crypto.randomUUID()}`;
    try {
      await setDoc(doc(db, 'news_events', articleId), {
        title: title.trim().slice(0, BLUEPRINT_LIMITS.newsTitleMax),
        summary: summary.trim().slice(0, BLUEPRINT_LIMITS.newsSummaryMax),
        body: body.trim().slice(0, BLUEPRINT_LIMITS.newsBodyMax),
        category,
        eventDate,
        coverImageUrl,
        published,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTitle('');
      setSummary('');
      setBody('');
      setCoverImageUrl('');
      setStatusMsg('Announcement saved and synchronized.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `news_events/${articleId}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleImportDemoNews() {
    const batch = writeBatch(db);
    for (const item of DEMO_NEWS_ITEMS) {
      batch.set(doc(db, 'news_events', item.id), {
        title: item.title,
        summary: item.summary,
        body: item.body,
        category: item.category,
        eventDate: item.eventDate,
        coverImageUrl: item.coverImageUrl,
        published: true,
        createdBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    setStatusMsg('Demonstration news items imported into database.');
  }

  async function handleTogglePublish(item: NewsArticle) {
    await updateDoc(doc(db, 'news_events', item.id), {
      published: !item.published,
      updatedAt: serverTimestamp(),
    });
  }

  async function handleDeleteArticle(id: string) {
    await deleteDoc(doc(db, 'news_events', id));
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handlePublish}
        className="bg-white border border-[#D4E2D8] rounded-2xl p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5EFE8] pb-4">
          <h2 className="font-serif text-xl font-semibold text-[#0B3B20]">
            Publish News or Upcoming Event
          </h2>
          {articles.length === 0 && (
            <button
              type="button"
              onClick={() => void handleImportDemoNews()}
              className="px-4 py-2 rounded-lg border border-[#D4E2D8] text-xs font-semibold text-[#0B3B20] hover:bg-[#EFF5F0] cursor-pointer"
            >
              Import Demo News Articles
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
              Headline <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={BLUEPRINT_LIMITS.newsTitleMax}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#D4E2D8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as NewsCategory)}
              className="w-full px-3 py-2 rounded-lg border border-[#D4E2D8] text-sm bg-white"
            >
              {NEWS_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
              Event / Publication Date
            </label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#D4E2D8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
              Optional Cover Photograph
            </label>
            <div className="flex items-center gap-3">
              <label className="px-3.5 py-2 rounded-lg border border-[#D4E2D8] text-xs font-semibold text-[#0B3B20] hover:bg-[#EFF5F0] cursor-pointer">
                {uploadingCover ? 'Uploading...' : coverImageUrl ? 'Cover Uploaded' : 'Upload Cover'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploadingCover(true);
                    try {
                      const up = await uploadSchoolFile(file, 'news_cover');
                      setCoverImageUrl(up.url);
                    } finally {
                      setUploadingCover(false);
                    }
                  }}
                />
              </label>
              <label className="inline-flex items-center gap-2 text-xs text-[#33473A]">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                />
                <span>Publish immediately</span>
              </label>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
            Short Summary <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            required
            maxLength={BLUEPRINT_LIMITS.newsSummaryMax}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#D4E2D8] text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
            Full Article / Notice Body <span className="text-red-600">*</span>
          </label>
          <textarea
            rows={4}
            required
            maxLength={BLUEPRINT_LIMITS.newsBodyMax}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#D4E2D8] text-sm"
          />
        </div>

        {statusMsg && (
          <p className="text-xs text-[#15803D] bg-[#EFF5F0] rounded-lg px-3 py-2">
            {statusMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={saving || uploadingCover}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#0B3B20] disabled:opacity-50 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{saving ? 'Publishing...' : 'Publish Announcement'}</span>
        </button>
      </form>

      <div className="bg-white border border-[#D4E2D8] rounded-2xl divide-y divide-[#EFF5F0]">
        {articles.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5C7163]">
            No custom announcements in database yet. Publish one above or import the demonstration items.
          </div>
        ) : (
          articles.map((item) => (
            <div
              key={item.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="text-xs text-[#5C7163] mb-1">
                  {item.category} &middot; {item.eventDate} &middot;{' '}
                  <span className={item.published ? 'text-[#15803D] font-semibold' : 'text-amber-700'}>
                    {item.published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#0B3B20]">{item.title}</h3>
                <p className="text-xs text-[#33473A] mt-1">{item.summary}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleTogglePublish(item)}
                  className="px-3 py-1.5 rounded-lg border border-[#D4E2D8] text-xs font-semibold text-[#0B3B20] hover:bg-[#EFF5F0] cursor-pointer"
                >
                  {item.published ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => void handleDeleteArticle(item.id)}
                  className="px-3 py-1.5 rounded-lg border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------------- 4. INQUIRIES / MESSAGES TAB ---------------- */
function MessagesAdminTab() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  useEffect(() => {
    const q = query(
      collection(db, 'contact_messages'),
      orderBy('createdAt', 'desc'),
      limit(60),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setMessages(
          snap.docs.map((d) => ({
            ...(d.data() as Omit<ContactMessage, 'id'>),
            id: d.id,
          })),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'contact_messages'),
    );
    return unsub;
  }, []);

  return (
    <div className="bg-white border border-[#D4E2D8] rounded-2xl divide-y divide-[#EFF5F0]">
      {messages.length === 0 ? (
        <div className="p-10 text-center text-sm text-[#5C7163]">
          No Contact Us inquiries received yet.
        </div>
      ) : (
        messages.map((msg) => (
          <div key={msg.id} className="p-6 flex flex-col sm:flex-row justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs text-[#5C7163]">
                From <strong>{msg.senderName}</strong> ({msg.senderEmail}
                {msg.senderPhone ? ` · ${msg.senderPhone}` : ''}) &middot;{' '}
                <span className="uppercase font-semibold text-[#15803D]">{msg.status}</span>
              </div>
              <h3 className="font-serif text-lg font-semibold text-[#0B3B20]">{msg.subject}</h3>
              <p className="text-sm text-[#33473A] leading-relaxed">{msg.message}</p>
            </div>
            <div className="flex items-start gap-2 shrink-0">
              {msg.status !== 'resolved' && (
                <button
                  type="button"
                  onClick={() =>
                    void updateDoc(doc(db, 'contact_messages', msg.id), {
                      status: 'resolved',
                    })
                  }
                  className="px-3 py-1.5 rounded-lg border border-[#D4E2D8] text-xs font-semibold text-[#0B3B20] hover:bg-[#EFF5F0] cursor-pointer"
                >
                  Mark Resolved
                </button>
              )}
              <button
                type="button"
                onClick={() => void deleteDoc(doc(db, 'contact_messages', msg.id))}
                className="px-3 py-1.5 rounded-lg border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

/* ---------------- 5. SCHOOL INFORMATION & SETTINGS TAB ---------------- */
function SettingsAdminTab({ adminUid }: { adminUid: string }) {
  const { settings } = useSchool();
  const [form, setForm] = useState<SchoolSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await setDoc(doc(db, 'school_settings', 'main'), {
        schoolName: form.schoolName.trim().slice(0, BLUEPRINT_LIMITS.schoolNameMax),
        motto: form.motto.trim().slice(0, BLUEPRINT_LIMITS.mottoMax),
        address: form.address.trim().slice(0, BLUEPRINT_LIMITS.addressMax),
        phone: form.phone.trim().slice(0, BLUEPRINT_LIMITS.phoneMax),
        email: form.email.trim().slice(0, BLUEPRINT_LIMITS.emailMax),
        admissionsEmail: form.admissionsEmail.trim().slice(0, BLUEPRINT_LIMITS.emailMax),
        officeHours: form.officeHours.trim().slice(0, 120),
        admissionFeeNgn: Number(form.admissionFeeNgn) || 5000,
        academicSession: form.academicSession.trim().slice(0, 40),
        bankName: form.bankName.trim().slice(0, 100),
        accountName: form.accountName.trim().slice(0, 120),
        accountNumber: form.accountNumber.trim().slice(0, 30),
        updatedBy: adminUid,
        updatedAt: serverTimestamp(),
      });
      setSaved(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'school_settings/main');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="bg-white border border-[#D4E2D8] rounded-2xl p-6 sm:p-8 max-w-4xl space-y-6"
    >
      <div className="border-b border-[#E5EFE8] pb-4 flex items-center gap-3">
        <ShieldCheck className="w-5 h-5 text-[#15803D]" aria-hidden="true" />
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#0B3B20]">
            School Information, Contact &amp; Bursary Settings
          </h2>
          <p className="text-xs text-[#5C7163]">
            Changes saved here synchronize immediately across the public header, footer, admissions portal, and contact page.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
            Official School Name
          </label>
          <input
            type="text"
            required
            maxLength={BLUEPRINT_LIMITS.schoolNameMax}
            value={form.schoolName}
            onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-[#D4E2D8] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
            School Motto
          </label>
          <input
            type="text"
            required
            maxLength={BLUEPRINT_LIMITS.mottoMax}
            value={form.motto}
            onChange={(e) => setForm({ ...form, motto: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-[#D4E2D8] text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
            Campus Address
          </label>
          <input
            type="text"
            required
            maxLength={BLUEPRINT_LIMITS.addressMax}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-[#D4E2D8] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
            Official Telephone
          </label>
          <input
            type="text"
            required
            maxLength={BLUEPRINT_LIMITS.phoneMax}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-[#D4E2D8] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
            Official School Email
          </label>
          <input
            type="text"
            required
            maxLength={BLUEPRINT_LIMITS.emailMax}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-[#D4E2D8] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
            Admissions Office Email
          </label>
          <input
            type="text"
            required
            maxLength={BLUEPRINT_LIMITS.emailMax}
            value={form.admissionsEmail}
            onChange={(e) => setForm({ ...form, admissionsEmail: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-[#D4E2D8] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
            Office Hours
          </label>
          <input
            type="text"
            required
            maxLength={120}
            value={form.officeHours}
            onChange={(e) => setForm({ ...form, officeHours: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-[#D4E2D8] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
            Active Academic Session
          </label>
          <input
            type="text"
            required
            maxLength={40}
            value={form.academicSession}
            onChange={(e) => setForm({ ...form, academicSession: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-[#D4E2D8] text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
            Admission Fee (₦)
          </label>
          <input
            type="number"
            required
            min={0}
            max={1000000}
            value={form.admissionFeeNgn}
            onChange={(e) =>
              setForm({ ...form, admissionFeeNgn: Number(e.target.value) })
            }
            className="w-full px-3 py-2.5 rounded-lg border border-[#D4E2D8] text-sm font-mono tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
            Designated Bank Name
          </label>
          <input
            type="text"
            required
            maxLength={100}
            value={form.bankName}
            onChange={(e) => setForm({ ...form, bankName: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-[#D4E2D8] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
            Bank Account Name
          </label>
          <input
            type="text"
            required
            maxLength={120}
            value={form.accountName}
            onChange={(e) => setForm({ ...form, accountName: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-[#D4E2D8] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
            Bank Account Number
          </label>
          <input
            type="text"
            required
            maxLength={30}
            value={form.accountNumber}
            onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-[#D4E2D8] text-sm font-mono"
          />
        </div>
      </div>

      {saved && (
        <div className="flex items-center gap-2 text-xs text-[#15803D] bg-[#EFF5F0] border border-[#15803D]/30 rounded-lg px-4 py-3">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>School details updated and synchronized across the website.</span>
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="px-6 py-3 rounded-lg bg-[#0B3B20] text-white text-sm font-semibold hover:bg-[#15803D] disabled:opacity-50 cursor-pointer"
      >
        {saving ? 'Saving Details...' : 'Save School Information'}
      </button>
    </form>
  );
}
