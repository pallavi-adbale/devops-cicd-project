const express = require('express');
const os = require('os');
const app = express();
const PORT = process.env.PORT || 3000;
const APP_ENV = process.env.APP_ENV || 'Production';

app.use(express.json());

app.get('/', (req, res) => {
  const containerId = os.hostname();
  const nodeVersion = process.version;
  const initialUptime = Math.floor(process.uptime());

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>DevOps CI/CD Interactive Control Center</title>
  <style>
    :root {
      --bg-dark: #090d16;
      --card-bg: rgba(17, 24, 39, 0.85);
      --border: #1f2937;
      --accent: #38bdf8;
      --accent-glow: rgba(56, 189, 248, 0.25);
      --success: #10b981;
      --text-main: #f3f4f6;
      --text-muted: #9ca3af;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
    body {
      background: radial-gradient(circle at top right, #1e1b4b, var(--bg-dark) 60%);
      color: var(--text-main);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .container {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 36px;
      max-width: 820px;
      width: 100%;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.6);
    }
    .top-bar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 24px; }
    .live-badge { display: inline-flex; align-items: center; gap: 8px; background: rgba(16, 185, 129, 0.12); color: #34d399; border: 1px solid rgba(52, 211, 153, 0.3); padding: 6px 14px; border-radius: 999px; font-size: 0.85rem; font-weight: 600; }
    .pulse { width: 9px; height: 9px; background: var(--success); border-radius: 50%; }
    .env-tabs { display: flex; background: #0f172a; padding: 4px; border-radius: 10px; border: 1px solid var(--border); }
    .env-btn { background: transparent; border: none; color: var(--text-muted); padding: 6px 14px; border-radius: 7px; font-size: 0.82rem; font-weight: 600; cursor: pointer; }
    .env-btn.active { background: var(--accent); color: #090d16; }
    h1 { font-size: 1.9rem; font-weight: 700; margin-bottom: 8px; }
    .subtitle { color: var(--text-muted); font-size: 0.95rem; margin-bottom: 28px; line-height: 1.5; }
    .section-title { font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); margin-bottom: 12px; font-weight: 600; }
    .pipeline-steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(115px, 1fr)); gap: 10px; margin-bottom: 14px; }
    .stage-card { background: #0f172a; border: 1px solid var(--border); padding: 12px 10px; border-radius: 12px; text-align: center; cursor: pointer; }
    .stage-card:hover, .stage-card.selected { border-color: var(--accent); box-shadow: 0 0 15px var(--accent-glow); }
    .stage-num { font-size: 0.72rem; color: var(--accent); font-weight: 700; margin-bottom: 4px; }
    .stage-name { font-size: 0.85rem; font-weight: 600; }
    .stage-detail-box { background: rgba(15, 23, 42, 0.9); border-left: 3px solid var(--accent); padding: 12px 16px; border-radius: 8px; font-size: 0.88rem; color: #cbd5e1; margin-bottom: 28px; }
    .metrics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 14px; margin-bottom: 28px; }
    .metric-card { background: #0f172a; border: 1px solid var(--border); padding: 16px; border-radius: 12px; }
    .metric-label { font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; margin-bottom: 6px; }
    .metric-val { font-size: 1.05rem; font-weight: 700; color: #fff; word-break: break-all; }
    .health-panel { background: #0f172a; border: 1px solid var(--border); border-radius: 14px; padding: 18px; margin-bottom: 24px; }
    .health-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
    .test-btn { background: linear-gradient(135deg, #0284c7, #38bdf8); color: #090d16; border: none; padding: 9px 18px; border-radius: 8px; font-weight: 700; font-size: 0.85rem; cursor: pointer; }
    pre#api-output { margin-top: 14px; background: #05080f; padding: 12px; border-radius: 8px; font-family: Consolas, monospace; font-size: 0.82rem; color: #34d399; overflow-x: auto; display: none; }
    .footer { border-top: 1px solid var(--border); padding-top: 16px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; font-size: 0.83rem; color: var(--text-muted); }
    .footer strong { color: #e2e8f0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="top-bar">
      <div class="live-badge"><span class="pulse"></span> <span id="env-status">Production Namespace Active</span></div>
      <div class="env-tabs">
        <button class="env-btn" onclick="setEnv('Dev', '1 Replica', this)">DEV</button>
        <button class="env-btn" onclick="setEnv('Staging', '2 Replicas', this)">STAGING</button>
        <button class="env-btn active" onclick="setEnv('Production', '3 Replicas', this)">PROD</button>
      </div>
    </div>
    <h1>CI/CD Deployment Control Center</h1>
    <p class="subtitle">Automated build, unit testing, Trivy vulnerability scanning, Docker Hub registry push, and Kubernetes rollout powered by Jenkins.</p>
    <div class="section-title">Interactive Pipeline Stages (Click any stage to inspect)</div>
    <div class="pipeline-steps">
      <div class="stage-card selected" onclick="showStage(0, this)"><div class="stage-num">STAGE 01</div><div class="stage-name">Git Checkout</div></div>
      <div class="stage-card" onclick="showStage(1, this)"><div class="stage-num">STAGE 02</div><div class="stage-name">Jest Tests</div></div>
      <div class="stage-card" onclick="showStage(2, this)"><div class="stage-num">STAGE 03</div><div class="stage-name">Docker Build</div></div>
      <div class="stage-card" onclick="showStage(3, this)"><div class="stage-num">STAGE 04</div><div class="stage-name">Trivy Scan</div></div>
      <div class="stage-card" onclick="showStage(4, this)"><div class="stage-num">STAGE 05</div><div class="stage-name">Registry Push</div></div>
      <div class="stage-card" onclick="showStage(5, this)"><div class="stage-num">STAGE 06</div><div class="stage-name">K8s Rollout</div></div>
    </div>
    <div class="stage-detail-box" id="stage-info"><strong>Stage 01 — Git Checkout:</strong> Pulls latest commit from <code>pallavi-adbale/devops-cicd-project</code> (main branch) via Jenkins SCM.</div>
    <div class="section-title">Live Container Telemetry</div>
    <div class="metrics-grid">
      <div class="metric-card"><div class="metric-label">Pod / Container ID</div><div class="metric-val">${containerId}</div></div>
      <div class="metric-card"><div class="metric-label">Target Cluster Tier</div><div class="metric-val" id="tier-display">Production (3 Replicas)</div></div>
      <div class="metric-card"><div class="metric-label">Node.js Runtime</div><div class="metric-val">${nodeVersion}</div></div>
      <div class="metric-card"><div class="metric-label">Live Pod Uptime</div><div class="metric-val" id="uptime-counter">${initialUptime}s</div></div>
    </div>
    <div class="health-panel">
      <div class="health-header">
        <div>
          <div style="font-weight: 700; font-size: 0.95rem; margin-bottom: 3px;">Live Readiness & Health Endpoint</div>
          <div style="font-size: 0.82rem; color: var(--text-muted);">Ping <code>GET /health</code> directly from your browser to verify container responsiveness</div>
        </div>
        <button class="test-btn" onclick="pingHealth()">Run Live /health Check</button>
      </div>
      <pre id="api-output"></pre>
    </div>
    <div class="footer">
      <span>Architected & Deployed by <strong>Pallavi Adbale</strong></span>
      <span id="live-clock"></span>
    </div>
  </div>
  <script>
    const stageDescriptions = [
      "<strong>Stage 01 — Git Checkout:</strong> Pulls latest commit from <code>pallavi-adbale/devops-cicd-project</code> (main branch) via Jenkins SCM.",
      "<strong>Stage 02 — Automated Unit Tests:</strong> Executes Jest & Supertest suites against <code>/</code> and <code>/health</code> routes before packaging.",
      "<strong>Stage 03 — Docker Build:</strong> Builds a lightweight <code>node:20-alpine</code> image tagged dynamically with <code>:BUILD_NUMBER</code>.",
      "<strong>Stage 04 — Trivy Security Scan:</strong> Scans OS packages and npm dependencies for HIGH and CRITICAL CVEs prior to registry upload.",
      "<strong>Stage 05 — Docker Hub Push:</strong> Authenticates via scoped Jenkins credentials and pushes immutable image to <code>pallaviadbale/devops-demo-app</code>.",
      "<strong>Stage 06 — Kubernetes Deploy:</strong> Rolls out updated deployments across <code>dev</code>, <code>staging</code>, and <code>prod</code> namespaces."
    ];
    function showStage(index, el) {
      document.querySelectorAll('.stage-card').forEach(c => c.classList.remove('selected'));
      el.classList.add('selected');
      document.getElementById('stage-info').innerHTML = stageDescriptions[index];
    }
    function setEnv(name, replicas, btn) {
      document.querySelectorAll('.env-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tier-display').innerText = name + ' (' + replicas + ')';
      document.getElementById('env-status').innerText = name + ' Namespace Active';
    }
    async function pingHealth() {
      const out = document.getElementById('api-output');
      out.style.display = 'block';
      out.innerText = 'Pinging /health endpoint...';
      const start = performance.now();
      try {
        const res = await fetch('/health');
