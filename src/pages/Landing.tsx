import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { fetchPublishedCourses, type CourseMeta, ATTESTATSIYA_COURSE_ID } from '../lib/courses';
import { useCourseVolumes, volumePhrase } from '../hooks/useCourseVolume';
import { Seo } from '../components/Seo';
import {
  PlatformShowcase,
  BenefitsSection,
  HowItWorksSection,
  CourseSection,
  StatisticsSection,
  FaqSection
} from './LandingSections';
import { BrandLogo } from '../components/BrandLogo';
import {
  Sparkles,
  ArrowRight,
  BookOpen,
  Brain,
  Timer,
  Check,
  CheckCircle2,
  Loader2,
  TrendingUp,
  ShieldCheck,
  Award,
  Layers,
  ChevronRight,
  Flame,
  Activity,
  PlayCircle
} from 'lucide-react';

export default function Landing() {
  // Pro plan describes the informatika course: counts come from the same source as the cabinet.
  const informatikaVolume = useCourseVolumes([ATTESTATSIYA_COURSE_ID])[ATTESTATSIYA_COURSE_ID];
  const { user, loading: authLoading } = useAuth();
  const [courses, setCourses] = useState<CourseMeta[]>([]);
  const [, setCoursesLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchPublishedCourses().then((list) => {
      if (!active) return;
      setCourses(list);
      setCoursesLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  // Logged-in visitors are guided straight to their dashboard
  if (user) return <Navigate to="/dashboard" replace />;

  if (authLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-accent-blue" />
      </div>
    );
  }

  const informatikaCourse = courses.find((c) => c.slug === 'attestatsiya');

  return (
    <div className="flex flex-col bg-primary-bg overflow-x-hidden text-text-primary font-sans transition-colors duration-200">
      <Seo
        rawTitle
        title="Nur Academy — Oʻqituvchilar uchun attestatsiya platformasi"
        description="Nur Academy — pedagoglar uchun attestatsiyaga tizimli onlayn tayyorgarlik platformasi: darslar, diagnostika, mavzu testlari va AI mentor."
        canonicalPath="/"
      />

      {/* ─────────────────────────────────────────────────────────────────────────
          1. HERO SECTION (MODERN, HIGH-CONVERTING, MASCOT-FREE WITH REAL UI PREVIEW)
      ───────────────────────────────────────────────────────────────────────── */}
      <section className="relative bg-surface border-b border-border-card min-h-[calc(100svh-4rem)] flex items-center overflow-hidden transition-colors duration-200">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 relative z-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* Left 7 cols: Positioning, heading, actions, highlights */}
            <div className="lg:col-span-7 max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent-blue/10 text-accent-blue text-xs font-bold uppercase tracking-wider mb-6">
                <Sparkles className="w-3.5 h-3.5 text-accent-blue" />
                Pedagoglar uchun ta’lim platformasi
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-extrabold text-text-primary mb-6 leading-[1.12] tracking-tight">
                Attestatsiyaga <span className="text-accent-blue">Nur Academy bilan</span> ishonch bilan tayyorlaning
              </h1>

              <p className="text-lg sm:text-xl text-text-secondary leading-relaxed mb-8 max-w-xl">
                Oʻqituvchilar uchun fan dasturi boʻyicha bilimlarni mustahkamlash, mashq qilish va attestatsiyaga tizimli tayyorlanish platformasi.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3.5 mb-10">
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center gap-2 bg-cta text-cta-ink px-8 py-4 rounded-xl font-bold text-base hover:bg-cta-hover transition-colors shadow-sm active:scale-98"
                >
                  <span>Bepul boshlash</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <a
                  href="#platform-showcase"
                  className="inline-flex items-center justify-center gap-2 border border-border-card bg-surface text-text-primary px-8 py-4 rounded-xl font-bold text-base hover:bg-surface-hover transition-colors focus-visible:outline-2 focus-visible:outline-accent-blue"
                >
                  <span>Platformani ko‘rish</span>
                  <ChevronRight className="w-5 h-5 text-text-secondary" />
                </a>
              </div>

              {/* Three key feature highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-border-card/60">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-accent-blue/10 text-accent-blue flex items-center justify-center shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-text-primary leading-tight">
                    10 bo‘limli davlat standarti
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                    <Brain className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-text-primary leading-tight">
                    24/7 AI Mentor yordamchisi
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <Timer className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-text-primary leading-tight">
                    Haqiqiy sinov simulyatori
                  </span>
                </div>
              </div>
            </div>

            {/* Right 5 cols: Authentic Interactive-Grade Platform UI Preview */}
            <div className="lg:col-span-5 relative flex justify-center items-center">
              <div className="w-full max-w-lg bg-surface border border-border-card rounded-3xl p-5 sm:p-6 shadow-xl relative overflow-hidden text-left">
                
                {/* Browser window top bar */}
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-border-card/70">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                    <span className="text-[10px] font-mono text-text-secondary ml-2">nuracademy.uz / platforma</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                    <Flame className="w-3 h-3" />
                    <span>7 kun seriya</span>
                  </div>
                </div>

                {/* Course Overview Card */}
                <div className="bg-primary-bg border border-border-card rounded-2xl p-4 mb-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-accent-blue">Faol o‘quv rejasi</span>
                      <h4 className="font-serif font-bold text-base text-text-primary mt-0.5">Informatika attestatsiyasi</h4>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-500/10 px-2.5 py-1 rounded-lg">
                      68% tugallandi
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-surface h-2 rounded-full overflow-hidden border border-border-card/40">
                    <div className="bg-accent-blue h-full rounded-full transition-all duration-300" style={{ width: '68%' }} />
                  </div>

                  {/* Next Lesson Action */}
                  <div className="pt-1 flex items-center justify-between text-xs">
                    <span className="text-text-secondary flex items-center gap-1.5">
                      <PlayCircle className="w-3.5 h-3.5 text-accent-blue" />
                      <span>5-modul. Algoritmlash</span>
                    </span>
                    <Link
                      to="/kurs/attestatsiya"
                      className="text-accent-blue font-bold hover:underline inline-flex items-center gap-1"
                    >
                      <span>Davom ettirish</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>

                {/* 2-Column Live Widgets in Hero Preview */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  
                  {/* Widget 1: Diagnostika */}
                  <div className="p-3.5 rounded-2xl bg-surface border border-border-card flex flex-col justify-between">
                    <div className="flex items-center gap-1.5 text-text-secondary text-xs">
                      <Activity className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-[11px] font-semibold">Diagnostika</span>
                    </div>
                    <div className="my-2">
                      <div className="font-serif font-extrabold text-2xl font-mono text-emerald-600 dark:text-emerald-400">
                        84 / 100
                      </div>
                      <div className="text-[10px] text-text-secondary">Yuqori tayyorgarlik</div>
                    </div>
                    <div className="text-[9px] text-emerald-600 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded text-center">
                      50/50 topshirildi
                    </div>
                  </div>

                  {/* Widget 2: Mock Imtihon */}
                  <div className="p-3.5 rounded-2xl bg-surface border border-border-card flex flex-col justify-between">
                    <div className="flex items-center gap-1.5 text-text-secondary text-xs">
                      <Timer className="w-3.5 h-3.5 text-accent-blue" />
                      <span className="text-[11px] font-semibold">Mock imtihon</span>
                    </div>
                    <div className="my-2">
                      <div className="font-serif font-extrabold text-2xl font-mono text-text-primary">
                        120 daq
                      </div>
                      <div className="text-[10px] text-text-secondary">Vaqt nazorati ostida</div>
                    </div>
                    <div className="text-[9px] text-accent-blue font-bold bg-accent-blue/10 px-1.5 py-0.5 rounded text-center">
                      Davlat talabi
                    </div>
                  </div>

                </div>

                {/* AI Mentor Insight Tip */}
                <div className="p-3 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-accent-blue/20 flex items-start gap-2.5 text-xs">
                  <div className="w-6 h-6 rounded-lg bg-accent-blue/10 text-accent-blue flex items-center justify-center shrink-0 mt-0.5">
                    <Brain className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="font-bold text-text-primary">AI Mentor:</span>
                    <p className="text-text-secondary mt-0.5 leading-snug">
                      "Sanoq sistemalari bo‘yicha 2 ta mashq yetarli bo‘lmadi. 10 ta amaliy test tavsiya etiladi."
                    </p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────────────────
          2. DUAL-THEME PLATFORM SHOWCASE (LIGHT & DARK SIDE-BY-SIDE)
      ───────────────────────────────────────────────────────────────────────── */}
      <PlatformShowcase />

      {/* ─────────────────────────────────────────────────────────────────────────
          3. WHY NUR ACADEMY? (4 MINIMALIST BENEFIT CARDS)
      ───────────────────────────────────────────────────────────────────────── */}
      <BenefitsSection />

      {/* ─────────────────────────────────────────────────────────────────────────
          4. HOW IT WORKS (4 CLEAN STRUCTURED STEPS)
      ───────────────────────────────────────────────────────────────────────── */}
      <HowItWorksSection />

      {/* ─────────────────────────────────────────────────────────────────────────
          5. COURSES CATALOG (2x2 GRID DESKTOP, 1-COL MOBILE)
      ───────────────────────────────────────────────────────────────────────── */}
      <CourseSection course={informatikaCourse} />

      {/* ─────────────────────────────────────────────────────────────────────────
          6. PLATFORM STATISTICS (VERIFIED, NON-FABRICATED)
      ───────────────────────────────────────────────────────────────────────── */}
      <StatisticsSection />

      {/* ─────────────────────────────────────────────────────────────────────────
          7. PRICING SECTION (REAL APP DATA ALIGNED WITH SUBSCRIPTION TIER)
      ───────────────────────────────────────────────────────────────────────── */}
      <section id="tariflar" className="py-20 sm:py-28 bg-surface border-t border-border-card scroll-mt-16 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-accent-blue/10 text-accent-blue text-xs font-bold uppercase tracking-wider mb-3">
              <Award className="w-3.5 h-3.5" />
              Qulay shartlar
            </span>
            <h2 className="font-serif font-extrabold text-3xl sm:text-4xl lg:text-5xl text-text-primary tracking-tight">
              Shaffof va qulay tariflar
            </h2>
            <p className="text-base sm:text-lg text-text-secondary mt-3 leading-relaxed">
              Dastlab bepul imkoniyatlar bilan tanishing. Xohlasangiz, Pro reja orqali to‘liq tayyorgarlikni davom ettiring.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
            
            {/* Free Tier Card */}
            <div className="premium-card p-8 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-text-secondary bg-surface-muted px-3 py-1 rounded-full">
                  Bepul boshlash
                </span>
                <h3 className="font-serif font-bold text-2xl text-text-primary mt-4">
                  Sinov tarifi
                </h3>
                <p className="text-sm text-text-secondary mt-2 mb-6">
                  Platforma bilan tanishish va boshlang‘ich bilim darajasini aniqlash uchun.
                </p>
                <div className="text-3xl font-serif font-extrabold text-text-primary mb-6 font-mono">
                  0 so‘m
                </div>

                <ul className="space-y-3.5 text-sm text-text-secondary">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>50 savolli to‘liq Diagnostika testi</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Dastlabki 2 ta modul darslari va konspektlari</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>2 ta Mock imtihon topshirish imkoniyati</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Mavzu testlari va mustahkamlash</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-text-secondary/50">
                    <span className="w-4 h-4 text-center">✕</span>
                    <span>AI Mentor yordamchisi va xatolar daftari</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-border-card">
                <Link
                  to="/signup"
                  className="w-full inline-flex items-center justify-center gap-2 border border-border-card bg-surface hover:bg-surface-hover text-text-primary py-3.5 rounded-xl font-bold text-sm transition-colors"
                >
                  Bepul boshlash
                </Link>
              </div>
            </div>

            {/* Pro Plan Card */}
            <div className="premium-card p-8 flex flex-col justify-between border-accent-blue shadow-md relative">
              <div className="absolute top-4 right-6 bg-accent-blue text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                Tavsiya etiladi
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-accent-blue bg-accent-blue/10 px-3 py-1 rounded-full">
                  To‘liq kurs
                </span>
                <h3 className="font-serif font-bold text-2xl text-text-primary mt-4">
                  Pro tayyorgarlik
                </h3>
                <p className="text-sm text-text-secondary mt-2 mb-6">
                  Attestatsiyaga to‘liq, chuqur va uzluksiz tayyorlanishni istaganlar uchun.
                </p>
                <div className="text-3xl font-serif font-extrabold text-accent-blue mb-6 font-mono">
                  99 000 <span className="text-base font-normal text-text-secondary">so‘m / oy</span>
                </div>

                <ul className="space-y-3.5 text-sm text-text-primary">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Kursdagi barcha {volumePhrase(informatikaVolume, 'modul va darslar')}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Cheksiz 24/7 AI Mentor individual tushuntirishlari</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Xatolar daftarchasi va interval takrorlash</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Haqiqiy attestatsiya talabidagi 120 daqiqalik Mock imtihonlar</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Kengaytirilgan natija va tahlil hisobotlari</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-border-card">
                <Link
                  to="/pricing"
                  className="w-full inline-flex items-center justify-center gap-2 bg-accent-blue hover:bg-accent-hover text-white py-3.5 rounded-xl font-bold text-sm transition-colors shadow-sm"
                >
                  Pro tarif haqida
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────────────────
          8. FAQ CENTER
      ───────────────────────────────────────────────────────────────────────── */}
      <FaqSection />

      {/* ─────────────────────────────────────────────────────────────────────────
          9. FINAL CALL TO ACTION (TYPOGRAPHIC & CLEAN COMPOSITION)
      ───────────────────────────────────────────────────────────────────────── */}
      <section className="py-20 sm:py-24 bg-accent-blue text-white relative overflow-hidden transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="max-w-3xl mx-auto space-y-6">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 text-white text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Vaqtingizni unumli sarflang
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-extrabold leading-tight tracking-tight">
              Attestatsiyaga tayyorgarlikni bugun boshlang!
            </h2>

            <p className="text-base sm:text-lg text-blue-100 max-w-2xl mx-auto leading-relaxed">
              O‘z fani bo‘yicha bilimlarni tizimlashtiring, zaif mavzularni aniqlang va sinov imtihonlarida ishonch qozoning.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center pt-2">
              <Link
                to="/signup"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-accent-blue px-9 py-4 rounded-xl font-bold text-base hover:bg-slate-100 transition-colors shadow-lg active:scale-98"
              >
                <span>Bepul boshlash</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/kurs/attestatsiya"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-transparent text-white border border-white/40 px-9 py-4 rounded-xl font-bold text-base hover:bg-white/10 transition-colors active:scale-98"
              >
                <BookOpen className="w-5 h-5" />
                <span>Dastur bilan tanishish</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────────────────
          10. REFINED MINIMALIST FOOTER (FOUNDERS & ESSENTIAL LINKS)
      ───────────────────────────────────────────────────────────────────────── */}
      <footer className="bg-surface border-t border-border-card text-sm relative transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
            
            {/* Col 1: Platform Brand */}
            <div className="sm:col-span-2 lg:col-span-2 space-y-4">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <BrandLogo size="md" showText={true} />
              </Link>
              <p className="text-text-secondary text-sm leading-relaxed max-w-md">
                Oʻzbekiston pedagog kadrlarining toifa attestatsiyasi sinovlariga kompleks, tizimli va ishonchli tayyorgarlik koʻrishiga moʻljallangan zamonaviy onlayn platforma.
              </p>
              <p className="text-xs text-text-secondary/70">
                Pedagoglar uchun attestatsiyaga tayyorgarlik platformasi
              </p>
            </div>

            {/* Col 2: Asoschilar (Verified strictly) */}
            <div className="space-y-3">
              <p className="font-serif font-bold text-text-primary text-base">Asoschilar</p>
              <ul className="flex flex-col space-y-2 text-sm text-text-primary">
                <li className="font-medium text-text-primary">Qudratova Adolat</li>
                <li className="font-medium text-text-primary">Maxramov Nursulton</li>
              </ul>
            </div>

            {/* Col 3: Boʻlimlar */}
            <div className="space-y-3">
              <p className="font-serif font-bold text-text-primary text-base">Boʻlimlar</p>
              <nav className="flex flex-col space-y-2 text-text-secondary text-sm">
                <Link to="/courses" className="hover:text-text-primary transition-colors">Kurslar katalogi</Link>
                <Link to="/pricing" className="hover:text-text-primary transition-colors">Tariflar</Link>
                <Link to="/feedback" className="hover:text-text-primary transition-colors">Fikr bildirish</Link>
                <Link to="/login" className="hover:text-text-primary transition-colors">Tizimga kirish</Link>
                <Link to="/signup" className="hover:text-text-primary transition-colors">Roʻyxatdan oʻtish</Link>
              </nav>
            </div>

            {/* Col 4: Yoʻnalishlar */}
            <div className="space-y-3">
              <p className="font-serif font-bold text-text-primary text-base">Yoʻnalishlar</p>
              <div className="flex flex-col space-y-2 text-text-secondary text-sm">
                <Link to="/kurs/attestatsiya" className="hover:text-text-primary font-medium transition-colors flex items-center justify-between">
                  <span>Informatika</span>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">Faol</span>
                </Link>
                {['Tarix', 'Geografiya', 'Ona tili'].map((subject) => (
                  <div key={subject} className="flex flex-wrap gap-2 items-center justify-between text-text-secondary">
                    <span>{subject}</span>
                    <span className="text-[10px] font-bold bg-surface-muted px-2 py-0.5 rounded-full">Tayyorlanmoqda</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          <div className="pt-8 border-t border-border-card flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-secondary">
            <p>© {new Date().getFullYear()} Nur Academy. Barcha huquqlar himoyalangan.</p>
            <p>Oʻqituvchilar uchun — oʻqituvchilar bilan birgalikda yaratilgan.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
