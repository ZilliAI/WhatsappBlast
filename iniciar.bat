@echo off
echo Iniciando WhatsApp Blast...

start "Backend" cmd /k "cd /d %~dp0backend && node server.js"
timeout /t 2 >nul
start "Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Servidores iniciados!
echo Acesse: http://192.168.100.22:5173
echo.
pause
