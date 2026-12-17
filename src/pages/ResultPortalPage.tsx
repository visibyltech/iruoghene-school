import { useState, type FormEvent } from 'react';
import { getDoc, doc } from 'firebase/firestore';
import { GraduationCap, Search, ShieldCheck, Printer, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { PageHead } from '../components/PageHead';

interface PublicResult {
  published: boolean;
  studentIdNumber: string;
  studentName: string;
  className: string;
  session: string;
  term: string;
  results: Array<{ session: string; term: string; subjects: Array<{ subject: string; ca1: number; ca2: number; exam: number; total: number; grade: string; remark: string }> }>;
}

const resultDocumentId = (studentId: string) => studentId.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '_');

export function ResultPortalPage() {
  const [studentId, setStudentId] = useState('');
  const [session, setSession] = useState('');
  const [term, setTerm] = useState('');
  const [result, setResult] = useState<PublicResult | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function checkResult(e: FormEvent) {
    e.preventDefault();
    setError('');
    setResult(null);
    setBusy(true);
    try {
      const snap = await getDoc(doc(db, 'public_results', resultDocumentId(studentId)));
      if (!snap.exists() || snap.data().published !== true) {
        setError('No published result was found for this Student ID. Please confirm your ID with the school office.');
        return;
      }
      const data = snap.data() as PublicResult;
      const matchingResults = (data.results || []).filter(row => (!session || row.session === session) && (!term || row.term === term));
      const selectedResult = matchingResults[matchingResults.length - 1];
      if (!selectedResult?.subjects?.length) {
        setError('There is no published result for the selected session and term yet.');
        return;
      }
      setResult({ ...data, results: [selectedResult] });
    } catch {
      setError('Unable to retrieve your result right now. Please check your internet connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="min-h-[70vh] bg-[#F5FAF6] py-10 sm:py-16">
    <PageHead title="Check Student Result" description="Secure access to published academic results at Iruoghene Demonstration School." />
    <div className="mx-auto max-w-3xl px-4 sm:px-6">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#176438] mb-6"><ArrowLeft className="h-4 w-4"/> Back to school website</Link>
      <div className="overflow-hidden rounded-3xl border border-[#D6E7DA] bg-white shadow-xl shadow-green-950/5">
        <div className="bg-gradient-to-br from-[#0B3B20] to-[#176438] p-7 sm:p-10 text-white">
          <div className="flex items-center gap-3"><span className="rounded-xl bg-white/10 p-3"><GraduationCap className="h-7 w-7"/></span><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-200">Student Services</p><h1 className="mt-1 font-serif text-2xl sm:text-3xl font-bold">Check Your Result</h1></div></div>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/80">Enter the unique Student Examination ID issued by the school to view results that have been reviewed and officially published.</p>
        </div>
        <div className="p-6 sm:p-8">
          <form onSubmit={checkResult} className="space-y-4">
            <label className="block text-sm font-semibold text-[#173B24]">Student Examination ID
              <input required value={studentId} onChange={e=>setStudentId(e.target.value)} placeholder="e.g. IDS/2026/0001" className="mt-2 w-full rounded-xl border border-[#CFE0D4] bg-[#FBFDFC] px-4 py-3.5 text-base font-mono tracking-wide outline-none focus:border-[#16803D] focus:ring-2 focus:ring-green-100"/>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-[#173B24]">Academic Session (optional)
                <input value={session} onChange={e=>setSession(e.target.value)} placeholder="e.g. 2026/2027" className="mt-2 w-full rounded-xl border border-[#CFE0D4] px-4 py-3 text-sm"/>
              </label>
              <label className="block text-sm font-semibold text-[#173B24]">Term (optional)
                <select value={term} onChange={e=>setTerm(e.target.value)} className="mt-2 w-full rounded-xl border border-[#CFE0D4] bg-white px-4 py-3 text-sm"><option value="">Latest published term</option><option>First Term</option><option>Second Term</option><option>Third Term</option></select>
              </label>
            </div>
            <button disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B5728] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#14743A] disabled:opacity-60"><Search className="h-4 w-4"/>{busy ? 'Checking result…' : 'View Published Result'}</button>
          </form>
          {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}
          {result && <section className="mt-7 rounded-2xl border border-[#CFE0D4] overflow-hidden">
            <div className="flex flex-wrap items-start justify-between gap-4 bg-[#EDF7F0] p-5"><div><p className="text-xs font-bold uppercase tracking-wide text-[#267044]">Official Published Report</p><h2 className="mt-1 text-xl font-bold text-[#0B3B20]">{result.studentName}</h2><p className="mt-1 text-sm text-[#4F6C58]">{result.studentIdNumber} · {result.className}</p></div><button onClick={()=>window.print()} className="inline-flex items-center gap-2 rounded-lg border border-[#B8D5C0] bg-white px-3 py-2 text-xs font-bold text-[#176438]"><Printer className="h-4 w-4"/> Print</button></div>
            <div className="p-5"><p className="mb-4 text-sm font-semibold text-[#173B24]">{result.results[0].session} · {result.results[0].term}</p><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b bg-[#F8FBF9] text-xs text-[#577260]"><tr><th className="p-3">Subject</th><th className="p-3 text-center">CA 1</th><th className="p-3 text-center">CA 2</th><th className="p-3 text-center">Exam</th><th className="p-3 text-center">Total</th><th className="p-3 text-center">Grade</th></tr></thead><tbody>{result.results[0].subjects.map((row,i)=><tr key={row.subject+i} className="border-b last:border-0"><td className="p-3 font-medium">{row.subject}</td><td className="p-3 text-center">{row.ca1}</td><td className="p-3 text-center">{row.ca2}</td><td className="p-3 text-center">{row.exam}</td><td className="p-3 text-center font-bold">{row.total}</td><td className="p-3 text-center font-bold text-[#176438]">{row.grade}</td></tr>)}</tbody></table></div><p className="mt-4 flex items-center gap-2 text-xs text-[#577260]"><ShieldCheck className="h-4 w-4"/> Only results approved and published by the school are displayed.</p></div>
          </section>}
        </div>
      </div>
    </div>
  </div>;
}
