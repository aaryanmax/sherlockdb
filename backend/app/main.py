import json
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from .agent import get_sherlock_response, generate_ai_documentation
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

# --- NEW ENDPOINT: Execute SQL Directly ---


@app.post("/api/execute-query")
async def execute_query_endpoint(request: ExecuteQueryRequest):
    try:
        # Execute query and convert to Pandas DataFrame
        df = db.execute(request.query).df()

        if df.empty:
            return {"status": "success", "data": [], "message": "Query executed successfully. 0 rows returned."}

        # Safely serialize dataframe to JSON (handles dates, NaN, etc.)
        records = json.loads(df.to_json(orient="records", date_format="iso"))
        return {"status": "success", "data": records}
    except Exception as e:
        return {"status": "error", "message": str(e)}
