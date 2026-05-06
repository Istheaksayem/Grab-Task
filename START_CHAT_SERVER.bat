@echo off
echo ========================================
echo Starting GrabTask Chat Server
echo ========================================
echo.

cd chat-server

echo Checking if dependencies are installed...
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    echo.
)

echo Starting chat server on port 3001...
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

call npm start
