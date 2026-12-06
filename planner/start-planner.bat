@echo off
rem Starts the House Planner at http://localhost:8790 (needs Python). Close this window to stop it.
cd /d "%~dp0"
start "" http://localhost:8790
python server.py
