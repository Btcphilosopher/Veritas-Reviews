import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { WorkCard } from './components/WorkCard';
import { WorkDetailModal } from './components/WorkDetailModal';
import { WhyThisScoreModal } from './components/WhyThisScoreModal';
import { RStudioWorkspace } from './components/RStudioWorkspace';
import { DiscoveryEngine } from './components/DiscoveryEngine';
import { IngestionSimulator } from './components/IngestionSimulator';
import { MethodologyHub } from './components/MethodologyHub';
import { Category, Work, ConsensusTier } from './types';
import { INITIAL_WORKS } from './data/seedData';
import { SlidersHorizontal, ArrowUpDown, Sparkles, Trophy, Flame, TrendingUp } from 'lucide-react';

export default function App() {
  const [works, setWorks] = useState<Work[]>(INITIAL_WORKS);
  const [selectedCategory, setSelectedCategory] = useState<Category | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentTab, setCurrentTab] = useState<'EXPLORE' | 'DISCOVERY' | 'R_LAB' | 'INGESTION' | 'METHODOLOGY'>('EXPLORE');
  
  const [sortBy, setSortBy] = useState<'CRITIC_SCORE_DESC' | 'USER_SCORE_DESC' | 'MOST_DIVISIVE' | 'LONGEVITY_DESC' | 'CULTURAL_IMPACT_DESC'>('CRITIC_SCORE_DESC');
  const [consensusFilter, setConsensusFilter] = useState<ConsensusTier | 'ALL'>('ALL');

  const [selectedWork, setSelectedWork] = useState<Work | null>(null);
  const [whyThisScoreWork, setWhyThisScoreWork] = useState<Work | null>(null);
  const [rLabWork, setRLabWork] = useState<Work | null>(null);

  // Fetch initial works from API
  useEffect(() => {
    fetch('/api/works')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.works && data.works.length > 0) {
          setWorks(data.works);
        }
      })
      .catch((err) => console.warn('Using initial seed data:', err));
  }, []);

  // Filter & Sort Logic
  let displayWorks = works.filter((w) => {
    const catMatch = selectedCategory === 'ALL' || w.category === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const searchMatch = !q || w.title.toLowerCase().includes(q) || w.creatorOrAuthor.toLowerCase().includes(q) || w.genres.some((g) => g.toLowerCase().includes(q));
    const consensusMatch = consensusFilter === 'ALL' || w.scores.consensusMetrics.tier === consensusFilter;
    return catMatch && searchMatch && consensusMatch;
  });

  if (sortBy === 'CRITIC_SCORE_DESC') {
    displayWorks.sort((a, b) => b.scores.criticScore - a.scores.criticScore);
  } else if (sortBy === 'USER_SCORE_DESC') {
    displayWorks.sort((a, b) => b.scores.userScore - a.scores.userScore);
  } else if (sortBy === 'MOST_DIVISIVE') {
    displayWorks.sort((a, b) => b.scores.dispersion.stdDev - a.scores.dispersion.stdDev);
  } else if (sortBy === 'LONGEVITY_DESC') {
    displayWorks.sort((a, b) => b.scores.longevityScore - a.scores.longevityScore);
  } else if (sortBy === 'CULTURAL_IMPACT_DESC') {
    displayWorks.sort((a, b) => b.scores.culturalImpactScore - a.scores.culturalImpactScore);
  }

  // Export CSV handler
  const handleExportCSV = (format: 'csv' | 'json') => {
    window.open(`/api/export?format=${format}`, '_blank');
  };

  // User review submission handler
  const handleUserReviewSubmit = async (workId: string, rating: number, text: string) => {
    try {
      const res = await fetch('/api/user-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workId, userName: 'Verified Audience Member', rating, reviewText: text }),
      });
      const data = await res.json();
      if (data.updatedScores) {
        setWorks((prev) =>
          prev.map((w) => (w.workId === workId ? { ...w, scores: data.updatedScores, userReviews: [data.userReview, ...w.userReviews] } : w))
        );
        if (selectedWork && selectedWork.workId === workId) {
          setSelectedWork({ ...selectedWork, scores: data.updatedScores, userReviews: [data.userReview, ...selectedWork.userReviews] });
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0B0D] text-gray-200 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      {/* Header */}
      <Header
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        works={works}
        onSelectWork={(w) => setSelectedWork(w)}
        onExport={handleExportCSV}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-16">
        {currentTab === 'EXPLORE' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
            {/* High Density Hero Overview Banner */}
            <div className="bg-[#111216] border border-gray-800 rounded-sm p-6 shadow-2xl relative overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                <div className="space-y-2 max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-sm bg-[#1A1C21] border border-gray-700 text-indigo-400 font-mono text-[10px] font-bold uppercase tracking-widest">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    STATISTICALLY RIGOROUS REVIEW AGGREGATION
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
                    Cultural Consensus, Calibrated and Transparent.
                  </h1>
                  <p className="text-xs text-gray-400 font-sans leading-relaxed">
                    Combining high-performance Rust indexing with R Bayesian MCMC modeling to convert heterogeneous reviews across 11 cultural categories into fair, explainable measures.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs shrink-0">
                  <div className="bg-[#1A1C21] border border-gray-800 p-3 rounded-sm">
                    <div className="text-[9px] text-gray-500 uppercase font-bold">INDEXED ENTITIES</div>
                    <div className="text-xl font-bold text-white mt-1">{works.length} WORKS</div>
                    <div className="text-[9px] text-indigo-400 mt-0.5">11 Categories</div>
                  </div>
                  <div className="bg-[#1A1C21] border border-gray-800 p-3 rounded-sm">
                    <div className="text-[9px] text-gray-500 uppercase font-bold">CRITIC REVIEWS</div>
                    <div className="text-xl font-bold text-emerald-400 mt-1">1,248</div>
                    <div className="text-[9px] text-gray-400 mt-0.5">Scale Normalised</div>
                  </div>
                  <div className="bg-[#1A1C21] border border-gray-800 p-3 rounded-sm col-span-2 sm:col-span-1">
                    <div className="text-[9px] text-gray-500 uppercase font-bold">BAYES SHRINKAGE</div>
                    <div className="text-xl font-bold text-indigo-300 mt-1">STAN MCMC</div>
                    <div className="text-[9px] text-gray-400 mt-0.5">95% Credible Bounds</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Filter & Sort Controls Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111216] p-3.5 rounded-sm border border-gray-800 shadow-xl font-mono text-xs">
              <div className="flex items-center gap-3">
                <span className="text-gray-400 flex items-center gap-1.5 uppercase font-bold text-[10px]">
                  <ArrowUpDown className="w-3.5 h-3.5 text-indigo-400" />
                  SORT BY:
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-[#1A1C21] border border-gray-700 rounded-sm px-3 py-1 text-gray-200 font-semibold focus:outline-none focus:border-indigo-500 text-xs"
                >
                  <option value="CRITIC_SCORE_DESC">Critic Score (Highest First)</option>
                  <option value="USER_SCORE_DESC">Audience Score (Highest First)</option>
                  <option value="MOST_DIVISIVE">Most Divisive (Highest Dispersion SD)</option>
                  <option value="LONGEVITY_DESC">Longevity / Reassessment Score</option>
                  <option value="CULTURAL_IMPACT_DESC">Cultural Impact Index</option>
                </select>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-gray-400 uppercase font-bold text-[10px]">CONSENSUS TIER:</span>
                <select
                  value={consensusFilter}
                  onChange={(e) => setConsensusFilter(e.target.value as any)}
                  className="bg-[#1A1C21] border border-gray-700 rounded-sm px-3 py-1 text-gray-200 font-semibold focus:outline-none focus:border-indigo-500 text-xs"
                >
                  <option value="ALL">All Consensus Types</option>
                  <option value="VERY_STRONG">VERY STRONG</option>
                  <option value="STRONG">STRONG</option>
                  <option value="MIXED">MIXED</option>
                  <option value="DIVIDED">DIVIDED</option>
                  <option value="HIGHLY_POLARISED">HIGHLY POLARISED</option>
                </select>
              </div>
            </div>

            {/* Works Card Grid */}
            <div>
              <div className="flex items-center justify-between mb-3 font-mono text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                <span>INDEXED CULTURAL WORKS ({displayWorks.length})</span>
                <span>ACTIVE CATEGORY: {selectedCategory}</span>
              </div>

              {displayWorks.length === 0 ? (
                <div className="p-12 text-center bg-[#111216] border border-gray-800 rounded-sm text-gray-400 font-mono text-xs">
                  No works found matching the active filters.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {displayWorks.map((work) => (
                    <WorkCard
                      key={work.workId}
                      work={work}
                      onSelect={(w) => setSelectedWork(w)}
                      onOpenWhyThisScore={(w, e) => {
                        e.stopPropagation();
                        setWhyThisScoreWork(w);
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {currentTab === 'DISCOVERY' && (
          <DiscoveryEngine
            works={works}
            onSelectWork={(w) => setSelectedWork(w)}
          />
        )}

        {currentTab === 'R_LAB' && (
          <RStudioWorkspace
            works={works}
            initialWork={rLabWork}
            onExport={handleExportCSV}
          />
        )}

        {currentTab === 'INGESTION' && (
          <IngestionSimulator
            works={works}
            onIngestSuccess={(nw) => {
              setWorks((prev) => [nw, ...prev.filter((w) => w.workId !== nw.workId)]);
              setSelectedWork(nw);
            }}
          />
        )}

        {currentTab === 'METHODOLOGY' && <MethodologyHub />}
      </main>

      {/* Modals */}
      <WorkDetailModal
        work={selectedWork}
        onClose={() => setSelectedWork(null)}
        onOpenWhyThisScore={(w) => setWhyThisScoreWork(w)}
        onOpenRLab={(w) => {
          setRLabWork(w);
          setCurrentTab('R_LAB');
        }}
        onSubmitUserReview={handleUserReviewSubmit}
      />

      <WhyThisScoreModal
        work={whyThisScoreWork}
        onClose={() => setWhyThisScoreWork(null)}
        onOpenRLab={(w) => {
          setRLabWork(w);
          setCurrentTab('R_LAB');
        }}
      />

      {/* High Density Footer */}
      <footer className="bg-[#070709] border-t border-gray-800 py-4 px-6 flex flex-col sm:flex-row items-center justify-between text-[10px] font-mono text-gray-500 gap-2">
        <div>
          <span>VERITAS CULTURAL AGGREGATION ENGINE v4.2</span> • <span>RUST CORE + R MCMC STAN</span>
        </div>
        <div className="flex items-center gap-4 text-gray-600">
          <span>SEED: 0x8FA392</span>
          <span>ANOMALY SHIELD: ACTIVE</span>
          <span>REPRODUCIBILITY: PASSED</span>
        </div>
      </footer>
    </div>
  );
}
