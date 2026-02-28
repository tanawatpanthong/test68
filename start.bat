@echo off

start cmd /k "cd backend && nodemon index.js"

start cmd /k "cd frontend && npm run dev"

timeout /t 5 /nobreak > nul
start http://localhost:3000
