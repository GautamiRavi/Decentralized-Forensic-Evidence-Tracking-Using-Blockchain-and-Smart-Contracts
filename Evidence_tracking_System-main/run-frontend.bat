@echo off
title EvidenceVault Frontend Dev Server
echo ===================================================
echo Starting EvidenceVault Frontend...
echo URL: http://localhost:5173
echo ===================================================
cd /d "%~dp0apps\web"
npm run dev
pause
