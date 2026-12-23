@echo off
cd /d "%~dp0"
node wifi.cjs
if errorlevel 1 pause
