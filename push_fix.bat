@echo off
setlocal

echo == Pushing CSS Fix to GitHub ==

echo [1/3] Adding changes...
git add .

echo [2/3] Committing Tailwind configuration fix...
git commit -m "Fix: Add missing color variables to tailwind.config.js to resolve CSS build error"

echo [3/3] Pushing to GitHub...
git push origin main

if %ERRORLEVEL% equ 0 (
    echo SUCCESS! Fix is on GitHub. Vercel should start a new build automatically.
) else (
    echo ERROR: Push failed.
)

pause
