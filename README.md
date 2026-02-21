# 🕵️‍♂️ Sherlock DB | Autonomous Data IDE & Steward

**Built for GDG Cloud Hackfest 2.0** **Problem Statement:** Intelligent Data Dictionary Agent

<div align="center">
  <img src="./assets/Homepage.png" alt="Sherlock DB Main Dashboard" width="100%" />
  <p><em>Sherlock DB's Agentic Command Center with real-time FinOps tracking and LLM Confidence Guardrails.</em></p>
</div>

---

## ⚠️ The Silent Crisis: Data Decay & Compute Waste

Enterprise data suffers from **silent schema decay** and **unmonitored compute costs**. Traditional data dictionaries are static wikis that fail to detect **"Zombie Data"** (unused assets) or inefficient queries, causing bloated cloud bills and trust erosion.

## 💡 Our Solution: An Actionable Data IDE

Sherlock DB is not "yet another chatbot." It is an **autonomous, agentic data steward** that transforms static documentation into an active Data Engineering IDE. By fusing database metadata with actual query execution logs, Sherlock observes reality, not just documentation.

### 🔥 Key Innovations

- **⚡ Live DuckDB Execution:** Don't just generate SQL—execute it. Sherlock DB runs queries directly against the connected database and returns paginated, serialized results inside the chat.
- **🛡️ Zero-Hallucination Badges:** Every AI insight is scored with a `High/Medium/Low` confidence badge, explicitly stating if the answer is grounded in hard execution logs or inferred from schema naming.
- **💰 Real-Time FinOps Guardrails:** The customizable Observability HUD tracks micro-compute spend per session, punishing massive table scans and rewarding optimized queries.
- **🛠️ One-Click Auto-Remediation:** When Sherlock detects "Ghost Data" (unused columns), it generates an actionable `[Auto-Fix]` button to immediately drop the asset.
- **📄 AI Documentation Synthesis:** Automatically extracts database schemas and uses Gemini to generate downloadable `.md` files containing business context and **Mermaid.js Entity-Relationship (ER) Diagrams**.

---

## 📸 Feature Tour

<table>
  <tr>
    <td width="50%">
      <img src="./assets/Visualizer.png" alt="Intelligent Schema Visualizer" width="100%" />
      <br><b>1. Intelligent Schema Visualizer</b><br>
      <em>Interactive Data Dictionary with dynamic metadata extraction and one-click JSON/Markdown export.</em>
    </td>
    <td width="50%">
      <img src="./assets/Chatdemo.png" alt="Live SQL Execution" width="100%" />
      <br><b>2. Live Query Execution</b><br>
      <em>Execute AI-generated SQL directly in the browser with safe, paginated data rendering.</em>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./assets/Documentation.png" alt="AI Generated Data Document" width="100%" />
      <br><b>3. Direct AI generated business insights</b><br>
      <em>Automatically generates a business friendly document with all details of the data from database </em>
    </td>
    <td width="50%">
      <img src="./assets/Mermaid-ER.png" alt="Auto ER Diagram" width="100%" />
      <br><b>4. ER diagram generated withing the MD file</b><br>
      <em>This helps to ease out the data visualization in a business document setting</em>
    </td>
  </tr>
</table>

---

## 🛠️ 2026 Modern Tech Stack

- **AI/LLM:** Google GenAI SDK (`gemini-2.5-flash or gemma-27b`) with strict JSON structured outputs
- **Backend:** FastAPI, Python 3.10+
- **Data Engine:** DuckDB (In-Memory Analytics & Local CSV Ingestion)
- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, Lucide React

---

## 🚀 Quickstart Guide (How to run locally)

### Prerequisites

- Python 3.10+
- Node.js v24+
- A Google Gemini API Key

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

# Install dependencies (using legacy-peer-deps to bypass strict ESLint configurations)
npm install --legacy-peer-deps

# Boot the Data IDE
npm run dev
```

_The command center will be live at http://localhost:5173_
