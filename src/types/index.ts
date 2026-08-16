export type Category = 
  | 'FILMS'
  | 'TELEVISION'
  | 'VIDEO GAMES'
  | 'MUSIC'
  | 'BOOKS'
  | 'THEATRE'
  | 'PODCASTS'
  | 'SOFTWARE'
  | 'RESTAURANTS'
  | 'PRODUCTS'
  | 'OTHER';

export type OriginalScale = 
  | '10/10'
  | '5/5'
  | '4/5'
  | '100/100'
  | 'LETTER_GRADE' // A+, A, A-, B+, etc.
  | 'PERCENTAGE'
  | 'STARS_5'
  | 'THUMBS' // Thumbs Up / Down
  | 'NUMERICAL_CUSTOM'
  | 'UNSCORED';

export type ReviewType = 'CRITIC' | 'USER' | 'RETROSPECTIVE' | 'ANNIVERSARY' | 'PATCH_EDITION';

export type VerificationStatus = 'VERIFIED_PUBLICATION' | 'VERIFIED_PURCHASE' | 'UNVERIFIED' | 'FLAGGED_ANOMALY';

export type ConsensusTier = 'VERY_STRONG' | 'STRONG' | 'MIXED' | 'DIVIDED' | 'HIGHLY_POLARISED';

export type AnomalyStatus = 'NORMAL' | 'UNUSUAL' | 'SUSPICIOUS' | 'REQUIRES_REVIEW';

export interface ScaleConversionMeta {
  originalScoreStr: string;
  originalScale: OriginalScale;
  conversionMethod: string;
  convertedScore: number; // 0 - 100
  confidence: number; // 0.0 - 1.0
  timestamp: string;
  methodologyVersion: string;
}

export interface Review {
  reviewId: string;
  workId: string;
  publicationId: string;
  publicationName: string;
  criticId: string;
  criticName: string;
  category: Category;
  publicationDate: string;
  reviewDate: string;
  originalScoreStr: string;
  originalScale: OriginalScale;
  normalisedScore: number; // 0 - 100
  conversionMeta: ScaleConversionMeta;
  reviewUrl: string;
  reviewText?: string;
  reviewLanguage: string;
  region: string;
  edition?: string;
  platform?: string;
  reviewType: ReviewType;
  verificationStatus: VerificationStatus;
  sentimentScore?: number; // -1.0 to +1.0
  keyThemes?: string[];
  isAnomaly?: boolean;
}

export interface Critic {
  criticId: string;
  name: string;
  avatarUrl: string;
  publicationId: string;
  publicationName: string;
  specialties: Category[];
  totalReviews: number;
  historicalMean: number;
  historicalStdDev: number;
  consistencyIndex: number; // 0 - 100
  independenceScore: number; // 0 - 100
  influenceWeight: number; // 0.5 to 1.5
}

export interface Publication {
  publicationId: string;
  name: string;
  logoUrl: string;
  country: string;
  language: string;
  primaryCategory: Category;
  totalReviews: number;
  defaultScale: OriginalScale;
  reliabilityWeight: number; // 0.6 to 1.4
  editorialPolicySummary: string;
}

export interface UserReview {
  reviewId: string;
  workId?: string;
  userName: string;
  userAvatar: string;
  rating: number; // 0 - 100
  reviewText: string;
  reviewDate: string;
  accountAgeDays: number;
  totalReviewsAuthored: number;
  verifiedPurchase: boolean;
  anomalyStatus: AnomalyStatus;
  upvotes: number;
}

export interface AspectRating {
  aspectName: string; // e.g., Acting, Gameplay, Prose, Sound
  score: number; // 0 - 100
  sampleSize: number;
  praiseRatio: number; // 0 - 100
}

export interface ScoreDispersion {
  mean: number;
  median: number;
  stdDev: number;
  iqr: number; // Interquartile Range
  minScore: number;
  maxScore: number;
  ci95Lower: number;
  ci95Upper: number;
  uncertaintyLevel: 'LOW' | 'MODERATE' | 'HIGH';
}

export interface ConsensusMetrics {
  consensusScore: number; // 0 - 100
  tier: ConsensusTier;
  directionOfSentiment: 'OVERWHELMINGLY_POSITIVE' | 'GENERALLY_POSITIVE' | 'MIXED_OR_AVERAGE' | 'GENERALLY_NEGATIVE' | 'OVERWHELMINGLY_NEGATIVE';
  agreementPercentage: number;
  dispersionIndex: number; // Lower is higher agreement
  summaryPraise: string[];
  summaryCriticism: string[];
}

export interface BayesianOutput {
  priorMean: number;
  priorWeight: number;
  posteriorMean: number;
  posteriorUncertainty: number;
  shrinkagePercentage: number;
  criticVariance: number;
  publicationVariance: number;
  comparison: {
    simpleAverage: number;
    weightedAverage: number;
    bayesianEstimate: number;
  };
}

export interface AnomalyReport {
  overallStatus: AnomalyStatus;
  detectedBurst: boolean;
  clusteringScore: number; // 0 - 100
  botPatternLikelihood: number; // 0 - 100
  flaggedCount: number;
  totalEvaluated: number;
  explanation: string;
  shieldActive: boolean;
}

export interface ReassessmentEntry {
  date: string;
  eventTitle: string; // e.g., "Initial Release", "5-Year Retrospective", "Director's Cut", "Patch 2.0"
  score: number;
  reviewCount: number;
  notes: string;
}

export interface WorkScores {
  criticScore: number; // Weighted aggregate
  userScore: number;
  consensusScore: number;
  qualityAdjustedScore: number;
  reviewerAgreementScore: number;
  culturalImpactScore: number;
  longevityScore: number;
  dispersion: ScoreDispersion;
  consensusMetrics: ConsensusMetrics;
  bayesian: BayesianOutput;
  anomalyReport: AnomalyReport;
}

export interface Work {
  workId: string;
  title: string;
  category: Category;
  releaseYear: number;
  releaseDate: string;
  creatorOrAuthor: string;
  genres: string[];
  coverImage: string;
  summary: string;
  editionOrPlatform?: string;
  canonicalUrl?: string;
  aliases?: string[];
  
  // Aggregate Scores & Analytics
  scores: WorkScores;
  
  // Aspect Breakdown
  aspects: AspectRating[];
  
  // Reassessment timeline
  temporalHistory: ReassessmentEntry[];
  
  // Reviews
  criticReviews: Review[];
  userReviews: UserReview[];
}

export interface RSimulationResult {
  executionStatus: 'SUCCESS' | 'ERROR';
  executionTimeMs: number;
  reproducibleCode: string;
  logs: string[];
  summaryStats: {
    sampleSize: number;
    posteriorMean: number;
    posteriorMedian: number;
    ci95Lower: number;
    ci95Upper: number;
    gelmanRubinDiagnostic: number; // Rhat ~ 1.00
    effectiveSampleSize: number;
  };
  mcmcPosteriorSamples: number[];
  categoryComparisonMatrix: { category: string; avgScore: number; variance: number }[];
}
