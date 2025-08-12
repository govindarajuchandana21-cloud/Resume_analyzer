import Link from 'next/link';

export default function Home() {
  return (
    <main className="space-y-6">
      <h1 className="text-3xl font-bold">Resume Analyzer & Interview Preparation</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link className="p-4 rounded-lg bg-white shadow hover:shadow-md" href="/auth">Auth</Link>
        <Link className="p-4 rounded-lg bg-white shadow hover:shadow-md" href="/resume">Resume Analyzer</Link>
        <Link className="p-4 rounded-lg bg-white shadow hover:shadow-md" href="/aptitude">Aptitude</Link>
        <Link className="p-4 rounded-lg bg-white shadow hover:shadow-md" href="/technical">Technical</Link>
        <Link className="p-4 rounded-lg bg-white shadow hover:shadow-md" href="/communication">Communication</Link>
        <Link className="p-4 rounded-lg bg-white shadow hover:shadow-md" href="/hr">HR Round</Link>
        <Link className="p-4 rounded-lg bg-white shadow hover:shadow-md" href="/dashboard">Dashboard</Link>
        <Link className="p-4 rounded-lg bg-white shadow hover:shadow-md" href="/admin">Admin</Link>
      </div>
    </main>
  );
}
