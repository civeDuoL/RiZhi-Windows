@echo off
setlocal
if not exist "%~dp0node_modules\electron\dist\electron.exe" (
  echo Local Electron is missing. See README.md.
  pause
  exit /b 1
)
start "RiZhi development preview" "%~dp0node_modules\electron\dist\electron.exe" "%~dp0."
endlocal
