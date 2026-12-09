import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  Layers,
  Lock,
  Search,
  ShieldAlert,
  ShieldCheck,
  Eye,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import stagingData from '../../data/geografiya/stagingCourseData.json';
import sanitizedQuestions from '../../data/geografiya/sanitizedQuestions.json';
import { GEOGRAFIYA_SECTIONS } from '../../lib/geografiyaService';

interface ContentIssue {
  issue_id: string;
  severity: 'P0' | 'P1' | 'P2';
  entity_type: string;
  entity_id: string;
  error_code: string;
  description: string;
}

const CONTENT_ISSUES: ContentIssue[] = [
  {
    issue_id: 'CHECK-THRESHOLDS',
    severity: 'P1',
    entity_type: 'Me’yor',
    entity_id: 'Toifa ballari',
    error_code: 'MANUAL_CHECK',
    description: 'Toifalar bo‘yicha chegaraviy ballar va VM 572-son qarori sanasi lex.uz da tekshirilishi kerak. Kursda faqat 86+ maqsadi ishlatilgan.'
  },
  {
    issue_id: 'CHECK-ECON-REGIONS',
    severity: 'P2',
    entity_type: 'Dars',
    entity_id: 'M4-D4',
    error_code: 'MANUAL_CHECK',
    description: 'Iqtisodiy rayonlar soni va chegaralari amaldagi 8-sinf darsligi bilan solishtirilsin.'
  },
  {
    issue_id: 'CHECK-OKRUGS',
    severity: 'P2',
    entity_type: 'Dars',
    entity_id: 'M3-D4',
    error_code: 'MANUAL_CHECK',
    description: 'Tabiiy geografik okruglar ro‘yxati 7-sinf darsligi bilan solishtirilsin.'
  },
  {
    issue_id: 'CHECK-RIVERS',
    severity: 'P2',
    entity_type: 'Fakt',
    entity_id: 'M3-D3',
    error_code: 'MANUAL_CHECK',
    description: 'Amudaryo va Sirdaryo uzunliklari manbalarda turlicha; savollar farqqa chidamli tuzilgan.'
  },
  {
    issue_id: 'CHECK-POPULATION',
    severity: 'P2',
    entity_type: 'Rasm',
    entity_id: 'R-12',
    error_code: 'MANUAL_CHECK',
    description: 'Aholi qatori Wikipedia jadvali (stat.uz/BMT) orqali olingan; zarur bo‘lsa stat.uz eksporti bilan almashtirilsin.'
  },
  {
    issue_id: 'CHECK-BORDERS',
    severity: 'P2',
    entity_type: 'Rasm',
    entity_id: 'R-03 / R-04',
    error_code: 'MANUAL_CHECK',
    description: 'Xaritalar Natural Earth asosida, sxematik. Nashrdan oldin rasmiy xarita bilan solishtirish tavsiya etiladi.'
  },
  {
    issue_id: 'CHECK-MASHQ-CALC',
    severity: 'P2',
    entity_type: 'Savol',
    entity_id: 'Mashq (408)',
    error_code: 'MANUAL_CHECK',
    description: 'Mock hisob savollari kod bilan qayta hisoblangan; Mashq hisob savollarini metodist tanlab tekshirsin.'
  }
];

export default function GeografiyaAdminTab() {
  const [selectedPool, setSelectedPool] = useState<string>('all');
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeSubTab, setActiveSubTab] = useState<'issues' | 'questions' | 'assets' | 'release'>('issues');

  const filteredQuestions = (sanitizedQuestions as any[]).filter((q) => {
    if (selectedPool !== 'all' && q.pool !== selectedPool) return false;
    if (selectedSection !== 'all' && String(q.section) !== selectedSection) return false;
    if (searchQuery) {
      const qText = `${q.source_id} ${q.stem} ${q.lesson_id}`.toLowerCase();
      if (!qText.includes(searchQuery.toLowerCase())) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6 text-left">
      {/* Header Banner */}
      <div className="bg-surface border border-border-card rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20">
              Staging / Qoralama
            </span>
            <span className="text-xs text-text-secondary font-mono">
              SHA256: 35b646c4...313222ee
            </span>
          </div>
          <h2 className="text-xl font-serif font-extrabold text-text-primary">
            Geografiya 2026 — Kontent va Sifat Boshqaruvi
          </h2>
          <p className="text-xs text-text-secondary mt-1">
            23 ta fayl, 8 modul, 33 dars, 560 savol. Ommaviy nashr: <strong className="text-red-500">0 ta (Bloklangan)</strong>. Barcha savollar: <strong className="text-amber-500">Tuzatish kerak (Needs correction)</strong>.
          </p>
        </div>

        <div className="flex gap-2">
          <div className="px-4 py-2 rounded-xl bg-primary-bg border border-border-card text-center">
            <p className="text-[10px] uppercase font-bold text-text-secondary">P0/P1 Muammolar</p>
            <p className="text-lg font-bold text-red-500">{CONTENT_ISSUES.length} ta</p>
          </div>
          <div className="px-4 py-2 rounded-xl bg-primary-bg border border-border-card text-center">
            <p className="text-[10px] uppercase font-bold text-text-secondary">Sifat holati</p>
            <p className="text-lg font-bold text-amber-500">0% Ready</p>
          </div>
        </div>
      </div>

      {/* Sub-tab navigation */}
      <div className="flex border-b border-border-card gap-4 text-xs font-bold">
        <button
          onClick={() => setActiveSubTab('issues')}
          className={`pb-3 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === 'issues'
              ? 'border-accent-blue text-accent-blue'
              : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          Aniqlangan muammolar ({CONTENT_ISSUES.length})
        </button>
        <button
          onClick={() => setActiveSubTab('questions')}
          className={`pb-3 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === 'questions'
              ? 'border-accent-blue text-accent-blue'
              : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          <FileText className="w-4 h-4" />
          Savollar ko‘rigi ({sanitizedQuestions.length})
        </button>
        <button
          onClick={() => setActiveSubTab('assets')}
          className={`pb-3 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === 'assets'
              ? 'border-accent-blue text-accent-blue'
              : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          Xaritalar va rasmlar ({stagingData.assets.length})
        </button>
        <button
          onClick={() => setActiveSubTab('release')}
          className={`pb-3 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === 'release'
              ? 'border-accent-blue text-accent-blue'
              : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          <Lock className="w-4 h-4" />
          Nashr qilish nazorati (Publish Gate)
        </button>
      </div>

      {/* 1. CONTENT ISSUES TAB */}
      {activeSubTab === 'issues' && (
        <div className="space-y-4">
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-xs text-amber-600 dark:text-amber-400">
            <strong>Holat:</strong> Avvalgi shablon bank (560 savol) to‘liq almashtirildi: 646 ta yangi savol, skript-auditda 0 ta xato (audit.py). Quyida faqat metodist qo‘lda tasdiqlashi kerak bo‘lgan bandlar qoldi (batafsil: kurs/geografiya/07_Hisobot.md).
          </div>

          <div className="overflow-x-auto border border-border-card rounded-2xl bg-surface">
            <table className="w-full text-xs text-left">
              <thead className="bg-primary-bg/60 border-b border-border-card text-text-secondary font-bold uppercase">
                <tr>
                  <th className="py-3 px-4">Daraja</th>
                  <th className="py-3 px-4">ID / Xatolik kodi</th>
                  <th className="py-3 px-4">Obyekt</th>
                  <th className="py-3 px-4">Tavsif va tahrir talabi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-card/50">
                {CONTENT_ISSUES.map((issue) => (
                  <tr key={issue.issue_id} className="hover:bg-primary-bg/30 transition-colors">
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          issue.severity === 'P0'
                            ? 'bg-red-500/15 text-red-500 border border-red-500/30'
                            : 'bg-amber-500/15 text-amber-500 border border-amber-500/30'
                        }`}
                      >
                        {issue.severity}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-text-primary">{issue.error_code}</p>
                      <p className="text-[10px] text-text-secondary font-mono">{issue.issue_id}</p>
                    </td>
                    <td className="py-3 px-4 font-mono text-text-secondary">
                      {issue.entity_id}
                    </td>
                    <td className="py-3 px-4 text-text-primary max-w-md">
                      {issue.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. QUESTIONS REVIEW TAB */}
      {activeSubTab === 'questions' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3 items-center justify-between">
            <div className="flex gap-2 items-center flex-wrap">
              <select
                value={selectedPool}
                onChange={(e) => setSelectedPool(e.target.value)}
                className="bg-surface border border-border-card text-text-primary text-xs rounded-xl px-3 py-2 cursor-pointer"
              >
                <option value="all">Barcha pullar ({sanitizedQuestions.length})</option>
                <option value="Real mock">Real mock (150)</option>
                <option value="Oddiy mock">Oddiy mock (88)</option>
                <option value="Mashq">Dars mashqlari (408)</option>
              </select>

              <select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                className="bg-surface border border-border-card text-text-primary text-xs rounded-xl px-3 py-2 cursor-pointer"
              >
                <option value="all">Barcha bo‘limlar (S1–S10)</option>
                {Object.entries(GEOGRAFIYA_SECTIONS).map(([num, title]) => (
                  <option key={num} value={num}>
                    S{num}: {title}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
              <input
                type="text"
                placeholder="Savol ID yoki matni..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-surface border border-border-card rounded-xl pl-8 pr-3 py-2 text-xs text-text-primary focus:outline-none focus:border-accent-blue"
              />
            </div>
          </div>

          <p className="text-xs text-text-secondary">
            Ko‘rsatilmoqda: <strong>{filteredQuestions.length}</strong> ta savol (Barchasi qoralama maqomida, javob kalitlari yopiq omborda)
          </p>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
            {filteredQuestions.slice(0, 50).map((q) => (
              <div
                key={q.id}
                className="bg-surface border border-border-card rounded-xl p-4 space-y-2 hover:border-accent-blue/40 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-accent-blue bg-accent-blue/10 px-2 py-0.5 rounded">
                      {q.source_id}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                      {q.pool} • Var: {q.variant} • Bo‘lim: S{q.section} • Dars: {q.lesson_id}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20">
                    Needs correction
                  </span>
                </div>

                <p className="text-xs font-medium text-text-primary leading-relaxed">
                  {q.stem}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {q.options.map((opt: any) => (
                    <div
                      key={opt.code}
                      className="px-3 py-1.5 rounded-lg bg-primary-bg/70 border border-border-card/40 text-[11px] text-text-secondary flex gap-2"
                    >
                      <span className="font-bold text-text-primary">{opt.code})</span>
                      <span>{opt.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {filteredQuestions.length > 50 && (
              <div className="text-center py-3 text-xs text-text-secondary">
                Yana {filteredQuestions.length - 50} ta savol mavjud (qidiruv orqali aniqlashtiring)...
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. ASSETS TAB */}
      {activeSubTab === 'assets' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(stagingData.assets as any[]).map((a) => (
              <div
                key={a.asset_id}
                className="bg-surface border border-border-card rounded-2xl p-4 space-y-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-mono text-xs font-bold text-accent-blue bg-accent-blue/10 px-2 py-0.5 rounded">
                      {a.asset_id}
                    </span>
                    <h4 className="text-sm font-bold text-text-primary mt-1">{a.title}</h4>
                    <p className="text-[10px] text-text-secondary mt-0.5">
                      Darslar: <span className="font-mono font-bold text-text-primary">{a.target_lessons.join(', ')}</span>
                    </p>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-primary-bg text-text-secondary border border-border-card">
                    {a.method}
                  </span>
                </div>

                <div className="h-44 rounded-xl overflow-hidden bg-primary-bg border border-border-card/40 flex items-center justify-center relative">
                  <img
                    src={`/images/geografiya/${a.file}`}
                    alt={a.alt_text}
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="text-[11px] space-y-1 text-text-secondary">
                  <p><strong>Alt matn:</strong> {a.alt_text}</p>
                  <p className="text-[10px] text-amber-500"><strong>Litsenziya:</strong> {a.license_status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. RELEASE MANAGEMENT TAB */}
      {activeSubTab === 'release' && (
        <div className="space-y-6">
          <div className="bg-surface border border-border-card rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-text-secondary">
              Relizni ommaviy nashr qilish nazorati (Publish Gate)
            </h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              O‘quvchilar interfeysida Geografiya kursini faollashtirish uchun quyidagi barcha shartlar server darajasida tekshiriladi:
            </p>

            <div className="space-y-2.5">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-emerald-600 dark:text-emerald-400">646 ta savol skript-auditdan o‘tdi (metodist tasdig‘i hali yo‘q)</p>
                  <p className="text-text-secondary text-[13px]">Real mock A/B/C: 10 bo‘lim kvotasi va 8/35/7 kognitiv balans; takror va o‘xshash savollar yo‘q; har bir xato variantga izoh; to‘g‘ri javob eng uzun variant bo‘lib qolmasligi tekshirildi.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-emerald-600 dark:text-emerald-400">Hisob savollari tanlab qayta hisoblandi (to‘liq tekshiruv metodistga qoladi)</p>
                  <p className="text-text-secondary text-[13px]">Masshtab, azimut, vaqt, Quyosh balandligi, bosim, aholi o‘sishi, klimatogrammalar: namunaviy hisoblar kalitlarga mos chiqdi.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-emerald-600 dark:text-emerald-400">15 ta rasm kod bilan yaratildi</p>
                  <p className="text-text-secondary text-[13px]">Natural Earth (public domain), stat.uz va 1991–2020 iqlim me’yorlari; Antarktida va Yevrosiyo to‘liq ko‘rsatilgan.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-amber-500">Metodistning qo‘lda tasdig‘i kutilmoqda ({CONTENT_ISSUES.length} band)</p>
                  <p className="text-text-secondary text-[13px]">«Tekshirish bandlari» bo‘limiga qarang. Server tekshiruvi uchun supabase/migrations/20261206120000_geografiya_question_bank.sql migratsiyasini qo‘llang.</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border-card flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-text-primary">Nashr qilish holati: METODIST TASDIG‘I KUTILMOQDA</p>
                <p className="text-xs text-text-secondary">Avtomatik tekshiruvlar o‘tdi; qo‘lda tekshiriladigan bandlar yopilgach nashr qilinadi.</p>
              </div>

              <button
                disabled
                className="px-5 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 text-xs font-bold cursor-not-allowed flex items-center gap-2"
              >
                <Lock className="w-3.5 h-3.5" />
                Kursni nashr qilish (Bloklangan)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
