import React from 'react';
import { AnalysisResult } from '../../../shared/types';
import '../styles/report-card.css';

interface AuthenticityMeterProps {
  score: number; // 0-100
}

/**
 * Visual meter showing authenticity score
 */
export const AuthenticityMeter: React.FC<AuthenticityMeterProps> = ({
  score,
}) => {
  let color = '#ef4444'; // red for low score
  let label = 'Likely AI-Generated';

  if (score >= 80) {
    color = '#22c55e'; // green
    label = 'Likely Human-Written';
  } else if (score >= 60) {
    color = '#84cc16'; // lime
    label = 'Probably Human-Written';
  } else if (score >= 40) {
    color = '#f59e0b'; // amber
    label = 'Mixed Indicators';
  } else if (score >= 20) {
    color = '#f97316'; // orange
    label = 'Likely AI-Generated';
  }

  return (
    <div className="authenticity-meter">
      <div className="meter-container">
        <div className="meter-fill" style={{
          width: `${score}%`,
          backgroundColor: color,
        }} />
      </div>
      <div className="meter-label">
        <strong>{score}/100</strong> - {label}
      </div>
    </div>
  );
};

interface ReportCardProps {
  result: AnalysisResult;
  sessionDate: Date;
  wordCount: number;
}

/**
 * Display analysis report with authenticity score and flags
 */
export const ReportCard: React.FC<ReportCardProps> = ({
  result,
  sessionDate,
  wordCount,
}) => {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="report-card">
      <div className="report-header">
        <div className="session-info">
          <h3>Analysis Report</h3>
          <p className="session-date">{formatDate(sessionDate)}</p>
        </div>
        <div className="word-count">
          {wordCount} words
        </div>
      </div>

      <div className="report-content">
        <AuthenticityMeter score={result.authenticityScore} />

        <div className="summary-section">
          <h4>Summary</h4>
          <p>{result.summary}</p>
        </div>

        {result.flags.length > 0 && (
          <div className="flags-section">
            <h4>Detected Flags</h4>
            <ul className="flags-list">
              {result.flags.map((flag, index) => (
                <li key={index} className={`flag flag-${flag.severity}`}>
                  <span className="flag-type">{flag.type}</span>
                  <span className="flag-description">{flag.description}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="metrics-section">
          <h4>Key Metrics</h4>
          <div className="metrics-grid">
            <div className="metric">
              <label>Typing Consistency</label>
              <span>{result.metrics.typingConsistency}</span>
            </div>
            <div className="metric">
              <label>Pause Patterns</label>
              <span>{Math.round(result.metrics.pausePatterns)}ms</span>
            </div>
            <div className="metric">
              <label>Edit Frequency</label>
              <span>{result.metrics.editFrequency.toFixed(2)}%</span>
            </div>
            <div className="metric">
              <label>Paste Usage</label>
              <span>{result.metrics.pasteUsage.toFixed(2)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportCard;
