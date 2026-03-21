import React from 'react';
import { TypingStats } from '../../../shared/types';
import '../styles/typing-stats.css';

interface TypingStatsProps {
  stats: Partial<TypingStats>;
  elapsedTime: number;
  wordCount: number;
  isRecording: boolean;
}

/**
 * Display real-time typing statistics
 */
export const TypingStatsPanel: React.FC<TypingStatsProps> = ({
  stats,
  elapsedTime,
  wordCount,
  isRecording,
}) => {
  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${(seconds % 60).toString().padStart(2, '0')}`;
  };

  return (
    <div className={`typing-stats-panel ${isRecording ? 'active' : ''}`}>
      <div className="stat">
        <label>Words</label>
        <span className="value">{wordCount}</span>
      </div>

      <div className="stat">
        <label>Time</label>
        <span className="value">{formatTime(elapsedTime)}</span>
      </div>

      <div className="stat">
        <label>Speed (WPM)</label>
        <span className="value">
          {stats.averageTypingSpeed || '0'}
        </span>
      </div>

      <div className="stat">
        <label>Keystrokes</label>
        <span className="value">
          {stats.totalKeystrokes || '0'}
        </span>
      </div>

      <div className="stat">
        <label>Edits</label>
        <span className="value">
          {(stats.backspaceCount || 0) + (stats.deleteCount || 0)}
        </span>
      </div>

      <div className="stat">
        <label>Pastes</label>
        <span className="value">{stats.pasteCount || '0'}</span>
      </div>

      <div className="stat">
        <label>Std Dev</label>
        <span className="value">
          {stats.stdDeviation ? stats.stdDeviation.toFixed(1) : '0'}
        </span>
      </div>

      <div className="stat">
        <label>Avg Pause</label>
        <span className="value">
          {stats.averagePauseDuration ? `${Math.round(stats.averagePauseDuration)}ms` : '0ms'}
        </span>
      </div>
    </div>
  );
};

export default TypingStatsPanel;
