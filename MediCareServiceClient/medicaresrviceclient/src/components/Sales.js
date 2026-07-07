import React from 'react';

/**
 * Sales Performance Analytics Component
 * 
 * Renders key revenue indicators, conversion rates, active corporate deals,
 * and a visual chart reflecting monthly revenue.
 */
export default function Sales() {
  return (
    <div>
      <div className="page-header-row">
        <div className="page-header-title">
          <h1>Sales Performance Analytics</h1>
          <p>Real-time mock indicators reflecting corporate revenue streams, active accounts, and conversion metrics.</p>
        </div>
      </div>

      {/* Metric Card row */}
      <div className="mock-dashboard-grid">
        <div className="metric-card">
          <div className="metric-card-header">
            <span>Monthly Gross Revenue</span>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--primary-cyan)" strokeWidth="2">
              <rect x="2" y="2" width="20" height="20" rx="5" />
              <line x1="12" y1="18" x2="12" y2="6" />
              <path d="M16 10l-4-4-4 4" />
            </svg>
          </div>
          <div className="metric-card-value">$142,520.00</div>
          <div className="metric-trend trend-up">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3">
              <polyline points="18 15 12 9 6 15" />
            </svg>
            <span>+12.4% vs last month</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-card-header">
            <span>Average Conversion Rate</span>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--primary-cyan)" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <div className="metric-card-value">3.24%</div>
          <div className="metric-trend trend-up">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3">
              <polyline points="18 15 12 9 6 15" />
            </svg>
            <span>+0.8% vs last week</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-card-header">
            <span>Active Corporate Deals</span>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--primary-cyan)" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
            </svg>
          </div>
          <div className="metric-card-value">24 Active</div>
          <div className="metric-trend trend-down">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3">
              <polyline points="6 9 12 15 18 9" />
            </svg>
            <span>-2 deals closed lost</span>
          </div>
        </div>
      </div>

      {/* Chart Card */}
      <div className="chart-card">
        <div className="chart-header">
          <h3>Monthly Revenue Generation Overview</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Financial Year 2026</span>
        </div>
        <div className="chart-body-simulated">
          <div className="simulated-bar-col">
            <div className="simulated-bar" style={{ height: '70px' }}></div>
            <span className="bar-label">Jan</span>
          </div>
          <div className="simulated-bar-col">
            <div className="simulated-bar" style={{ height: '95px' }}></div>
            <span className="bar-label">Feb</span>
          </div>
          <div className="simulated-bar-col">
            <div className="simulated-bar" style={{ height: '110px' }}></div>
            <span className="bar-label">Mar</span>
          </div>
          <div className="simulated-bar-col">
            <div className="simulated-bar" style={{ height: '140px' }}></div>
            <span className="bar-label">Apr</span>
          </div>
          <div className="simulated-bar-col">
            <div className="simulated-bar" style={{ height: '130px' }}></div>
            <span className="bar-label">May</span>
          </div>
          <div className="simulated-bar-col">
            <div className="simulated-bar" style={{ height: '185px' }}></div>
            <span className="bar-label">Jun</span>
          </div>
        </div>
      </div>
    </div>
  );
}
