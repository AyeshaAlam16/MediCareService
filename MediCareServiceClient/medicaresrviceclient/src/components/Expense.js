import React from 'react';

/**
 * Operations Expense Registry Component
 * 
 * Renders department budget indicators, claim processing statistics,
 * and an outflow expense chart.
 */
export default function Expense() {
  return (
    <div>
      <div className="page-header-row">
        <div className="page-header-title">
          <h1>Operations Expense Registry</h1>
          <p>Track general budget metrics, outstanding department claims, and general financial overhead logs.</p>
        </div>
      </div>

      <div className="mock-dashboard-grid">
        <div className="metric-card">
          <div className="metric-card-header">
            <span>Total Operational Spend</span>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--primary-cyan)" strokeWidth="2">
              <rect x="2" y="2" width="20" height="20" rx="5" />
              <line x1="12" y1="18" x2="12" y2="6" />
            </svg>
          </div>
          <div className="metric-card-value">$42,850.00</div>
          <div className="metric-trend trend-down" style={{ color: 'var(--color-success)' }}>
            {/* green is good since expenses are down */}
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3">
              <polyline points="6 9 12 15 18 9" />
            </svg>
            <span>-4.2% spend vs budget</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-card-header">
            <span>Approved Expense Claims</span>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--primary-cyan)" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <div className="metric-card-value">18 Approved</div>
          <div className="metric-trend trend-up">
            <span>Fully processed & audited</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-card-header">
            <span>Pending Manager Review</span>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--primary-cyan)" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <div className="metric-card-value">3 Claims</div>
          <div className="metric-trend trend-down">
            <span>Requiring signature approvals</span>
          </div>
        </div>
      </div>

      {/* Chart Card */}
      <div className="chart-card">
        <div className="chart-header">
          <h3>Monthly Operational Expenses</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Overhead Outflow</span>
        </div>
        <div className="chart-body-simulated">
          <div className="simulated-bar-col">
            <div className="simulated-bar" style={{ height: '160px', background: 'linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)' }}></div>
            <span className="bar-label">Jan</span>
          </div>
          <div className="simulated-bar-col">
            <div className="simulated-bar" style={{ height: '130px', background: 'linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)' }}></div>
            <span className="bar-label">Feb</span>
          </div>
          <div className="simulated-bar-col">
            <div className="simulated-bar" style={{ height: '110px', background: 'linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)' }}></div>
            <span className="bar-label">Mar</span>
          </div>
          <div className="simulated-bar-col">
            <div className="simulated-bar" style={{ height: '90px', background: 'linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)' }}></div>
            <span className="bar-label">Apr</span>
          </div>
          <div className="simulated-bar-col">
            <div className="simulated-bar" style={{ height: '145px', background: 'linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)' }}></div>
            <span className="bar-label">May</span>
          </div>
          <div className="simulated-bar-col">
            <div className="simulated-bar" style={{ height: '120px', background: 'linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)' }}></div>
            <span className="bar-label">Jun</span>
          </div>
        </div>
      </div>
    </div>
  );
}
