@echo off
setlocal

echo == Pushing Fix to GitHub ==

echo [1/3] Adding changes...
git add .

echo [2/3] Committing build fix...
git commit -m "Fix: Remove .tsx extension from imports to resolve TS5097"

echo [3/3] Pushing to GitHub...
git push origin main

if %ERRORLEVEL% equ 0 (
    echo SUCCESS! Fix is on GitHub. Vercel should start a new build automatically.
) else (
    echo ERROR: Push failed.
)

pause
