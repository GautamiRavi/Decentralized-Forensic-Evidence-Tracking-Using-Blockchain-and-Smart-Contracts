@echo off
title EvidenceVault Backend API
echo ===================================================
echo Starting EvidenceVault Fastify API Backend...
echo API Health URL: http://localhost:3001/health
echo ===================================================
cd /d "%~dp0apps\api"
npm run dev
pause
