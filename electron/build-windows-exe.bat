@echo off
setlocal EnableExtensions
title HR Technology - Windows EXE Builder

echo ========================================================
echo   HR Technology - Windows .exe Installer Builder
echo ========================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js paoa jayni!
  echo Prothome https://nodejs.org theke Node.js LTS install korun.
  pause
  exit /b 1
)

for %%I in ("%~dp0..") do set "ROOT_DIR=%%~fI"
set "ELECTRON_DIR=%ROOT_DIR%\electron"

echo [1/4] Root package install hocche...
cd /d "%ROOT_DIR%"
call npm install
if errorlevel 1 goto :error

echo.
echo [2/4] Web app build hocche...
call npm run build
if errorlevel 1 goto :error

echo.
echo [3/4] Electron package install hocche...
cd /d "%ELECTRON_DIR%"
call npm install
if errorlevel 1 goto :error

echo.
echo [4/4] Windows .exe installer toiri hocche...
call npm run dist:win
if errorlevel 1 goto :error

echo.
echo ========================================================
echo   SUCCESS! Apnar .exe file toiri hoye geche!
echo   Location: %ELECTRON_DIR%\release
echo ========================================================
if exist "%ELECTRON_DIR%\release" (
  explorer "%ELECTRON_DIR%\release"
)
pause
exit /b 0

:error
echo.
echo [ERROR] Build korte somossa hoyeche. Uporer error message dekhun.
pause
exit /b 1
