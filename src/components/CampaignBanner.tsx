import React from 'react';
import { Clock } from 'lucide-react';
import { primaryAction } from './app/actionStyles';
import { useCampaignCountdown } from '../hooks/useCampaignCountdown';
import type { Campaign } from '../hooks/useCampaign';

interface Props {
  campaign: Campaign;
  onCtaClick: () => void;
}

export default function CampaignBanner({ campaign, onCtaClick }: Props) {
  const { hh, mm, ss, expired } = useCampaignCountdown(campaign.ends_at);

  if (expired) return null;

  return (
    <div className="w-full baxmal zardozi relative rounded-lg [--zardozi-strength:0.25] px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">

      {/* Text */}
      <div className="flex-1 min-w-0">
        <p className="text-base font-bold text-text-primary leading-snug">{campaign.title}</p>
        <p className="text-sm text-text-secondary mt-0.5 line-clamp-2">{campaign.message}</p>
      </div>

      {/* Timer */}
      <div className="flex items-center gap-1.5 shrink-0">
        <Clock className="w-4 h-4 text-zar" />
        <span className="text-base font-bold text-zar tabular-nums">
          {hh}:{mm}:{ss}
        </span>
      </div>

      {/* CTA */}
      <button
        onClick={onCtaClick}
        className={`${primaryAction} shrink-0`}
      >
        Bonusni bilish
      </button>
    </div>
  );
}
