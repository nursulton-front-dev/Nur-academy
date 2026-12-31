import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { 
  BookOpen, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle2, 
  XCircle, 
  RefreshCw,
  TrendingUp,
  AlertCircle,
  ClipboardCheck,
  Target,
  Repeat,
  FileText,
} from 'lucide-react';
import { learningEngineService, ErrorRecord } from '../lib/learningEngine';
import { useProStatus } from '../hooks/useProStatus';
import { AppPage, PageHeader, PageContent } from '../components/app/AppPage';
import { EmptyState } from '../components/app/ui';
import { primaryAction, secondaryAction } from '../components/app/actionStyles';
import { coursePath } from '../lib/courses';
import NotebookIllustration from '../components/illustrations/NotebookIllustration';

export default function ErrorNotebook() {
  const { slug = 'attestatsiya' } = useParams<{ slug: string }>();
  // Pro gate read from the DB (source of truth) so it's correct on any device,
  // not just where the user checked out. localStorage is only a reflection.
  const { isPro, loading: proLoading } = useProStatus();
  const errors = learningEngineService.getErrors();
  const reviewQueue = learningEngineService.getReviewQueue();
  const isLocked = !isPro;

  // Filter states
  const [activeTab, setActiveTab] = useState<'queue' | 'all'>('queue');
  const [selectedTopic, setSelectedTopic] = useState<string>('All');
  
  // Interactive workspace states
  const [solvingId, setSolvingId] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [calcInput, setCalcInput] = useState('');
  const [reviewResult, setReviewResult] = useState<{ isCorrect: boolean; explanation: string } | null>(null);

  // While the DB Pro check resolves, show a spinner instead of flashing the lock
  // wall to a Pro user (whose localStorage may still be cold on a new device).
  if (proLoading) {
    return (
      <AppPage>
        <div className="flex justify-center items-center min-h-[40vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-blue" />
        </div>
      </AppPage>
    );
  }

  // Free: a compact explanation card with the one action that unlocks the feature.
  if (isLocked) {
    return (
      <AppPage className="na-sans text-left">
        <h1 className="mb-5 text-3xl font-display font-bold leading-tight text-text-primary sm:text-[2.5rem]">Xatolar daftari</h1>
        <section
          aria-labelledby="notebook-pro-title"
          className="flex max-w-3xl flex-col items-start gap-5 rounded-lg border border-border-card bg-surface p-5 sm:flex-row sm:items-center sm:gap-7 sm:p-7"
        >
          <NotebookIllustration className="h-24 w-24 shrink-0 sm:h-32 sm:w-32" />
          <div className="min-w-0">
            <p className="text-sm font-bold text-warning-amber">Pro imkoniyat</p>
            <h2 id="notebook-pro-title" className="mt-1 text-xl font-display font-bold text-text-primary sm:text-2xl">
              Xatolaringiz bir joyda va takrorlash rejasi bilan
            </h2>
            <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-text-secondary">
              Dars kvizlari, mavzu testlari va mock imtihonlarda notoʻgʻri javob bergan savollar shu yerga tushadi. Ularni belgilangan kunlarda qayta ishlab, mavzuni mustahkamlaysiz.
            </p>
            <Link to={coursePath(slug, 'obuna')} className={`${primaryAction} mt-5 px-6 py-3 text-base`}>
              Pro tarifga oʻtish
            </Link>
          </div>
        </section>
      </AppPage>
    );
  }

  // Get unique topics for filters
  const topicsList = ['All', ...Array.from(new Set(errors.map(e => e.topic)))];

  // Compile topic error count statistics
  const topicStats = errors.reduce((acc, curr) => {
    if (!curr.mastered) {
      acc[curr.topic] = (acc[curr.topic] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const sortedStats = Object.entries(topicStats).sort((a, b) => b[1] - a[1]).slice(0, 3);

  // Filter error records based on tab and topic
  const listToFilter = activeTab === 'queue' ? reviewQueue : errors;
  const filteredErrors = listToFilter.filter(item => {
    const topicMatch = selectedTopic === 'All' || item.topic === selectedTopic;
    return topicMatch;
  });

  const handleStartSolve = (record: ErrorRecord) => {
    setSolvingId(record.questionId);
    setSelectedOption(null);
    setCalcInput('');
    setReviewResult(null);
  };

  const handleCheckAnswer = (record: ErrorRecord) => {
    let isCorrect = false;

    if (record.options) {
      isCorrect = selectedOption === record.correctAnswer;
    } else {
      isCorrect = calcInput.trim().toLowerCase() === String(record.correctAnswer).trim().toLowerCase();
    }

    learningEngineService.submitErrorReview(record.questionId, isCorrect);
    setReviewResult({
      isCorrect,
      explanation: record.explanation
    });
  };

  return (
    <AppPage className="text-left font-sans">
      <PageHeader
        title="Xatolar daftari"
        description="Darslar, mavzu testlari va mock imtihonlardagi xatolaringiz va ularni takrorlash navbati."
        action={
          <div className="tint-amber-500 text-warning-amber px-4 py-2 rounded-md border border-amber-500/20 flex items-center space-x-2 shrink-0">
            <span className="text-lg font-display font-bold">{reviewQueue.length}</span>
            <span className="text-xs font-bold text-text-secondary">Takrorlashga tayyor</span>
          </div>
        }
      />
      <PageContent className="space-y-8">

      {/* 1. TOP STATS (Eng ko'p xato qilingan mavzular) */}
      {errors.length > 0 && (
        <div className="bg-surface border border-border-card rounded-lg p-6 space-y-4">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-accent-blue" />
            <h3 className="font-display font-bold text-base text-text-primary">Eng ko‘p xato qilingan bo‘limlar</h3>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {sortedStats.map(([topic, count], idx) => (
              <div key={idx} className="bg-primary-bg p-4 rounded-md border border-border-card flex justify-between items-center">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-text-primary truncate">{topic}</p>
                  <p className="text-xs text-text-secondary">Faol xatolar soni</p>
                </div>
                <span className="text-base font-display font-bold text-error-red tint-rose-500 px-2 py-0.5 rounded-lg">{count} ta</span>
              </div>
            ))}
            {sortedStats.length === 0 && (
              <p className="text-xs text-text-secondary italic">Hozircha xatolar yo‘q.</p>
            )}
          </div>
        </div>
      )}

      {/* 2. FILTER CONTROLS */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        
        {/* Tabs */}
        <div className="flex bg-primary-bg p-1 rounded-md border border-border-card/40">
          <button
            onClick={() => { setActiveTab('queue'); setSolvingId(null); }}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'queue' ? 'bg-surface text-accent-blue ' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Bugun takrorlash ({reviewQueue.length})
          </button>
          <button
            onClick={() => { setActiveTab('all'); setSolvingId(null); }}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'all' ? 'bg-surface text-accent-blue ' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Barcha xatolar ({errors.length})
          </button>
        </div>

        {/* Topic Filter */}
        <div className="relative w-full sm:w-48">
          <select
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
            className="w-full pl-3 pr-8 py-2 bg-surface border border-border-card rounded-md text-xs font-semibold text-text-primary focus:outline-none appearance-none cursor-pointer"
          >
            {topicsList.map((topic, idx) => (
              <option key={idx} value={topic}>{topic === 'All' ? 'Barcha mavzular' : topic}</option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-text-secondary absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

      </div>

      {/* 3. ERROR LIST */}
      <div className="space-y-4">
        {filteredErrors.map((record) => {
          const isSolving = solvingId === record.questionId;
          const isMastered = record.mastered;
          
          return (
            <div 
              key={record.questionId}
              className={`bg-surface border rounded-lg p-5.5 transition-all ${
                isSolving 
                  ? 'border-accent-blue ' 
                  : isMastered
                    ? 'border-emerald-500/20 tint-emerald-500'
                    : 'border-border-card hover:border-accent-blue/30'
              }`}
            >
              
              {/* Header stats bar */}
              <div className="flex justify-between items-start gap-4 pb-3 border-b border-border-card/50 text-xs text-text-secondary font-bold ">
                <div className="flex flex-wrap gap-2">
                  <span className="text-accent-blue">Mavzu: {record.topic}</span>
                  <span>•</span>
                  <span>Manba: {record.source === 'lesson_quiz' ? 'Dars kvizi' : record.source === 'mock_exam' ? 'Mock imtihon' : 'Diagnostika'}</span>
                </div>
                <div className="flex gap-2">
                  <span>Takrorlash soni: {record.reviewCount}</span>
                  {isMastered && (
                    <span className="text-success-green tint-emerald-500 px-2 py-0.5 rounded">O'zlashtirildi</span>
                  )}
                </div>
              </div>

              {/* Main Content Area */}
              <div className="pt-4 space-y-4">
                <h3 className="text-sm sm:text-base font-medium text-text-primary leading-relaxed">
                  {record.questionText}
                </h3>

                {isSolving ? (
                  /* Solver workspace */
                  <div className="space-y-4 pt-2 border-t border-border-card/40">
                    
                    {record.options ? (
                      /* Multi choices */
                      <div className="grid grid-cols-1 gap-2.5">
                        {record.options.map((opt, idx) => {
                          const isSelected = selectedOption === idx;
                          return (
                            <button
                              key={idx}
                              onClick={() => setSelectedOption(idx)}
                              disabled={reviewResult !== null}
                              className={`w-full text-left p-3.5 rounded-md border text-xs sm:text-sm transition-all flex items-center space-x-3 cursor-pointer group ${
                                isSelected 
                                  ? 'tint-accent-blue border-accent-blue font-semibold' 
                                  : 'bg-primary-bg/50 border-border-card hover:bg-surface-hover'
                              }`}
                            >
                              <span className="font-bold mr-2">{String.fromCharCode(65 + idx)}.</span>
                              <span className="flex-grow">{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      /* Calculation input */
                      <div className="space-y-2">
                        <input
                          type="text"
                          disabled={reviewResult !== null}
                          value={calcInput}
                          onChange={(e) => setCalcInput(e.target.value)}
                          placeholder="Javobingizni yozing..."
                          className="w-full px-4 py-2.5 bg-primary-bg border border-border-card rounded-md text-xs font-semibold text-text-primary focus:ring-2 focus:ring-accent-blue outline-none transition-all"
                        />
                      </div>
                    )}

                    {/* Result and explanation box */}
                    {reviewResult && (
                      <div className={`p-4 rounded-md border text-xs sm:text-sm space-y-2 ${
                        reviewResult.isCorrect 
                          ? 'tint-emerald-500 border-emerald-500/20 text-text-primary' 
                          : 'tint-rose-500 border-rose-500/20 text-text-primary'
                      }`}>
                        <div className="flex items-center space-x-2 font-bold">
                          {reviewResult.isCorrect ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-success-green" />
                              <span className="text-success-green">To'g'ri javob berdingiz!</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4 text-error-red" />
                              <span className="text-error-red">Noto'g'ri. To'g'ri javob: {
                                record.options ? record.options[record.correctAnswer] : record.correctAnswer
                              }</span>
                            </>
                          )}
                        </div>
                        {record.explanation && (
                          <div className="pt-2 border-t border-border-card/30 text-xs text-text-secondary leading-relaxed">
                            <span className="font-bold text-text-primary block mb-1">Izoh (Tushuntirish):</span>
                            {record.explanation}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Actions solver */}
                    <div className="flex justify-end gap-3 pt-2">
                      {reviewResult ? (
                        <button
                          onClick={() => setSolvingId(null)}
                          className="bg-primary-bg border border-border-card hover:bg-surface-hover text-text-primary px-5 py-2.5 rounded-md text-xs font-bold transition-all cursor-pointer"
                        >
                          Yopish
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => setSolvingId(null)}
                            className="border border-border-card bg-surface hover:bg-surface-hover text-text-primary px-5 py-2.5 rounded-md text-xs font-bold transition-all cursor-pointer"
                          >
                            Bekor qilish
                          </button>
                          <button
                            onClick={() => handleCheckAnswer(record)}
                            disabled={record.options ? selectedOption === null : calcInput.trim() === ''}
                            className="bg-accent-blue hover:bg-accent-blue/95 disabled:opacity-50 text-accent-ink px-6 py-2.5 rounded-md text-xs font-bold transition-all cursor-pointer"
                          >
                            Tekshirish
                          </button>
                        </>
                      )}
                    </div>

                  </div>
                ) : (
                  /* Standard view card actions */
                  <div className="flex justify-between items-center pt-2 border-t border-border-card/40">
                    <span className="text-xs text-text-secondary italic">
                      Navbatdagi takrorlash: {new Date(record.nextReviewAt).toLocaleDateString('uz-UZ')}
                    </span>
                    
                    {!isMastered && (
                      <button
                        onClick={() => handleStartSolve(record)}
                        className="inline-flex items-center space-x-1.5 tint-accent-blue hover:bg-accent-blue/15 text-accent-blue px-4.5 py-2 rounded-md text-xs font-bold transition-all cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Qayta ishlash</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

            </div>
          );
        })}

        {/* Empty state */}
        {filteredErrors.length === 0 && (
          <EmptyState
            accent="green"
            icon={<ClipboardCheck className="w-8 h-8" />}
            title="Sizda xatolar mavjud emas"
            description={
              activeTab === 'queue'
                ? "Ajoyib! Bugungi kun uchun takrorlanishi kerak boʻlgan savollar navbati boʻsh. Davom eting va bilimlaringizni yanada mustahkamlang."
                : "Siz hali biron marta xato javob bermadingiz yoki barcha xatolarni toʻliq oʻzlashtirdingiz!"
            }
          >
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <Link to={coursePath(slug, 'testlar')} className={primaryAction}>
                <FileText className="h-4 w-4" aria-hidden />
                Mavzu testlariga oʻtish
              </Link>
              <Link to={coursePath(slug, 'imtihon')} className={secondaryAction}>
                Mock imtihonlar
              </Link>
            </div>
          </EmptyState>
        )}
      </div>

      </PageContent>
    </AppPage>
  );
}
