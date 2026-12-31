import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Check, 
  X, 
  Sparkles, 
  Award, 
  CreditCard,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { subscriptionService, SubscriptionTier, getTierLimits, PRO_PRICE_UZS, PRO_BILLING_PERIOD, UNLIMITED_THRESHOLD } from '../lib/subscription';
import { useProStatus } from '../hooks/useProStatus';
import { primaryAction, secondaryAction } from '../components/app/actionStyles';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { AppPage, ScreenHeader } from '../components/app/AppPage';

type Cell = boolean | string;
interface FeatureRow {
  label: string;
  free: Cell;
  pro: Cell;
}

const UNLIMITED = 'Cheksiz';
const limitText = (n: number, unit: string) => (n >= UNLIMITED_THRESHOLD ? UNLIMITED : `${n} ${unit}`);

/** Every row is derived from TIER_LIMITS, so the table can never disagree with the gates. */
function buildRows(): FeatureRow[] {
  const free = getTierLimits('free');
  const pro = getTierLimits('pro');
  return [
    { label: 'Darslar va konspektlar', free: `Dastlabki ${free.lessonsLimit} ta modul`, pro: `Barcha ${pro.lessonsLimit} ta modul` },
    { label: 'Diagnostika testi', free: limitText(free.diagnosticLimit, 'marta'), pro: limitText(pro.diagnosticLimit, 'marta') },
    { label: 'Mock imtihonlar', free: limitText(free.mockExamLimit, 'ta urinish'), pro: limitText(pro.mockExamLimit, 'ta urinish') },
    { label: 'Mavzu testlari', free: true, pro: true },
    { label: 'AI Mentor tushuntirishlari', free: free.hasAiMentor, pro: pro.hasAiMentor },
    { label: 'Xatolar daftari va takrorlash', free: free.hasErrorNotebook, pro: pro.hasErrorNotebook },
    { label: 'Kengaytirilgan natija va tahlil', free: free.hasAdvancedAnalytics, pro: pro.hasAdvancedAnalytics },
  ];
}

function CellValue({ value }: { value: Cell }) {
  if (value === true) {
    return (
      <span className="inline-flex items-center justify-center">
        <Check className="h-5 w-5 text-success-green" strokeWidth={3} aria-hidden />
        <span className="sr-only">Bor</span>
      </span>
    );
  }
  if (value === false) {
    return (
      <span className="inline-flex items-center justify-center">
        <X className="h-5 w-5 text-text-muted" aria-hidden />
        <span className="sr-only">Yoʻq</span>
      </span>
    );
  }
  return <span className="text-[15px] font-semibold text-text-primary">{value}</span>;
}

export default function Pricing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isPro, loading: tierLoading } = useProStatus();
  const currentTier: SubscriptionTier = isPro ? 'pro' : 'free';
  const proPrice = `${PRO_PRICE_UZS.toLocaleString('ru-RU')} soʻm`;

  // Mirrors the chosen tier into profiles.subscription_tier so the AI Mentor
  // (which gates on the DB column) actually unlocks after a mock checkout.
  const syncTierToDb = async (tier: SubscriptionTier) => {
    if (!user) return;
    const { error } = await supabase.from('profiles').update({ subscription_tier: tier }).eq('id', user.id);
    if (error) console.error('Pricing: failed to sync subscription_tier:', error.message);
  };

  // Honest Pro modal states (no fake card input or simulated transaction)
  const [selectedPlan, setSelectedPlan] = useState<{ id: SubscriptionTier; title: string; price: string } | null>(null);
  const rows = buildRows();

  const switchToFree = () => {
    subscriptionService.setSubscriptionTier('free');
    syncTierToDb('free');
  };

  const openProInfo = () => setSelectedPlan({ id: 'pro', title: 'Pro', price: `${proPrice} / ${PRO_BILLING_PERIOD}` });

  const currentBadge = (
    <span className="mt-1 inline-flex items-center gap-1 rounded-sm bg-progress-soft px-2.5 py-0.5 text-sm font-bold text-progress-strong">
      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> Joriy tarif
    </span>
  );

  return (
    <AppPage className="na-sans !max-w-5xl text-left">
      <ScreenHeader
        title="Obuna"
        summary={[
          user ? `Joriy tarifingiz: ${tierLoading ? '…' : isPro ? 'Pro' : 'Free'}` : 'Tariflarni solishtiring',
          `Pro — ${proPrice} / ${PRO_BILLING_PERIOD}`,
        ]}
      />

      <div className="overflow-hidden rounded-lg border border-border-card bg-surface">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">Free va Pro tariflarini solishtirish</caption>
          <colgroup>
            <col />
            <col className="w-[30%] sm:w-[26%]" />
            <col className="w-[30%] sm:w-[26%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-border-card align-top">
              <th scope="col" className="px-3 py-3 align-bottom text-sm font-semibold text-text-secondary sm:px-5">Imkoniyat</th>
              <th scope="col" className="px-2 py-4 text-center sm:px-4">
                <span className="block font-display text-2xl font-bold text-text-primary">Free</span>
                <span className="block text-sm font-semibold text-text-secondary">0 soʻm</span>
                {user && !tierLoading && !isPro && currentBadge}
              </th>
              <th scope="col" className="baxmal zardozi relative px-2 py-4 [--zardozi-strength:0.35] text-center sm:px-4">
                <span className="block font-display text-2xl font-bold text-zar">Pro</span>
                <span className="block text-sm font-semibold text-text-secondary">
                  {proPrice} <span className="whitespace-nowrap">/ {PRO_BILLING_PERIOD}</span>
                </span>
                {user && !tierLoading && isPro && currentBadge}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-border-card last:border-b-0">
                <th scope="row" className="px-3 py-2.5 text-[15px] font-semibold text-text-primary sm:px-5">{row.label}</th>
                <td className="px-2 py-2.5 text-center sm:px-4"><CellValue value={row.free} /></td>
                <td className="bg-progress-soft/60 px-2 py-2.5 text-center sm:px-4"><CellValue value={row.pro} /></td>
              </tr>
            ))}
          </tbody>
          <tfoot className="hidden sm:table-footer-group">
            <tr className="border-t border-border-card">
              <td className="px-3 py-4 text-sm text-text-secondary sm:px-5">Toʻlov oyma-oy amalga oshiriladi.</td>
              <td className="px-2 py-4 text-center sm:px-4">
                {currentTier === 'pro' && !tierLoading && (
                  <button type="button" onClick={switchToFree} className={`${secondaryAction} w-full px-2 text-sm`}>
                    Free tarif
                  </button>
                )}
              </td>
              <td className="bg-progress-soft/60 px-2 py-4 text-center sm:px-4">
                {currentTier !== 'pro' && (
                  <button
                    type="button"
                    onClick={openProInfo}
                    className={`${primaryAction} w-full px-2 text-sm`}
                  >
                    Pro tarif haqida
                  </button>
                )}
              </td>
            </tr>
          </tfoot>
        </table>
        {/* Phone: the actions sit under the table at full width instead of in narrow cells. */}
        <div className="space-y-3 border-t border-border-card p-4 sm:hidden">
          {currentTier !== 'pro' ? (
            <button type="button" onClick={openProInfo} className={`${primaryAction} w-full py-3 text-base`}>
              Pro tarif haqida
            </button>
          ) : (
            !tierLoading && (
              <button type="button" onClick={switchToFree} className={`${secondaryAction} w-full py-3`}>
                Free tarif
              </button>
            )
          )}
          <p className="text-center text-sm text-text-secondary">Toʻlov oyma-oy amalga oshiriladi.</p>
        </div>
      </div>

      {/* ───────────────────── CHECKOUT MODAL ───────────────────── */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-baxmal-deep/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-surface border border-border-card rounded-lg max-w-md w-full p-6 sm:p-7 shadow-[0_24px_60px_-20px_rgba(43,6,20,0.55)] space-y-6 text-left relative overflow-hidden transition-colors duration-200">
            
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-md tint-accent-blue flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-accent-blue" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-xl text-text-primary">Pro tarif haqida ma’lumot</h3>
                  <p className="text-sm text-text-secondary">Onlayn to‘lov tizimlari ulanmoqda</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedPlan(null)}
                aria-label="Yopish"
                className="p-1 rounded-lg hover:bg-surface-hover text-text-secondary transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-primary-bg p-4 rounded-lg border border-border-card/50 flex justify-between items-center text-sm">
                <div>
                  <p className="font-bold text-text-primary">Tarif: {selectedPlan.title}</p>
                  <p className="text-sm text-text-secondary mt-0.5">To‘liq attestatsiya paketi</p>
                </div>
                <span className="font-display font-bold text-text-primary text-sm">{selectedPlan.price}</span>
              </div>

              <div className="tint-accent-blue border border-accent-blue/20 rounded-lg p-4 text-sm space-y-2 text-text-secondary leading-relaxed">
                <p className="font-bold text-text-primary flex items-center gap-1.5 text-accent-blue">
                  <Sparkles className="w-4 h-4" />
                  <span>Onlayn to‘lov tizimlari ulanmoqda</span>
                </p>
                <p>
                  Platforma dastlabki ochiq rejimda ishlamoqda. Ro‘yxatdan o‘tgan o‘qituvchilar darslar, diagnostika va mavzu testlaridan bepul foydalanishlari mumkin.
                </p>
                <p>
                  Pro tarifni individual yoki maktab jamoasi uchun faollashtirish bo‘yicha fikr bildirish bo‘limi orqali murojaat qilishingiz mumkin.
                </p>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  onClick={() => setSelectedPlan(null)}
                  className="flex-1 border border-border-card bg-surface hover:bg-surface-hover text-text-primary py-3 rounded-md text-sm font-bold transition-all cursor-pointer"
                >
                  Yopish
                </button>
                <button
                  onClick={() => {
                    setSelectedPlan(null);
                    navigate('/feedback');
                  }}
                  className={`${primaryAction} flex-1 py-3`}
                >
                  <span>Murojaat qilish</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </AppPage>
  );
}
