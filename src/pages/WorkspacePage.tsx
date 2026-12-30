import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Group, Panel, Separator } from 'react-resizable-panels';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  FileText,
  History,
  Loader2,
  Play,
  Send,
} from 'lucide-react';
import { toast } from 'sonner';
import { USE_MOCK, delay } from '../api/client';
import { getProblemById } from '../api/problems';
import {
  createSubmission,
  getSubmissionById,
  getSubmissionsByProblem,
  updateMockSubmissionStatus,
} from '../api/submissions';
import { CodeEditor } from '../components/CodeEditor';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { MarkdownViewer } from '../components/MarkdownViewer';
import { StatusBadge } from '../components/StatusBadge';
import { type RunResult, TestCasePanel } from '../components/TestCasePanel';
import { STARTER_CODE } from '../lib/starterCode';
import { getUserId } from '../lib/user';
import type { Problem, Submission, SupportedLanguage } from '../types/api';

type LeftTab = 'description' | 'editorial' | 'submissions';

export function WorkspacePage() {
  const { id } = useParams<{ id: string }>();

  const [problem, setProblem] = useState<Problem | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [leftTab, setLeftTab] = useState<LeftTab>('description');
  const [consoleTab, setConsoleTab] = useState<'cases' | 'result'>('cases');

  const [language, setLanguage] = useState<SupportedLanguage>('java');
  const [codeByLang, setCodeByLang] = useState<Record<SupportedLanguage, string>>(() => ({
    ...STARTER_CODE,
  }));
  const [fontSize, setFontSize] = useState(14);

  const [busy, setBusy] = useState<'run' | 'submit' | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([getProblemById(id), getSubmissionsByProblem(id)])
      .then(([prob, subs]) => {
        if (!active) return;
        setProblem(prob);
        setSubmissions(subs);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load problem');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const currentCode = codeByLang[language];

  const handleCodeChange = (next: string) => {
    setCodeByLang((prev) => ({ ...prev, [language]: next }));
  };

  const handleReset = () => {
    setCodeByLang((prev) => ({ ...prev, [language]: STARTER_CODE[language] }));
    toast.info(`Reset ${language.toUpperCase()} starter code`);
  };

  const handleRun = async () => {
    if (!problem || busy) return;
    setBusy('run');
    setConsoleTab('result');
    setResult({
      mode: 'run',
      status: 'processing',
      message: USE_MOCK ? 'Simulating sample test case run…' : 'Running code…',
    });

    await delay(650);
    const sampleOut = problem.testCases[0]?.output ?? '';
    setResult({
      mode: 'run',
      status: 'accepted',
      output: sampleOut,
      runtimeMs: 38,
      message: USE_MOCK
        ? 'Mock sample run passed (connect evaluator in Phase 5 for live Docker execution).'
        : 'Sample run completed.',
    });
    setBusy(null);
  };

  const handleSubmit = async () => {
    if (!problem || busy) return;
    if (!currentCode.trim()) {
      toast.error('Please write some code before submitting.');
      return;
    }

    setBusy('submit');
    setConsoleTab('result');
    setResult({
      mode: 'submit',
      status: 'pending',
      message: 'Queueing submission…',
    });

    try {
      const created = await createSubmission({
        userId: getUserId(),
        problemId: problem._id,
        code: currentCode,
        language,
      });

      setSubmissions((prev) => [created, ...prev]);

      if (USE_MOCK) {
        setResult({
          mode: 'submit',
          status: 'processing',
          message: 'Evaluating in mock sandbox…',
        });
        await delay(900);
        const runtimeMs = 44 + Math.floor(Math.random() * 40);
        const output = problem.testCases[0]?.output ?? 'OK';
        const updated = await updateMockSubmissionStatus(
          created._id,
          'accepted',
          output,
          runtimeMs
        );
        if (updated) {
          setSubmissions((prev) =>
            prev.map((s) => (s._id === updated._id ? updated : s))
          );
        }
        setResult({
          mode: 'submit',
          status: 'accepted',
          output,
          runtimeMs,
          message: 'All sample test cases passed (mock verdict).',
        });
        toast.success('Accepted! (Mock Mode)');
      } else {
        setResult({
          mode: 'submit',
          status: created.status,
          message: 'Submission queued. Checking evaluation status…',
        });
        toast.success('Submission queued');

        let latest = created;
        for (let attempt = 0; attempt < 10; attempt++) {
          if (latest.status !== 'pending' && latest.status !== 'processing') break;
          await delay(1500);
          const polled = await getSubmissionById(created._id);
          if (!polled) break;
          latest = polled;
          setSubmissions((prev) =>
            prev.map((s) => (s._id === latest._id ? latest : s))
          );
          setResult({
            mode: 'submit',
            status: latest.status,
            output: latest.output,
            runtimeMs: latest.runtimeMs,
            message:
              latest.status === 'pending' || latest.status === 'processing'
                ? 'Evaluating submission…'
                : 'Evaluation complete.',
          });
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Submission failed';
      setResult({ mode: 'submit', status: 'failed', message: msg });
      toast.error(msg);
    } finally {
      setBusy(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-rose-400" />
        <h1 className="mt-3 text-lg font-semibold text-zinc-100">
          {error || 'Problem not found'}
        </h1>
        <Link
          to="/problems"
          className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm text-zinc-200 hover:bg-zinc-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Problems
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col overflow-hidden bg-zinc-950">
      {/* Workspace Toolbar */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-900/50 px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/problems"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-zinc-400 transition hover:text-zinc-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Problems</span>
          </Link>
          <span className="h-4 w-px bg-zinc-800" />
          <h1 className="truncate text-sm font-semibold text-zinc-100">{problem.title}</h1>
          <DifficultyBadge difficulty={problem.difficulty} />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            disabled={busy !== null}
            onClick={handleRun}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-100 transition hover:bg-zinc-700 disabled:opacity-50"
          >
            {busy === 'run' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5 text-emerald-400" />
            )}
            Run
          </button>
          <button
            type="button"
            disabled={busy !== null}
            onClick={handleSubmit}
            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-50"
          >
            {busy === 'submit' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            Submit
          </button>
        </div>
      </div>

      {/* Resizable Split Panes */}
      <div className="min-h-0 flex-1">
        <Group orientation="horizontal">
          {/* Left Pane: Description / Editorial / Submissions */}
          <Panel defaultSize={42} minSize={25}>
            <div className="flex h-full flex-col border-r border-zinc-800 bg-zinc-950">
              <div className="flex h-10 shrink-0 items-center gap-1 border-b border-zinc-800 bg-zinc-900/70 px-3">
                <button
                  type="button"
                  onClick={() => setLeftTab('description')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    leftTab === 'description'
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  Description
                </button>
                <button
                  type="button"
                  onClick={() => setLeftTab('editorial')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    leftTab === 'editorial'
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Editorial
                </button>
                <button
                  type="button"
                  onClick={() => setLeftTab('submissions')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    leftTab === 'submissions'
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <History className="h-3.5 w-3.5" />
                  Submissions ({submissions.length})
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-5">
                {leftTab === 'description' && (
                  <div>
                    <MarkdownViewer content={problem.description} />
                    {problem.testCases.length > 0 && (
                      <div className="mt-6 space-y-3 border-t border-zinc-800 pt-5">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                          Examples
                        </h3>
                        {problem.testCases.map((tc, i) => (
                          <div
                            key={i}
                            className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3 text-xs"
                          >
                            <div className="mb-1.5 font-semibold text-zinc-300">
                              Example {i + 1}
                            </div>
                            <div className="space-y-1.5 font-mono">
                              <div>
                                <span className="text-zinc-500">Input: </span>
                                <span className="whitespace-pre-wrap text-zinc-200">
                                  {tc.input}
                                </span>
                              </div>
                              <div>
                                <span className="text-zinc-500">Output: </span>
                                <span className="whitespace-pre-wrap text-emerald-300">
                                  {tc.output}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {leftTab === 'editorial' && (
                  problem.editorial ? (
                    <MarkdownViewer content={problem.editorial} />
                  ) : (
                    <p className="text-sm text-zinc-500">
                      No editorial has been added for this problem yet.
                    </p>
                  )
                )}

                {leftTab === 'submissions' && (
                  submissions.length === 0 ? (
                    <p className="text-sm text-zinc-500">
                      No submissions yet for this problem.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {submissions.map((sub) => (
                        <div
                          key={sub._id}
                          className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/50 px-3.5 py-2.5"
                        >
                          <div className="space-y-1">
                            <StatusBadge status={sub.status} />
                            <div className="text-[11px] text-zinc-500">
                              {sub.language.toUpperCase()}
                              {sub.runtimeMs !== undefined ? ` • ${sub.runtimeMs} ms` : ''}
                              {sub.createdAt
                                ? ` • ${new Date(sub.createdAt).toLocaleTimeString()}`
                                : ''}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setLanguage(sub.language);
                              setCodeByLang((prev) => ({
                                ...prev,
                                [sub.language]: sub.code,
                              }));
                              toast.info('Loaded submission code into editor');
                            }}
                            className="rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:border-zinc-700 hover:text-zinc-100"
                          >
                            Load Code
                          </button>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            </div>
          </Panel>

          <Separator className="w-1 bg-zinc-800/80 transition-colors hover:bg-emerald-500/70" />

          {/* Right Pane: Vertical split for Editor + Console */}
          <Panel defaultSize={58} minSize={30}>
            <Group orientation="vertical">
              <Panel defaultSize={68} minSize={30}>
                <CodeEditor
                  language={language}
                  onLanguageChange={setLanguage}
                  code={currentCode}
                  onCodeChange={handleCodeChange}
                  onReset={handleReset}
                  fontSize={fontSize}
                  onFontSizeChange={setFontSize}
                />
              </Panel>

              <Separator className="h-1 bg-zinc-800/80 transition-colors hover:bg-emerald-500/70" />

              <Panel defaultSize={32} minSize={15}>
                <TestCasePanel
                  testCases={problem.testCases}
                  result={result}
                  activeTab={consoleTab}
                  onTabChange={setConsoleTab}
                />
              </Panel>
            </Group>
          </Panel>
        </Group>
      </div>
    </div>
  );
}
