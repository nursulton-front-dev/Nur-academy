import React from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, ChevronRight, CheckCircle2 } from 'lucide-react';
import { learningEngineService } from '../lib/learningEngine';

export default function ReviewQueueCard() {
  const queue = learningEngineService.getReviewQueue();
  const allErrors = learningEngineService.getErrors();
  const masteredCount = allErrors.filter(e => e.mastered).length;

  return (
    <div className="bg-surface border border-border-card rounded-lg p-6 hover:transition-shadow text-left space-y-4">
      <div className="flex items-center justify-between pb-1">
        <div className="flex items-center space-x-2">
          <RefreshCw className="w-5 h-5 text-warning-amber" />
          <h3 className="text-sm font-bold text-text-primary ">Takrorlash navbati</h3>
        </div>
        {queue.length > 0 && (
          <span className="text-xs tint-orange-500 text-warning-amber px-2.5 py-1 rounded-sm font-bold border border-orange-500/20">
            {queue.length} ta tayyor
          </span>
        )}
      </div>

      {queue.length === 0 ? (
        <div className="text-center py-4 space-y-2">
          <CheckCircle2 className="w-8 h-8 text-success-green mx-auto" />
          <p className="text-xs text-text-secondary">Bugun takrorlanadigan savollar yo'q!</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {queue.slice(0, 3).map((record, idx) => (
            <div
              key={record.questionId}
              className="flex items-start justify-between gap-3 p-3 bg-primary-bg/60 rounded-md border border-border-card/40"
            >
              <div className="flex-1 min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-text-primary line-clamp-1">
                  {record.questionText}
                </p>
                <p className="text-xs text-text-secondary font-bold ">{record.topic}</p>
              </div>
              <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                record.difficulty === 'hard' ? 'tint-rose-500 text-error-red' :
                record.difficulty === 'medium' ? 'tint-orange-500 text-warning-amber' :
                'tint-blue-500 text-blue-500'
              }`}>
                {record.difficulty}
              </span>
            </div>
          ))}

          {queue.length > 3 && (
            <p className="text-xs text-text-secondary text-center">
              + yana {queue.length - 3} ta savol
            </p>
          )}
        </div>
      )}

      <div className="pt-1 flex items-center justify-between">
        <p className="text-xs text-text-secondary">
          O'zlashtirilgan: <span className="font-bold text-success-green">{masteredCount} ta</span>
        </p>
        <Link
          to="/attestatsiya/xatolar"
          className="inline-flex items-center gap-1 text-xs font-bold text-accent-blue hover:underline"
        >
          <span>Xatolar daftari</span>
          <ChevronRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}
