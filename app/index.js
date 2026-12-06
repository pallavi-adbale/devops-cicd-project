const express = require('express');
const os = require('os');
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  const uptimeSeconds = Math.floor(process.uptime());
  const containerId = os.hostname();
  const nodeVersion = process.version;
  const currentTime = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>DevOps CI/CD Pipeline Dashboard</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
        body {
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          color: #f8fafc;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .card {
          background: rgba(30, 41, 59, 0.85);
          border: 1px solid #334155;
          border-radius: 16px;
          padding: 36px;
          max-width: 680px;
          width: 100%;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
        }
        .badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(16, 185, 129, 0.15);
          color: #34d399;
          border: 1px solid rgba(52, 211, 153, 0.3);
          padding: 6px 14px;
          border-radius: 999px;
          font-size: 0.85rem;
          font-weight: 600;
          margin-bottom: 18px;
        }
        .dot {
          width: 8px;
          height: 8px;
          background: #10b981;
          border-radius: 50%;
          box-shadow: 0 0 8px #10b981;
        }
        h1 { font-size: 1.85rem; margin-bottom: 10px; color: #ffffff; }
        p.subtitle { color: #94a3b8; margin-bottom: 28px; line-height: 1.5; }
        .pipeline {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 28px;
        }
        .step {
          background: #0f172a;
          border: 1px solid #334155;
          padding: 8px 14px;
          border-radius: 8px;
          font-size: 0.85rem;
          color: #38bdf8;
          font-weight: 600;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }
        .metric {
          background: #0f172a;
          border: 1px solid #1e293b;
          padding: 16px;
          border-radius: 12px;
        }
        .metric-label { font-size: 0.78rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px; }
        .metric-value { font-size: 1.05rem; font-weight: 600; color: #e2e8f0; word-break: break-all; }
        .footer {
          border-top: 1px solid #334155;
          padding-top: 16px;
          display: flex;
          justify-content: space-between;
          font-size: 0.82rem;
          color: #64748b;
        }
        a { color: #38bdf8; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="badge"><span class="dot"></span> Production Container Live</div>
        <h1>Automated CI/CD Pipeline Deployment</h1>
        <p class="subtitle">
          Successfully built, containerized, pushed to Docker Hub, and deployed automatically via Jenkins on AWS EC2.
        </p>

        <div class="pipeline">
          <div class="step">1. GitHub Push</div>
          <div class="step">2. Jenkins Build</div>
          <div class="step">3. Docker Image</div>
          <div class="step">4. Docker Hub</div>
          <div class="step">5. AWS EC2 Live</div>
        </div>

        <div class="grid">
          <div class="metric">
            <div class="metric-label">Container ID</div>
            <div class="metric-value">${containerId}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Node Runtime</div>
            <div class="metric-value">${nodeVersion}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Container Uptime</div>
            <div class="metric-value">${uptimeSeconds} seconds</div>
          </div>
          <div class="metric">
            <div class="metric-label">Server Time (IST)</div>
            <div class="metric-value">${currentTime}</div>
          </div>
        </div>

        <div class="footer">
          <span>Deployed by Pallavi Adbale</span>
          <span><a href="/health" target="_blank">Check /health API &rarr;</a></span>
        </div>
      </div>
    </body>
    </html>
  `);
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'Healthy',
    containerId: os.hostname(),
    uptime: process.uptime()
  });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
