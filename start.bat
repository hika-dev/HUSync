@echo off
setlocal
if /i "%~1"=="backend" goto :backend
if /i "%~1"=="frontend" goto :frontend
pushd "%~dp0" || exit /b 1
if not exist "backend\.venv\Scripts\python.exe" (
    set "missing=backend\.venv\Scripts\python.exe"
    goto :setup_required
)
if not exist "backend\.env" (
    set "missing=backend\.env"
    goto :setup_required
)
if not exist "frontend\node_modules\.bin\vite.cmd" (
    set "missing=frontend\node_modules\.bin\vite.cmd"
    goto :setup_required
)
if not exist "frontend\.env" (
    set "missing=frontend\.env"
    goto :setup_required
)
where npm.cmd >nul 2>&1
if errorlevel 1 (
    set "missing=npm.cmd on PATH"
    goto :setup_required
)
start "HUSync API" /d "%CD%\backend" "%ComSpec%" /d /k .venv\Scripts\python.exe -m app.local_server || goto :start_failed
start "HUSync React" /d "%CD%\frontend" "%ComSpec%" /d /k npm.cmd run dev || goto :start_failed
echo React:   http://127.0.0.1:5173/
echo Swagger: http://127.0.0.1:8000/docs
echo Wait for both servers to finish starting. Use Ctrl+C in each terminal to stop it.
popd
exit /b 0

:setup_required
echo Missing: %missing% 1>&2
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
