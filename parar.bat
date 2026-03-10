@echo off
echo Parando servidores...
taskkill /f /im node.exe >nul 2>&1
echo Todos os processos Node.js encerrados.
pause
