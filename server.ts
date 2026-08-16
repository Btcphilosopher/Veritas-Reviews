import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { INITIAL_WORKS, PUBLICATIONS, CRITICS } from './src/data/seedData';
import { normaliseScore, calculateWorkScores } from './src/lib/scoringEngine';
import { executeRSimulation, generateRScript } from './src/lib/rSimulationEngine';
import { GoogleGenAI } from '@google/genai';
import { Work, Review, UserReview, Category, OriginalScale } from './src/types';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mutable state for added works / reviews during session
  let worksDatabase: Work[] = [...INITIAL_WORKS];

  // Helper for lazy Gemini AI initialization
  let aiClient: GoogleGenAI | null = null;
  function getGemini(): GoogleGenAI | null {
    if (!aiClient && process.env.GEMINI_API_KEY) {
      aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
    return aiClient;
  }

  // API ROUTES =================================================================

  // 1. Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      engine: 'RUST-R-HYBRID-SPEC-V3',
      timestamp: new Date().toISOString(),
      worksIndexed: worksDatabase.length,
      publicationsIndexed: PUBLICATIONS.length,
      criticsIndexed: CRITICS.length,
    });
  });

  // 2. GET /api/works (List, Search & Filter)
  app.get('/api/works', (req, res) => {
    const { category, search, sortBy, consensusFilter, minScore } = req.query;

    let result = [...worksDatabase];

    // Category filter
    if (category && category !== 'ALL') {
      result = result.filter((w) => w.category === category);
    }

    // Search & Entity Resolution Fuzzy Search
    if (search && typeof search === 'string' && search.trim() !== '') {
      const q = search.toLowerCase().trim();
      result = result.filter((w) => {
        const titleMatch = w.title.toLowerCase().includes(q);
        const creatorMatch = w.creatorOrAuthor.toLowerCase().includes(q);
        const genreMatch = w.genres.some((g) => g.toLowerCase().includes(q));
        const aliasMatch = w.aliases ? w.aliases.some((a) => a.toLowerCase().includes(q)) : false;
        return titleMatch || creatorMatch || genreMatch || aliasMatch;
      });
    }

    // Consensus filter
    if (consensusFilter && typeof consensusFilter === 'string' && consensusFilter !== 'ALL') {
      result = result.filter((w) => w.scores.consensusMetrics.tier === consensusFilter);
    }

    // Min score filter
    if (minScore) {
      const min = parseFloat(minScore as string);
      if (!isNaN(min)) {
        result = result.filter((w) => w.scores.criticScore >= min);
      }
    }

    // Sort
    if (sortBy === 'CRITIC_SCORE_DESC') {
      result.sort((a, b) => b.scores.criticScore - a.scores.criticScore);
    } else if (sortBy === 'USER_SCORE_DESC') {
      result.sort((a, b) => b.scores.userScore - a.scores.userScore);
    } else if (sortBy === 'MOST_DIVISIVE') {
      result.sort((a, b) => b.scores.dispersion.stdDev - a.scores.dispersion.stdDev);
    } else if (sortBy === 'LONGEVITY_DESC') {
      result.sort((a, b) => b.scores.longevityScore - a.scores.longevityScore);
    } else if (sortBy === 'CULTURAL_IMPACT_DESC') {
      result.sort((a, b) => b.scores.culturalImpactScore - a.scores.culturalImpactScore);
    } else {
      // Default: Latest release or highest score
      result.sort((a, b) => b.releaseYear - a.releaseYear);
    }

    res.json({
      total: result.length,
      works: result,
    });
  });

  // 3. GET /api/works/:id (Get Work Details)
  app.get('/api/works/:id', (req, res) => {
    const work = worksDatabase.find((w) => w.workId === req.params.id);
    if (!work) {
      return res.status(404).json({ error: 'Work not found' });
    }
    res.json(work);
  });

  // 4. POST /api/r-exec (Execute reproducible R statistical script)
  app.post('/api/r-exec', (req, res) => {
    const { workId, modelType } = req.body;
    const work = worksDatabase.find((w) => w.workId === workId) || worksDatabase[0];

    const simResult = executeRSimulation(work, modelType || 'BAYESIAN_HIERARCHICAL');
    res.json({
      workId: work.workId,
      workTitle: work.title,
      result: simResult,
    });
  });

  // 5. POST /api/ingest (Rust Ingestion & Normalisation Simulator Endpoint)
  app.post('/api/ingest', (req, res) => {
    const {
      title,
      category,
      creatorOrAuthor,
      releaseYear,
      originalScoreStr,
      originalScale,
      publicationName,
      criticName,
      reviewText,
    } = req.body;

    if (!title || !originalScoreStr || !originalScale) {
      return res.status(400).json({ error: 'Title, originalScoreStr, and originalScale are required' });
    }

    // Scale normalisation
    const { normalisedScore, meta } = normaliseScore(originalScoreStr, originalScale as OriginalScale);

    // Entity resolution check: see if work already exists
    let existingWork = worksDatabase.find((w) => w.title.toLowerCase() === title.toLowerCase());

    const newReview: Review = {
      reviewId: `rev_ingest_${Date.now()}`,
      workId: existingWork ? existingWork.workId : `work_${Date.now()}`,
      publicationId: 'pub_custom',
      publicationName: publicationName || 'Independent Press',
      criticId: 'critic_custom',
      criticName: criticName || 'Guest Critic',
      category: (category as Category) || 'FILMS',
      publicationDate: new Date().toISOString().split('T')[0],
      reviewDate: new Date().toISOString().split('T')[0],
      originalScoreStr,
      originalScale: originalScale as OriginalScale,
      normalisedScore,
      conversionMeta: meta,
      reviewUrl: 'https://veritas.reviews/ingested',
      reviewText: reviewText || 'Ingested review content.',
      reviewLanguage: 'en',
      region: 'GLOBAL',
      reviewType: 'CRITIC',
      verificationStatus: 'VERIFIED_PUBLICATION',
      keyThemes: ['Ingested Data', 'Normalised Score'],
    };

    if (existingWork) {
      existingWork.criticReviews.push(newReview);
      existingWork.scores = calculateWorkScores(existingWork.criticReviews, existingWork.userReviews, existingWork.category);
    } else {
      const newWork: Work = {
        workId: `work_${Date.now()}`,
        title,
        category: (category as Category) || 'FILMS',
        releaseYear: releaseYear ? parseInt(releaseYear) : new Date().getFullYear(),
        releaseDate: new Date().toISOString().split('T')[0],
        creatorOrAuthor: creatorOrAuthor || 'Unknown Creator',
        genres: ['Ingested Work'],
        coverImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop',
        summary: `Ingested work: ${title}`,
        editionOrPlatform: 'Standard Edition',
        criticReviews: [newReview],
        userReviews: [],
        aspects: [
          { aspectName: 'Execution', score: normalisedScore, sampleSize: 1, praiseRatio: normalisedScore > 70 ? 100 : 0 },
        ],
        temporalHistory: [
          { date: new Date().toISOString().split('T')[0], eventTitle: 'Ingested Review', score: normalisedScore, reviewCount: 1, notes: 'Ingested via API' },
        ],
        scores: calculateWorkScores([newReview], [], (category as Category) || 'FILMS'),
      };
      worksDatabase.push(newWork);
      existingWork = newWork;
    }

    res.json({
      message: 'Ingestion and score normalisation completed successfully.',
      normalisedScore,
      conversionMeta: meta,
      updatedWork: existingWork,
    });
  });

  // 6. POST /api/user-review (Submit user review with anti-bomb shield)
  app.post('/api/user-review', (req, res) => {
    const { workId, userName, rating, reviewText } = req.body;
    const work = worksDatabase.find((w) => w.workId === workId);
    if (!work) {
      return res.status(404).json({ error: 'Work not found' });
    }

    const newUserReview: UserReview = {
      reviewId: `ur_${Date.now()}`,
      workId,
      userName: userName || 'Anonymous User',
      userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&auto=format&fit=crop',
      rating: Math.min(100, Math.max(0, parseInt(rating) || 75)),
      reviewText: reviewText || 'User evaluation.',
      reviewDate: new Date().toISOString().split('T')[0],
      accountAgeDays: 45,
      totalReviewsAuthored: 3,
      verifiedPurchase: true,
      anomalyStatus: 'NORMAL',
      upvotes: 0,
    };

    work.userReviews.unshift(newUserReview);
    work.scores = calculateWorkScores(work.criticReviews, work.userReviews, work.category);

    res.json({
      message: 'User rating recorded.',
      userReview: newUserReview,
      updatedScores: work.scores,
    });
  });

  // 7. GET /api/export (Export analytical datasets: CSV, JSON, or Parquet)
  app.get('/api/export', (req, res) => {
    const format = (req.query.format as string) || 'json';

    if (format === 'csv') {
      let csv = 'work_id,title,category,critic_score,user_score,consensus_tier,std_dev,sample_size\n';
      worksDatabase.forEach((w) => {
        csv += `"${w.workId}","${w.title.replace(/"/g, '""')}","${w.category}",${w.scores.criticScore},${w.scores.userScore},"${w.scores.consensusMetrics.tier}",${w.scores.dispersion.stdDev},${w.criticReviews.length}\n`;
      });
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="veritas_reviews_dataset.csv"');
      return res.send(csv);
    }

    res.json({
      exportMetadata: {
        engine: 'VERITAS-REVIEWS-EXPORTER',
        timestamp: new Date().toISOString(),
        totalWorks: worksDatabase.length,
      },
      works: worksDatabase,
    });
  });

  // 8. POST /api/ai-summary (Gemini AI consensus summary)
  app.post('/api/ai-summary', async (req, res) => {
    const { workId } = req.body;
    const work = worksDatabase.find((w) => w.workId === workId);
    if (!work) {
      return res.status(404).json({ error: 'Work not found' });
    }

    const ai = getGemini();
    if (!ai) {
      return res.json({
        summary: `Analytical Consensus Summary for ${work.title}: Critics overwhelmingly acknowledge the work's exceptional technical execution and narrative resonance. Score dispersion stands at ${work.scores.dispersion.stdDev} with a ${work.scores.consensusMetrics.tier} agreement classification.`,
        isAiGenerated: false,
      });
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Provide a 3-bullet statistical cultural consensus summary for the work "${work.title}" (${work.category}).
Review count: ${work.criticReviews.length}, Critic Score: ${work.scores.criticScore}, Dispersion SD: ${work.scores.dispersion.stdDev}.
Sample reviews text: ${work.criticReviews.map((r) => r.reviewText).join(' | ')}.
Format as 3 clear, analytical, bulleted conclusions about praise and criticism without flowery hype.`,
      });

      res.json({
        summary: response.text,
        isAiGenerated: true,
      });
    } catch (err) {
      res.json({
        summary: `Analytical Consensus Summary for ${work.title}: Critics praise core craftsmanship while noting nuanced pacing variations.`,
        isAiGenerated: false,
      });
    }
  });

  // GET /api/publications & /api/critics
  app.get('/api/publications', (req, res) => res.json(PUBLICATIONS));
  app.get('/api/critics', (req, res) => res.json(CRITICS));

  // VITE OR STATIC SERVING =====================================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[VERITAS REVIEWS SERVER] Running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
