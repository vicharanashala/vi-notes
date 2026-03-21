import React from 'react';
import './report.css';

type ReportProps = {
  authenticityScore: number;
  typingSpeed: number;
  pauses: number;
  isSuspicious: boolean;
};

const Report: React.FC<ReportProps> = ({ authenticityScore, typingSpeed, pauses, isSuspicious }) => {
  const getIndicatorColor = (value: boolean | number, threshold: number = 70) =>
    typeof value === 'boolean' ? (value ? 'red' : 'green') : value > threshold ? 'green' : 'red';

  const getProgressBarColor = (score: number) => {
    if (score > 70) return 'green';
    if (score >= 40) return 'yellow';
    return 'red';
  };

  return (
    <div className="report-dashboard">
      <div className="report-card">
        <h3>Typing Speed</h3>
        <div className="value" style={{ color: getIndicatorColor(typingSpeed, 40) }}>
          {typingSpeed} WPM
        </div>
      </div>
      <div className="report-card">
        <h3>Pause Count</h3>
        <div className="value" style={{ color: getIndicatorColor(pauses, 1) }}>
          {pauses}
        </div>
      </div>
      <div className="report-card">
        <h3>Paste Detection</h3>
        <div className="value" style={{ color: getIndicatorColor(isSuspicious) }}>
          {isSuspicious ? 'Suspicious' : 'Good'}
        </div>
      </div>
      <div className="report-card">
        <h3>Authenticity Score</h3>
        <div className="value" style={{ color: getIndicatorColor(authenticityScore) }}>
          {authenticityScore}
        </div>
        <div className="progress-bar">
          <div
            className="progress"
            style={{
              width: `${authenticityScore}%`,
              backgroundColor: getProgressBarColor(authenticityScore),
            }}
          ></div>
        </div>
        <div className="progress-label">Human Likelihood Score</div>
      </div>
    </div>
  );
};

export default Report;
