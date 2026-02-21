# 🕵️‍♂️ Sherlock DB | Autonomous Data IDE & Steward

**Built for GDG Cloud Hackfest 2.0** | **Problem Statement:** Intelligent Data Dictionary Agent

<div align="center">
  <img src="./assets/Homepage.png" alt="Sherlock DB Main Dashboard" width="100%" />
  <p><em>Sherlock DB's Agentic Command Center with real-time FinOps tracking and LLM Confidence Guardrails.</em></p>
</div>

---

## ⚠️ The Enterprise Data Crisis

Enterprise data teams suffer from **silent schema decay**, **unmonitored compute waste**, and **hallucinating AI**. Traditional data dictionaries are static wikis that fail to detect "Zombie Data" (unused assets). Standard GenAI writes bad SQL, ignores local business logic, and costs unpredictable amounts of money.

## 💡 The Solution: An Actionable, Agentic Platform

Sherlock DB is not "just a chatbot." It is a **deterministic, autonomous data steward** that transforms static documentation into an active Data Engineering IDE. By fusing database metadata with actual query execution logs and Human-in-the-Loop (HITL) feedback, Sherlock observes and interacts with reality, not just documentation.

---

### 🔥 Core Platform Innovations

- 🧠 **Self-Healing Memory (RLHF):** Standard AI repeats mistakes. Sherlock learns. If an engineer corrects a hallucinated SQL query, Sherlock saves the correction to its local Vector Memory, permanently inheriting your company's unique business logic.
- 📊 **1-Click Executive Charting:** Go from raw SQL to boardroom-ready data visualizations in milliseconds. Features auto-axis detection and seamless Recharts rendering directly inside the chat stream.
- 💰 **Deterministic FinOps Engine:** Stop guessing AI costs. Sherlock performs heuristic parsing to predict query costs _before_ execution, tracking Total Cost of Ownership (TCO)—from LLM inference to DuckDB table scans—down to the fraction of a cent.
- 🛡️ **Predictive Data Health Dashboard:** Automatically cross-references schemas against 30-day query logs to detect "Ghost Data" (unused columns), Null Anomalies, and SLA Freshness decay, offering 1-click Auto-Fix remediation scripts.
- 📄 **Dynamic Architecture Studio:** Automatically extracts live database metadata and uses Gemini to synthesize downloadable `.md` Data Dictionaries complete with STRICT, auto-generated **Mermaid.js Entity-Relationship (ER) Diagrams**.

---

## 📸 Feature Tour

### 1. Self-Healing Memory (RLHF) & Live Execution

<table width="100%">
  <tr>
    <td width="50%">
      <img src="./assets/RLHF2.png" alt="RLHF Editor" width="100%" />
      <br><b>Human-in-the-Loop Training</b><br>
      <em>Engineers can edit bad queries and save them to Sherlock's memory. It never makes the same mistake twice.</em>
    </td>
    <td width="50%">
      <img src="./assets/ChatIDE2.png" alt="Live Charting" width="100%" />
      <br><b>1-Click Visual Analytics</b><br>
      <em>Execute DuckDB SQL locally and instantly toggle to an auto-detected, interactive Bar Chart.</em>
    </td>
  </tr>
</table>

### 2. Data Governance & FinOps

<table width="100%">
  <tr>
    <td width="50%">
      <img src="./assets/FeatureBlock3.png" alt="FinOps Ledger" width="100%" />
      <br><b>Deterministic FinOps Ledger</b><br>
      <em>Strict TCO tracking. Separates AI API costs from Warehouse Compute costs with zero randomness.</em>
    </td>
    <td width="50%">
      <img src="./assets/FeatureBlock4.png" alt="Schema Intelligence" width="100%" />
      <br><b>Schema Intelligence Studio</b><br>
      <em>Interactive Data Dictionary with AI-generated semantic context and data health distribution bars.</em>
    </td>
  </tr>
</table>

### 3. Automated Documentation

<table width="100%">
  <tr>
    <td width="50%">
      <img src="./assets/DocumentViewer.png" alt="Mermaid ER Diagram" width="100%" />
      <br><b>Mermaid.js Diagram Synthesis</b><br>
      <em>Generates perfectly formatted, visual Entity-Relationship diagrams embedded directly into Markdown.</em>
    </td>
    <td width="50%">
      <img src="./assets/FeatureBlock2.png" alt="Focus Mode UI" width="100%" />
      <br><b>Enterprise "Focus Mode" UI</b><br>
      <em>Sleek Data Toolkit dropdown and auto-collapsing HUDs to maintain analyst focus.</em>
    </td>
  </tr>
</table>

---

## 🛠️ 2026 Modern Tech Stack

- **AI/LLM Engine:** Google GenAI SDK (`gemini-3-flash` / `gemma-3-27b-it`) with strict JSON structured outputs and RLHF memory injection.
- **Backend:** FastAPI, Python 3.10+, Pandas
- **Data Engine:** DuckDB (In-Memory Analytics & Local CSV Ingestion)
- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, Recharts, Mermaid.js, Lucide React

---

## 🚀 Quickstart Guide (Local Deployment)

### Prerequisites

- Python 3.10+
- Node.js v24+
- A Working Google Gemini API Key

### 1. Clone & Setup the Backend

```bash
cd sherlock-db/backend
python -m venv .venv

# Activate Virtual Env (Windows: .venv\Scripts\activate | Mac/Linux: source .venv/bin/activate)
source .venv/bin/activate

# Install dependencies
pip install fastapi uvicorn duckdb python-dotenv google-genai pydantic pandas

# Add your API Key
echo "GEMINI_API_KEY=your_api_key_here" > .env

# Start the Data Agent API
uvicorn app.main:app --reload
```

### 2. Setup the Frontend

**Open a new terminal window:**

```bash
cd sherlock-db/frontend

# Install dependencies (using legacy-peer-deps to bypass strict dependency trees)
npm install --legacy-peer-deps

# Boot the Data IDE
npm run dev
```

#### The Sherlock DB command center will be live at `http://localhost:5173`

```
Made with ❤ by Cogni Thread
```
