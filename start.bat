@echo off
setlocal EnableDelayedExpansion

set "ROOT=%~dp0"
for %%I in ("%ROOT%") do set "ROOT=%%~fI"
set "LARAVEL_DIR=%ROOT%laravel-api"

echo Checking prerequisites...
call :checkCommand node "Node.js"
if errorlevel 1 goto :error
call :checkCommand npm "npm"
if errorlevel 1 goto :error
call :checkCommand php "PHP"
if errorlevel 1 goto :error
call :checkCommand composer "Composer"
if errorlevel 1 goto :error
call :checkCommand pwsh "PowerShell (pwsh)"
if errorlevel 1 goto :error

if not exist "%ROOT%package.json" (
    echo [ERROR] package.json not found at %ROOT%
    goto :error
)

if not exist "%ROOT%node_modules" (
    echo Installing npm workspaces...
    pushd "%ROOT%" >nul
    call npm install
    if errorlevel 1 (
        popd >nul
        echo [ERROR] npm install failed.
        goto :error
    )
    popd >nul
) else (
    echo npm dependencies already present.
)

if not exist "%LARAVEL_DIR%\vendor" (
    echo Installing Laravel composer dependencies...
    pushd "%LARAVEL_DIR%" >nul
    call composer install
    if errorlevel 1 (
        popd >nul
        echo [ERROR] composer install failed.
        goto :error
    )
    popd >nul
) else (
    echo Laravel vendor directory found. Skipping composer install.
)

if not exist "%LARAVEL_DIR%\.env" (
    if exist "%LARAVEL_DIR%\.env.example" (
        echo Creating laravel-api\.env from template...
        copy /Y "%LARAVEL_DIR%\.env.example" "%LARAVEL_DIR%\.env" >nul
        pushd "%LARAVEL_DIR%" >nul
        php artisan key:generate >nul
        popd >nul
    ) else (
        echo [ERROR] laravel-api\.env.example not found.
        goto :error
    )
) else (
    echo Found existing laravel-api\.env.
)

if not exist "%LARAVEL_DIR%\database" (
    mkdir "%LARAVEL_DIR%\database" >nul
)
if not exist "%LARAVEL_DIR%\database\database.sqlite" (
    echo Preparing SQLite database for Laravel...
    type nul > "%LARAVEL_DIR%\database\database.sqlite"
) else (
    echo Laravel SQLite database already present.
)

echo Running Laravel migrations and seeder...
pushd "%LARAVEL_DIR%" >nul
php artisan migrate --seed
if errorlevel 1 (
    popd >nul
    echo [ERROR] php artisan migrate --seed failed.
    goto :error
)
popd >nul

echo Starting Laravel API (http://127.0.0.1:4000)...
start "Laravel API" pwsh -NoExit -Command "cd '%LARAVEL_DIR%'; php artisan serve --host 127.0.0.1 --port 4000"

echo Starting AMS frontend (Vite)...
start "AMS Frontend" pwsh -NoExit -Command "cd '%ROOT%'; npm run dev --workspace client"

echo Waiting for services to warm up...
timeout /t 5 /nobreak >nul

echo Opening browser at http://localhost:5173 ...
start http://localhost:5173

echo All set! Watch the terminal windows for logs.
goto :EOF

:checkCommand
where %1 >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Required command %2 is not available in PATH.
    exit /b 1
)
exit /b 0

:error
echo.
echo Startup aborted due to missing requirements or failed setup.
PAUSE
exit /b 1
