@echo off
chcp 65001 >nul
title 青岛宝佳 WMS 启动器

set "PATH=D:\code\Java;%PATH%"
cd /d "D:\code\WMS仿制"

start "青岛宝佳 WMS 服务" cmd /k "npm run dev -- --host 127.0.0.1 --port 5173"

timeout /t 3 /nobreak >nul
start "" "http://127.0.0.1:5173"