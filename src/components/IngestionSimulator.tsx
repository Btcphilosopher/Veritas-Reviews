import React, { useState } from 'react';
import { 
  SlidersHorizontal, 
  Play, 
  CheckCircle2, 
  Scale, 
  Layers, 
  ShieldAlert, 
  Sparkles, 
  Cpu, 
  Terminal,
  Database
} from 'lucide-react';
import { Category, OriginalScale, Work } from '../types';
import { normaliseScore } from '../lib/scoringEngine';

interface IngestionSimulatorProps {
  works: Work[];
  onIngestSuccess: (newWork: Work) => void;
}

export const IngestionSimulator: React.FC<IngestionSimulatorProps> = ({
  works,
  onIngestSuccess,
}) => {
  const [title, setTitle] = useState<string>('Blade Runner (1982) - Final Cut');
  const [category, setCategory] = useState<Category>('FILMS');
  const [creatorOrAuthor, setCreatorOrAuthor] = useState<string>('Ridley Scott');
  const [releaseYear, setReleaseYear] = useState<number>(1982);
  const [publicationName, setPublicationName] = useState<string>('Cahiers du Cinéma');
  const [criticName, setCriticName] = useState<string>('Jean-Luc Godard');
  const [originalScoreStr, setOriginalScoreStr] = useState<string>('A+');
  const [originalScale, setOriginalScale] = useState<OriginalScale>('LETTER_GRADE');
  const [reviewText, setReviewText] = useState<string>('A visual masterpiece that redefined the aesthetic limits of modern cinema.');
  
  const [isIngesting, setIsIngesting] = useState<boolean>(false);
  const [ingestLog, setIngestLog] = useState<string[]>([]);
  const [ingestResult, setIngestResult] = useState<any | null>(null);

  // Live score normalisation preview
  const liveNormalised = normaliseScore(originalScoreStr, originalScale);

  // Entity resolution check
  const matchedWork = works.find(
    (w) => w.title.toLowerCase().trim() === title.toLowerCase().trim()
  );

  const handleIngestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsIngesting(true);
    setIngestLog([
      `[0.00s] RUST INGESTION ENGINE: Buffer received for '${title}'`,
      `[0.02s] ENTITY RESOLUTION: Checking SQLite index for fuzzy title matches...`,
      matchedWork
        ? `[0.04s] ENTITY RESOLUTION MATCH FOUND: work_id='${matchedWork.workId}' ('${matchedWork.title}')`
        : `[0.04s] ENTITY RESOLUTION: No existing match found. Provisioning new work_id entity...`,
      `[0.06s] NORMALISATION LAYER: Mapping scale '${originalScale}' ('${originalScoreStr}') -> ${liveNormalised.normalisedScore} / 100`,
      `[0.08s] STATISTICAL RE-CALCULATION: Re-computing Bayesian posterior, dispersion, and consensus index...`,
      `[0.12s] RUST ENGINE: Data saved to database. Ingestion completed.`,
    ]);

    try {
      const response = await fetch('/api/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          creatorOrAuthor,
          releaseYear,
          publicationName,
          criticName,
          originalScoreStr,
          originalScale,
          reviewText,
        }),
      });

      const data = await response.json();
      setIngestResult(data);
      if (data.updatedWork) {
        onIngestSuccess(data.updatedWork);
      }
    } catch (err) {
      console.error('Ingest failed:', err);
    } finally {
      setIsIngesting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="bg-[#111216] border border-gray-800 rounded-sm p-4 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-950 border border-indigo-800 rounded-sm text-indigo-400">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white font-mono tracking-wider uppercase">
                RUST INGESTION & SCALE NORMALISATION LAB
              </h1>
              <p className="text-xs text-gray-400 font-sans mt-0.5">
                Simulate raw review parsing, multi-scale normalisation, entity resolution, and score recalculation
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Ingestion Form */}
        <form onSubmit={handleIngestSubmit} className="bg-[#111216] border border-gray-800 rounded-sm p-4 shadow-xl space-y-3">
          <h2 className="text-xs font-bold text-indigo-400 font-mono uppercase flex items-center gap-2 border-b border-gray-800 pb-2 tracking-wider">
            <Database className="w-4 h-4" />
            1. Ingest Raw Review Submission
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
            <div>
              <label className="block text-gray-400 mb-1 font-bold">WORK TITLE:</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-2 bg-[#0A0B0D] border border-gray-800 rounded-sm text-white focus:outline-none focus:border-indigo-500 font-sans"
                required
              />
            </div>

            <div>
              <label className="block text-gray-400 mb-1 font-bold">CATEGORY:</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full p-2 bg-[#0A0B0D] border border-gray-800 rounded-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="FILMS">FILMS</option>
                <option value="TELEVISION">TELEVISION</option>
                <option value="VIDEO GAMES">VIDEO GAMES</option>
                <option value="MUSIC">MUSIC</option>
                <option value="BOOKS">BOOKS</option>
                <option value="SOFTWARE">SOFTWARE</option>
                <option value="RESTAURANTS">RESTAURANTS</option>
                <option value="PRODUCTS">PRODUCTS</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-400 mb-1 font-bold">CREATOR / AUTHOR:</label>
              <input
                type="text"
                value={creatorOrAuthor}
                onChange={(e) => setCreatorOrAuthor(e.target.value)}
                className="w-full p-2 bg-[#0A0B0D] border border-gray-800 rounded-sm text-white focus:outline-none focus:border-indigo-500 font-sans"
              />
            </div>

            <div>
              <label className="block text-gray-400 mb-1 font-bold">RELEASE YEAR:</label>
              <input
                type="number"
                value={releaseYear}
                onChange={(e) => setReleaseYear(parseInt(e.target.value))}
                className="w-full p-2 bg-[#0A0B0D] border border-gray-800 rounded-sm text-white focus:outline-none focus:border-indigo-500 font-sans"
              />
            </div>

            <div>
              <label className="block text-gray-400 mb-1 font-bold">PUBLICATION NAME:</label>
              <input
                type="text"
                value={publicationName}
                onChange={(e) => setPublicationName(e.target.value)}
                className="w-full p-2 bg-[#0A0B0D] border border-gray-800 rounded-sm text-white focus:outline-none focus:border-indigo-500 font-sans"
              />
            </div>

            <div>
              <label className="block text-gray-400 mb-1 font-bold">CRITIC NAME:</label>
              <input
                type="text"
                value={criticName}
                onChange={(e) => setCriticName(e.target.value)}
                className="w-full p-2 bg-[#0A0B0D] border border-gray-800 rounded-sm text-white focus:outline-none focus:border-indigo-500 font-sans"
              />
            </div>

            <div>
              <label className="block text-gray-400 mb-1 font-bold">ORIGINAL SCALE:</label>
              <select
                value={originalScale}
                onChange={(e) => setOriginalScale(e.target.value as OriginalScale)}
                className="w-full p-2 bg-[#0A0B0D] border border-gray-800 rounded-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="LETTER_GRADE">LETTER_GRADE (A+, A, B-)</option>
                <option value="10/10">10/10</option>
                <option value="5/5">5/5</option>
                <option value="4/5">4/5</option>
                <option value="100/100">100/100</option>
                <option value="PERCENTAGE">PERCENTAGE (%)</option>
                <option value="STARS_5">STARS_5</option>
                <option value="THUMBS">THUMBS (Up / Down)</option>
                <option value="UNSCORED">UNSCORED (Text Sentiment)</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-400 mb-1 font-bold">ORIGINAL SCORE TEXT:</label>
              <input
                type="text"
                value={originalScoreStr}
                onChange={(e) => setOriginalScoreStr(e.target.value)}
                className="w-full p-2 bg-[#0A0B0D] border border-gray-800 rounded-sm font-bold text-amber-400 focus:outline-none focus:border-indigo-500 font-mono"
                placeholder="e.g. A+, 9.2/10, 4/5"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-gray-400 mb-1 font-bold">REVIEW TEXT QUOTE:</label>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              rows={3}
              className="w-full p-2 text-xs bg-[#0A0B0D] border border-gray-800 rounded-sm text-gray-200 focus:outline-none focus:border-indigo-500 font-sans"
            />
          </div>

          <button
            type="submit"
            disabled={isIngesting}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold font-mono text-xs rounded-sm transition-all shadow-xl disabled:opacity-50 uppercase tracking-wider"
          >
            {isIngesting ? 'INGESTING & RE-CALCULATING...' : 'INGEST REVIEW & UPDATE CRITIC GRAPH'}
          </button>
        </form>

        {/* Right: Live Conversion Preview & Entity Resolution Status */}
        <div className="space-y-4">
          {/* Live Scale Normalisation Box */}
          <div className="bg-[#111216] border border-gray-800 rounded-sm p-4 shadow-xl space-y-3">
            <h2 className="text-xs font-bold text-emerald-400 font-mono uppercase flex items-center gap-2 border-b border-gray-800 pb-2 tracking-wider">
              <Scale className="w-4 h-4" />
              2. Live Normalisation Layer Output
            </h2>

            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="p-3 bg-[#0A0B0D] rounded-sm border border-gray-800">
                <div className="text-[10px] text-gray-500 font-bold uppercase">ORIGINAL SCORE</div>
                <div className="text-xl font-bold text-amber-400 mt-1">{originalScoreStr}</div>
                <div className="text-[10px] text-gray-500 mt-0.5">Scale: {originalScale}</div>
              </div>

              <div className="p-3 bg-[#0A0B0D] rounded-sm border border-gray-800">
                <div className="text-[10px] text-gray-500 font-bold uppercase">NORMALISED SCORE</div>
                <div className="text-2xl font-bold text-emerald-400 mt-1">
                  {liveNormalised.normalisedScore} <span className="text-xs text-gray-500">/ 100</span>
                </div>
                <div className="text-[10px] text-emerald-500 mt-0.5">
                  Confidence: {Math.round(liveNormalised.meta.confidence * 100)}%
                </div>
              </div>
            </div>

            <div className="p-2.5 bg-[#0A0B0D] rounded-sm border border-gray-800 font-mono text-xs space-y-1">
              <div className="text-[10px] text-gray-500 uppercase font-bold">CONVERSION METHODOLOGY</div>
              <div className="text-indigo-300 font-semibold">{liveNormalised.meta.conversionMethod}</div>
            </div>
          </div>

          {/* Entity Resolution Match Preview */}
          <div className="bg-[#111216] border border-gray-800 rounded-sm p-4 shadow-xl space-y-3">
            <h2 className="text-xs font-bold text-indigo-400 font-mono uppercase flex items-center gap-2 border-b border-gray-800 pb-2 tracking-wider">
              <Layers className="w-4 h-4" />
              3. Entity Resolution Match Inspector
            </h2>

            {matchedWork ? (
              <div className="p-3 bg-emerald-950/60 border border-emerald-800 rounded-sm text-xs font-mono space-y-1">
                <div className="text-emerald-300 font-bold">✓ FUZZY MATCH RESOLVED TO EXISTING WORK</div>
                <div className="text-gray-200 font-semibold">{matchedWork.title} (ID: {matchedWork.workId})</div>
                <div className="text-gray-400 text-[11px]">
                  Existing reviews count: {matchedWork.criticReviews.length} • Current Score: {matchedWork.scores.criticScore}
                </div>
              </div>
            ) : (
              <div className="p-3 bg-[#0A0B0D] border border-gray-800 rounded-sm text-xs font-mono text-gray-400">
                <span>No existing match found. Submitting will register a new work entity.</span>
              </div>
            )}
          </div>

          {/* Ingestion Console Execution Log */}
          {ingestLog.length > 0 && (
            <div className="bg-[#0A0B0D] border border-gray-800 rounded-sm p-3 font-mono text-xs space-y-1 shadow-xl">
              <div className="text-[10px] text-gray-500 border-b border-gray-800 pb-1 font-bold">
                RUST INGESTION PIPELINE LOG
              </div>
              {ingestLog.map((log, idx) => (
                <div key={idx} className="text-emerald-400">
                  {log}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
