import React, { useState } from 'react';
import { 
  X, 
  Award, 
  Users, 
  Clock, 
  ShieldCheck, 
  BarChart2, 
  Layers, 
  HelpCircle, 
  Terminal, 
  ThumbsUp, 
  AlertTriangle, 
  TrendingUp, 
  Sparkles,
  MessageSquare,
  CheckCircle2,
  Calendar,
  Zap,
  Star
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { Work, Review, UserReview } from '../types';

interface WorkDetailModalProps {
  work: Work | null;
  onClose: () => void;
  onOpenWhyThisScore: (work: Work) => void;
  onOpenRLab: (work: Work) => void;
  onSubmitUserReview: (workId: string, rating: number, text: string) => void;
}

export const WorkDetailModal: React.FC<WorkDetailModalProps> = ({
  work,
  onClose,
  onOpenWhyThisScore,
  onOpenRLab,
  onSubmitUserReview,
}) => {
  if (!work) return null;

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'CRITIC_REVIEWS' | 'USER_REVIEWS' | 'TEMPORAL' | 'ASPECTS'>('OVERVIEW');
  const [userRatingInput, setUserRatingInput] = useState<number>(85);
  const [userReviewTextInput, setUserReviewTextInput] = useState<string>('');
  const [userSubmitSuccess, setUserSubmitSuccess] = useState<boolean>(false);

  const { scores } = work;
  const disp = scores.dispersion;
  const bayes = scores.bayesian;
  const anomaly = scores.anomalyReport;

  // Build Histogram buckets (10-point ranges: 0-10, 11-20, ... 91-100)
  const histogramBuckets = [
    { range: '0-20', count: 0 },
    { range: '21-40', count: 0 },
    { range: '41-60', count: 0 },
    { range: '61-70', count: 0 },
    { range: '71-80', count: 0 },
    { range: '81-90', count: 0 },
    { range: '91-100', count: 0 },
  ];

  work.criticReviews.forEach((r) => {
    const s = r.normalisedScore;
    if (s <= 20) histogramBuckets[0].count++;
    else if (s <= 40) histogramBuckets[1].count++;
    else if (s <= 60) histogramBuckets[2].count++;
    else if (s <= 70) histogramBuckets[3].count++;
    else if (s <= 80) histogramBuckets[4].count++;
    else if (s <= 90) histogramBuckets[5].count++;
    else histogramBuckets[6].count++;
  });

  const handleUserReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (userRatingInput < 0 || userRatingInput > 100) return;
    onSubmitUserReview(work.workId, userRatingInput, userReviewTextInput);
    setUserSubmitSuccess(true);
    setUserReviewTextInput('');
    setTimeout(() => setUserSubmitSuccess(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#0A0B0D]/90 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="bg-[#0F1014] border border-gray-800 rounded-sm max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl divide-y divide-gray-800 text-gray-200 overflow-hidden my-auto">
        {/* Top Banner & Header */}
        <div className="relative bg-[#0A0B0D] border-b border-gray-800">
          <div className="h-44 sm:h-56 w-full relative overflow-hidden">
            <img
              src={work.coverImage}
              alt={work.title}
              className="w-full h-full object-cover opacity-20 blur-sm scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F1014] via-[#0A0B0D]/80 to-transparent" />
          </div>

          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-sm bg-[#1A1C21] hover:bg-gray-800 text-gray-300 hover:text-white border border-gray-700 z-20 transition-colors shadow-lg"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Work Meta Overlay */}
          <div className="absolute bottom-4 left-4 right-4 sm:left-6 sm:right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 z-10">
            <div className="flex items-end gap-4">
              <img
                src={work.coverImage}
                alt={work.title}
                className="w-20 h-28 sm:w-28 sm:h-36 object-cover rounded-sm border-2 border-gray-700 shadow-2xl shrink-0"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-sm bg-indigo-950 text-indigo-300 border border-indigo-800 text-xs font-mono font-bold uppercase tracking-wider">
                    {work.category}
                  </span>
                  <span className="text-xs font-mono text-gray-400">{work.releaseYear}</span>
                  {work.editionOrPlatform && (
                    <span className="px-2 py-0.5 rounded-sm bg-[#1A1C21] text-gray-300 border border-gray-700 text-xs font-mono">
                      {work.editionOrPlatform}
                    </span>
                  )}
                </div>

                <h1 className="text-xl sm:text-3xl font-extrabold text-white leading-tight">
                  {work.title}
                </h1>
                <p className="text-xs sm:text-sm text-gray-300 font-medium">
                  Created by <span className="text-indigo-400 font-semibold">{work.creatorOrAuthor}</span>
                </p>
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  {work.genres.map((g) => (
                    <span key={g} className="px-2 py-0.5 rounded-sm bg-[#1A1C21] text-gray-400 text-[10px] font-mono border border-gray-800">
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Action Triggers */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                onClick={() => onOpenWhyThisScore(work)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#1A1C21] hover:bg-gray-800 text-indigo-300 font-mono text-xs font-semibold border border-gray-700 transition-colors shadow-lg uppercase"
              >
                <HelpCircle className="w-4 h-4 text-indigo-400" />
                <span>Why This Score?</span>
              </button>

              <button
                onClick={() => {
                  onClose();
                  onOpenRLab(work);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-semibold transition-colors shadow-lg uppercase"
              >
                <Terminal className="w-4 h-4" />
                <span>R Studio Lab</span>
              </button>
            </div>
          </div>
        </div>

        {/* Multi-Score Grid Banner */}
        <div className="p-4 bg-[#0A0B0D] border-b border-gray-800 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-center font-mono">
          <div className="p-2.5 rounded-sm bg-[#111216] border border-gray-800">
            <div className="text-[10px] text-gray-500 uppercase font-bold">CRITIC SCORE</div>
            <div className="text-2xl font-black text-emerald-400 mt-1">{scores.criticScore}</div>
            <div className="text-[9px] text-gray-500 mt-0.5">Weighted Bayes</div>
          </div>

          <div className="p-2.5 rounded-sm bg-[#111216] border border-gray-800">
            <div className="text-[10px] text-gray-500 uppercase font-bold">USER SCORE</div>
            <div className="text-2xl font-black text-amber-400 mt-1">
              {scores.userScore > 0 ? scores.userScore : 'N/A'}
            </div>
            <div className="text-[9px] text-gray-500 mt-0.5">Audience Mean</div>
          </div>

          <div className="p-2.5 rounded-sm bg-[#111216] border border-gray-800">
            <div className="text-[10px] text-gray-500 uppercase font-bold">CONSENSUS</div>
            <div className="text-xs font-bold text-indigo-400 mt-2 truncate">
              {scores.consensusMetrics.tier}
            </div>
            <div className="text-[9px] text-gray-500 mt-0.5">{scores.consensusMetrics.agreementPercentage}% Agree</div>
          </div>

          <div className="p-2.5 rounded-sm bg-[#111216] border border-gray-800">
            <div className="text-[10px] text-gray-500 uppercase font-bold">QUALITY-ADJ.</div>
            <div className="text-2xl font-bold text-teal-300 mt-1">{scores.qualityAdjustedScore}</div>
            <div className="text-[9px] text-gray-500 mt-0.5">Uncertainty Calibrated</div>
          </div>

          <div className="p-2.5 rounded-sm bg-[#111216] border border-gray-800">
            <div className="text-[10px] text-gray-500 uppercase font-bold">AGREEMENT</div>
            <div className="text-2xl font-bold text-indigo-300 mt-1">{scores.reviewerAgreementScore}</div>
            <div className="text-[9px] text-gray-500 mt-0.5">Low Dispersion</div>
          </div>

          <div className="p-2.5 rounded-sm bg-[#111216] border border-gray-800">
            <div className="text-[10px] text-gray-500 uppercase font-bold">IMPACT</div>
            <div className="text-2xl font-bold text-purple-300 mt-1">{scores.culturalImpactScore}</div>
            <div className="text-[9px] text-gray-500 mt-0.5">Citation Weight</div>
          </div>

          <div className="p-2.5 rounded-sm bg-[#111216] border border-gray-800 col-span-2 sm:col-span-1">
            <div className="text-[10px] text-gray-500 uppercase font-bold">LONGEVITY</div>
            <div className="text-2xl font-bold text-indigo-400 mt-1">{scores.longevityScore}</div>
            <div className="text-[9px] text-gray-500 mt-0.5">Reassessment</div>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="px-6 py-2 bg-[#111216] border-b border-gray-800 flex items-center gap-2 overflow-x-auto font-mono">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'OVERVIEW' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            Statistical Summary
          </button>
          <button
            onClick={() => setActiveTab('CRITIC_REVIEWS')}
            className={`px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'CRITIC_REVIEWS' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            Critic Reviews ({work.criticReviews.length})
          </button>
          <button
            onClick={() => setActiveTab('USER_REVIEWS')}
            className={`px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'USER_REVIEWS' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            User Reviews ({work.userReviews.length})
          </button>
          <button
            onClick={() => setActiveTab('ASPECTS')}
            className={`px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'ASPECTS' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            Category Aspects ({work.aspects.length})
          </button>
          <button
            onClick={() => setActiveTab('TEMPORAL')}
            className={`px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors ${
              activeTab === 'TEMPORAL' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            Reassessment History
          </button>
        </div>

        {/* Main Tab Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {activeTab === 'OVERVIEW' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Summary & Score Distribution Histogram */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-bold text-indigo-400 uppercase font-mono mb-2 tracking-wider">
                    Work Summary & Context
                  </h3>
                  <p className="text-xs text-gray-300 leading-relaxed font-sans bg-[#0A0B0D] p-4 rounded-sm border border-gray-800">
                    {work.summary}
                  </p>
                </div>

                {/* Score Histogram */}
                <div>
                  <h3 className="text-xs font-bold text-indigo-400 uppercase font-mono mb-2 flex items-center justify-between tracking-wider">
                    <span>Score Dispersion Histogram</span>
                    <span className="text-xs font-normal text-gray-400">SD: ±{disp.stdDev}</span>
                  </h3>
                  <div className="bg-[#0A0B0D] p-4 rounded-sm border border-gray-800 h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={histogramBuckets}>
                        <XAxis dataKey="range" stroke="#64748b" fontSize={10} tickLine={false} />
                        <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#111216', borderColor: '#374151', borderRadius: '2px', fontSize: '12px' }}
                        />
                        <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                          {histogramBuckets.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={index >= 5 ? '#10b981' : index >= 3 ? '#6366f1' : '#f43f5e'}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Analytical Consensus Summary */}
                <div className="bg-[#0A0B0D] p-4 rounded-sm border border-gray-800 space-y-3">
                  <h3 className="text-xs font-bold text-emerald-400 font-mono uppercase flex items-center gap-1.5 tracking-wider">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    Statistical Consensus Highlights
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="font-semibold text-gray-300 font-mono">Praise Highlights:</span>
                      <div className="flex gap-1.5 flex-wrap mt-1">
                        {scores.consensusMetrics.summaryPraise.map((p) => (
                          <span key={p} className="px-2 py-0.5 rounded-sm bg-emerald-950/80 text-emerald-300 border border-emerald-800 text-[10px] font-mono">
                            + {p}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-300 font-mono">Criticism Points:</span>
                      <div className="flex gap-1.5 flex-wrap mt-1">
                        {scores.consensusMetrics.summaryCriticism.map((c) => (
                          <span key={c} className="px-2 py-0.5 rounded-sm bg-amber-950/80 text-amber-300 border border-amber-800 text-[10px] font-mono">
                            - {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Bayesian Comparison & Anomaly Shield */}
              <div className="space-y-6">
                {/* Bayesian Comparison Panel */}
                <div className="bg-[#0A0B0D] p-4 rounded-sm border border-gray-800 space-y-3 font-mono text-xs">
                  <h3 className="text-xs font-bold text-indigo-400 uppercase flex items-center gap-2 tracking-wider">
                    <Layers className="w-4 h-4" />
                    Model Comparison Engine
                  </h3>

                  <div className="space-y-2">
                    <div className="p-2.5 rounded-sm bg-[#111216] flex justify-between items-center border border-gray-800">
                      <span className="text-gray-400">Simple Unweighted Mean:</span>
                      <span className="text-gray-200 font-bold">{bayes.comparison.simpleAverage}</span>
                    </div>
                    <div className="p-2.5 rounded-sm bg-[#111216] flex justify-between items-center border border-gray-800">
                      <span className="text-gray-400">Weighted Critic Mean:</span>
                      <span className="text-gray-200 font-bold">{bayes.comparison.weightedAverage}</span>
                    </div>
                    <div className="p-2.5 rounded-sm bg-emerald-950/60 flex justify-between items-center border border-emerald-800 text-emerald-300 font-bold">
                      <span>Bayesian Posterior Estimate:</span>
                      <span className="text-lg">{bayes.comparison.bayesianEstimate}</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-gray-400 font-sans leading-relaxed pt-1">
                    Bayesian estimate shrinks small sample variance toward the category prior ({bayes.priorMean}) by {bayes.shrinkagePercentage}%.
                  </p>
                </div>

                {/* Review Bomb & Anomaly Shield Report */}
                <div className="bg-[#0A0B0D] p-4 rounded-sm border border-gray-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-indigo-400 font-mono uppercase flex items-center gap-2 tracking-wider">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      Anti-Manipulation Shield
                    </h3>
                    <span className={`px-2 py-0.5 rounded-sm text-[10px] font-mono font-bold ${
                      anomaly.overallStatus === 'NORMAL' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-rose-950 text-rose-300 border border-rose-800'
                    }`}>
                      STATUS: {anomaly.overallStatus}
                    </span>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed font-sans">
                    {anomaly.explanation}
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div className="p-2 bg-[#111216] rounded-sm border border-gray-800">
                      <div className="text-[10px] text-gray-500 uppercase font-bold">CLUSTERING RISK</div>
                      <div className="text-sm font-bold text-white mt-0.5">{anomaly.clusteringScore}%</div>
                    </div>
                    <div className="p-2 bg-[#111216] rounded-sm border border-gray-800">
                      <div className="text-[10px] text-gray-500 uppercase font-bold">BOT PATTERN RISK</div>
                      <div className="text-sm font-bold text-white mt-0.5">{anomaly.botPatternLikelihood}%</div>
                    </div>
                  </div>
                </div>

                {/* Submit User Rating Form */}
                <div className="bg-[#0A0B0D] p-4 rounded-sm border border-gray-800 space-y-3">
                  <h3 className="text-xs font-bold text-white font-mono uppercase tracking-wider">
                    Submit Audience Rating
                  </h3>

                  <form onSubmit={handleUserReviewSubmit} className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs font-mono text-gray-300 mb-1">
                        <span>Your Rating (0-100):</span>
                        <span className="font-bold text-emerald-400">{userRatingInput} / 100</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={userRatingInput}
                        onChange={(e) => setUserRatingInput(parseInt(e.target.value))}
                        className="w-full accent-emerald-500 cursor-pointer"
                      />
                    </div>

                    <textarea
                      placeholder="Write brief review comments (optional)..."
                      value={userReviewTextInput}
                      onChange={(e) => setUserReviewTextInput(e.target.value)}
                      rows={2}
                      className="w-full p-2.5 text-xs bg-[#111216] border border-gray-800 rounded-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-indigo-500 font-sans"
                    />

                    <button
                      type="submit"
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold font-mono text-xs rounded-sm transition-colors shadow-lg uppercase tracking-wider"
                    >
                      SUBMIT VERIFIED AUDIENCE RATING
                    </button>

                    {userSubmitSuccess && (
                      <p className="text-xs text-emerald-400 font-mono text-center animate-fade-in">
                        ✓ Rating recorded and processed through anomaly shield!
                      </p>
                    )}
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Critic Reviews */}
          {activeTab === 'CRITIC_REVIEWS' && (
            <div className="space-y-4">
              <div className="p-3 bg-[#0A0B0D] rounded-sm border border-gray-800 text-xs font-mono text-gray-400 flex items-center justify-between">
                <span>VERIFIED PUBLICATIONS & CRITICS ({work.criticReviews.length})</span>
                <span>ORIGINAL SCALE VS NORMALISED 0-100</span>
              </div>

              <div className="space-y-3">
                {work.criticReviews.map((rev) => (
                  <div key={rev.reviewId} className="bg-[#0A0B0D] p-4 rounded-sm border border-gray-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-bold text-white">{rev.publicationName}</span>
                        <span className="text-xs text-gray-400 ml-2">by {rev.criticName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded-sm border border-amber-800">
                          {rev.originalScoreStr} ({rev.originalScale})
                        </span>
                        <span className="text-sm font-mono font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-sm border border-emerald-800">
                          {rev.normalisedScore} / 100
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-gray-300 font-sans italic border-l-2 border-indigo-500 pl-3 py-1">
                      "{rev.reviewText}"
                    </p>

                    <div className="flex items-center justify-between text-[10px] font-mono text-gray-500 pt-1">
                      <span>Conversion Method: {rev.conversionMeta.conversionMethod}</span>
                      <span>Confidence: {Math.round(rev.conversionMeta.confidence * 100)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 3: User Reviews */}
          {activeTab === 'USER_REVIEWS' && (
            <div className="space-y-4">
              <div className="space-y-3">
                {work.userReviews.length === 0 ? (
                  <div className="p-8 text-center text-xs text-gray-500 font-mono">
                    No audience reviews submitted yet. Use the form in Overview to be the first!
                  </div>
                ) : (
                  work.userReviews.map((ur) => (
                    <div key={ur.reviewId} className="bg-[#0A0B0D] p-4 rounded-sm border border-gray-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <img src={ur.userAvatar} alt={ur.userName} className="w-7 h-7 rounded-full object-cover" />
                          <div>
                            <span className="text-xs font-bold text-gray-200">{ur.userName}</span>
                            <span className="text-[10px] text-gray-500 font-mono ml-2">Account age: {ur.accountAgeDays}d</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {ur.verifiedPurchase && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-sm bg-emerald-950 text-emerald-300 border border-emerald-800">
                              VERIFIED
                            </span>
                          )}
                          <span className="text-sm font-mono font-bold text-amber-400 bg-[#111216] px-2 py-0.5 rounded-sm border border-gray-800">
                            {ur.rating} / 100
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-gray-300 font-sans">
                        {ur.reviewText}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Tab 4: Aspect Breakdown */}
          {activeTab === 'ASPECTS' && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold font-mono text-indigo-400 uppercase tracking-wider">
                Category-Specific Quality Aspects ({work.category})
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {work.aspects.map((asp) => (
                  <div key={asp.aspectName} className="bg-[#0A0B0D] p-4 rounded-sm border border-gray-800 space-y-2">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="font-bold text-white">{asp.aspectName}</span>
                      <span className="text-emerald-400 font-bold">{asp.score} / 100</span>
                    </div>

                    <div className="w-full h-2 bg-[#111216] rounded-full overflow-hidden border border-gray-800">
                      <div
                        className="h-full bg-indigo-600"
                        style={{ width: `${asp.score}%` }}
                      />
                    </div>

                    <div className="flex justify-between text-[10px] font-mono text-gray-500">
                      <span>{asp.praiseRatio}% Praise Ratio</span>
                      <span>N = {asp.sampleSize} critics evaluated</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 5: Reassessment Timeline */}
          {activeTab === 'TEMPORAL' && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold font-mono text-indigo-400 uppercase tracking-wider">
                Historical Reassessment & Re-release Trajectory
              </h3>

              <div className="space-y-3 relative border-l-2 border-gray-800 pl-4 ml-2">
                {work.temporalHistory.map((t, idx) => (
                  <div key={idx} className="relative bg-[#0A0B0D] p-4 rounded-sm border border-gray-800 space-y-1">
                    <div className="w-3 h-3 rounded-full bg-indigo-500 absolute -left-[23px] top-5 border-2 border-[#0F1014]" />
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-mono text-gray-400">{t.date}</span>
                      <span className="text-sm font-mono font-bold text-emerald-400">{t.score} / 100</span>
                    </div>
                    <div className="text-sm font-bold text-white">{t.eventTitle}</div>
                    <p className="text-xs text-gray-300 font-sans">{t.notes}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
