@echo off
setlocal
cd /d "%~dp0"
set "check=import sys; sys.exit(sys.version_info[:2] < (3,10))"
python -B -c "%check%" >nul 2>nul
if not errorlevel 1 (
  python -B editor.py
  goto end
)
py -3 -B -c "%check%" >nul 2>nul
if not errorlevel 1 (
  py -3 -B editor.py
  goto end
)
if exist "%USERPROFILE%\miniconda3\python.exe" (
  "%USERPROFILE%\miniconda3\python.exe" -B editor.py
  goto end
)
echo Python 3.10 or newer is required. See editor/README.md.
pause
exit /b 1
:end
if errorlevel 1 pause
