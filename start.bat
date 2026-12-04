@echo off
setlocal
if /i "%~1"=="backend" goto :backend
if /i "%~1"=="frontend" goto :frontend
pushd "%~dp0" || exit /b 1
if not exist "backend\.venv\Scripts\python.exe" goto :setup_required
if not exist "backend\.env" goto :setup_required
if not exist "frontend\node_modules\.bin\vite.cmd" goto :setup_required
if not exist "frontend\.env" goto :setup_required
start "HUSync API" "%ComSpec%" /d /k call "%~f0" backend || goto :start_failed
start "HUSync React" "%ComSpec%" /d /k call "%~f0" frontend || goto :start_failed
echo React:   http://127.0.0.1:5173/
echo Swagger: http://127.0.0.1:8000/docs
echo Wait for both servers to finish starting. Use Ctrl+C in each terminal to stop it.
popd
exit /b 0

:setup_required
echo Run setup.bat and init-db.bat before starting HUSync. 1>&2
popd
exit /b 1

:start_failed
echo Could not open both terminals. Check whether one has already started. 1>&2
popd
exit /b 1

:backend
pushd "%~dp0backend" || exit /b 1
".venv\Scripts\python.exe" -m app.local_server
set "result=%errorlevel%"
popd
exit /b %result%

:frontend
pushd "%~dp0frontend" || exit /b 1
call npm.cmd run dev
set "result=%errorlevel%"
popd
exit /b %result%
