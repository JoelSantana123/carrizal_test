@echo off
cd /d "%~dp0"
title Fighting Carrizal - Sala privada
echo El enlace temporal permite descargar el juego y entrar en tu sala.
echo Compartelo solo con tu rival. Cierra la ventana para terminar.
node sala.cjs
if errorlevel 1 pause
