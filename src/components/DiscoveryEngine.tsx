import React, { useState } from 'react';
import { 
  Compass, 
  Sparkles, 
  TrendingUp, 
  Flame, 
  Award, 
  HelpCircle, 
  SlidersHorizontal,
  ChevronRight
} from 'lucide-react';
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, Tooltip, Cell, ZAxis } from 'recharts';
import { Work } from '../types';

interface DiscoveryEngineProps {
  works: Work[];
  onSelectWork: (work: Work) => void;
}

export const DiscoveryEngine: React.FC<DiscoveryEngineProps> = ({
  works,
  onSelectWork,
}) => {
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'CRITICS_LOVED_AUDIENCE_DISLIKED' | 'DIVISIVE' | 'UNIVERSAL' | 'UNDERRATED'>('ALL');

  let filteredWorks = [...works];

  if (activeFilter === 'CRITICS_LOVED_AUDIENCE_DISLIKED') {
    filteredWorks = filteredWorks.filter((w) => w.scores.criticScore >= 80 && (w.scores.userScore > 0 && w.scores.userScore <= 75));
  } else if (activeFilter === 'DIVISIVE') {
    filteredWorks = filteredWorks.filter((w) => w.scores.dispersion.stdDev >= 12 || w.scores.consensusMetrics.tier === 'DIVIDED' || w.scores.consensusMetrics.tier === 'HIGHLY_POLARISED');
  } else if (activeFilter === 'UNIVERSAL') {
    filteredWorks = filteredWorks.filter((w) => w.scores.criticScore >= 88 && w.scores.consensusMetrics.agreementPercentage >= 70);
  } else if (activeFilter === 'UNDERRATED') {
    filteredWorks = filteredWorks.filter((w) => w.scores.criticScore <= 82 && w.scores.userScore >= 88);
  }

  // Build scatter plot data: X = Critic Score, Y = User Score (or 100 - SD)
  const scatterData = filteredWorks.map((w) => ({
    workId: w.workId,
    title: w.title,
    category: w.category,
    criticScore: w.scores.criticScore,
    userScore: w.scores.userScore > 0 ? w.scores.userScore : w.scores.criticScore,
    stdDev: w.scores.dispersion.stdDev,
    work: w,
  }));

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'FILMS': return '#38bdf8';
      case 'VIDEO GAMES': return '#10b981';
      case 'MUSIC': return '#f59e0b';
      case 'PRODUCTS': return '#a855f7';
      case 'SOFTWARE': return '#ec4899';
      default: return '#6366f1';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="bg-[#111216] border border-gray-800 rounded-sm p-4 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-950 border border-indigo-800 rounded-sm text-indigo-400">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white font-mono tracking-wider uppercase">
                CULTURAL SPACE & DISCOVERY MAP
              </h1>
              <p className="text-xs text-gray-400 font-sans mt-0.5">
                Explore works through statistical relationships, consensus dispersion, and audience friction
              </p>
            </div>
          </div>
        </div>

        {/* Preset Discovery Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 font-mono">
          <button
            onClick={() => setActiveFilter('ALL')}
            className={`px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all ${
              activeFilter === 'ALL' ? 'bg-indigo-600 text-white' : 'bg-[#0A0B0D] text-gray-400 hover:text-white border border-gray-800'
            }`}
          >
            All Works
          </button>
          <button
            onClick={() => setActiveFilter('UNIVERSAL')}
            className={`px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all ${
              activeFilter === 'UNIVERSAL' ? 'bg-emerald-600 text-white' : 'bg-[#0A0B0D] text-gray-400 hover:text-white border border-gray-800'
            }`}
          >
            Universal Consensus
          </button>
          <button
            onClick={() => setActiveFilter('DIVISIVE')}
            className={`px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all ${
              activeFilter === 'DIVISIVE' ? 'bg-amber-600 text-white' : 'bg-[#0A0B0D] text-gray-400 hover:text-white border border-gray-800'
            }`}
          >
            Highly Divisive
          </button>
          <button
            onClick={() => setActiveFilter('CRITICS_LOVED_AUDIENCE_DISLIKED')}
            className={`px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all ${
              activeFilter === 'CRITICS_LOVED_AUDIENCE_DISLIKED' ? 'bg-rose-600 text-white' : 'bg-[#0A0B0D] text-gray-400 hover:text-white border border-gray-800'
            }`}
          >
            Critics Loved / Audience Disliked
          </button>
        </div>
      </div>

      {/* 2D Cultural Map Scatter Chart */}
      <div className="bg-[#111216] border border-gray-800 rounded-sm p-4 shadow-2xl space-y-3">
        <div className="flex items-center justify-between font-mono text-xs">
          <span className="font-bold text-indigo-400 uppercase tracking-wider">Interactive Cultural Matrix (X = Critic Score, Y = Audience Score)</span>
          <span className="text-gray-400">Click any data node to inspect work profile</span>
        </div>

        <div className="h-80 bg-[#0A0B0D] p-4 rounded-sm border border-gray-800">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <XAxis
                type="number"
                dataKey="criticScore"
                name="Critic Score"
                unit=" pts"
                domain={[50, 100]}
                stroke="#6B7280"
                fontSize={11}
              />
              <YAxis
                type="number"
                dataKey="userScore"
                name="User Score"
                unit=" pts"
                domain={[50, 100]}
                stroke="#6B7280"
                fontSize={11}
              />
              <ZAxis type="number" dataKey="stdDev" range={[100, 400]} name="Score Dispersion" />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                content={({ payload }) => {
                  if (payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-[#111216] border border-gray-700 p-3 rounded-sm shadow-2xl text-xs font-mono space-y-1">
                        <div className="font-bold text-white">{data.title}</div>
                        <div className="text-indigo-400">{data.category}</div>
                        <div className="text-emerald-400">Critic Score: {data.criticScore}</div>
                        <div className="text-amber-400">Audience Score: {data.userScore}</div>
                        <div className="text-gray-400">SD: ±{data.stdDev}</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Scatter
                data={scatterData}
                onClick={(node) => {
                  if (node && node.work) onSelectWork(node.work);
                }}
              >
                {scatterData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={getCategoryColor(entry.category)}
                    className="cursor-pointer hover:opacity-80 transition-opacity"
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Discovery Work List */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold text-indigo-400 font-mono uppercase tracking-wider">
          Filtered Discovery Results ({filteredWorks.length})
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWorks.map((work) => (
            <div
              key={work.workId}
              onClick={() => onSelectWork(work)}
              className="bg-[#111216] border border-gray-800 hover:border-indigo-500/60 rounded-sm p-3 shadow-lg hover:shadow-2xl transition-all cursor-pointer flex items-center gap-3 group"
            >
              <img
                src={work.coverImage}
                alt={work.title}
                className="w-14 h-18 object-cover rounded-sm border border-gray-700 group-hover:scale-105 transition-transform"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase">{work.category}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-sm bg-[#0A0B0D] border border-gray-800 text-gray-400 font-mono">
                    {work.releaseYear}
                  </span>
                </div>
                <h3 className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors truncate">
                  {work.title}
                </h3>
                <p className="text-[11px] text-gray-400 truncate">{work.creatorOrAuthor}</p>

                <div className="mt-1.5 flex items-center gap-3 text-xs font-mono">
                  <span className="text-emerald-400 font-bold">Critic: {work.scores.criticScore}</span>
                  <span className="text-amber-400 font-bold">User: {work.scores.userScore}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
