@echo off
cd /d "%~dp0.."
if not exist "components.json" (
    >&2 echo ERROR: components.json not found in project root
    exit /b 2
)
npx -y shadcn@latest mcp
