import React, { useState, useEffect } from 'react';
import { 
  Terminal, 
  Play, 
  Copy, 
  Check, 
  Download, 
  FileCode, 
  Cpu, 
  Sparkles, 
  BarChart2, 
  Settings, 
  RefreshCw,
  Layers
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Work, RSimulationResult } from '../types';
import { generateRScript, executeRSimulation } from '../lib/rSimulationEngine';

interface RStudioWorkspaceProps {
  works: Work[];
  initialWork?: Work | null;
  onExport: (format: 'csv' | 'json') => void;
}

export const RStudioWorkspace: React.FC<RStudioWorkspaceProps> = ({
  works,
  initialWork,
  onExport,
}) => {
  const [selectedWorkId, setSelectedWorkId] = useState<string>(initialWork ? initialWork.workId : works[0]?.workId || '');
  const [modelType, setModelType] = useState<'BAYESIAN_HIERARCHICAL' | 'MONTE_CARLO' | 'CRITIC_BIAS' | 'CONVERGENCE_DIAGNOSTICS'>('BAYESIAN_HIERARCHICAL');
  const [rCode, setRCode] = useState<string>('');
  const [simulationResult, setSimulationResult] = useState<RSimulationResult | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const currentWork = works.find((w) => w.workId === selectedWorkId) || works[0];

  useEffect(() => {
    if (currentWork) {
      const code = generateRScript(currentWork, modelType);
      setRCode(code);
      setSimulationResult(executeRSimulation(currentWork, modelType));
    }
  }, [selectedWorkId, modelType, currentWork]);

  const handleRunRSimulation = () => {
    if (!currentWork) return;
    setIsRunning(true);
    setTimeout(() => {
      const res = executeRSimulation(currentWork, modelType);
      setSimulationResult(res);
      setIsRunning(false);
    }, 450);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(rCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Build chart data for MCMC posterior samples
  const mcmcChartData = simulationResult?.mcmcPosteriorSamples.slice(0, 100).map((val, index) => ({
    iteration: index + 1,
    sampleValue: val,
    posteriorMean: simulationResult.summaryStats.posteriorMean,
  })) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      {/* Header Banner */}
      <div className="bg-[#111216] border border-gray-800 rounded-sm p-4 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-950 border border-indigo-800 rounded-sm text-indigo-400">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white font-mono tracking-wider uppercase">
                R STATISTICAL ANALYTICS LABORATORY
              </h1>
              <p className="text-xs text-gray-400 font-sans mt-0.5">
                Reproducible Bayesian MCMC Modeling, extendr Rust Bridge & Stan Convergence Diagnostics
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onExport('csv')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#1A1C21] border border-gray-700 text-gray-300 hover:text-white font-mono text-xs transition-colors uppercase tracking-wider"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>EXPORT CSV</span>
          </button>
          <button
            onClick={handleRunRSimulation}
            disabled={isRunning}
            className="flex items-center gap-2 px-4 py-1.5 rounded-sm bg-indigo-600 hover:bg-indigo-500 text-white font-bold font-mono text-xs shadow-xl transition-all disabled:opacity-50 uppercase tracking-wider"
          >
            {isRunning ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4 fill-current" />
            )}
            <span>{isRunning ? 'RUNNING MCMC...' : 'EXECUTE R SCRIPT'}</span>
          </button>
        </div>
      </div>

      {/* Control Bar: Select Target Work & Model Preset */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-[#111216] p-3 rounded-sm border border-gray-800 text-xs font-mono">
        <div>
          <label className="block text-gray-400 mb-1 font-bold">TARGET WORK ITEM:</label>
          <select
            value={selectedWorkId}
            onChange={(e) => setSelectedWorkId(e.target.value)}
            className="w-full p-1.5 bg-[#0A0B0D] border border-gray-800 rounded-sm text-gray-100 focus:outline-none focus:border-indigo-500"
          >
            {works.map((w) => (
              <option key={w.workId} value={w.workId}>
                {w.title} ({w.category})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-gray-400 mb-1 font-bold">MODEL ARCHITECTURE:</label>
          <select
            value={modelType}
            onChange={(e) => setModelType(e.target.value as any)}
            className="w-full p-1.5 bg-[#0A0B0D] border border-gray-800 rounded-sm text-gray-100 focus:outline-none focus:border-indigo-500"
          >
            <option value="BAYESIAN_HIERARCHICAL">Bayesian Hierarchical brms / Stan</option>
            <option value="MONTE_CARLO">Monte Carlo Sensitivity Simulation</option>
            <option value="CRITIC_BIAS">Critic Consistency & Bias Radar</option>
            <option value="CONVERGENCE_DIAGNOSTICS">Gelman-Rubin Diagnostics</option>
          </select>
        </div>

        <div>
          <label className="block text-gray-400 mb-1 font-bold">MCMC CHAINS / CORES:</label>
          <div className="p-1.5 bg-[#0A0B0D] border border-gray-800 rounded-sm text-gray-300">
            4 Chains • 2000 Iterations • 4 Cores
          </div>
        </div>

        <div>
          <label className="block text-gray-400 mb-1 font-bold">REPRODUCIBILITY SEED:</label>
          <div className="p-1.5 bg-[#0A0B0D] border border-gray-800 rounded-sm text-emerald-400 font-bold">
            set.seed(42) • EXACT SPEC
          </div>
        </div>
      </div>

      {/* Main Studio Grid: Left = Code Editor, Right = Results & Trace Plots */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left Column: R Script View */}
        <div className="bg-[#111216] border border-gray-800 rounded-sm overflow-hidden shadow-xl flex flex-col">
          <div className="p-2.5 bg-[#0A0B0D] border-b border-gray-800 flex items-center justify-between font-mono text-xs text-gray-400">
            <span className="flex items-center gap-2 font-bold">
              <FileCode className="w-4 h-4 text-indigo-400" />
              veritas_analytics_model.R
            </span>
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1 hover:text-white transition-colors text-[11px]"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'COPIED' : 'COPY R SCRIPT'}</span>
            </button>
          </div>

          <textarea
            value={rCode}
            onChange={(e) => setRCode(e.target.value)}
            rows={20}
            className="w-full p-3 bg-[#0A0B0D] font-mono text-xs text-indigo-300 leading-relaxed focus:outline-none resize-none"
            spellCheck={false}
          />
        </div>

        {/* Right Column: Execution Output & MCMC Trace Plot */}
        <div className="space-y-4">
          {/* MCMC Trace Plot */}
          <div className="bg-[#111216] border border-gray-800 rounded-sm p-3 shadow-xl space-y-2">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="font-bold text-indigo-400 uppercase tracking-wider">MCMC Trace Sampling Distribution</span>
              <span className="text-gray-400">Target Mean: {simulationResult?.summaryStats.posteriorMean}</span>
            </div>

            <div className="h-44 bg-[#0A0B0D] p-2 rounded-sm border border-gray-800">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mcmcChartData}>
                  <CartesianGrid stroke="#1F2937" strokeDasharray="3 3" />
                  <XAxis dataKey="iteration" stroke="#6B7280" fontSize={9} />
                  <YAxis domain={[50, 100]} stroke="#6B7280" fontSize={9} />
                  <Tooltip contentStyle={{ backgroundColor: '#111216', borderColor: '#374151', borderRadius: '2px', fontSize: '11px' }} />
                  <Line type="monotone" dataKey="sampleValue" stroke="#6366f1" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="posteriorMean" stroke="#10b981" strokeWidth={2} strokeDasharray="4 4" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Terminal Console Output */}
          <div className="bg-[#0A0B0D] border border-gray-800 rounded-sm p-3 font-mono text-xs space-y-2 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-800 pb-2 text-gray-400 text-[11px]">
              <span className="font-bold">R CONSOLE EXECUTION LOGS</span>
              <span className="text-emerald-400 font-bold">STATUS: {simulationResult?.executionStatus}</span>
            </div>

            <div className="space-y-1 h-44 overflow-y-auto text-gray-300 pr-2">
              {simulationResult?.logs.map((log, idx) => (
                <div key={idx} className="leading-tight">
                  <span className="text-indigo-300 font-medium">{log}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Summary Stats Table */}
          {simulationResult && (
            <div className="grid grid-cols-3 gap-3 bg-[#111216] p-3 rounded-sm border border-gray-800 text-center font-mono text-xs">
              <div>
                <div className="text-[10px] text-gray-500 font-bold uppercase">POSTERIOR MEAN</div>
                <div className="text-lg font-bold text-emerald-400 mt-0.5">
                  {simulationResult.summaryStats.posteriorMean}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-gray-500 font-bold uppercase">95% CREDIBLE INTERVAL</div>
                <div className="text-sm font-bold text-indigo-300 mt-1">
                  [{simulationResult.summaryStats.ci95Lower}, {simulationResult.summaryStats.ci95Upper}]
                </div>
              </div>
              <div>
                <div className="text-[10px] text-gray-500 font-bold uppercase">GELMAN-RUBIN RHAT</div>
                <div className="text-sm font-bold text-emerald-400 mt-1">
                  {simulationResult.summaryStats.gelmanRubinDiagnostic} (Converged)
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
