@echo off
setlocal EnableDelayedExpansion

set "ROOT=%~dp0"
for %%I in ("%ROOT%") do set "ROOT=%%~fI"
set "SERVER_DIR=%ROOT%server"
set "CLIENT_DIR=%ROOT%client"
set "SERVER_ENV=%SERVER_DIR%\.env"
set "CLIENT_ENV=%CLIENT_DIR%\.env"
set "SCRIPTS_DIR=%ROOT%scripts"
set "NORMALIZE_ENV_SCRIPT=%SCRIPTS_DIR%\normalize-server-env.ps1"
set "POWERSHELL_CMD="

echo Checking prerequisites...
call :checkCommand node "Node.js"
if errorlevel 1 goto :error
call :checkCommand npm "npm"
if errorlevel 1 goto :error
call :checkCommand npx "npx"
if errorlevel 1 goto :error

call :detectPowerShell
if errorlevel 1 goto :error

if not exist "%ROOT%package.json" (
    echo [ERROR] package.json not found at %ROOT%
    goto :error
)

if not exist "%NORMALIZE_ENV_SCRIPT%" (
    echo [ERROR] Helper script not found at %NORMALIZE_ENV_SCRIPT%.
    goto :error
)

if not exist "%ROOT%node_modules" (
    echo Installing workspace dependencies ^(this can take a minute^)...
    pushd "%ROOT%" >nul
    call npm install --workspaces
    if errorlevel 1 (
        popd >nul
        echo [ERROR] npm install failed.
        goto :error
    )
    popd >nul
) else (
    echo npm workspaces already installed.
)

if not exist "%SERVER_ENV%" (
    if exist "%SERVER_DIR%\.env.example" (
        echo Creating server\.env from template...
        copy /Y "%SERVER_DIR%\.env.example" "%SERVER_ENV%" >nul
    ) else (
        echo [ERROR] server\.env.example not found.
        goto :error
    )
) else (
    echo Found existing server\.env.
)

call :normalizeServerEnv
if errorlevel 1 goto :error

if not exist "%CLIENT_ENV%" (
    echo VITE_API_BASE_URL=http://localhost:4000/api>"%CLIENT_ENV%"
    echo Created client\.env with default API URL.
) else (
    echo Found existing client\.env.
)

if not exist "%SERVER_DIR%\prisma" (
    mkdir "%SERVER_DIR%\prisma" >nul
)
if not exist "%SERVER_DIR%\prisma\dev.db" (
    echo Initializing local SQLite database...
    type nul > "%SERVER_DIR%\prisma\dev.db"
) else (
    echo Prisma dev.db already present.
)

echo Generating Prisma client...
pushd "%SERVER_DIR%" >nul
call npx prisma generate
if errorlevel 1 (
    popd >nul
    echo [ERROR] Prisma generate failed.
    goto :error
)
popd >nul

echo Applying database migrations...
pushd "%ROOT%" >nul
call npm run migrate --workspace server
if errorlevel 1 (
    popd >nul
    echo [ERROR] Database migrations failed.
    goto :error
)
popd >nul

echo Seeding baseline data...
pushd "%ROOT%" >nul
call npm run seed --workspace server
if errorlevel 1 (
    popd >nul
    echo [ERROR] Database seed failed.
    goto :error
)
popd >nul

echo Starting AMS API (http://127.0.0.1:4000)...
start "AMS API" %POWERSHELL_CMD% -NoExit -Command "cd '%SERVER_DIR%'; npm run dev"

echo Starting AMS frontend (Vite)...
start "AMS Frontend" %POWERSHELL_CMD% -NoExit -Command "cd '%CLIENT_DIR%'; npm run dev"

echo Waiting for services to warm up...
timeout /t 5 /nobreak >nul

echo Opening browser at http://localhost:5173 ...
start http://localhost:5173

echo All set^! Watch the terminal windows for logs.
goto :EOF

:checkCommand
where %1 >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Required command %2 is not available in PATH.
    exit /b 1
)
exit /b 0

:normalizeServerEnv
if not exist "%SERVER_ENV%" (
    echo [ERROR] server\.env missing and could not be created.
    exit /b 1
)
%POWERSHELL_CMD% -NoProfile -File "%NORMALIZE_ENV_SCRIPT%" -EnvPath "%SERVER_ENV%" >nul
if errorlevel 1 (
    echo [ERROR] Failed to normalize server environment file.
    exit /b 1
)
exit /b 0

:detectPowerShell
where pwsh >nul 2>nul
if %ERRORLEVEL%==0 (
    set "POWERSHELL_CMD=pwsh"
    exit /b 0
)
where powershell >nul 2>nul
if %ERRORLEVEL%==0 (
    set "POWERSHELL_CMD=powershell"
    exit /b 0
)
echo [ERROR] Neither PowerShell 7 (pwsh) nor Windows PowerShell (powershell.exe) was found in PATH.
echo         Install PowerShell 7 from https://aka.ms/powershell or ensure powershell.exe is available.
exit /b 1

:error
echo.
echo Startup aborted due to missing requirements or failed setup.
PAUSE
exit /b 1
