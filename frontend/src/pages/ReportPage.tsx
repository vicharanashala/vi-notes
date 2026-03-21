import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReportCard from '../components/ReportCard';
import apiService from '../services/api';
import { Report } from '../../../shared/types';
import '../styles/report-page.css';
import { jsPDF } from 'jspdf';

/**
 * Report page showing analysis results
 */
export const ReportPage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [session, setSession] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.body.classList.add('report-page-bg');
    loadReport();

    return () => {
      document.body.classList.remove('report-page-bg');
    };
  }, [sessionId]);

  const loadReport = async () => {
    if (!sessionId) return;

    try {
      setIsLoading(true);
      const [reportData, sessionData] = await Promise.all([
        apiService.getSessionReport(sessionId).catch(() => null),
        apiService.getSession(sessionId).catch(() => null),
      ]);
      setReport(reportData);
      setSession(sessionData);
    } catch (error) {
      setError('Failed to load report');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportPDF = async () => {
    if (!session) {
      alert('Unable to export report');
      return;
    }

    try {
      setIsExporting(true);

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      let yPos = 15;
      const margin = 15;
      const lineHeight = 7;

      // Header
      pdf.setFillColor(102, 126, 234);
      pdf.rect(0, 0, pageWidth, 30, 'F');

      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(22);
      pdf.text('Vi-Notes Analysis Report', margin, 12);
      pdf.setFontSize(10);
      pdf.text('Authenticity Verification Platform', margin, 22);

      pdf.setTextColor(0, 0, 0);
      yPos = 40;

      // Report Info
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      pdf.text('Report Information', margin, yPos);
      
      yPos += lineHeight + 2;
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(10);

      const reportDate = new Date(session.startTime).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      const reportTime = new Date(session.startTime).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });

      pdf.text(`Date: ${reportDate}`, margin, yPos);
      yPos += lineHeight;
      pdf.text(`Time: ${reportTime}`, margin, yPos);
      yPos += lineHeight + 5;

      // Authenticity Score Section
      pdf.setFont(undefined, 'bold');
      pdf.setFontSize(12);
      pdf.text('Authenticity Assessment', margin, yPos);
      
      yPos += lineHeight + 2;
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(10);

      const score = session.authenticityScore || 0;
      let status = 'Unknown';
      if (score >= 80) status = 'Highly Authentic';
      else if (score >= 60) status = 'Likely Authentic';
      else status = 'Possible AI Content Detected';

      pdf.text(`Score: ${score}/100`, margin, yPos);
      yPos += lineHeight;
      pdf.text(`Assessment: ${status}`, margin, yPos);
      yPos += lineHeight + 5;

      // Content Summary
      pdf.setFont(undefined, 'bold');
      pdf.setFontSize(12);
      pdf.text('Content Summary', margin, yPos);
      
      yPos += lineHeight + 2;
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(10);

      const wordCount = session.content ? session.content.split(/\s+/).filter((w: string) => w.length > 0).length : 0;
      
      pdf.text(`Total Words: ${wordCount}`, margin, yPos);
      yPos += lineHeight;
      pdf.text(`Total Keystrokes: ${session.typingStats?.totalKeystrokes || 0}`, margin, yPos);
      yPos += lineHeight + 5;

      // Typing Statistics
      pdf.setFont(undefined, 'bold');
      pdf.setFontSize(12);
      pdf.text('Typing Statistics', margin, yPos);
      
      yPos += lineHeight + 2;
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(10);

      const typingStats = session.typingStats || {};
      const stats = [
        ['Average Typing Speed', `${typingStats.averageTypingSpeed?.toFixed(1) || '0'} WPM`],
        ['Standard Deviation', `${typingStats.stdDeviation?.toFixed(2) || '0.00'}`],
        ['Average Pause Duration', `${Math.round(typingStats.averagePauseDuration || 0)} ms`],
        ['Backspace Count', `${typingStats.backspaceCount || 0}`],
        ['Delete Count', `${typingStats.deleteCount || 0}`],
        ['Average Key Interval', `${Math.round(typingStats.averageKeyInterval || 0)} ms`],
      ];

      stats.forEach(([label, value]) => {
        if (yPos > pageHeight - 20) {
          pdf.addPage();
          yPos = margin;
        }
        pdf.text(`${label}:`, margin, yPos);
        pdf.text(value, margin + 70, yPos);
        yPos += lineHeight;
      });

      yPos += 5;

      // Content Preview
      pdf.setFont(undefined, 'bold');
      pdf.setFontSize(12);
      if (yPos > pageHeight - 30) {
        pdf.addPage();
        yPos = margin;
      }
      pdf.text('Content Preview', margin, yPos);
      
      yPos += lineHeight + 2;
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(9);

      const contentPreview = session.content ? session.content.substring(0, 300) : '(No content)';
      const splitContent = pdf.splitTextToSize(contentPreview, pageWidth - 2 * margin);
      
      splitContent.slice(0, 8).forEach((line: string) => {
        if (yPos > pageHeight - 20) {
          pdf.addPage();
          yPos = margin;
        }
        pdf.text(line, margin, yPos);
        yPos += lineHeight;
      });

      if (session.content && session.content.length > 300) {
        yPos += 2;
        pdf.setFont(undefined, 'italic');
        pdf.text('...', margin, yPos);
      }

      // Footer
      pdf.setFontSize(8);
      pdf.setTextColor(128, 128, 128);
      const totalPages = pdf.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.text(
          `Page ${i} of ${totalPages}`,
          pageWidth / 2,
          pageHeight - 10,
          { align: 'center' }
        );
      }

      // Download PDF
      const fileName = `Vi-Notes-Report-${sessionId?.slice(0, 8)}-${new Date().getTime()}.pdf`;
      pdf.save(fileName);
    } catch (error) {
      console.error('PDF export failed:', error);
      alert('Failed to export PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const getAuthenticityStatus = (score?: number) => {
    if (!score) return { label: 'Pending Analysis', color: '#6b7280' };
    if (score >= 80) return { label: 'Highly Authentic', color: '#10b981' };
    if (score >= 60) return { label: 'Likely Authentic', color: '#3b82f6' };
    return { label: 'May Contain AI', color: '#ef4444' };
  };

  if (isLoading) {
    return (
      <div className="report-page">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading report...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="report-page">
        <div className="error-container">
          <h2>⚠️ Error Loading Report</h2>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const wordCount = session?.content ? session.content.split(/\s+/).filter((w: string) => w.length > 0).length : 0;
  const typingStats = session?.typingStats || {};
  const authenticityScore = session?.authenticityScore;
  const status = getAuthenticityStatus(authenticityScore);

  return (
    <div className="report-page">
      <header className="report-header">
        <button className="btn-back" onClick={() => navigate('/dashboard')}>
          ← Back to Dashboard
        </button>
        <h1>📊 Session Analysis Report</h1>
        <button 
          className="btn btn-secondary" 
          onClick={handleExportPDF}
          disabled={isExporting}
        >
          {isExporting ? '⏳ Exporting...' : '📄 Export PDF'}
        </button>
      </header>

      <div className="report-container" ref={reportRef}>
        {/* Authenticity Score Card */}
        <div className="score-card">
          <div className="score-content">
            <div className="score-circle" style={{ borderColor: status.color }}>
              <span className="score-number">{authenticityScore ?? '—'}</span>
              <span className="score-label">Score</span>
            </div>
            <div className="score-info">
              <h2 style={{ color: status.color }}>
                {status.label}
              </h2>
              <p>Based on keystroke dynamics analysis</p>
            </div>
          </div>
        </div>

        {/* Session Overview */}
        <div className="report-section">
          <h3>📝 Session Overview</h3>
          <div className="overview-grid">
            <div className="overview-item">
              <label>Session Date</label>
              <span>{session?.startTime ? new Date(session.startTime).toLocaleDateString() : 'N/A'}</span>
            </div>
            <div className="overview-item">
              <label>Word Count</label>
              <span>{wordCount} words</span>
            </div>
            <div className="overview-item">
              <label>Total Keystrokes</label>
              <span>{typingStats.totalKeystrokes || 0}</span>
            </div>
            <div className="overview-item">
              <label>Duration</label>
              <span>{session?.duration ? Math.round(session.duration / 1000) : 0}s</span>
            </div>
          </div>
        </div>

        {/* Typing Statistics */}
        <div className="report-section">
          <h3>⌨️ Typing Statistics</h3>
          <div className="metrics-grid">
            <div className="metric-card">
              <span className="metric-icon">⚡</span>
              <span className="metric-label">Typing Speed</span>
              <span className="metric-value">{typingStats.averageTypingSpeed?.toFixed(1) || '0'} WPM</span>
            </div>
            <div className="metric-card">
              <span className="metric-icon">📊</span>
              <span className="metric-label">Consistency</span>
              <span className="metric-value">{typingStats.stdDeviation ? (100 - Math.min(typingStats.stdDeviation * 5, 100)).toFixed(0) : '0'}%</span>
            </div>
            <div className="metric-card">
              <span className="metric-icon">⏸️</span>
              <span className="metric-label">Avg Pause</span>
              <span className="metric-value">{typingStats.averagePauseDuration ? Math.round(typingStats.averagePauseDuration) : '0'} ms</span>
            </div>
            <div className="metric-card">
              <span className="metric-icon">❌</span>
              <span className="metric-label">Corrections</span>
              <span className="metric-value">{(typingStats.backspaceCount || 0) + (typingStats.deleteCount || 0)}</span>
            </div>
          </div>
        </div>

        {/* Detailed Metrics Table */}
        <div className="report-section">
          <h3>📋 Detailed Metrics</h3>
          <div className="metrics-table">
            <div className="metric-row">
              <span className="metric-name">Total Keystrokes</span>
              <span className="metric-val">{typingStats.totalKeystrokes || 0}</span>
            </div>
            <div className="metric-row">
              <span className="metric-name">Backspace Count</span>
              <span className="metric-val">{typingStats.backspaceCount || 0}</span>
            </div>
            <div className="metric-row">
              <span className="metric-name">Delete Count</span>
              <span className="metric-val">{typingStats.deleteCount || 0}</span>
            </div>
            <div className="metric-row">
              <span className="metric-name">Standard Deviation</span>
              <span className="metric-val">{typingStats.stdDeviation?.toFixed(2) || '0.00'}</span>
            </div>
            <div className="metric-row">
              <span className="metric-name">Max Keystroke Gap</span>
              <span className="metric-val">{typingStats.maxKeystrokeGap ? Math.round(typingStats.maxKeystrokeGap) : 0} ms</span>
            </div>
          </div>
        </div>

        {/* Content Preview */}
        {session?.content && (
          <div className="report-section">
            <h3>📄 Content Preview</h3>
            <div className="content-preview">
              {session.content.substring(0, 500)}
              {session.content.length > 500 && '...'}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="report-actions">
          <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
            ← Back to Dashboard
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/editor')}>
            + New Session
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportPage;
