import React from 'react';
import {
  BookOpen,
  Compass,
  Headphones,
  Layers,
  Mic,
  Play,
  RefreshCw,
  Volume2,
} from 'lucide-react';
import { useRetoma } from '../context/RetomaContext';
import { DailySessionRunner } from './DailySessionRunner';
import { VocabReviewView } from './VocabReviewView';
import { GrammarLabView } from './GrammarLabView';
import { ReadingStudioView } from './ReadingStudioView';
import { ListeningStudioView } from './ListeningStudioView';
import { FluencyStudioView } from './FluencyStudioView';
import { DiagnosticView } from './DiagnosticView';
import { RecoveryView } from './RecoveryView';
import { selectTriagedDueCards } from '../engine/fsrs';

export const PracticeHubView: React.FC = () => {
  const {
    practiceSubmode,
    setPracticeSubmode,
    vocabCards,
    curriculum,
    inactivityStatus,
  } = useRetoma();

  if (practiceSubmode === 'daily_session') return <DailySessionRunner />;
  if (practiceSubmode === 'vocab_review') return <VocabReviewView />;
  if (practiceSubmode === 'grammar_lab') return <GrammarLabView />;
  if (practiceSubmode === 'reading_studio') return <ReadingStudioView />;
  if (practiceSubmode === 'listening_studio') return <ListeningStudioView />;
  if (practiceSubmode === 'fluency_studio') return <FluencyStudioView />;
  if (practiceSubmode === 'diagnostic') return <DiagnosticView />;
  if (practiceSubmode === 'recovery') return <RecoveryView />;

  const triage = selectTriagedDueCards(vocabCards, 20);

  const modules = [
    {
      id: 'daily_session' as const,
      title: 'Adaptive Daily Session',
      badge: 'Interleaved',
      desc: 'Follow your personalized mix of capped FSRS reviews, error-targeted grammar, and contextual input.',
      icon: Play,
    },
    {
      id: 'vocab_review' as const,
      title: 'Vocabulary & FSRS',
      badge: `${triage.totalDue} due`,
      desc: 'Practice across 4 distinct knowledge facets: recognition, unaided recall, contextual production, and listening.',
      icon: Layers,
    },
    {
      id: 'grammar_lab' as const,
      title: 'Grammar Laboratory',
      badge: `${curriculum?.grammar.length ?? 50} lessons`,
      desc: 'A1–C1 Spanish taxonomy with explanations, counterexamples, sentence transformations, and targeted drills.',
      icon: BookOpen,
    },
    {
      id: 'reading_studio' as const,
      title: 'Reading Studio',
      badge: `${curriculum?.passages.length ?? 50} passages`,
      desc: 'Adult-interest A2–C1 passages with Spanish audio, interactive glossary, comprehension, and summaries.',
      icon: Headphones,
    },
    {
      id: 'listening_studio' as const,
      title: 'Listening & Dictation Lab',
      badge: `${curriculum?.listeningActivities.length ?? 50} activities`,
      desc: 'Audio-first comprehension, exact ñ-preserving dictation, cadence shadowing, and no-STT oral summaries.',
      icon: Volume2,
    },
    {
      id: 'fluency_studio' as const,
      title: 'Productive Fluency Studio',
      badge: 'No STT needed',
      desc: 'Guided timed monologues, 5–8s lexical recall sprints, and constrained contextual sentence production.',
      icon: Mic,
    },
    {
      id: 'diagnostic' as const,
      title: 'Adaptive Diagnostic',
      badge: `${curriculum?.diagnosticItems.length ?? 150} items`,
      desc: 'Measure receptive vs. productive baseline on a strictly disjoint item bank. Pause and resume anytime.',
      icon: Compass,
    },
    {
      id: 'recovery' as const,
      title: 'Rust Recovery Mode',
      badge: inactivityStatus.isRusty ? `${inactivityStatus.daysInactive}d gap` : 'On demand',
      desc: 'Brief recalibration check after time away to estimate retained accessibility without resetting progress.',
      icon: RefreshCw,
    },
  ];

  return (
    <div className="space-y-6">
      <header className="pb-2 border-b border-[var(--border)]">
        <p className="text-xs font-stat uppercase tracking-wider text-[var(--accent)]">
          Focused Modules · Non-Linear Access
        </p>
        <h1 className="text-3xl font-semibold mt-1">Practice Studio</h1>
        <p className="text-sm text-[var(--ink-muted)] mt-1">
          Every module is freely accessible—no artificial level locks or linear gates.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {modules.map(({ id, title, badge, desc, icon: Icon }) => (
          <button
            key={id}
            id={`practice-module-${id}`}
            type="button"
            onClick={() => setPracticeSubmode(id)}
            className="retoma-card p-5 text-left hover:border-[var(--accent)] cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="w-9 h-9 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="font-stat text-xs px-2.5 py-1 rounded-full bg-[var(--surface-subtle)] text-[var(--ink-muted)]">
                  {badge}
                </span>
              </div>
              <h2 className="text-xl font-semibold">{title}</h2>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">{desc}</p>
            </div>
            <span className="text-xs font-semibold text-[var(--accent)]">Open module →</span>
          </button>
        ))}
      </div>
    </div>
  );
};
