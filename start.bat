@echo off
title Water Reminder
cd /d "%~dp0src"

if not exist "node_modules\electron\dist\electron.exe" (
    echo [1/2] Installing dependencies and electron binary...
    set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
    call npm install
)

echo [2/2] Launching Water Reminder...
call npm run dev
