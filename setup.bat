@echo off
setlocal
pushd "%~dp0" || exit /b 1
git --version || goto :failed
node --version || goto :failed
call npm.cmd --version || goto :failed
python --version || goto :failed
python -c "import sys; sys.exit(sys.version_info[:2] not in ((3, 12), (3, 13)))" || goto :python_version
if not exist "backend\.venv\Scripts\python.exe" (
    python -m venv "backend\.venv" || goto :failed
)
"backend\.venv\Scripts\python.exe" -m pip install -r "backend\requirements.txt" || goto :failed
call npm.cmd --prefix "%CD%\frontend" install || goto :failed
if not exist "backend\.env" (
    copy "backend\.env.example" "backend\.env" >nul || goto :failed
)
if not exist "frontend\.env" (
    copy "frontend\.env.example" "frontend\.env" >nul || goto :failed
)
echo Setup complete. Configure PostgreSQL and backend\.env before running init-db.bat.
popd
exit /b 0

:python_version
echo Use Python 3.12 or 3.13. 1>&2
:failed
echo Setup failed. Check the command output above and README.md. 1>&2
popd
exit /b 1
