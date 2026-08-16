import React from 'react';
import { 
  Award, 
  Users, 
  Info, 
  ChevronRight, 
  ShieldAlert, 
  Clock, 
  HelpCircle,
  TrendingUp,
  Sparkles
} from 'lucide-react';
import { Work } from '../types';

interface WorkCardProps {
  work: Work;
  onSelect: (work: Work) => void;
  onOpenWhyThisScore: (work: Work, e: React.MouseEvent) => void;
}

export const WorkCard: React.FC<WorkCardProps> = ({
  work,
  onSelect,
  onOpenWhyThisScore,
}) => {
  const { scores } = work;
  const criticScore = scores.criticScore;
  const userScore = scores.userScore;
  const consensusTier = scores.consensusMetrics.tier;

  // Score Color Mapping
  let scoreBg = 'bg-emerald-600 text-white';
  let scoreBorder = 'border-emerald-500';

  if (criticScore >= 88) {
    scoreBg = 'bg-emerald-500 text-slate-950';
    scoreBorder = 'border-emerald-400';
  } else if (criticScore >= 75) {
    scoreBg = 'bg-teal-600 text-white';
    scoreBorder = 'border-teal-500';
  } else if (criticScore >= 60) {
    scoreBg = 'bg-amber-500 text-slate-950';
    scoreBorder = 'border-amber-400';
  } else {
    scoreBg = 'bg-rose-600 text-white';
    scoreBorder = 'border-rose-500';
  }

  // Consensus Tier Badge Color
  let tierBadge = 'bg-slate-800 text-slate-300 border-slate-700';
  if (consensusTier === 'VERY_STRONG') {
    tierBadge = 'bg-emerald-950 text-emerald-300 border-emerald-800';
  } else if (consensusTier === 'STRONG') {
    tierBadge = 'bg-teal-950 text-teal-300 border-teal-800';
  } else if (consensusTier === 'DIVIDED' || consensusTier === 'HIGHLY_POLARISED') {
    tierBadge = 'bg-rose-950 text-rose-300 border-rose-800 font-semibold';
  }

  return (
    <div
      onClick={() => onSelect(work)}
      className="group bg-[#111216] border border-gray-800 hover:border-indigo-500/60 rounded-sm overflow-hidden shadow-xl transition-all duration-200 flex flex-col cursor-pointer relative"
    >
      {/* Top Media Cover Banner */}
      <div className="relative h-44 w-full overflow-hidden bg-[#0A0B0D]">
        <img
          src={work.coverImage}
          alt={work.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-80 group-hover:opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111216] via-[#111216]/40 to-transparent" />

        {/* Category Badge & Year */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-sm bg-[#0A0B0D]/90 backdrop-blur-md text-[10px] font-mono font-bold text-indigo-400 border border-gray-700 uppercase tracking-widest">
            {work.category}
          </span>
          <span className="px-1.5 py-0.5 rounded-sm bg-[#0A0B0D]/80 backdrop-blur-md text-[10px] font-mono text-gray-400 border border-gray-800">
            {work.releaseYear}
          </span>
        </div>

        {/* Reassessment / Edition Indicator */}
        {work.editionOrPlatform && (
          <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-sm bg-indigo-950/90 text-[10px] font-mono text-indigo-300 border border-indigo-800">
            {work.editionOrPlatform}
          </div>
        )}

        {/* Score Overlay Badges */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between">
          <div>
            <span className={`inline-block text-xl font-mono font-black px-3 py-0.5 rounded-sm shadow-xl border ${scoreBg} ${scoreBorder}`}>
              {criticScore}
            </span>
            <span className="block text-[9px] font-mono text-gray-400 mt-1 uppercase tracking-widest font-bold">
              AGGREGATE SCORE
            </span>
          </div>

          <div className="text-right">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm bg-[#0A0B0D]/90 border border-gray-700 text-xs font-mono font-bold text-amber-400">
              <Users className="w-3 h-3 text-amber-400" />
              <span>{userScore > 0 ? userScore : 'N/A'}</span>
            </div>
            <span className="block text-[9px] font-mono text-gray-400 mt-1 uppercase tracking-widest font-bold">
              AUDIENCE SCORE
            </span>
          </div>
        </div>
      </div>

      {/* Main Card Body */}
      <div className="p-3.5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-1">
            {work.title}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5 font-medium">
            {work.creatorOrAuthor}
          </p>

          <p className="text-xs text-gray-400 mt-2 line-clamp-2 leading-relaxed font-sans">
            {work.summary}
          </p>
        </div>

        {/* Statistical Consensus & Uncertainty Info */}
        <div className="pt-2 border-t border-gray-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className={`px-2 py-0.5 rounded-sm text-[9px] font-mono font-bold uppercase tracking-wider border ${tierBadge}`}>
              {consensusTier.replace('_', ' ')} CONSENSUS
            </span>
            <span className="text-[10px] font-mono text-gray-400">
              CI: [{work.scores.dispersion.ci95Lower}, {work.scores.dispersion.ci95Upper}]
            </span>
          </div>

          <div className="flex items-center justify-between text-[10px] text-gray-400 font-mono">
            <span>{work.criticReviews.length} Verified Reviews</span>
            <span className="text-gray-600">•</span>
            <span>SD: ±{work.scores.dispersion.stdDev}</span>
          </div>
        </div>

        {/* Footer Quick Action Bar */}
        <div className="pt-2 border-t border-gray-800 flex items-center justify-between gap-2 text-xs">
          <button
            onClick={(e) => onOpenWhyThisScore(work, e)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#1A1C21] hover:bg-[#22252C] text-indigo-300 font-mono text-[10px] uppercase font-semibold transition-colors border border-gray-700"
            title="View exact mathematical score calculation breakdown"
          >
            <HelpCircle className="w-3 h-3 text-indigo-400" />
            <span>Why This Score?</span>
          </button>

          <span className="flex items-center gap-1 text-gray-400 group-hover:text-white font-mono text-[11px]">
            <span>Profile</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform text-indigo-400" />
          </span>
        </div>
      </div>
    </div>
  );
};
