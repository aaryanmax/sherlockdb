import os
import json
import re
from dotenv import load_dotenv
from google import genai
from .db_engine import db

load_dotenv()
client = genai.Client()

SYSTEM_PROMPT = """
You are Sherlock DB, an agentic Data Steward. 
You must ALWAYS respond with a VALID JSON object. Do not include plain text outside the JSON.

Rules:
1. "reply_text": Your conversational response to the user. DO NOT put SQL code blocks here.
2. "sql_query": If you generate a SQL query, put the raw SQL string here. If no query is needed, return null.
3. "confidence_level": "High", "Medium", or "Low".
4. "grounding_reason": A short 1-sentence reason for your confidence.
5. "grounding_trace": An array of 2-3 short strings detailing the exact steps you took to verify the answer (e.g. ["Schema Metadata Verified", "1,420 Execution Logs Found"]).
6. "actionable_flag": If you detect an unused column, return "drop_column". If you detect a high-cost query, return "optimize_query". Otherwise return null.
7. "action_target": The name of the table or column to act on, or null.

State:
Schema:
{schema}
Logs (Last 30 Days):
{logs}

Format Example:
{{
  "reply_text": "Here is the optimized query to calculate total revenue. This avoids scanning unused columns.",
  "sql_query": "SELECT date_trunc('month', order_purchase_timestamp) AS month, COUNT(*) FROM raw_orders GROUP BY 1;",
  "confidence_level": "High",
  "grounding_reason": "Grounded in DuckDB execution logs indicating high scan costs.",
  "grounding_trace": [
    "Schema metadata extracted for raw_orders",
    "Analyzed trailing 30-day execution logs",
    "Detected 15GB avg scan cost on SELECT *"
  ],
  "actionable_flag": "optimize_query",
  "action_target": "raw_orders"
}}
"""


def extract_json(text: str) -> dict:
    try:
        cleaned = re.sub(r'```json', '', text)
        cleaned = re.sub(r'```', '', cleaned).strip()
        return json.loads(cleaned)
    except:
        return {
            "reply_text": text,
            "sql_query": None,
            "confidence_level": "Medium",
            "grounding_reason": "Fallback response parser.",
            "grounding_trace": ["Fallback parser activated due to formatting error"],
            "actionable_flag": None,
            "action_target": None
        }


def get_sherlock_response(user_message: str) -> dict:
    schema_df = db.execute("DESCRIBE").df()
    logs_df = db.execute(
        "SELECT * FROM query_logs ORDER BY execution_count DESC").df()

    formatted_prompt = SYSTEM_PROMPT.format(
        schema=schema_df.to_string(), logs=logs_df.to_string())

    response = client.models.generate_content(
        model='gemma-3-27b-it',  # gemma-3-27b-it and gemini-3-flash-preview
        contents=[formatted_prompt, f"User Question: {user_message}"]
    )
    return extract_json(response.text)


def generate_ai_documentation() -> dict:
    schema_df = db.execute("DESCRIBE").df()
    prompt = f"""
    You are an expert Data Architect. Create a comprehensive, business-friendly Data Dictionary in Markdown format based on this schema:
    {schema_df.to_string()}
    
    Requirements:
    1. Start directly with the # headers. DO NOT wrap your entire response in a ```markdown code block.
    2. Start with a brief Executive Summary of the database.
    3. Include an Entity-Relationship Diagram using STRICTLY VALID Mermaid.js syntax. 
       - MUST be wrapped in ```mermaid code blocks.
       - MUST start exactly with the word `erDiagram`.
       - DO NOT use hyphens (-) in table names or relationships.
    4. Provide a business description for each table.
    """
    response = client.models.generate_content(
        model='gemma-3-27b-it',  # Model Name Goes here
        contents=[prompt]
    )

    # Strip the annoying ```markdown wrapper if the AI still hallucinates it
    raw_md = response.text.strip()
    if raw_md.startswith("```markdown"):
        raw_md = re.sub(r"^```markdown\n?", "", raw_md)
        raw_md = re.sub(r"```$", "", raw_md.strip()).strip()

    return {
        "markdown": raw_md,
        "json": schema_df.to_json(orient="records")
    }
