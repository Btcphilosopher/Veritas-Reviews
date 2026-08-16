import React from 'react';
import { 
  X, 
  HelpCircle, 
  Calculator, 
  ShieldCheck, 
  Layers, 
  Scale, 
  Sparkles,
  Info,
  ChevronRight,
  Terminal
} from 'lucide-react';
import { Work } from '../types';

interface WhyThisScoreModalProps {
  work: Work | null;
  onClose: () => void;
  onOpenRLab: (work: Work) => void;
}

export const WhyThisScoreModal: React.FC<WhyThisScoreModalProps> = ({
  work,
  onClose,
  onOpenRLab,
}) => {
  if (!work) return null;

  const { scores } = work;
  const bayes = scores.bayesian;
  const disp = scores.dispersion;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0B0D]/90 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0F1014] border border-gray-800 rounded-sm max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl divide-y divide-gray-800 text-gray-200">
        {/* Header */}
        <div className="p-5 flex items-center justify-between bg-[#0A0B0D] sticky top-0 z-10 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-sm bg-indigo-950/80 border border-indigo-800/80 flex items-center justify-center text-indigo-400">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white font-mono uppercase tracking-wider">Score Explainability & Proof</h2>
                <span className="text-[10px] px-2 py-0.5 rounded-sm bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono font-bold">
                  TRANSPARENT SPEC
                </span>
              </div>
              <p className="text-xs text-gray-400">
                Mathematical breakdown for <span className="text-gray-200 font-semibold">{work.title}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-sm text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-700 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6">
          {/* Top Score Summary Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#0A0B0D] p-4 rounded-sm border border-gray-800">
            <div>
              <div className="text-[10px] font-mono text-gray-500 uppercase font-bold">FINAL CRITIC SCORE</div>
              <div className="text-3xl font-mono font-bold text-emerald-400 mt-1">
                {scores.criticScore} <span className="text-xs text-gray-500">/ 100</span>
              </div>
              <div className="text-[11px] text-gray-400 mt-0.5">Weighted Bayesian Aggregate</div>
            </div>

            <div>
              <div className="text-[10px] font-mono text-gray-500 uppercase font-bold">SIMPLE AVERAGE</div>
              <div className="text-2xl font-mono font-bold text-gray-300 mt-1">
                {bayes.comparison.simpleAverage}
              </div>
              <div className="text-[11px] text-gray-500 mt-0.5">Raw Unweighted Mean</div>
            </div>

            <div>
              <div className="text-[10px] font-mono text-gray-500 uppercase font-bold">95% CONFIDENCE INTERVAL</div>
              <div className="text-xl font-mono font-bold text-indigo-400 mt-1">
                [{disp.ci95Lower}, {disp.ci95Upper}]
              </div>
              <div className="text-[11px] text-gray-400 mt-0.5">
                Uncertainty Level: <span className="font-semibold text-emerald-400">{disp.uncertaintyLevel}</span>
              </div>
            </div>
          </div>

          {/* Step 1: Normalisation Layer */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-indigo-400 uppercase font-mono flex items-center gap-2 tracking-wider">
              <Scale className="w-4 h-4" />
              1. Normalisation & Provenance Matrix
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              Heterogeneous original scales (Letter Grades, 10/10, 5/5, Percentages, Thumbs) are mathematically mapped into a continuous 0-100 score space without destroying original source data:
            </p>

            <div className="overflow-x-auto rounded-sm border border-gray-800 bg-[#0A0B0D]">
              <table className="w-full text-left text-xs text-gray-300 font-mono">
                <thead className="bg-[#111216] text-gray-400 border-b border-gray-800">
                  <tr>
                    <th className="p-2.5">PUBLICATION</th>
                    <th className="p-2.5">CRITIC</th>
                    <th className="p-2.5">ORIGINAL SCORE</th>
                    <th className="p-2.5">ORIGINAL SCALE</th>
                    <th className="p-2.5">NORMALISED (0-100)</th>
                    <th className="p-2.5">CONFIDENCE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {work.criticReviews.map((rev) => (
                    <tr key={rev.reviewId} className="hover:bg-[#111216]">
                      <td className="p-2.5 font-sans font-medium text-white">{rev.publicationName}</td>
                      <td className="p-2.5 text-gray-400">{rev.criticName}</td>
                      <td className="p-2.5 text-amber-400 font-bold">{rev.originalScoreStr}</td>
                      <td className="p-2.5 text-gray-400 text-[10px]">{rev.originalScale}</td>
                      <td className="p-2.5 text-emerald-400 font-bold">{rev.normalisedScore}</td>
                      <td className="p-2.5 text-gray-400">
                        {Math.round(rev.conversionMeta.confidence * 100)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Step 2: Weighting & Bayesian Shrinkage */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-indigo-400 uppercase font-mono flex items-center gap-2 tracking-wider">
              <Layers className="w-4 h-4" />
              2. Bayesian Hierarchical Shrinkage Model
            </h3>
            <div className="p-4 bg-[#0A0B0D] rounded-sm border border-gray-800 text-xs text-gray-300 space-y-2 font-mono">
              <div className="flex justify-between">
                <span>Category Prior Mean ({work.category}):</span>
                <span className="text-gray-100 font-bold">{bayes.priorMean}</span>
              </div>
              <div className="flex justify-between">
                <span>Category Prior Virtual Sample Size (M0):</span>
                <span className="text-gray-100 font-bold">{bayes.priorWeight}</span>
              </div>
              <div className="flex justify-between">
                <span>Prior Shrinkage Effect:</span>
                <span className="text-emerald-400 font-bold">{bayes.shrinkagePercentage}% adjustment toward prior</span>
              </div>
              <div className="pt-2 border-t border-gray-800 text-gray-400 font-sans leading-relaxed text-[11px]">
                Formula: Posterior Mean = (M0 × Prior Mean + Σ (weight_i × score_i)) / (M0 + Σ weight_i).
                This ensures small sample sizes (e.g. 3 reviews) do not over-react or dominate ranking comparisons over works with 200 reviews.
              </div>
            </div>
          </div>

          {/* Step 3: Dispersion & Consensus Index */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-indigo-400 uppercase font-mono flex items-center gap-2 tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              3. Statistical Dispersion & Consensus Tier
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono text-gray-300">
              <div className="p-3 bg-[#0A0B0D] rounded-sm border border-gray-800">
                <div className="text-[10px] text-gray-500 uppercase font-bold">STD DEV (sigma)</div>
                <div className="text-lg font-bold text-white mt-1">±{disp.stdDev}</div>
              </div>
              <div className="p-3 bg-[#0A0B0D] rounded-sm border border-gray-800">
                <div className="text-[10px] text-gray-500 uppercase font-bold">INTERQUARTILE (IQR)</div>
                <div className="text-lg font-bold text-white mt-1">{disp.iqr} pts</div>
              </div>
              <div className="p-3 bg-[#0A0B0D] rounded-sm border border-gray-800">
                <div className="text-[10px] text-gray-500 uppercase font-bold">AGREEMENT %</div>
                <div className="text-lg font-bold text-emerald-400 mt-1">
                  {scores.consensusMetrics.agreementPercentage}%
                </div>
              </div>
              <div className="p-3 bg-[#0A0B0D] rounded-sm border border-gray-800">
                <div className="text-[10px] text-gray-500 uppercase font-bold">CONSENSUS TIER</div>
                <div className="text-xs font-bold text-indigo-300 mt-1.5">
                  {scores.consensusMetrics.tier}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 bg-[#0A0B0D] border-t border-gray-800 flex items-center justify-between">
          <div className="text-xs text-gray-500 font-mono">
            Methodology: v3.2.0-SPEC • Reproducible in R / Stan
          </div>

          <button
            onClick={() => {
              onClose();
              onOpenRLab(work);
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-sm bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold transition-colors shadow-lg uppercase tracking-wider"
          >
            <Terminal className="w-4 h-4" />
            <span>OPEN IN R STUDIO LAB</span>
          </button>
        </div>
      </div>
    </div>
  );
};
