@echo off
setlocal
pushd "%~dp0backend" || exit /b 1
if not exist ".venv\Scripts\python.exe" goto :setup_required
if not exist ".env" goto :setup_required
".venv\Scripts\python.exe" -m scripts.init_db || goto :failed
popd
exit /b 0

:setup_required
echo Run setup.bat and configure backend\.env first. 1>&2
:failed
echo Database initialization failed. See the output above and README.md. 1>&2
popd
exit /b 1
