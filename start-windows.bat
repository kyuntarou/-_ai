@echo off
cd /d %~dp0
if not exist node_modules (
  call npm install
  call npx playwright install chromium
  call npm run seed
)
start http://127.0.0.1:3000
call npm run dev
pause
