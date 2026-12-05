#!/bin/bash
# Run React + Python FastAPI together

ROOT="$(cd "$(dirname "$0")" && pwd)"

echo "Starting Python API on :8000 ..."
cd "$ROOT/server-python"
source venv/bin/activate 2>/dev/null || python3 -m venv venv && source venv/bin/activate
pip install -q -r requirements.txt
uvicorn main:app --reload --port 8000 &
PYTHON_PID=$!

echo "Starting React on :5173 ..."
cd "$ROOT/client"
npm run dev &
REACT_PID=$!

echo ""
echo "  React  → http://localhost:5173"
echo "  API    → http://localhost:8000"
echo "  Docs   → http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop both"

trap "kill $PYTHON_PID $REACT_PID 2>/dev/null; exit" INT TERM
wait
