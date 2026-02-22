@echo off
setlocal

echo == Git Push Helper ==

echo [1/7] Configuring local Git identity...
git config --local user.email "abbas@example.com"
git config --local user.name "Abbas"

echo [2/7] Initializing Git (if needed)...
git init

echo [3/7] Adding files...
git add .

echo [4/7] Committing files...
git commit -m "Initial commit of pdf2mcqs code" || echo Commit failed (maybe no changes or identity error)

echo [5/7] Setting branch to main...
git branch -M main

echo [6/7] Checking remote origin...
git remote remove origin >nul 2>&1
git remote add origin https://github.com/Abbas187/pdf2mcqs

echo [7/7] Pushing to GitHub (this might open a login window)...
git push -u origin main

if %ERRORLEVEL% equ 0 (
    echo.
    echo SUCCESS! Your code should now be on GitHub.
) else (
    echo.
    echo ERROR: The push failed. Please check the messages above.
    echo Common issues:
    echo 1. You might need to sign in to the popup window.
    echo 2. The repository might already have files (conflict).
)

echo.
pause
