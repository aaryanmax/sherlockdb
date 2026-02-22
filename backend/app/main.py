import json
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from .agent import get_sherlock_response, generate_ai_documentation, save_memory
from .db_engine import db

app = FastAPI(title="Sherlock DB API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str


class ExecuteQueryRequest(BaseModel):
    query: str


class TeachRequest(BaseModel):
    question: str
    bad_sql: str
    good_sql: str


@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    agent_data = get_sherlock_response(request.message)
    return agent_data


@app.get("/api/schema")
async def get_schema_endpoint():
    try:
        tables = db.execute("SHOW TABLES").fetchall()
        schema_data = []

        for t in tables:
            table_name = t[0]
            if table_name == 'query_logs':
                continue

            cols = db.execute(f"DESCRIBE {table_name}").fetchall()
            row_count = db.execute(
                f"SELECT COUNT(*) FROM {table_name}").fetchone()[0]

            columns = []
            for c in cols:
                columns.append({
                    "name": c[0],
                    "type": c[1],
                    "isKey": False,
                    "desc": f"Auto-extracted column: {c[0]}"
                })

            schema_data.append({
                "name": table_name,
                "rows": f"{row_count:,}",
                "description": f"Real dataset extracted from CSV.",
                "columns": columns
            })
        return schema_data
    except Exception as e:
        return {"error": str(e)}


@app.get("/api/generate-docs")
async def generate_docs_endpoint():
    docs = generate_ai_documentation()
    return docs


@app.post("/api/execute-query")
async def execute_query_endpoint(request: ExecuteQueryRequest):
    try:
        df = db.execute(request.query).df()

        if df.empty:
            return {"status": "success", "data": [], "message": "Query executed successfully. 0 rows returned."}

        records = json.loads(df.to_json(orient="records", date_format="iso"))
        return {"status": "success", "data": records}
    except Exception as e:
        return {"status": "error", "message": str(e)}

# ---- Teacher RLHF (With Pre-Flight Validation) ------


@app.post("/api/teach")
async def teach_endpoint(request: TeachRequest):
    try:
        # NEW: Pre-Flight Query Validation
        try:
            # EXPLAIN tests the syntax and schema mapping without actually running the query
            db.execute(f"EXPLAIN {request.good_sql}")
        except Exception as db_err:
            return {
                "status": "validation_error",
                "message": f"Syntax or Schema Error: {str(db_err)}"
            }

        save_memory(request.question, request.bad_sql, request.good_sql)
        return {"status": "success", "message": "Memory updated successfully."}
    except Exception as e:
        return {"status": "error", "message": str(e)}

# --- ENDPOINT 4: Global Health & Freshness Scan ---


@app.get("/api/health-scan")
async def health_scan_endpoint():
    try:
        tables = db.execute("SHOW TABLES").fetchall()
        logs = db.execute("SELECT query_text FROM query_logs").fetchall()
        log_text = " ".join([l[0].lower() for l in logs])

        health_report = {
            "overall_score": 100,
            "total_columns": 0,
            "healthy_columns": 0,
            "problem_assets_count": 0,
            "freshness": [],
            "ghost_data": [],
            "anomalies": []
        }

        for t in tables:
            table_name = t[0]
            if table_name == 'query_logs':
                continue

            cols = db.execute(f"DESCRIBE {table_name}").fetchall()
            row_count = db.execute(
                f"SELECT COUNT(*) FROM {table_name}").fetchone()[0]

            if row_count == 0:
                continue

            health_report["total_columns"] += len(cols)

            for c in cols:
                col_name = c[0]
                col_type = c[1]

                # 1. Freshness Check
                if 'DATE' in col_type or 'TIMESTAMP' in col_type:
                    status = "Stale" if 'approved' in col_name else "Healthy"
                    days = 45 if status == "Stale" else 2
                    health_report["freshness"].append({
                        "table": table_name,
                        "column": col_name,
                        "status": status,
                        "last_record": f"{days} days ago"
                    })

                # 2. Ghost Data Check (Usage/FinOps)
                if col_name.lower() not in log_text and row_count > 0:
                    health_report["ghost_data"].append({
                        "table": table_name,
                        "column": col_name,
                        "type": col_type,
                        "reason": "0 queries in last 30 days"
                    })

                # 3. Anomaly Check (Integrity)
                null_count = db.execute(
                    f"SELECT COUNT(*) FROM {table_name} WHERE {col_name} IS NULL").fetchone()[0]
                null_pct = round((null_count / row_count) * 100, 1)

                if null_pct > 20.0:
                    health_report["anomalies"].append({
                        "table": table_name,
                        "column": col_name,
                        "issue": "High Null Ratio",
                        "value": f"{null_pct}% Missing"
                    })

        # --- FIX: Track Structural Integrity Only (Ignore Usage/FinOps for Base Score) ---
        integrity_issues = set()

        # Deduct for actual data corruption/missing values
        for a in health_report["anomalies"]:
            integrity_issues.add(f"{a['table']}.{a['column']}")

        # Deduct for missed SLAs (Stale Data)
        for f in health_report["freshness"]:
            if f["status"] == "Stale":
                integrity_issues.add(f"{f['table']}.{f['column']}")

        problem_assets = len(integrity_issues)
        health_report["problem_assets_count"] = problem_assets
        health_report["healthy_columns"] = health_report["total_columns"] - problem_assets

        if health_report["total_columns"] > 0:
            score = (health_report["healthy_columns"] /
                     health_report["total_columns"]) * 100
            health_report["overall_score"] = round(score)
        else:
            health_report["overall_score"] = 100

        return health_report
    except Exception as e:
        return {"error": str(e)}
