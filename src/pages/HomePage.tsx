import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Code2, Cpu, FileText, Terminal } from 'lucide-react';
import { getProblems } from '../api/problems';
import type { Problem } from '../types/api';

const FEATURES = [
  {
    icon: Code2,
    title: 'Focused IDE Workspace',
    description:
      'Split-pane Monaco editor with syntax highlighting, starter templates, and resizable test console.',
  },
  {
    icon: Cpu,
    title: 'Isolated Docker Judge',
    description:
      'Built for AlgoForge’s BullMQ + Docker evaluator with Java active and Python, C++, JS ready.',
  },
  {
    icon: FileText,
    title: 'Markdown Statements & Editorials',
    description:
      'Cleanly formatted problem descriptions, constraints, sample test cases, and step-by-step editorials.',
  },
];

export function HomePage() {
  const [problems, setProblems] = useState<Problem[]>([]);

  useEffect(() => {
    getProblems()
      .then(setProblems)
      .catch(() => setProblems([]));
  }, []);

  const easyCount = problems.filter((p) => p.difficulty === 'easy').length;
  const mediumCount = problems.filter((p) => p.difficulty === 'medium').length;
  const hardCount = problems.filter((p) => p.difficulty === 'hard').length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <section className="mx-auto max-w-3xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          <Terminal className="h-3.5 w-3.5" />
          Practice algorithms in a distraction-free workspace
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-zinc-100 sm:text-5xl">
          Forge sharper problem-solving skills with{' '}
          <span className="text-emerald-400">AlgoForge</span>
        </h1>

        <p className="mt-5 text-base leading-relaxed text-zinc-400 sm:text-lg">
          Browse curated coding problems, write solutions in a real Monaco editor, test against
          sample cases, and track verdicts seamlessly.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/problems"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
          >
            Browse Problems
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/admin/problems"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800"
          >
            Manage Problems
          </Link>
        </div>
      </section>

      <section className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Total Problems" value={problems.length} accent="text-zinc-100" />
        <StatCard label="Easy" value={easyCount} accent="text-emerald-400" />
        <StatCard label="Medium" value={mediumCount} accent="text-amber-400" />
        <StatCard label="Hard" value={hardCount} accent="text-rose-400" />
      </section>

      <section className="mt-16 grid gap-5 sm:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 transition hover:border-zinc-700"
          >
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="text-base font-semibold text-zinc-100">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">{description}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-5 py-4 text-center">
      <div className={`text-2xl font-bold tabular-nums ${accent}`}>{value}</div>
      <div className="mt-1 text-xs font-medium text-zinc-400">{label}</div>
    </div>
  );
}
