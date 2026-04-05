const { Session, Baseline, Report } = require('./models');

/**
 * Database Service
 * High-level operations for Vi-Notes behavioral analysis data
 */

/**
 * Session Operations
 */
const sessionOps = {
  /**
   * Create a new session
   */
  create: async (sessionData) => {
    try {
      const session = new Session(sessionData);
      await session.save();
      console.log(`📝 Session created: ${session.sessionId}`);
      return session;
    } catch (error) {
      console.error('❌ Failed to create session:', error);
      throw error;
    }
  },

  /**
   * Update session with new data
   */
  update: async (sessionId, updateData) => {
    try {
      const session = await Session.findOneAndUpdate(
        { sessionId },
        { ...updateData, updatedAt: new Date() },
        { new: true }
      );
      return session;
    } catch (error) {
      console.error('❌ Failed to update session:', error);
      throw error;
    }
  },

  /**
   * Increment event count for session
   */
  incrementEventCount: async (sessionId, count) => {
    try {
      const session = await Session.findOneAndUpdate(
        { sessionId },
        { $inc: { eventCount: count }, updatedAt: new Date() },
        { new: true }
      );
      return session;
    } catch (error) {
      console.error('❌ Failed to increment event count:', error);
      throw error;
    }
  },

  /**
   * Get session by ID
   */
  getById: async (sessionId) => {
    try {
      return await Session.findOne({ sessionId });
    } catch (error) {
      console.error('❌ Failed to get session:', error);
      throw error;
    }
  },

  /**
   * Get user's recent sessions
   */
  getUserSessions: async (userId, limit = 10) => {
    try {
      return await Session.find({ userId })
        .sort({ startTime: -1 })
        .limit(limit);
    } catch (error) {
      console.error('❌ Failed to get user sessions:', error);
      throw error;
    }
  }
};

/**
 * Baseline Operations
 */
const baselineOps = {
  /**
   * Create new baseline for user
   */
  create: async (userId, initialFeatures) => {
    try {
      const baseline = new Baseline({
        userId,
        sessionCount: 1,
        status: 'new',
        lastUpdated: new Date()
      });

      // Initialize feature statistics with first session data
      Object.keys(initialFeatures).forEach(featureName => {
        const value = initialFeatures[featureName];
        if (typeof value === 'number' && !isNaN(value)) {
          baseline.features[featureName] = {
            mean: value,
            variance: 0,
            count: 1
          };
        }
      });

      await baseline.save();
      console.log(`📊 Baseline created for user: ${userId}`);
      return baseline;
    } catch (error) {
      console.error('❌ Failed to create baseline:', error);
      throw error;
    }
  },

  /**
   * Get baseline by user ID
   */
  getByUserId: async (userId) => {
    try {
      return await Baseline.findOne({ userId });
    } catch (error) {
      console.error('❌ Failed to get baseline:', error);
      throw error;
    }
  },

  /**
   * Update baseline with new session data
   */
  update: async (userId, features) => {
    try {
      let baseline = await Baseline.findOne({ userId });
      if (!baseline) {
        baseline = new Baseline({ userId });
      }

      // Update session count
      baseline.sessionCount += 1;
      baseline.lastUpdated = new Date();

      // Update feature statistics
      Object.keys(features).forEach(featureName => {
        const value = features[featureName];
        if (typeof value === 'number' && !isNaN(value)) {
          const stat = baseline.features[featureName];
          if (stat) {
            const count = stat.count + 1;
            const delta = value - stat.mean;
            const mean = stat.mean + delta / count;
            const delta2 = value - mean;
            const variance = stat.variance + delta * delta2;

            stat.mean = mean;
            stat.variance = variance;
            stat.count = count;
          }
        }
      });

      // Update status based on session count
      if (baseline.sessionCount >= 20) {
        baseline.status = 'mature';
      } else if (baseline.sessionCount >= 5) {
        baseline.status = 'developing';
      } else if (baseline.sessionCount >= 1) {
        baseline.status = 'new';
      }

      await baseline.save();
      return baseline;
    } catch (error) {
      console.error('❌ Failed to update baseline:', error);
      throw error;
    }
  },

  /**
   * Get baseline summary for API responses
   */
  getSummary: async (userId) => {
    try {
      const baseline = await Baseline.findOne({ userId });
      if (!baseline) {
        return {
          sessionCount: 0,
          features: {},
          status: "no_baseline"
        };
      }

      const summary = {
        sessionCount: baseline.sessionCount,
        lastUpdated: baseline.lastUpdated,
        status: baseline.status,
        features: {}
      };

      // Calculate summary for each feature
      Object.keys(baseline.features).forEach(featureName => {
        const stat = baseline.features[featureName];
        const stdDev = stat.count < 2 ? 0 : Math.sqrt(stat.variance / (stat.count - 1));

        summary.features[featureName] = {
          mean: Math.round(stat.mean * 100) / 100,
          stdDev: Math.round(stdDev * 100) / 100,
          sampleSize: stat.count
        };
      });

      return summary;
    } catch (error) {
      console.error('❌ Failed to get baseline summary:', error);
      throw error;
    }
  }
};

/**
 * Event Operations
 */
const eventOps = {
  /**
   * Batch create events for a session
   */
  batchCreate: async (sessionId, events) => {
    try {
      // Add sessionId to each event
      const eventsWithSessionId = events.map(event => ({
        ...event,
        sessionId
      }));

      const session = await Session.findOneAndUpdate(
        { sessionId },
        {
          $push: { events: { $each: eventsWithSessionId } },
          $inc: { eventCount: eventsWithSessionId.length },
          updatedAt: new Date()
        },
        { new: true }
      );

      console.log(`📦 Added ${eventsWithSessionId.length} events to session: ${sessionId}`);
      return session;
    } catch (error) {
      console.error('❌ Failed to batch create events:', error);
      throw error;
    }
  },

  /**
   * Get events by session ID
   */
  getBySessionId: async (sessionId) => {
    try {
      const session = await Session.findOne({ sessionId }, { events: 1 });
      return session ? session.events : [];
    } catch (error) {
      console.error('❌ Failed to get events:', error);
      throw error;
    }
  }
};

/**
 * Report Operations
 */
const reportOps = {
  /**
   * Generate and save analysis report
   */
  generate: async (sessionId, analysisData) => {
    try {
      const reportId = `report-${sessionId}-${Date.now()}`;

      // Calculate overall risk level
      const { detection, baselineComparison } = analysisData;
      const score = detection.score;
      const isAnomalous = baselineComparison.isAnomalous;

      let riskLevel = 'low';
      if (score < 30 || isAnomalous) riskLevel = 'high';
      else if (score < 60) riskLevel = 'medium';

      const report = new Report({
        reportId,
        sessionId,
        userId: analysisData.userId,
        summary: {
          overallScore: score,
          confidence: detection.confidence,
          riskLevel,
          flags: detection.flags,
          recommendation: generateRecommendation(score, isAnomalous, detection.flags)
        },
        analysis: analysisData
      });

      await report.save();
      console.log(`📋 Report generated: ${reportId}`);
      return report;
    } catch (error) {
      console.error('❌ Failed to generate report:', error);
      throw error;
    }
  },

  /**
   * Get report by ID
   */
  getById: async (reportId) => {
    try {
      return await Report.findOne({ reportId });
    } catch (error) {
      console.error('❌ Failed to get report:', error);
      throw error;
    }
  },

  /**
   * Get user's recent reports
   */
  getUserReports: async (userId, limit = 5) => {
    try {
      return await Report.find({ userId })
        .sort({ generatedAt: -1 })
        .limit(limit);
    } catch (error) {
      console.error('❌ Failed to get user reports:', error);
      throw error;
    }
  }
};

/**
 * Generate recommendation based on analysis
 */
const generateRecommendation = (score, isAnomalous, flags) => {
  if (score >= 80) {
    return "Authorship appears genuine with high confidence.";
  }

  if (score >= 60) {
    return "Authorship appears genuine but monitor for consistency.";
  }

  if (score >= 40) {
    return "Mixed indicators - additional verification recommended.";
  }

  if (isAnomalous) {
    return "Significant deviation from user baseline - investigate further.";
  }

  return "Strong suspicious indicators - authorship verification failed.";
};

// Export all operations
module.exports = {
  sessions: sessionOps,
  baselines: baselineOps,
  events: eventOps,
  reports: reportOps
};