@echo off
setlocal

echo == Finalizing and Pushing to GitHub ==

echo [1/4] Configuring Git identity...
git config --local user.email "abbas@example.com"
git config --local user.name "Abbas"

echo [2/4] Adding all new files...
git add .

echo [3/4] Committing updates...
git commit -m "Bootstrap complete 프로젝트 configuration and missing components"

echo [4/4] Pushing to GitHub...
git push origin main

if %ERRORLEVEL% equ 0 (
    echo SUCCESS! Project is updated on GitHub.
) else (
    echo ERROR: Push failed.
)

pause
