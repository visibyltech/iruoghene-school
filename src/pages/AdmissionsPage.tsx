import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  FileCheck2,
  FileText,
  Landmark,
  Search,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { doc, getDoc, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore';
import { useSchool } from '../context/SchoolContext';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import { uploadSchoolFile } from '../lib/upload';
import { PageHead } from '../components/PageHead';
import {
  BLUEPRINT_LIMITS,
  CLASS_OPTIONS_BY_SECTION,
  SCHOOL_SECTIONS,
  type AdmissionStatusRecord,
  type SchoolSection,
} from '../types/school';

const DRAFT_STORAGE_KEY = 'ids_admission_form_draft_v1';

interface AdmissionFormDraft {
  section: SchoolSection;
  classApplyingFor: string;
  studentFirstName: string;
  studentLastName: string;
  studentMiddleName: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female';
  nationality: string;
  stateOfOrigin: string;
  previousSchool: string;
  medicalNotes: string;
  parentName: string;
  parentRelationship: string;
  parentEmail: string;
  parentPhone: string;
  homeAddress: string;
  passportPhotoUrl: string;
  birthCertUrl: string;
  reportCardUrl: string;
}

const INITIAL_DRAFT: AdmissionFormDraft = {
  section: 'Nursery School',
  classApplyingFor: CLASS_OPTIONS_BY_SECTION['Nursery School'][1],
  studentFirstName: '',
  studentLastName: '',
  studentMiddleName: '',
  dateOfBirth: '',
  gender: 'Female',
  nationality: 'Nigerian',
  stateOfOrigin: '',
  previousSchool: '',
  medicalNotes: '',
  parentName: '',
  parentRelationship: 'Mother',
  parentEmail: '',
  parentPhone: '',
  homeAddress: '',
  passportPhotoUrl: '',
  birthCertUrl: '',
  reportCardUrl: '',
};

interface VerifiedPaystackReceipt {
  referenceCode: string;
  paystackReference: string;
  amountNgn: number;
  currency: string;
  paidAt: string;
  channel: string;
  gatewayResponse: string;
}

function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < bytes.length; i += 1) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `IDS-${year}-${suffix}`;
}

function formatStatusLabel(status: string): string {
  switch (status) {
    case 'submitted':
      return 'Submitted';
    case 'under_review':
      return 'Under Review';
    case 'interview_scheduled':
      return 'Assessment / Interview Scheduled';
    case 'admitted':
      return 'Admission Offered';
    case 'waitlisted':
      return 'Waitlisted';
    case 'unpaid':
      return 'Unpaid (₦5,000 Fee Due)';
    case 'pending_verification':
      return 'Pending Payment Verification';
    case 'paid':
      return 'Paid & Verified (₦5,000)';
    default:
      return status;
  }
}

export function AdmissionsPage() {
  const { settings, user } = useSchool();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = searchParams.get('tab') === 'status' ? 'status' : 'apply';
  const sectionParam = searchParams.get('section') as SchoolSection | null;
  const refParam = searchParams.get('ref') || '';
  const paystackRefParam = searchParams.get('paystackRef') || searchParams.get('trxref') || '';

  const [form, setForm] = useState<AdmissionFormDraft>(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<AdmissionFormDraft>;
        return { ...INITIAL_DRAFT, ...parsed };
      }
    } catch {
      // Ignore invalid storage
    }
    return INITIAL_DRAFT;
  });

  // Sync section query param if provided
  useEffect(() => {
    if (sectionParam && SCHOOL_SECTIONS.includes(sectionParam)) {
      setForm((prev) => ({
        ...prev,
        section: sectionParam,
        classApplyingFor: CLASS_OPTIONS_BY_SECTION[sectionParam].includes(prev.classApplyingFor)
          ? prev.classApplyingFor
          : CLASS_OPTIONS_BY_SECTION[sectionParam][0],
      }));
    }
  }, [sectionParam]);

  // Persist draft in sessionStorage so Back/Forward & refresh preserve form entries
  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(form));
    } catch {
      // Ignore storage quota issues
    }
  }, [form]);

  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [submittedApp, setSubmittedApp] = useState<{
    applicationId: string;
    referenceCode: string;
    parentEmail: string;
    studentName: string;
  } | null>(null);

  const [copiedRef, setCopiedRef] = useState(false);

  // Payment state
  const [paystackConfigured, setPaystackConfigured] = useState<boolean | null>(null);
  const [paystackMessage, setPaystackMessage] = useState('');
  const [paystackLoading, setPaystackLoading] = useState(false);
  const [paystackVerifyInput, setPaystackVerifyInput] = useState(paystackRefParam);
  const [verifiedReceipt, setVerifiedReceipt] = useState<VerifiedPaystackReceipt | null>(null);

  // Bank transfer evidence state
  const [transferPayerName, setTransferPayerName] = useState('');
  const [transferRef, setTransferRef] = useState('');
  const [transferReceiptUrl, setTransferReceiptUrl] = useState('');
  const [transferSubmitting, setTransferSubmitting] = useState(false);
  const [transferSuccess, setTransferSuccess] = useState('');
  const [transferError, setTransferError] = useState('');

  // Status lookup state
  const [lookupRef, setLookupRef] = useState(refParam);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<AdmissionStatusRecord | null>(null);

  useEffect(() => {
    fetch('/api/payments/config')
      .then((r) => r.json())
      .then((d: { configured?: boolean }) => setPaystackConfigured(Boolean(d.configured)))
      .catch(() => setPaystackConfigured(false));
  }, []);

  async function performStatusLookup(targetRef: string) {
    const cleanRef = targetRef.trim().toUpperCase();
    if (!BLUEPRINT_LIMITS.referenceRegex.test(cleanRef)) {
      setLookupError('Enter a valid Application Reference Number (e.g. IDS-2026-AB12CD).');
      setLookupResult(null);
      return;
    }

    setLookupLoading(true);
    setLookupError('');
    try {
      const snap = await getDoc(doc(db, 'admission_status', cleanRef));
      if (!snap.exists()) {
        setLookupResult(null);
        setLookupError('No application was found with that Reference Number.');
      } else {
        setLookupResult(snap.data() as AdmissionStatusRecord);
        const verifiedRes = await fetch(`/api/payments/verified/${encodeURIComponent(cleanRef)}`);
        if (verifiedRes.ok) {
          const verifiedData = (await verifiedRes.json()) as {
            verified?: boolean;
            receipt?: VerifiedPaystackReceipt;
          };
          if (verifiedData.verified && verifiedData.receipt) {
            setVerifiedReceipt(verifiedData.receipt);
          } else {
            setVerifiedReceipt(null);
          }
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `admission_status/${cleanRef}`);
    } finally {
      setLookupLoading(false);
    }
  }

  // Auto-lookup if ref query param is present
  useEffect(() => {
    if (activeTab === 'status' && refParam) {
      setLookupRef(refParam);
      void performStatusLookup(refParam);
    }
  }, [activeTab, refParam]);

  // Auto-verify Paystack callback if paystackRef is present in URL
  useEffect(() => {
    if (paystackRefParam && refParam) {
      setPaystackVerifyInput(paystackRefParam);
      void handleVerifyPaystack(paystackRefParam, refParam, '');
    }
  }, [paystackRefParam, refParam]);

  function handleTabChange(nextTab: 'apply' | 'status') {
    const next = new URLSearchParams(searchParams);
    if (nextTab === 'status') {
      next.set('tab', 'status');
    } else {
      next.delete('tab');
    }
    setSearchParams(next);
  }

  function handleSectionChange(nextSection: SchoolSection) {
    setForm((prev) => ({
      ...prev,
      section: nextSection,
      classApplyingFor: CLASS_OPTIONS_BY_SECTION[nextSection][0],
    }));
  }

  async function handleDocUpload(
    field: 'passportPhotoUrl' | 'birthCertUrl' | 'reportCardUrl' | 'transferReceipt',
    file: File | undefined,
  ) {
    if (!file) return;
    setUploadingField(field);
    setFormError('');
    setTransferError('');
    try {
      const uploaded = await uploadSchoolFile(file, 'admission_doc');
      if (field === 'transferReceipt') {
        setTransferReceiptUrl(uploaded.url);
      } else {
        setForm((prev) => ({ ...prev, [field]: uploaded.url }));
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Document upload failed.';
      if (field === 'transferReceipt') {
        setTransferError(msg);
      } else {
        setFormError(msg);
      }
    } finally {
      setUploadingField(null);
    }
  }

  function validateForm(): string | null {
    if (!form.studentFirstName.trim() || form.studentFirstName.trim().length > BLUEPRINT_LIMITS.nameMax) {
      return 'Please enter the student’s first name.';
    }
    if (!form.studentLastName.trim() || form.studentLastName.trim().length > BLUEPRINT_LIMITS.nameMax) {
      return 'Please enter the student’s surname.';
    }
    if (!form.dateOfBirth) {
      return 'Please provide the student’s date of birth.';
    }
    if (!form.stateOfOrigin.trim()) {
      return 'Please enter the student’s state of origin.';
    }
    if (!form.parentName.trim()) {
      return 'Please enter the parent or guardian full name.';
    }
    if (!form.parentEmail.trim() || !form.parentEmail.includes('@')) {
      return 'Please enter a valid parent or guardian email address.';
    }
    if (!form.parentPhone.trim() || form.parentPhone.trim().length < 6) {
      return 'Please enter a valid parent or guardian phone number.';
    }
    if (!form.homeAddress.trim() || form.homeAddress.trim().length < 5) {
      return 'Please enter the family home address.';
    }
    if (!form.passportPhotoUrl) {
      return 'Please upload the student’s passport photograph before submitting.';
    }
    if (!form.birthCertUrl) {
      return 'Please upload the student’s birth certificate or age declaration.';
    }
    return null;
  }

  async function handleSubmitApplication(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    const validationError = validateForm();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSubmitting(true);
    const applicationId = `app-${crypto.randomUUID()}`;
    const referenceCode = generateReferenceCode();
    const firstInitial = form.studentFirstName.trim().charAt(0).toUpperCase();
    const lastInitial = form.studentLastName.trim().charAt(0).toUpperCase();
    const studentInitials = `${firstInitial}. ${lastInitial}.`;

    try {
      const batch = writeBatch(db);
      const appRef = doc(db, 'admissions', applicationId);
      const statusRef = doc(db, 'admission_status', referenceCode);

      batch.set(appRef, {
        referenceCode,
        section: form.section,
        classApplyingFor: form.classApplyingFor,
        academicSession: settings.academicSession,
        studentFirstName: form.studentFirstName.trim().slice(0, 80),
        studentLastName: form.studentLastName.trim().slice(0, 80),
        studentMiddleName: form.studentMiddleName.trim().slice(0, 80),
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        nationality: form.nationality.trim().slice(0, 60),
        stateOfOrigin: form.stateOfOrigin.trim().slice(0, 60),
        previousSchool: form.previousSchool.trim().slice(0, 160),
        medicalNotes: form.medicalNotes.trim().slice(0, 500),
        parentName: form.parentName.trim().slice(0, 120),
        parentRelationship: form.parentRelationship.trim().slice(0, 40),
        parentEmail: form.parentEmail.trim().slice(0, 120),
        parentPhone: form.parentPhone.trim().slice(0, 40),
        homeAddress: form.homeAddress.trim().slice(0, 300),
        passportPhotoUrl: form.passportPhotoUrl,
        birthCertUrl: form.birthCertUrl,
        reportCardUrl: form.reportCardUrl,
        feeAmountNgn: 5000,
        paymentStatus: 'unpaid',
        paymentMethod: 'none',
        paymentReference: '',
        paymentReceiptUrl: '',
        reviewStatus: 'submitted',
        adminNotes: '',
        applicantUid: user?.uid || '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(statusRef, {
        referenceCode,
        applicationId,
        section: form.section,
        classApplyingFor: form.classApplyingFor,
        academicSession: settings.academicSession,
        studentInitials,
        feeAmountNgn: 5000,
        paymentStatus: 'unpaid',
        reviewStatus: 'submitted',
        statusNote: 'Application received. Complete the ₦5,000 admission fee payment for verification.',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();

      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      setSubmittedApp({
        applicationId,
        referenceCode,
        parentEmail: form.parentEmail.trim(),
        studentName: `${form.studentFirstName.trim()} ${form.studentLastName.trim()}`,
      });
      setTransferPayerName(form.parentName.trim());
      setLookupRef(referenceCode);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setFormError(
        'Could not submit application. Please verify all fields and try again.',
      );
      handleFirestoreError(err, OperationType.WRITE, `admissions/${applicationId}`);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStartPaystack(
    targetRefCode: string,
    targetAppId: string,
    email: string,
    studentName: string,
  ) {
    setPaystackLoading(true);
    setPaystackMessage('');
    try {
      const res = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId: targetAppId,
          referenceCode: targetRefCode,
          email,
          studentName,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        configured?: boolean;
        authorizationUrl?: string;
        paystackReference?: string;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.authorizationUrl) {
        setPaystackMessage(
          data.error ||
            'Paystack gateway could not initialize. Please submit a bank transfer receipt below.',
        );
        return;
      }

      if (data.paystackReference) {
        setPaystackVerifyInput(data.paystackReference);
      }
      window.location.assign(data.authorizationUrl);
    } catch {
      setPaystackMessage('Network error connecting to payment gateway.');
    } finally {
      setPaystackLoading(false);
    }
  }

  async function handleVerifyPaystack(
    paystackRef: string,
    appRefCode: string,
    appId: string,
  ) {
    if (!paystackRef.trim()) {
      setPaystackMessage('Enter the Paystack transaction reference to verify.');
      return;
    }
    setPaystackLoading(true);
    setPaystackMessage('');
    try {
      const res = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paystackReference: paystackRef.trim(),
          referenceCode: appRefCode,
          applicationId: appId,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        verified?: boolean;
        receipt?: VerifiedPaystackReceipt;
        error?: string;
      };
      if (!res.ok || !data.verified || !data.receipt) {
        setPaystackMessage(
          data.error || 'Transaction could not be verified as paid on Paystack.',
        );
        return;
      }
      setVerifiedReceipt(data.receipt);
      setPaystackMessage('Paystack payment verified! Receipt recorded for Bursar confirmation.');

      // Record verified reference in payment_submissions for Bursar sync
      if (appId) {
        const subId = `pay-${crypto.randomUUID()}`;
        await setDoc(doc(db, 'payment_submissions', subId), {
          referenceCode: appRefCode,
          applicationId: appId,
          paymentMethod: 'paystack',
          paymentReference: data.receipt.paystackReference,
          amountNgn: 5000,
          receiptUrl: '',
          payerName: data.receipt.paystackReference,
          verificationState: 'pending_verification',
          createdAt: serverTimestamp(),
        });
      }
    } catch {
      setPaystackMessage('Unable to verify Paystack transaction at this moment.');
    } finally {
      setPaystackLoading(false);
    }
  }

  async function handleSubmitBankTransfer(
    e: React.FormEvent,
    targetRefCode: string,
    targetAppId: string,
  ) {
    e.preventDefault();
    setTransferError('');
    setTransferSuccess('');

    if (!transferPayerName.trim() || transferPayerName.trim().length < 2) {
      setTransferError('Please enter the account holder / payer name.');
      return;
    }
    if (!transferRef.trim() || transferRef.trim().length < 3) {
      setTransferError('Please enter the bank transfer reference or teller number.');
      return;
    }
    if (!transferReceiptUrl) {
      setTransferError('Please upload your bank transfer receipt or teller image/PDF.');
      return;
    }

    setTransferSubmitting(true);
    const subId = `pay-${crypto.randomUUID()}`;
    try {
      await setDoc(doc(db, 'payment_submissions', subId), {
        referenceCode: targetRefCode,
        applicationId: targetAppId,
        paymentMethod: 'bank_transfer',
        paymentReference: transferRef.trim().slice(0, 120),
        amountNgn: 5000,
        receiptUrl: transferReceiptUrl,
        payerName: transferPayerName.trim().slice(0, 120),
        verificationState: 'pending_verification',
        createdAt: serverTimestamp(),
      });
      setTransferSuccess(
        'Transfer evidence submitted! Our school Bursar will verify your ₦5,000 payment and update your application status.',
      );
      setTransferRef('');
      setTransferReceiptUrl('');
    } catch (err) {
      setTransferError('Could not submit payment evidence. Please verify fields and retry.');
      handleFirestoreError(err, OperationType.CREATE, `payment_submissions/${subId}`);
    } finally {
      setTransferSubmitting(false);
    }
  }

  const classOptions = CLASS_OPTIONS_BY_SECTION[form.section];

  return (
    <div>
      <PageHead
        title="Admissions"
        description={`Apply online for Nursery, Primary, or Secondary admission at ${settings.schoolName}. Application fee: ₦5,000.`}
      />

      {/* Header */}
      <section className="bg-[#0B3B20] text-white py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#A7F3D0] font-semibold mb-2">
              {settings.academicSession} Admissions Portal
            </p>
            <h1 className="font-serif text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.1]">
              Online Admission Application
            </h1>
            <p className="text-sm sm:text-base text-white/85 mt-3 max-w-2xl">
              Complete your child&apos;s application for Nursery, Primary, or Secondary school, upload required documents, and receive an instant tracking Reference Number.
            </p>
          </div>
          <div className="bg-white/10 border border-white/20 rounded-xl px-5 py-4 shrink-0">
            <div className="text-xs uppercase tracking-widest text-[#A7F3D0]">
              Application Processing Fee
            </div>
            <div className="font-mono text-2xl font-semibold text-white tabular-nums mt-1">
              &#8358;{settings.admissionFeeNgn.toLocaleString('en-NG')}.00
            </div>
            <div className="text-xs text-white/75 mt-0.5">Verified before marking paid</div>
          </div>
        </div>
      </section>

      {/* Mode Switcher Tabs */}
      <div className="bg-white border-b border-[#D4E2D8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleTabChange('apply')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'apply'
                ? 'bg-[#0B3B20] text-white'
                : 'text-[#33473A] hover:bg-[#EFF5F0]'
            }`}
          >
            New Admission Form
          </button>
          <button
            type="button"
            onClick={() => handleTabChange('status')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'status'
                ? 'bg-[#0B3B20] text-white'
                : 'text-[#33473A] hover:bg-[#EFF5F0]'
            }`}
          >
            Check Application Status
          </button>
        </div>
      </div>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {activeTab === 'status' ? (
          <div className="space-y-8">
            <div className="bg-white border border-[#D4E2D8] rounded-2xl p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-2">
                Track Your Application Status
              </h2>
              <p className="text-sm text-[#33473A] mb-6">
                Enter the Application Reference Number generated when you submitted your form (e.g. <span className="font-mono">IDS-2026-AB12CD</span>).
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const next = new URLSearchParams(searchParams);
                  next.set('tab', 'status');
                  next.set('ref', lookupRef.trim().toUpperCase());
                  setSearchParams(next);
                  void performStatusLookup(lookupRef);
                }}
                className="flex flex-col sm:flex-row gap-3"
              >
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[#5C7163] absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={lookupRef}
                    onChange={(e) => setLookupRef(e.target.value.toUpperCase())}
                    placeholder="IDS-2026-XXXXXX"
                    aria-label="Application Reference Number"
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-[#D4E2D8] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={lookupLoading}
                  className="px-6 py-3 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#0B3B20] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {lookupLoading ? 'Checking...' : 'Check Status'}
                </button>
              </form>

              {lookupError && (
                <div
                  role="alert"
                  className="mt-4 flex items-center gap-2.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{lookupError}</span>
                </div>
              )}
            </div>

            {lookupResult && (
              <div className="space-y-6">
                <div className="bg-white border border-[#D4E2D8] rounded-2xl p-6 sm:p-8">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5EFE8]">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-[#5C7163]">
                        Application Reference
                      </p>
                      <h3 className="font-mono text-2xl font-semibold text-[#0B3B20] mt-1">
                        {lookupResult.referenceCode}
                      </h3>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-xs text-[#5C7163]">Academic Session</p>
                      <p className="font-mono text-sm font-semibold text-[#0B3B20] tabular-nums">
                        {lookupResult.academicSession}
                      </p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-6">
                    <div>
                      <dt className="text-xs text-[#5C7163] mb-1">Applicant Initials</dt>
                      <dd className="text-base font-semibold text-[#0B3B20]">
                        {lookupResult.studentInitials}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#5C7163] mb-1">Section &amp; Class</dt>
                      <dd className="text-base font-semibold text-[#0B3B20]">
                        {lookupResult.section} &middot; {lookupResult.classApplyingFor}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#5C7163] mb-1">Admission Review Status</dt>
                      <dd className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B3B20]">
                        <Clock className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                        <span>{formatStatusLabel(lookupResult.reviewStatus)}</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#5C7163] mb-1">Application Fee</dt>
                      <dd className="font-mono text-base font-semibold text-[#0B3B20] tabular-nums">
                        &#8358;{lookupResult.feeAmountNgn.toLocaleString('en-NG')}.00
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-[#5C7163] mb-1">Fee Payment Status</dt>
                      <dd className="inline-flex items-center gap-2 text-sm font-semibold">
                        {lookupResult.paymentStatus === 'paid' || verifiedReceipt ? (
                          <span className="inline-flex items-center gap-1.5 text-[#15803D]">
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            <span>
                              {verifiedReceipt && lookupResult.paymentStatus !== 'paid'
                                ? `Paystack Verified (${verifiedReceipt.paystackReference}) — Awaiting Bursar Final Sync`
                                : formatStatusLabel(lookupResult.paymentStatus)}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-amber-800">
                            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                            <span>{formatStatusLabel(lookupResult.paymentStatus)}</span>
                          </span>
                        )}
                      </dd>
                    </div>
                  </dl>

                  {lookupResult.statusNote && (
                    <div className="bg-[#EFF5F0] border border-[#D4E2D8] rounded-xl p-4 text-sm text-[#33473A]">
                      <strong className="text-[#0B3B20]">Admissions Office Note: </strong>
                      {lookupResult.statusNote}
                    </div>
                  )}
                </div>

                {lookupResult.paymentStatus !== 'paid' && !verifiedReceipt && (
                  <PaymentPanel
                    referenceCode={lookupResult.referenceCode}
                    applicationId={lookupResult.applicationId}
                    defaultEmail=""
                    studentName={lookupResult.studentInitials}
                    settings={settings}
                    paystackConfigured={paystackConfigured}
                    paystackLoading={paystackLoading}
                    paystackMessage={paystackMessage}
                    paystackVerifyInput={paystackVerifyInput}
                    setPaystackVerifyInput={setPaystackVerifyInput}
                    onStartPaystack={(email) =>
                      handleStartPaystack(
                        lookupResult.referenceCode,
                        lookupResult.applicationId,
                        email,
                        lookupResult.studentInitials,
                      )
                    }
                    onVerifyPaystack={() =>
                      handleVerifyPaystack(
                        paystackVerifyInput,
                        lookupResult.referenceCode,
                        lookupResult.applicationId,
                      )
                    }
                    transferPayerName={transferPayerName}
                    setTransferPayerName={setTransferPayerName}
                    transferRef={transferRef}
                    setTransferRef={setTransferRef}
                    transferReceiptUrl={transferReceiptUrl}
                    uploadingReceipt={uploadingField === 'transferReceipt'}
                    onUploadReceipt={(f) => handleDocUpload('transferReceipt', f)}
                    transferSubmitting={transferSubmitting}
                    transferSuccess={transferSuccess}
                    transferError={transferError}
                    onSubmitTransfer={(e) =>
                      handleSubmitBankTransfer(
                        e,
                        lookupResult.referenceCode,
                        lookupResult.applicationId,
                      )
                    }
                  />
                )}
              </div>
            )}
          </div>
        ) : submittedApp ? (
          <div className="space-y-8">
            <div className="bg-white border border-[#D4E2D8] rounded-2xl p-6 sm:p-8">
              <div className="flex items-start gap-3 text-[#15803D] mb-4">
                <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#0B3B20]">
                    Application Submitted Successfully
                  </h2>
                  <p className="text-sm text-[#33473A] mt-1">
                    Application for <strong>{submittedApp.studentName}</strong> has been recorded. Save your Reference Number below to pay the &#8358;5,000 fee and track status.
                  </p>
                </div>
              </div>

              <div className="bg-[#EFF5F0] border border-[#D4E2D8] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 my-6">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#5C7163]">
                    Official Application Reference Number
                  </p>
                  <p className="font-mono text-2xl font-bold text-[#0B3B20] mt-1">
                    {submittedApp.referenceCode}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(submittedApp.referenceCode);
                      setCopiedRef(true);
                      setTimeout(() => setCopiedRef(false), 2000);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D4E2D8] bg-white text-sm font-medium text-[#0B3B20] hover:bg-[#F8FAF8] cursor-pointer"
                  >
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>{copiedRef ? 'Copied' : 'Copy Reference'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = new URLSearchParams(searchParams);
                      next.set('tab', 'status');
                      next.set('ref', submittedApp.referenceCode);
                      setSearchParams(next);
                    }}
                    className="px-4 py-2 rounded-lg bg-[#0B3B20] text-white text-sm font-semibold hover:bg-[#15803D] cursor-pointer"
                  >
                    View Status Page
                  </button>
                </div>
              </div>
            </div>

            <PaymentPanel
              referenceCode={submittedApp.referenceCode}
              applicationId={submittedApp.applicationId}
              defaultEmail={submittedApp.parentEmail}
              studentName={submittedApp.studentName}
              settings={settings}
              paystackConfigured={paystackConfigured}
              paystackLoading={paystackLoading}
              paystackMessage={paystackMessage}
              paystackVerifyInput={paystackVerifyInput}
              setPaystackVerifyInput={setPaystackVerifyInput}
              onStartPaystack={(email) =>
                handleStartPaystack(
                  submittedApp.referenceCode,
                  submittedApp.applicationId,
                  email,
                  submittedApp.studentName,
                )
              }
              onVerifyPaystack={() =>
                handleVerifyPaystack(
                  paystackVerifyInput,
                  submittedApp.referenceCode,
                  submittedApp.applicationId,
                )
              }
              transferPayerName={transferPayerName}
              setTransferPayerName={setTransferPayerName}
              transferRef={transferRef}
              setTransferRef={setTransferRef}
              transferReceiptUrl={transferReceiptUrl}
              uploadingReceipt={uploadingField === 'transferReceipt'}
              onUploadReceipt={(f) => handleDocUpload('transferReceipt', f)}
              transferSubmitting={transferSubmitting}
              transferSuccess={transferSuccess}
              transferError={transferError}
              onSubmitTransfer={(e) =>
                handleSubmitBankTransfer(
                  e,
                  submittedApp.referenceCode,
                  submittedApp.applicationId,
                )
              }
            />

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setSubmittedApp(null);
                  setForm(INITIAL_DRAFT);
                }}
                className="text-sm font-semibold text-[#15803D] hover:underline cursor-pointer"
              >
                Submit Another Child&apos;s Application
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitApplication} className="space-y-8" noValidate>
            {/* 1. Section Selection */}
            <div className="bg-white border border-[#D4E2D8] rounded-2xl p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-2">
                01. Select School Section &amp; Class
              </h2>
              <p className="text-sm text-[#5C7163] mb-6">
                Choose the section your child is applying to enter for the {settings.academicSession} session.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                {SCHOOL_SECTIONS.map((sec) => {
                  const active = form.section === sec;
                  return (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => handleSectionChange(sec)}
                      className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0B3B20] text-white border-[#0B3B20]'
                          : 'bg-[#F8FAF8] text-[#0B3B20] border-[#D4E2D8] hover:border-[#15803D]'
                      }`}
                    >
                      <div className="font-serif text-lg font-semibold">{sec}</div>
                      <div className={`text-xs mt-1 ${active ? 'text-[#A7F3D0]' : 'text-[#5C7163]'}`}>
                        {CLASS_OPTIONS_BY_SECTION[sec].join(' · ')}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="max-w-sm">
                <label
                  htmlFor="classApplyingFor"
                  className="block text-sm font-semibold text-[#0B3B20] mb-1.5"
                >
                  Target Class <span className="text-red-600">*</span>
                </label>
                <select
                  id="classApplyingFor"
                  value={form.classApplyingFor}
                  onChange={(e) => setForm({ ...form, classApplyingFor: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                >
                  {classOptions.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 2. Student Information */}
            <div className="bg-white border border-[#D4E2D8] rounded-2xl p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-6">
                02. Student Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    First Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.nameMax}
                    value={form.studentFirstName}
                    onChange={(e) => setForm({ ...form, studentFirstName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    Middle Name
                  </label>
                  <input
                    type="text"
                    maxLength={BLUEPRINT_LIMITS.nameMax}
                    value={form.studentMiddleName}
                    onChange={(e) => setForm({ ...form, studentMiddleName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    Surname <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.nameMax}
                    value={form.studentLastName}
                    onChange={(e) => setForm({ ...form, studentLastName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    Date of Birth <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={form.dateOfBirth}
                    onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    Gender <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) =>
                      setForm({ ...form, gender: e.target.value as 'Male' | 'Female' })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    Nationality <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={form.nationality}
                    onChange={(e) => setForm({ ...form, nationality: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    State of Origin <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    placeholder="e.g. Delta State"
                    value={form.stateOfOrigin}
                    onChange={(e) => setForm({ ...form, stateOfOrigin: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    Previous School Attended (if any)
                  </label>
                  <input
                    type="text"
                    maxLength={160}
                    value={form.previousSchool}
                    onChange={(e) => setForm({ ...form, previousSchool: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    Medical / Allergy Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={BLUEPRINT_LIMITS.medicalMax}
                    placeholder="Any allergies, dietary needs, or health conditions the school nurse should know."
                    value={form.medicalNotes}
                    onChange={(e) => setForm({ ...form, medicalNotes: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
              </div>
            </div>

            {/* 3. Parent / Guardian Information */}
            <div className="bg-white border border-[#D4E2D8] rounded-2xl p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-6">
                03. Parent / Guardian Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    Parent / Guardian Full Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.parentNameMax}
                    value={form.parentName}
                    onChange={(e) => setForm({ ...form, parentName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    Relationship to Student <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={form.parentRelationship}
                    onChange={(e) => setForm({ ...form, parentRelationship: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  >
                    <option value="Mother">Mother</option>
                    <option value="Father">Father</option>
                    <option value="Guardian">Guardian</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    Email Address <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={BLUEPRINT_LIMITS.emailMax}
                    value={form.parentEmail}
                    onChange={(e) => setForm({ ...form, parentEmail: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    Phone Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={40}
                    value={form.parentPhone}
                    onChange={(e) => setForm({ ...form, parentPhone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-[#0B3B20] mb-1.5">
                    Residential Address <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.addressMax}
                    value={form.homeAddress}
                    onChange={(e) => setForm({ ...form, homeAddress: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4E2D8] text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
              </div>
            </div>

            {/* 4. Documents Upload */}
            <div className="bg-white border border-[#D4E2D8] rounded-2xl p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-[#0B3B20] mb-2">
                04. Photographs &amp; Supporting Documents
              </h2>
              <p className="text-sm text-[#5C7163] mb-6">
                Accepted formats: JPEG, PNG, WebP (images) or PDF (certificates/reports), up to 5 MB each.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <DocumentUploadField
                  label="Student Passport Photograph"
                  required
                  accept="image/jpeg,image/png,image/webp"
                  value={form.passportPhotoUrl}
                  uploading={uploadingField === 'passportPhotoUrl'}
                  onSelect={(f) => handleDocUpload('passportPhotoUrl', f)}
                  isImage
                />
                <DocumentUploadField
                  label="Birth Certificate / Age Declaration"
                  required
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  value={form.birthCertUrl}
                  uploading={uploadingField === 'birthCertUrl'}
                  onSelect={(f) => handleDocUpload('birthCertUrl', f)}
                />
                <DocumentUploadField
                  label="Last Report Card / Transfer Cert"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  value={form.reportCardUrl}
                  uploading={uploadingField === 'reportCardUrl'}
                  onSelect={(f) => handleDocUpload('reportCardUrl', f)}
                />
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-center gap-2.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-5 py-4"
              >
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <div className="bg-[#EFF5F0] border border-[#D4E2D8] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#0B3B20]">
                  Application Fee: <span className="font-mono tabular-nums">&#8358;5,000.00</span>
                </p>
                <p className="text-xs text-[#5C7163] mt-0.5">
                  Payment instructions and verification options appear immediately after submitting.
                </p>
              </div>
              <button
                type="submit"
                disabled={submitting || uploadingField !== null}
                className="px-7 py-3.5 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#0B3B20] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                {submitting ? 'Submitting Application...' : 'Submit Application & Get Reference'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

function DocumentUploadField({
  label,
  required,
  accept,
  value,
  uploading,
  onSelect,
  isImage,
}: {
  label: string;
  required?: boolean;
  accept: string;
  value: string;
  uploading: boolean;
  onSelect: (file: File | undefined) => void;
  isImage?: boolean;
}) {
  return (
    <div className="border border-[#D4E2D8] rounded-xl p-4 bg-[#F8FAF8] flex flex-col justify-between">
      <div>
        <p className="text-sm font-semibold text-[#0B3B20] mb-1">
          {label} {required && <span className="text-red-600">*</span>}
        </p>
        {value ? (
          <div className="my-3">
            {isImage || !value.endsWith('.pdf') ? (
              <img
                src={value}
                alt={label}
                className="w-full h-32 object-cover rounded-lg border border-[#D4E2D8] bg-white"
              />
            ) : (
              <div className="flex items-center gap-2 text-xs text-[#15803D] bg-white border border-[#D4E2D8] rounded-lg p-3">
                <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">PDF Document Uploaded</span>
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-[#5C7163] my-3">No file uploaded yet.</p>
        )}
      </div>

      <label className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-[#D4E2D8] bg-white text-xs font-semibold text-[#0B3B20] hover:bg-[#EFF5F0] transition-colors cursor-pointer">
        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{uploading ? 'Uploading...' : value ? 'Replace File' : 'Choose File'}</span>
        <input
          type="file"
          accept={accept}
          className="sr-only"
          disabled={uploading}
          onChange={(e) => onSelect(e.target.files?.[0])}
        />
      </label>
    </div>
  );
}

function PaymentPanel({
  referenceCode,
  defaultEmail,
  settings,
  paystackConfigured,
  paystackLoading,
  paystackMessage,
  paystackVerifyInput,
  setPaystackVerifyInput,
  onStartPaystack,
  onVerifyPaystack,
  transferPayerName,
  setTransferPayerName,
  transferRef,
  setTransferRef,
  transferReceiptUrl,
  uploadingReceipt,
  onUploadReceipt,
  transferSubmitting,
  transferSuccess,
  transferError,
  onSubmitTransfer,
}: {
  referenceCode: string;
  applicationId: string;
  defaultEmail: string;
  studentName: string;
  settings: ReturnType<typeof useSchool>['settings'];
  paystackConfigured: boolean | null;
  paystackLoading: boolean;
  paystackMessage: string;
  paystackVerifyInput: string;
  setPaystackVerifyInput: (val: string) => void;
  onStartPaystack: (email: string) => void;
  onVerifyPaystack: () => void;
  transferPayerName: string;
  setTransferPayerName: (val: string) => void;
  transferRef: string;
  setTransferRef: (val: string) => void;
  transferReceiptUrl: string;
  uploadingReceipt: boolean;
  onUploadReceipt: (file: File | undefined) => void;
  transferSubmitting: boolean;
  transferSuccess: string;
  transferError: string;
  onSubmitTransfer: (e: React.FormEvent) => void;
}) {
  const [gatewayEmail, setGatewayEmail] = useState(defaultEmail);

  return (
    <div className="bg-white border border-[#D4E2D8] rounded-2xl p-6 sm:p-8 space-y-8">
      <div className="border-b border-[#E5EFE8] pb-4">
        <h3 className="font-serif text-2xl font-semibold text-[#0B3B20]">
          ₦5,000 Admission Fee Payment &amp; Verification
        </h3>
        <p className="text-sm text-[#33473A] mt-1">
          Applications are marked paid only after server-side gateway verification or Bursar verification of your transfer receipt.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Option A: Paystack Online Gateway */}
        <div className="border border-[#D4E2D8] rounded-xl p-6 bg-[#F8FAF8] flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 text-[#0B3B20] font-serif text-lg font-semibold mb-2">
              <CreditCard className="w-5 h-5 text-[#15803D]" aria-hidden="true" />
              <span>Pay Online via Paystack (₦5,000)</span>
            </div>
            <p className="text-xs text-[#33473A] leading-relaxed mb-4">
              {paystackConfigured === false
                ? 'Live Paystack checkout requires PAYSTACK_SECRET_KEY in the server environment. Payment is never simulated without gateway verification.'
                : 'Pay securely by card, USSD, or instant bank transfer via Paystack and verify your transaction automatically.'}
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
                  Receipt Email Address
                </label>
                <input
                  type="email"
                  value={gatewayEmail}
                  onChange={(e) => setGatewayEmail(e.target.value)}
                  placeholder="parent@example.com"
                  className="w-full px-3 py-2 rounded-lg border border-[#D4E2D8] bg-white text-sm"
                />
              </div>

              <button
                type="button"
                disabled={paystackLoading || !gatewayEmail.includes('@')}
                onClick={() => onStartPaystack(gatewayEmail)}
                className="w-full py-2.5 px-4 rounded-lg bg-[#0B3B20] text-white text-sm font-semibold hover:bg-[#15803D] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {paystackLoading ? 'Connecting to Paystack...' : 'Initialize ₦5,000 Paystack Checkout'}
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[#D4E2D8] space-y-2">
            <label className="block text-xs font-semibold text-[#0B3B20]">
              Already completed Paystack checkout? Verify Reference:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={paystackVerifyInput}
                onChange={(e) => setPaystackVerifyInput(e.target.value)}
                placeholder="IDS-PAY-..."
                className="flex-1 px-3 py-2 rounded-lg border border-[#D4E2D8] bg-white font-mono text-xs"
              />
              <button
                type="button"
                disabled={paystackLoading}
                onClick={onVerifyPaystack}
                className="px-4 py-2 rounded-lg border border-[#15803D] text-[#15803D] text-xs font-semibold hover:bg-[#EFF5F0] cursor-pointer whitespace-nowrap"
              >
                Verify
              </button>
            </div>
            {paystackMessage && (
              <p className="text-xs text-[#33473A] bg-white border border-[#D4E2D8] rounded-lg p-2.5">
                {paystackMessage}
              </p>
            )}
          </div>
        </div>

        {/* Option B: Bank Transfer & Bursar Verification */}
        <form
          onSubmit={onSubmitTransfer}
          className="border border-[#D4E2D8] rounded-xl p-6 bg-[#F8FAF8] space-y-4"
        >
          <div>
            <div className="flex items-center gap-2 text-[#0B3B20] font-serif text-lg font-semibold mb-2">
              <Landmark className="w-5 h-5 text-[#15803D]" aria-hidden="true" />
              <span>Bank Transfer &amp; Receipt Upload</span>
            </div>
            <div className="bg-white border border-[#D4E2D8] rounded-lg p-3.5 text-xs space-y-1 text-[#33473A]">
              <div>
                <strong>Bank:</strong> {settings.bankName}
              </div>
              <div>
                <strong>Account Name:</strong> {settings.accountName}
              </div>
              <div>
                <strong>Account Number:</strong>{' '}
                <span className="font-mono font-semibold text-[#0B3B20]">
                  {settings.accountNumber}
                </span>
              </div>
              <div>
                <strong>Transfer Narration:</strong>{' '}
                <span className="font-mono">{referenceCode}</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
              Payer / Account Holder Name <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={transferPayerName}
              onChange={(e) => setTransferPayerName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#D4E2D8] bg-white text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
              Bank Transfer Reference / Teller No. <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={transferRef}
              onChange={(e) => setTransferRef(e.target.value)}
              placeholder="e.g. NIP-20261216-9932"
              className="w-full px-3 py-2 rounded-lg border border-[#D4E2D8] bg-white font-mono text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B3B20] mb-1">
              Upload Transfer Receipt (Image or PDF) <span className="text-red-600">*</span>
            </label>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#D4E2D8] bg-white text-xs font-semibold text-[#0B3B20] hover:bg-[#EFF5F0] cursor-pointer">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{uploadingReceipt ? 'Uploading...' : 'Select Receipt File'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  className="sr-only"
                  disabled={uploadingReceipt}
                  onChange={(e) => onUploadReceipt(e.target.files?.[0])}
                />
              </label>
              {transferReceiptUrl && (
                <span className="inline-flex items-center gap-1 text-xs text-[#15803D] font-medium">
                  <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                  Receipt Attached
                </span>
              )}
            </div>
          </div>

          {transferError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
              {transferError}
            </p>
          )}
          {transferSuccess && (
            <p className="text-xs text-[#15803D] bg-[#EFF5F0] border border-[#15803D]/30 rounded-lg p-2.5">
              {transferSuccess}
            </p>
          )}

          <button
            type="submit"
            disabled={transferSubmitting || uploadingReceipt}
            className="w-full py-2.5 px-4 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#0B3B20] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {transferSubmitting ? 'Submitting Receipt...' : 'Submit Payment Evidence for Verification'}
          </button>
        </form>
      </div>
    </div>
  );
}
