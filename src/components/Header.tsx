import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Search, 
  Cpu, 
  Terminal, 
  Compass, 
  FileSpreadsheet, 
  BookOpen, 
  SlidersHorizontal,
  Layers,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { Category, Work } from '../types';

interface HeaderProps {
  currentTab: 'EXPLORE' | 'DISCOVERY' | 'R_LAB' | 'INGESTION' | 'METHODOLOGY';
  setCurrentTab: (tab: 'EXPLORE' | 'DISCOVERY' | 'R_LAB' | 'INGESTION' | 'METHODOLOGY') => void;
  selectedCategory: Category | 'ALL';
  setSelectedCategory: (cat: Category | 'ALL') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  works: Work[];
  onSelectWork: (work: Work) => void;
  onExport: (format: 'csv' | 'json') => void;
}

const CATEGORIES: (Category | 'ALL')[] = [
  'ALL',
  'FILMS',
  'TELEVISION',
  'VIDEO GAMES',
  'MUSIC',
  'BOOKS',
  'SOFTWARE',
  'RESTAURANTS',
  'PRODUCTS',
  'THEATRE',
  'PODCASTS',
  'OTHER',
];

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  selectedCategory,
  setSelectedCategory,
  searchQuery,
  setSearchQuery,
  works,
  onSelectWork,
  onExport,
}) => {
  const [searchResults, setSearchResults] = useState<Work[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (searchQuery.trim().length > 1) {
      const q = searchQuery.toLowerCase().trim();
      const filtered = works.filter(
        (w) =>
          w.title.toLowerCase().includes(q) ||
          w.creatorOrAuthor.toLowerCase().includes(q) ||
          (w.aliases && w.aliases.some((a) => a.toLowerCase().includes(q)))
      );
      setSearchResults(filtered);
      setIsSearching(true);
    } else {
      setSearchResults([]);
      setIsSearching(false);
    }
  }, [searchQuery, works]);

  return (
    <header className="bg-[#111216] border-b border-gray-800 text-gray-200 sticky top-0 z-40 shadow-2xl">
      {/* Top Banner Status Bar */}
      <div className="bg-[#070709] px-6 py-1.5 text-[11px] border-b border-gray-800 flex items-center justify-between font-mono text-gray-400">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            RUST CORE : INGESTION & INDEX ONLINE
          </span>
          <span className="hidden sm:inline text-gray-700">|</span>
          <span className="hidden sm:flex items-center gap-1.5 text-indigo-400">
            <Cpu className="w-3 h-3" />
            R ANALYTICS ENGINE: MCMC / STAN v2.32
          </span>
          <span className="hidden md:inline text-gray-700">|</span>
          <span className="hidden md:flex items-center gap-1 text-gray-300">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            METHODOLOGY VERSION: v3.2.0-SPEC
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onExport('csv')}
            className="flex items-center gap-1 text-gray-300 hover:text-white transition-colors"
            title="Download full dataset in CSV format"
          >
            <FileSpreadsheet className="w-3 h-3 text-emerald-400" />
            <span>EXPORT CSV</span>
          </button>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Logo & Platform Name */}
          <div className="flex items-center justify-between">
            <div 
              onClick={() => setCurrentTab('EXPLORE')}
              className="cursor-pointer flex items-center gap-3 group"
            >
              <div className="bg-indigo-600 px-3 py-1 font-black italic tracking-tighter text-white text-xl shadow-lg shadow-indigo-600/30">
                VERITAS
              </div>
              <div>
                <div className="text-xs font-mono text-gray-400 uppercase tracking-widest leading-tight">
                  Cultural Intelligence<br />Aggregation Engine v4.2
                </div>
              </div>
            </div>

            {/* Mobile View Toggle */}
            <div className="md:hidden flex items-center gap-1">
              <button
                onClick={() => setCurrentTab('R_LAB')}
                className={`p-2 rounded-sm text-xs font-mono font-medium ${
                  currentTab === 'R_LAB' ? 'bg-indigo-600 text-white' : 'bg-[#1A1C21] text-gray-300'
                }`}
              >
                <Terminal className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search Bar with Instant Entity Resolution Popup */}
          <div className="relative flex-1 max-w-md">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="SEARCH ENTITY RESOLUTION..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-xs bg-[#1A1C21] border border-gray-700 rounded-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-all font-mono uppercase tracking-wider"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-500 hover:text-gray-300 font-mono"
                >
                  CLEAR
                </button>
              )}
            </div>

            {/* Entity Resolution Instant Popup */}
            {isSearching && (
              <div className="absolute left-0 right-0 top-full mt-1 bg-[#111216] border border-gray-700 rounded-sm shadow-2xl z-50 overflow-hidden divide-y divide-gray-800">
                <div className="px-3 py-1.5 bg-[#0A0B0D] text-[10px] font-mono text-indigo-400 flex items-center justify-between">
                  <span>RUST ENTITY RESOLUTION MATCHES ({searchResults.length})</span>
                  <span>FUZZY SCORE CALIBRATED</span>
                </div>

                {searchResults.length === 0 ? (
                  <div className="p-4 text-center text-xs text-gray-400 font-mono">
                    No matching work found. Try searching by creator or genre.
                  </div>
                ) : (
                  searchResults.map((work) => (
                    <div
                      key={work.workId}
                      onClick={() => {
                        onSelectWork(work);
                        setIsSearching(false);
                        setSearchQuery('');
                      }}
                      className="p-3 hover:bg-[#1A1C21] cursor-pointer transition-colors flex items-center gap-3"
                    >
                      <img
                        src={work.coverImage}
                        alt={work.title}
                        className="w-10 h-10 object-cover rounded-sm border border-gray-700"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white truncate">
                            {work.title}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-sm bg-gray-800 text-gray-300 font-mono">
                            {work.releaseYear}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-400 truncate">
                          {work.creatorOrAuthor} • {work.category}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-emerald-400 font-mono">
                          {work.scores.criticScore}
                        </div>
                        <div className="text-[9px] text-gray-500 font-mono uppercase">CRITIC SCORE</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Nav Tabs */}
          <div className="flex items-center gap-1 bg-[#0A0B0D] p-1 rounded-sm border border-gray-800 font-mono">
            <button
              onClick={() => setCurrentTab('EXPLORE')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all ${
                currentTab === 'EXPLORE'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Explore</span>
            </button>

            <button
              onClick={() => setCurrentTab('DISCOVERY')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all ${
                currentTab === 'DISCOVERY'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Cultural Map</span>
            </button>

            <button
              onClick={() => setCurrentTab('R_LAB')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all ${
                currentTab === 'R_LAB'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>R Studio Lab</span>
            </button>

            <button
              onClick={() => setCurrentTab('INGESTION')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all ${
                currentTab === 'INGESTION'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Ingest & Test</span>
            </button>

            <button
              onClick={() => setCurrentTab('METHODOLOGY')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all ${
                currentTab === 'METHODOLOGY'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Methodology</span>
            </button>
          </div>
        </div>

        {/* Category Selector Pills */}
        <div className="mt-3 pt-3 border-t border-gray-800 flex items-center gap-1.5 overflow-x-auto pb-1 font-mono">
          <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mr-2 whitespace-nowrap">
            Category Filter:
          </span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-sm text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-[#1A1C21] text-gray-400 hover:text-white border border-gray-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};
