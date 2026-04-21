const mongoose = require('mongoose');

// Database Models for Vi-Notes Behavioral Analysis System

/**
 * Session Model
 * Stores complete typing sessions with events, features, and analysis
 */
const sessionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true, index: true },
  userId: { type: String, required: true, index: true },

  // Session metadata
  startTime: { type: Date, required: true },
  endTime: { type: Date },
  duration: { type: Number }, // milliseconds
  status: {
    type: String,
    enum: ['active', 'completed', 'abandoned'],
    default: 'active'
  },

  // Event data
  events: [{
    type: { type: String, enum: ['keydown', 'keyup', 'paste', 'delete'], required: true },
    key: { type: String },
    timestamp: { type: Number, required: true },
    pasteLength: { type: Number },
    sessionId: { type: String }
  }],
  eventCount: { type: Number, default: 0 },

  // Extracted features
  features: {
    interKeyDelay: [{ type: Number }],
    avgDelay: { type: Number },
    stdDeviation: { type: Number },
    pauseCount: { type: Number },
    maxPauseDuration: { type: Number },
    backspaceRate: { type: Number },
    pasteRatio: { type: Number },
    sampleSize: { type: Number }
  },

  // Detection results
  detection: {
    score: { type: Number },
    flags: [{ type: String }],
    confidence: { type: String, enum: ['low', 'medium', 'high'] },
    explanation: { type: String },
    featureScores: {
      type: Map,
      of: {
        score: Number,
        flag: String
      }
    }
  },

  // Baseline comparison
  baselineComparison: {
    isAnomalous: { type: Boolean },
    deviations: {
      type: Map,
      of: {
        current: Number,
        baseline: Number,
        deviation: Number,
        zScore: Number,
        isAnomalous: Boolean
      }
    },
    confidence: { type: String },
    explanation: { type: String },
    stats: {
      totalFeatures: Number,
      anomalousFeatures: Number,
      anomalyRatio: Number,
      baselineSessions: Number
    }
  },

  // Metadata
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Indexes for performance
sessionSchema.index({ userId: 1, startTime: -1 });
sessionSchema.index({ status: 1, updatedAt: -1 });

/**
 * User Baseline Model
 * Stores statistical profiles for each user
 */
const baselineSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true, index: true },

  // Baseline metadata
  sessionCount: { type: Number, default: 0 },
  lastUpdated: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ['no_baseline', 'new', 'developing', 'mature'],
    default: 'no_baseline'
  },

  // Feature statistics
  features: {
    avgDelay: {
      mean: { type: Number, default: 0 },
      variance: { type: Number, default: 0 },
      count: { type: Number, default: 0 }
    },
    stdDeviation: {
      mean: { type: Number, default: 0 },
      variance: { type: Number, default: 0 },
      count: { type: Number, default: 0 }
    },
    pauseCount: {
      mean: { type: Number, default: 0 },
      variance: { type: Number, default: 0 },
      count: { type: Number, default: 0 }
    },
    backspaceRate: {
      mean: { type: Number, default: 0 },
      variance: { type: Number, default: 0 },
      count: { type: Number, default: 0 }
    },
    pasteRatio: {
      mean: { type: Number, default: 0 },
      variance: { type: Number, default: 0 },
      count: { type: Number, default: 0 }
    },
    maxPauseDuration: {
      mean: { type: Number, default: 0 },
      variance: { type: Number, default: 0 },
      count: { type: Number, default: 0 }
    }
  },

  // Metadata
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

/**
 * Report Model
 * Stores generated analysis reports
 */
const reportSchema = new mongoose.Schema({
  reportId: { type: String, required: true, unique: true, index: true },
  sessionId: { type: String, required: true, index: true },
  userId: { type: String, required: true, index: true },

  // Report content
  summary: {
    overallScore: { type: Number },
    confidence: { type: String, enum: ['low', 'medium', 'high'] },
    riskLevel: { type: String, enum: ['low', 'medium', 'high', 'critical'] },
    flags: [{ type: String }],
    recommendation: { type: String }
  },

  // Detailed analysis
  analysis: {
    features: {
      type: Map,
      of: mongoose.Schema.Types.Mixed
    },
    detection: mongoose.Schema.Types.Mixed,
    baseline: mongoose.Schema.Types.Mixed
  },

  // Report metadata
  generatedAt: { type: Date, default: Date.now },
  reportVersion: { type: String, default: '1.0' },
  expiresAt: { type: Date } // For report expiration/cleanup
});

// Indexes
reportSchema.index({ userId: 1, generatedAt: -1 });
reportSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

// Create models
const Session = mongoose.model('Session', sessionSchema);
const Baseline = mongoose.model('Baseline', baselineSchema);
const Report = mongoose.model('Report', reportSchema);

// Export models and connection function
module.exports = {
  Session,
  Baseline,
  Report,

  // Connection management
  connect: async (uri = 'mongodb://localhost:27017/vi-notes') => {
    try {
      await mongoose.connect(uri);
      console.log('✅ Connected to MongoDB');
      return true;
    } catch (error) {
      console.error('❌ MongoDB connection error:', error);
      return false;
    }
  },

  disconnect: async () => {
    try {
      await mongoose.disconnect();
      console.log('✅ Disconnected from MongoDB');
      return true;
    } catch (error) {
      console.error('❌ MongoDB disconnect error:', error);
      return false;
    }
  }
};