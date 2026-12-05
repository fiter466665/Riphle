@echo off
REM ═══════════════════════════════════════════════════════════════
REM Fix Firebase Storage CORS — nextor-store
REM ═══════════════════════════════════════════════════════════════
REM
REM This script applies CORS configuration to Firebase Storage bucket
REM to allow image uploads and loads from your Netlify site.
REM
REM Required: Google Cloud SDK (gsutil) installed
REM Download: https://cloud.google.com/sdk/docs/install
REM
REM ═══════════════════════════════════════════════════════════════

echo.
echo ╔═══════════════════════════════════════════════════════════════╗
echo ║  Firebase Storage CORS Setup — Nextor Store                  ║
echo ╚═══════════════════════════════════════════════════════════════╝
echo.

REM Check if gsutil exists
where gsutil >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ gsutil not found!
    echo.
    echo Install Google Cloud SDK:
    echo https://cloud.google.com/sdk/docs/install
    echo.
    pause
    exit /b 1
)

echo ✅ gsutil found
echo.
echo Setting CORS for bucket: nextor-store.firebasestorage.app
echo.

REM Apply CORS configuration
gsutil cors set cors.json gs://nextor-store.firebasestorage.app

if %errorlevel% equ 0 (
    echo.
    echo ╔═══════════════════════════════════════════════════════════════╗
    echo ║  ✅ CORS Setup Complete!                                       ║
    echo ║  Image uploads and loads from your site should now work:      ║
    echo ║  https://nextorstore.netlify.app                              ║
    echo ╚═══════════════════════════════════════════════════════════════╝
    echo.
    echo Next steps:
    echo 1. Reload your site browser (Ctrl+Shift+Delete cache)
    echo 2. Try uploading a product image
    echo 3. Check DevTools Console for success messages
    echo.
) else (
    echo.
    echo ❌ CORS setup failed!
    echo Check:
    echo - gsutil is installed correctly
    echo - You're authenticated: gcloud auth login
    echo - cors.json file is in current directory
    echo.
)

REM Verify CORS was set
echo.
echo Verifying CORS configuration...
gsutil cors get gs://nextor-store.appspot.com
echo.
pause
