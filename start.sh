#!/usr/bin/env bash
# Start both servers for StudyHub

echo "Starting StudyHub Study Platform..."

# Start Express backend
(cd server && node index.js &)
echo "✓ Backend server started on http://localhost:3001"

# Start Vite frontend
(cd client && npm run dev -- --port 5173 &)
echo "✓ Frontend started on http://localhost:5173"

echo ""
echo "Open http://localhost:5173 in your browser"
echo ""
echo "To stop: kill \$(lsof -ti:5173) && kill \$(lsof -ti:3001)"
