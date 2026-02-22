@echo off
setlocal

echo == Pushing File Limit Update to GitHub ==

echo [1/3] Adding changes...
git add .

echo [2/3] Committing file limit increase...
git commit -m "UI: Increase maximum PDF upload size from 5MB to 30MB"

echo [3/3] Pushing to GitHub...
git push origin main

if %ERRORLEVEL% equ 0 (
    echo SUCCESS! Changes are on GitHub. Vercel will redeploy automatically.
) else (
    echo ERROR: Push failed.
)

pause
