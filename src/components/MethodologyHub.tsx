import React from 'react';
import { 
  BookOpen, 
  Scale, 
  Layers, 
  ShieldCheck, 
  Calculator, 
  HelpCircle, 
  FileCheck, 
  Sparkles,
  CheckCircle2
} from 'lucide-react';

export const MethodologyHub: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 text-gray-100">
      {/* Header */}
      <div className="bg-[#111216] border border-gray-800 rounded-sm p-4 shadow-xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-950 border border-indigo-800 rounded-sm text-indigo-400">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-mono tracking-wider uppercase text-white">
              VERITAS SCORING METHODOLOGY
            </h1>
            <p className="text-xs text-gray-400 font-sans mt-0.5">
              Transparent, Reproducible & Statistically Rigorous Specification (v3.2.0-SPEC)
            </p>
          </div>
        </div>

        <span className="px-3 py-1 bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono text-xs rounded-sm font-bold uppercase tracking-wider">
          OPEN SPECIFICATION
        </span>
      </div>

      {/* Section 1: Philosophy */}
      <div className="bg-[#111216] border border-gray-800 rounded-sm p-4 shadow-xl space-y-2">
        <h2 className="text-xs font-bold text-indigo-400 font-mono uppercase tracking-wider flex items-center gap-2">
          <FileCheck className="w-4 h-4" />
          1. Core Objective & Philosophy
        </h2>
        <p className="text-xs text-gray-300 leading-relaxed font-sans">
          The central objective of Veritas Reviews is to turn large numbers of heterogeneous critical opinions into a fair, transparent, and statistically robust measure of critical consensus. Unlike legacy aggregation systems that hide formulas or collapse scores into simple arithmetic means, Veritas preserves original scores, quantifies uncertainty, models Bayesian category priors, and detects review bomb anomalies.
        </p>
      </div>

      {/* Section 2: Scale Normalisation Matrix */}
      <div className="bg-[#111216] border border-gray-800 rounded-sm p-4 shadow-xl space-y-3">
        <h2 className="text-xs font-bold text-indigo-400 font-mono uppercase tracking-wider flex items-center gap-2">
          <Scale className="w-4 h-4" />
          2. Transparent Scale Normalisation
        </h2>
        <p className="text-xs text-gray-300 leading-relaxed font-sans">
          Reviews originate in diverse grading formats (10/10, 5/5, Letter grades, Thumbs Up/Down, Percentages). The normalisation layer converts scores into a continuous 0-100 score space while preserving original raw data:
        </p>

        <div className="overflow-x-auto rounded-sm border border-gray-800 bg-[#0A0B0D]">
          <table className="w-full text-left text-xs text-gray-300 font-mono">
            <thead className="bg-[#0A0B0D] border-b border-gray-800 text-gray-400">
              <tr>
                <th className="p-2.5 font-bold uppercase">ORIGINAL SCALE</th>
                <th className="p-2.5 font-bold uppercase">EXAMPLE INPUT</th>
                <th className="p-2.5 font-bold uppercase">CONVERSION METHOD</th>
                <th className="p-2.5 font-bold uppercase">MAPPED SCORE (0-100)</th>
                <th className="p-2.5 font-bold uppercase">CONFIDENCE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              <tr>
                <td className="p-2.5 font-bold text-white">Academic Letter Grade</td>
                <td className="p-2.5 text-amber-400">A+, A, B-</td>
                <td className="p-2.5 text-gray-400">Fixed grade mapping table</td>
                <td className="p-2.5 text-emerald-400 font-bold">A+ = 100, A = 95, B- = 75</td>
                <td className="p-2.5 text-gray-400">95%</td>
              </tr>
              <tr>
                <td className="p-2.5 font-bold text-white">5-Star Scale</td>
                <td className="p-2.5 text-amber-400">4.5 / 5 Stars</td>
                <td className="p-2.5 text-gray-400">Linear scaling (x20)</td>
                <td className="p-2.5 text-emerald-400 font-bold">90 / 100</td>
                <td className="p-2.5 text-gray-400">98%</td>
              </tr>
              <tr>
                <td className="p-2.5 font-bold text-white">10-Point Decimal</td>
                <td className="p-2.5 text-amber-400">9.3 / 10</td>
                <td className="p-2.5 text-gray-400">Linear scaling (x10)</td>
                <td className="p-2.5 text-emerald-400 font-bold">93 / 100</td>
                <td className="p-2.5 text-gray-400">100%</td>
              </tr>
              <tr>
                <td className="p-2.5 font-bold text-white">Binary Thumbs</td>
                <td className="p-2.5 text-amber-400">Thumbs Up / Down</td>
                <td className="p-2.5 text-gray-400">Binary sentiment binning</td>
                <td className="p-2.5 text-emerald-400 font-bold">Up = 90, Down = 30</td>
                <td className="p-2.5 text-gray-400">85%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 3: Bayesian Hierarchical Model */}
      <div className="bg-[#111216] border border-gray-800 rounded-sm p-4 shadow-xl space-y-3 font-mono text-xs">
        <h2 className="text-xs font-bold text-indigo-400 font-mono uppercase tracking-wider flex items-center gap-2">
          <Layers className="w-4 h-4" />
          3. Bayesian Hierarchical Shrinkage Formula
        </h2>
        <div className="p-3 bg-[#0A0B0D] rounded-sm border border-gray-800 space-y-2 text-gray-300">
          <div className="font-bold text-gray-400 uppercase text-[11px]">
            Posterior Mean Formula:
          </div>
          <div className="text-emerald-400 font-bold text-xs bg-[#111216] p-2.5 rounded-sm border border-gray-800">
            Posterior Mean = (M0 × Prior Mean + Σ (weight_i × score_i)) / (M0 + Σ weight_i)
          </div>
          <div className="text-gray-400 text-[11px] font-sans leading-relaxed pt-1">
            Where Prior Mean is the category prior mean (e.g. 76.5 for Video Games, 82.0 for Books), M0 = 10.0 is the virtual prior sample size, weight_i is critic/publication weight, and score_i is converted review score.
          </div>
        </div>
      </div>

      {/* Section 4: Anomaly Detection */}
      <div className="bg-[#111216] border border-gray-800 rounded-sm p-4 shadow-xl space-y-2">
        <h2 className="text-xs font-bold text-indigo-400 font-mono uppercase tracking-wider flex items-center gap-2">
          <ShieldCheck className="w-4 h-4" />
          4. Review Bombing & Anomaly Shield
        </h2>
        <p className="text-xs text-gray-300 leading-relaxed font-sans">
          To prevent review bombing, automated statistical anomaly detection evaluates time-burst clustering, score polarisation (e.g. 95% zero or 100 scores), and account creation timestamps. Flagged submissions are quarantined for review without altering verified critic aggregate scores.
        </p>
      </div>
    </div>
  );
};
