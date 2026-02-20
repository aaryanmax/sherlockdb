# 🕵️‍♂️ Sherlock DB | The Cost-Aware Autonomous Steward

**Built for GDG Cloud Hackfest 2.0**
**Problem Statement:** Intelligent Data Dictionary Agent

![Sherlock DB UI](https://via.placeholder.com/800x400.png?text=Sherlock+DB+-+Agentic+Data+Steward) _(Note: Replace this link with an actual screenshot of your dark-mode UI!)_

## ⚠️ The Silent Crisis: Data Decay & Compute Waste

Enterprise data suffers from **silent schema decay** and **unmonitored compute costs**. Traditional, static data dictionaries fail to detect **"Zombie Data"** (unused assets) or inefficient queries, causing bloated cloud bills and trust erosion. Analysts waste 40% of their time deciphering undocumented schemas, while organizations bleed money on unoptimized, ghost assets.

## 💡 Our Solution

**Sherlock DB** is an **autonomous, agentic data steward** that transforms static documentation into active data intelligence. Unlike passive "LLM wrappers" that hallucinate business context, our solution fuses metadata extraction with deep query log analysis (FinOps) to ground every insight in operational reality.

### 🔥 Key Features

1. **The FinOps Guardrail:** Integrates compute cost metrics directly into the chat interface, warning users about expensive queries (e.g., massive full-table scans) _before_ they run them, and suggesting pre-aggregated alternatives.
2. **The Ghost Data Detective:** Proactively identifies "Zombie Data" by cross-referencing schema definitions with actual DuckDB execution logs. If a column hasn't been queried in months, Sherlock marks it for deprecation.
3. **Zero-Hallucination Agentic UI:** A high-performance, dark-mode command center built with React and Tailwind v4 that parses complex SQL into beautifully formatted markdown blocks.

## 🛠️ Tech Stack (2026 Modern Stack)

- **AI/LLM:** Google GenAI SDK (`gemini-2.5-flash`)
- **Backend:** FastAPI, Python, `uv` package manager
- **Data Engine:** DuckDB (In-Memory Analytics)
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
# Create and activate virtual environment
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install fastapi uvicorn duckdb python-dotenv google-genai pydantic

# Add your API Key
echo "GEMINI_API_KEY=your_api_key_here" > .env

# Run the backend server
uvicorn app.main:app --reload
```

### 2. Setup the Frontend

#### Open a new terminal window:

```bash
cd sherlock-db/frontend

# Install dependencies (using legacy-peer-deps to bypass ESLint 10 strictness)
npm install --legacy-peer-deps

# Run the development server
npm run dev
```

#### The UI will start on http://localhost:5173

### 3. Test the Agent

**Once the UI is loaded, try asking:**

```bash
"Write a query to get all orders to calculate revenue." (Watch the FinOps cost-warning trigger).
```

```bash
"What is the approved_at column used for?" (Watch the Ghost Data warning trigger).
```

## Built with ❤️ for Hackfest 2.0
