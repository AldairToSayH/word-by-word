@echo off
cd /d "%~dp0"
title Word LED
start "" powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0abrir-app.ps1"
npm run dev
