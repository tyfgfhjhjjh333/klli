// ==UserScript==
// @name         Everything Mobile Adapter
// @name:zh-CN   Everything移动端适配器
// @namespace    https://github.com/
// @version      2.5.0
// @description  优化Everything HTTP服务器在移动端的显示，支持卡片式布局、触摸手势、黑暗模式等功能
// @description:zh-CN  优化Everything HTTP服务器在移动端的显示，支持卡片式布局、触摸手势、黑暗模式等功能
// @author       Everything用户
// @match        http://*:8080/*
// @match        http://localhost:8080/*
// @match        http://127.0.0.1:8080/*
// @match        http://192.168.*:8080/*
// @match        http://10.*:8080/*
// @match        http://172.*:8080/*
// @exclude      *://*/*.mp4
// @exclude      *://*/*.avi
// @exclude      *://*/*.mkv
// @exclude      *://*/*.mov
// @exclude      *://*/*.wmv
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_notification
// @grant        GM_openInTab
// @license      MIT
// @run-at       document-end
// @icon         https://www.voidtools.com/favicon.ico
// @supportURL   https://github.com/
// ==/UserScript==

(function() {
    'use strict';
    
    // 配置对象
    const CONFIG = {
        debug: false,
        enableTouchGestures: true,
        enableDarkMode: true,
        enableFileIcons: true,
        enableCardView: true,
        enableSmoothScroll: true,
        enableContextMenu: true,
        enableBackToTop: true,
        enableOfflineSupport: true,
        viewportMeta: 'width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes',
        cacheTTL: 300000,
        version: '2.5.0'
    };
    
    // 从存储加载配置
    function loadConfig() {
        try {
            const saved = GM_getValue('everything_mobile_config', {});
            Object.assign(CONFIG, saved);
        } catch (e) {
            console.warn('无法加载配置，使用默认设置', e);
        }
    }
    
    // 保存配置
    function saveConfig() {
        try {
            GM_setValue('everything_mobile_config', CONFIG);
        } catch (e) {
            console.warn('无法保存配置', e);
        }
    }
    
    // 日志函数
    function log(...args) {
        if (CONFIG.debug) {
            console.log('[Everything Mobile]', ...args);
        }
    }
    
    // 错误日志
    function logError(error, context) {
        console.error('[Everything Mobile Error]', context, error);
    }
    
    // 添加样式
    function addStyles() {
        const styles = `
            /* Everything Mobile Adapter v${CONFIG.version} */
            /* 基础重置和响应式设计 */
            
            /* Viewport Meta 确保已添加 */
            html {
                -webkit-text-size-adjust: 100%;
                -webkit-tap-highlight-color: transparent;
            }
            
            /* 移动端适配 */
            @media screen and (max-width: 768px) {
                /* 全局样式 */
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', 'PingFang SC', 'Hiragino Sans GB', sans-serif !important;
                    font-size: 16px !important;
                    line-height: 1.6 !important;
                    margin: 0 !important;
                    padding: 12px !important;
                    background-color: #f5f5f7 !important;
                    color: #1d1d1f !important;
                    -webkit-font-smoothing: antialiased !important;
                    -moz-osx-font-smoothing: grayscale !important;
                    max-width: 100% !important;
                    overflow-x: hidden !important;
                    min-height: 100vh !important;
                }
                
                /* 标题优化 */
                h2 {
                    font-size: 18px !important;
                    font-weight: 600 !important;
                    margin: 0 0 20px 0 !important;
                    padding: 16px !important;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
                    color: white !important;
                    border-radius: 14px !important;
                    text-shadow: 0 1px 2px rgba(0,0,0,0.1) !important;
                    word-break: break-word !important;
                    box-shadow: 0 4px 20px rgba(102, 126, 234, 0.2) !important;
                    position: relative !important;
                    overflow: hidden !important;
                }
                
                h2::after {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    height: 4px;
                    background: linear-gradient(90deg, #00c6ff, #0072ff);
                    opacity: 0.5;
                }
                
                /* 搜索表单 */
                form[action="/"] {
                    position: relative !important;
                    z-index: 100 !important;
                    margin-bottom: 24px !important;
                    padding: 20px !important;
                    background: rgba(255, 255, 255, 0.95) !important;
                    border-radius: 18px !important;
                    box-shadow: 
                        0 10px 40px rgba(0,0,0,0.08),
                        0 0 0 1px rgba(0,0,0,0.03) !important;
                    backdrop-filter: blur(20px) !important;
                    -webkit-backdrop-filter: blur(20px) !important;
                    border: 1px solid rgba(255, 255, 255, 0.2) !important;
                }
                
                /* 搜索输入框 */
                input[type="text"] {
                    width: 100% !important;
                    padding: 18px 20px !important;
                    font-size: 17px !important;
                    border: 2px solid #e0e0e0 !important;
                    border-radius: 14px !important;
                    margin-bottom: 16px !important;
                    background: rgba(248, 249, 250, 0.9) !important;
                    color: #1d1d1f !important;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
                    appearance: none !important;
                    -webkit-appearance: none !important;
                    box-shadow: inset 0 2px 8px rgba(0,0,0,0.04) !important;
                }
                
                input[type="text"]:focus {
                    border-color: #4d90fe !important;
                    background: rgba(255, 255, 255, 1) !important;
                    box-shadow: 
                        inset 0 2px 8px rgba(0,0,0,0.04),
                        0 0 0 4px rgba(77, 144, 254, 0.15) !important;
                    outline: none !important;
                    transform: translateY(-1px) !important;
                }
                
                /* 按钮容器 */
                .em-button-container {
                    display: flex !important;
                    gap: 10px !important;
                    flex-wrap: wrap !important;
                    margin-top: 16px !important;
                }
                
                /* 按钮样式 */
                input[type="submit"],
                input[type="button"] {
                    flex: 1 !important;
                    min-width: 120px !important;
                    padding: 16px 24px !important;
                    font-size: 16px !important;
                    font-weight: 600 !important;
                    border: none !important;
                    border-radius: 12px !important;
                    cursor: pointer !important;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
                    text-align: center !important;
                    display: inline-flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                    gap: 8px !important;
                    position: relative !important;
                    overflow: hidden !important;
                }
                
                /* 按钮点击效果 */
                input[type="submit"]::after,
                input[type="button"]::after {
                    content: '';
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    width: 5px;
                    height: 5px;
                    background: rgba(255, 255, 255, 0.5);
                    opacity: 0;
                    border-radius: 100%;
                    transform: scale(1, 1) translate(-50%);
                    transform-origin: 50% 50%;
                }
                
                input[type="submit"]:active::after,
                input[type="button"]:active::after {
                    animation: ripple 0.6s ease-out !important;
                }
                
                /* 搜索按钮 */
                input[type="submit"] {
                    background: linear-gradient(135deg, #4d90fe 0%, #357ae8 100%) !important;
                    color: white !important;
                    box-shadow: 
                        0 6px 20px rgba(77, 144, 254, 0.3),
                        0 0 0 1px rgba(77, 144, 254, 0.1) !important;
                }
                
                input[type="submit"]:hover {
                    background: linear-gradient(135deg, #357ae8 0%, #2d5aa6 100%) !important;
                    transform: translateY(-2px) !important;
                    box-shadow: 
                        0 10px 25px rgba(77, 144, 254, 0.4),
                        0 0 0 1px rgba(77, 144, 254, 0.2) !important;
                }
                
                input[type="submit"]:active {
                    transform: translateY(0) !important;
                    box-shadow: 
                        0 4px 12px rgba(77, 144, 254, 0.3),
                        0 0 0 1px rgba(77, 144, 254, 0.1) !important;
                }
                
                /* 其他按钮 */
                input[type="button"] {
                    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%) !important;
                    color: #495057 !important;
                    border: 1.5px solid #dee2e6 !important;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05) !important;
                }
                
                input[type="button"]:hover {
                    background: linear-gradient(135deg, #e9ecef 0%, #dee2e6 100%) !important;
                    border-color: #ced4da !important;
                    transform: translateY(-2px) !important;
                    box-shadow: 0 8px 20px rgba(0,0,0,0.08) !important;
                }
                
                input[type="button"]:active {
                    transform: translateY(0) !important;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.05) !important;
                }
                
                /* 表格优化 - 卡片式布局 */
                table {
                    width: 100% !important;
                    border-collapse: collapse !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    background: transparent !important;
                    border: none !important;
                }
                
                /* 隐藏表头 */
                thead {
                    display: none !important;
                }
                
                /* 表格行 - 卡片设计 */
                tbody tr {
                    display: block !important;
                    width: 100% !important;
                    margin-bottom: 16px !important;
                    background: white !important;
                    border-radius: 18px !important;
                    padding: 0 !important;
                    border: none !important;
                    box-shadow: 
                        0 8px 30px rgba(0,0,0,0.08),
                        0 0 0 1px rgba(0,0,0,0.03) !important;
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1) !important;
                    overflow: hidden !important;
                    will-change: transform, box-shadow;
                    position: relative !important;
                }
                
                tbody tr:hover {
                    transform: translateY(-4px) !important;
                    box-shadow: 
                        0 15px 40px rgba(0,0,0,0.12),
                        0 0 0 1px rgba(0,0,0,0.05) !important;
                }
                
                tbody tr:active {
                    transform: translateY(-1px) !important;
                    transition-duration: 0.1s !important;
                }
                
                /* 表格单元格 */
                td {
                    display: block !important;
                    padding: 16px 20px !important;
                    border: none !important;
                    position: relative !important;
                    border-bottom: 1px solid rgba(0,0,0,0.05) !important;
                    transition: background-color 0.2s ease !important;
                }
                
                td:last-child {
                    border-bottom: none !important;
                }
                
                /* 文件名单元格 */
                td:first-child {
                    padding: 22px 20px 18px 20px !important;
                    background: linear-gradient(135deg, #f8f9fa 0%, #f1f3f5 100%) !important;
                    border-bottom: 1px solid rgba(0,0,0,0.08) !important;
                }
                
                /* 文件链接 */
                a {
                    display: block !important;
                    text-decoration: none !important;
                    color: #1a73e8 !important;
                    font-size: 17px !important;
                    font-weight: 500 !important;
                    line-height: 1.5 !important;
                    word-break: break-word !important;
                    padding: 0 !important;
                    transition: all 0.2s ease !important;
                    position: relative !important;
                }
                
                a:hover {
                    color: #0d62d9 !important;
                }
                
                /* 文件夹图标 */
                a[href$="/"]::before {
                    content: "📁 " !important;
                    margin-right: 10px !important;
                    font-size: 18px !important;
                    vertical-align: middle !important;
                }
                
                /* 可执行文件 */
                a[href$=".exe"]::before,
                a[href$=".msi"]::before,
                a[href$=".bat"]::before {
                    content: "⚙️ " !important;
                    margin-right: 10px !important;
                }
                
                /* 视频文件 */
                a[href$=".mp4"]::before,
                a[href$=".avi"]::before,
                a[href$=".mkv"]::before,
                a[href$=".mov"]::before,
                a[href$=".wmv"]::before,
                a[href$=".flv"]::before {
                    content: "🎬 " !important;
                    margin-right: 10px !important;
                }
                
                /* 音频文件 */
                a[href$=".mp3"]::before,
                a[href$=".wav"]::before,
                a[href$=".flac"]::before,
                a[href$=".aac"]::before,
                a[href$=".ogg"]::before {
                    content: "🎵 " !important;
                    margin-right: 10px !important;
                }
                
                /* 图片文件 */
                a[href$=".jpg"]::before,
                a[href$=".jpeg"]::before,
                a[href$=".png"]::before,
                a[href$=".gif"]::before,
                a[href$=".bmp"]::before,
                a[href$=".webp"]::before,
                a[href$=".svg"]::before {
                    content: "🖼️ " !important;
                    margin-right: 10px !important;
                }
                
                /* 文档文件 */
                a[href$=".pdf"]::before {
                    content: "📄 " !important;
                    margin-right: 10px !important;
                }
                
                a[href$=".doc"]::before,
                a[href$=".docx"]::before {
                    content: "📝 " !important;
                    margin-right: 10px !important;
                }
                
                a[href$=".xls"]::before,
                a[href$=".xlsx"]::before {
                    content: "📊 " !important;
                    margin-right: 10px !important;
                }
                
                a[href$=".ppt"]::before,
                a[href$=".pptx"]::before {
                    content: "📽️ " !important;
                    margin-right: 10px !important;
                }
                
                /* 压缩文件 */
                a[href$=".zip"]::before,
                a[href$=".rar"]::before,
                a[href$=".7z"]::before,
                a[href$=".tar"]::before,
                a[href$=".gz"]::before {
                    content: "📦 " !important;
                    margin-right: 10px !important;
                }
                
                /* 代码文件 */
                a[href$=".html"]::before,
                a[href$=".htm"]::before {
                    content: "🌐 " !important;
                    margin-right: 10px !important;
                }
                
                a[href$=".js"]::before {
                    content: "📜 " !important;
                    margin-right: 10px !important;
                }
                
                a[href$=".css"]::before {
                    content: "🎨 " !important;
                    margin-right: 10px !important;
                }
                
                a[href$=".py"]::before {
                    content: "🐍 " !important;
                    margin-right: 10px !important;
                }
                
                a[href$=".java"]::before {
                    content: "☕ " !important;
                    margin-right: 10px !important;
                }
                
                /* 文本文件 */
                a[href$=".txt"]::before,
                a[href$=".md"]::before,
                a[href$=".rtf"]::before {
                    content: "📃 " !important;
                    margin-right: 10px !important;
                }
                
                /* 其他文件类型 */
                a:not([href$="/"]):not([href$=".exe"]):not([href$=".msi"]):not([href$=".bat"])
                :not([href$=".mp4"]):not([href$=".avi"]):not([href$=".mkv"]):not([href$=".mov"]):not([href$=".wmv"]):not([href$=".flv"])
                :not([href$=".mp3"]):not([href$=".wav"]):not([href$=".flac"]):not([href$=".aac"]):not([href$=".ogg"])
                :not([href$=".jpg"]):not([href$=".jpeg"]):not([href$=".png"]):not([href$=".gif"]):not([href$=".bmp"]):not([href$=".webp"]):not([href$=".svg"])
                :not([href$=".pdf"]):not([href$=".doc"]):not([href$=".docx"]):not([href$=".xls"]):not([href$=".xlsx"]):not([href$=".ppt"]):not([href$=".pptx"])
                :not([href$=".zip"]):not([href$=".rar"]):not([href$=".7z"]):not([href$=".tar"]):not([href$=".gz"])
                :not([href$=".html"]):not([href$=".htm"]):not([href$=".js"]):not([href$=".css"]):not([href$=".py"]):not([href$=".java"])
                :not([href$=".txt"]):not([href$=".md"]):not([href$=".rtf"])::before {
                    content: "📎 " !important;
                    margin-right: 10px !important;
                }
                
                /* 文件元信息样式 */
                td:nth-child(2)::before {
                    content: "📏 " !important;
                    font-weight: 600 !important;
                    color: #666 !important;
                    display: inline-block !important;
                    margin-right: 10px !important;
                    font-size: 14px !important;
                    width: 24px !important;
                    text-align: center !important;
                }
                
                td:nth-child(3)::before {
                    content: "📅 " !important;
                    font-weight: 600 !important;
                    color: #666 !important;
                    display: inline-block !important;
                    margin-right: 10px !important;
                    font-size: 14px !important;
                    width: 24px !important;
                    text-align: center !important;
                }
                
                td:nth-child(4)::before {
                    content: "🔍 " !important;
                    font-weight: 600 !important;
                    color: #666 !important;
                    display: inline-block !important;
                    margin-right: 10px !important;
                    font-size: 14px !important;
                    width: 24px !important;
                    text-align: center !important;
                }
                
                /* 元信息文本 */
                td:nth-child(2),
                td:nth-child(3),
                td:nth-child(4) {
                    color: #666 !important;
                    font-size: 14px !important;
                    display: flex !important;
                    align-items: center !important;
                    min-height: 44px !important;
                    padding: 12px 20px !important;
                }
                
                /* 视频播放页面优化 */
                video {
                    width: 100% !important;
                    max-height: 70vh !important;
                    background: #000 !important;
                    border-radius: 16px !important;
                    margin: 16px 0 24px 0 !important;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.3) !important;
                }
                
                /* 图片预览优化 */
                img {
                    max-width: 100% !important;
                    height: auto !important;
                    border-radius: 16px !important;
                    box-shadow: 
                        0 10px 40px rgba(0,0,0,0.15),
                        0 0 0 1px rgba(0,0,0,0.05) !important;
                    display: block !important;
                    margin: 16px auto 24px auto !important;
                }
                
                /* 返回链接 */
                a[href*="?parent="] {
                    display: inline-flex !important;
                    align-items: center !important;
                    gap: 12px !important;
                    padding: 16px 24px !important;
                    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%) !important;
                    border-radius: 14px !important;
                    margin: 16px 0 24px 0 !important;
                    font-size: 16px !important;
                    font-weight: 500 !important;
                    color: #495057 !important;
                    text-decoration: none !important;
                    border: 1.5px solid #dee2e6 !important;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05) !important;
                    transition: all 0.3s ease !important;
                }
                
                a[href*="?parent="]:hover {
                    background: linear-gradient(135deg, #e9ecef 0%, #dee2e6 100%) !important;
                    border-color: #ced4da !important;
                    transform: translateY(-2px) !important;
                    box-shadow: 0 8px 20px rgba(0,0,0,0.08) !important;
                }
                
                a[href*="?parent="]:active {
                    transform: translateY(0) !important;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.05) !important;
                }
                
                a[href*="?parent="]::before {
                    content: "⬅️" !important;
                    font-size: 18px !important;
                }
                
                /* 文件计数 */
                h2 + small {
                    display: block !important;
                    margin: -12px 0 24px 20px !important;
                    font-size: 14px !important;
                    color: rgba(255, 255, 255, 0.8) !important;
                    font-weight: 400 !important;
                }
                
                /* 滚动条优化 */
                ::-webkit-scrollbar {
                    width: 10px !important;
                    height: 10px !important;
                }
                
                ::-webkit-scrollbar-track {
                    background: rgba(0,0,0,0.05) !important;
                    border-radius: 10px !important;
                }
                
                ::-webkit-scrollbar-thumb {
                    background: rgba(0,0,0,0.2) !important;
                    border-radius: 10px !important;
                }
                
                ::-webkit-scrollbar-thumb:hover {
                    background: rgba(0,0,0,0.3) !important;
                }
                
                /* 空状态 */
                tr:empty {
                    display: none !important;
                }
            }
            
            /* 平板设备优化 */
            @media screen and (min-width: 769px) and (max-width: 1024px) {
                body {
                    padding: 24px !important;
                    max-width: 900px !important;
                    margin: 0 auto !important;
                }
                
                table {
                    display: table !important;
                }
                
                thead {
                    display: table-header-group !important;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
                }
                
                th {
                    color: white !important;
                    padding: 18px 16px !important;
                    text-align: left !important;
                    font-weight: 600 !important;
                    font-size: 15px !important;
                }
                
                tr {
                    display: table-row !important;
                    margin-bottom: 0 !important;
                    border-radius: 0 !important;
                    box-shadow: none !important;
                    border-bottom: 1px solid rgba(0,0,0,0.1) !important;
                }
                
                tr:hover {
                    background: rgba(0,0,0,0.02) !important;
                    transform: none !important;
                    box-shadow: none !important;
                }
                
                td {
                    display: table-cell !important;
                    padding: 16px !important;
                    border-bottom: 1px solid rgba(0,0,0,0.05) !important;
                }
                
                td:nth-child(2)::before,
                td:nth-child(3)::before,
                td:nth-child(4)::before {
                    display: none !important;
                }
                
                a::before {
                    display: none !important;
                }
            }
            
            /* 黑暗模式 */
            @media (prefers-color-scheme: dark) {
                body {
                    background: #121212 !important;
                    color: #e0e0e0 !important;
                }
                
                form[action="/"] {
                    background: rgba(30, 30, 30, 0.95) !important;
                    border-color: rgba(255, 255, 255, 0.1) !important;
                }
                
                input[type="text"] {
                    background: rgba(45, 45, 45, 0.9) !important;
                    color: #e0e0e0 !important;
                    border-color: rgba(255, 255, 255, 0.15) !important;
                }
                
                input[type="text"]:focus {
                    border-color: #4d90fe !important;
                    background: rgba(60, 60, 60, 1) !important;
                }
                
                input[type="button"] {
                    background: linear-gradient(135deg, #2d2d2d 0%, #1e1e1e 100%) !important;
                    color: #b0b0b0 !important;
                    border-color: rgba(255, 255, 255, 0.15) !important;
                }
                
                tbody tr {
                    background: #1e1e1e !important;
                    box-shadow: 
                        0 8px 30px rgba(0,0,0,0.4),
                        0 0 0 1px rgba(255, 255, 255, 0.05) !important;
                }
                
                td:first-child {
                    background: linear-gradient(135deg, #2a2a2a 0%, #1f1f1f 100%) !important;
                }
                
                td {
                    border-color: rgba(255, 255, 255, 0.08) !important;
                }
                
                a {
                    color: #64b5f6 !important;
                }
                
                a:hover {
                    color: #90caf9 !important;
                }
                
                h2 {
                    background: linear-gradient(135deg, #424242 0%, #333333 100%) !important;
                }
                
                a[href*="?parent="] {
                    background: linear-gradient(135deg, #2a2a2a 0%, #1e1e1e 100%) !important;
                    color: #b0b0b0 !important;
                    border-color: rgba(255, 255, 255, 0.15) !important;
                }
                
                td:nth-child(2)::before,
                td:nth-child(3)::before,
                td:nth-child(4)::before {
                    color: #999 !important;
                }
                
                ::-webkit-scrollbar-track {
                    background: rgba(255, 255, 255, 0.05) !important;
                }
                
                ::-webkit-scrollbar-thumb {
                    background: rgba(255, 255, 255, 0.2) !important;
                }
                
                ::-webkit-scrollbar-thumb:hover {
                    background: rgba(255, 255, 255, 0.3) !important;
                }
            }
            
            /* 横屏优化 */
            @media screen and (orientation: landscape) and (max-height: 600px) {
                body {
                    padding: 12px !important;
                }
                
                form[action="/"] {
                    margin-bottom: 16px !important;
                    padding: 16px !important;
                }
                
                video {
                    max-height: 80vh !important;
                }
            }
            
            /* 高DPI设备 */
            @media (-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi) {
                body {
                    font-weight: 300 !important;
                }
                
                a {
                    font-weight: 400 !important;
                }
                
                tbody tr {
                    box-shadow: 0 4px 16px rgba(0,0,0,0.1) !important;
                }
            }
            
            /* 动画定义 */
            @keyframes ripple {
                0% {
                    transform: scale(0, 0);
                    opacity: 1;
                }
                20% {
                    transform: scale(25, 25);
                    opacity: 1;
                }
                100% {
                    opacity: 0;
                    transform: scale(40, 40);
                }
            }
            
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            @keyframes slideInRight {
                from {
                    opacity: 0;
                    transform: translateX(30px);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            
            @keyframes pulse {
                0% {
                    box-shadow: 0 0 0 0 rgba(77, 144, 254, 0.4);
                }
                70% {
                    box-shadow: 0 0 0 10px rgba(77, 144, 254, 0);
                }
                100% {
                    box-shadow: 0 0 0 0 rgba(77, 144, 254, 0);
                }
            }
            
            /* 加载动画 */
            .everything-loading {
                display: none !important;
            }
            
            /* 返回顶部按钮 */
            #em-back-to-top {
                position: fixed !important;
                bottom: 30px !important;
                right: 30px !important;
                width: 56px !important;
                height: 56px !important;
                border-radius: 50% !important;
                background: linear-gradient(135deg, #4d90fe 0%, #357ae8 100%) !important;
                color: white !important;
                border: none !important;
                font-size: 24px !important;
                cursor: pointer !important;
                box-shadow: 
                    0 6px 20px rgba(77, 144, 254, 0.3),
                    0 0 0 1px rgba(77, 144, 254, 0.1) !important;
                z-index: 9999 !important;
                opacity: 0 !important;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                animation: slideInRight 0.3s ease-out forwards !important;
            }
            
            #em-back-to-top.show {
                opacity: 1 !important;
                animation: slideInRight 0.3s ease-out forwards !important;
            }
            
            #em-back-to-top:hover {
                transform: translateY(-2px) scale(1.05) !important;
                box-shadow: 
                    0 10px 25px rgba(77, 144, 254, 0.4),
                    0 0 0 1px rgba(77, 144, 254, 0.2) !important;
            }
            
            #em-back-to-top:active {
                transform: translateY(0) scale(0.95) !important;
            }
            
            /* 浮动操作菜单 */
            #em-context-menu {
                position: fixed !important;
                background: rgba(255, 255, 255, 0.98) !important;
                backdrop-filter: blur(20px) !important;
                -webkit-backdrop-filter: blur(20px) !important;
                border-radius: 16px !important;
                box-shadow: 
                    0 20px 60px rgba(0,0,0,0.2),
                    0 0 0 1px rgba(0,0,0,0.05) !important;
                z-index: 10000 !important;
                display: none !important;
                flex-direction: column !important;
                min-width: 200px !important;
                overflow: hidden !important;
                border: 1px solid rgba(255, 255, 255, 0.2) !important;
                animation: fadeInUp 0.2s ease-out !important;
            }
            
            .dark-mode #em-context-menu {
                background: rgba(30, 30, 30, 0.98) !important;
                border-color: rgba(255, 255, 255, 0.1) !important;
            }
            
            .em-menu-item {
                padding: 16px 20px !important;
                border: none !important;
                background: none !important;
                text-align: left !important;
                font-size: 16px !important;
                color: #333 !important;
                cursor: pointer !important;
                transition: background-color 0.2s ease !important;
                display: flex !important;
                align-items: center !important;
                gap: 12px !important;
            }
            
            .dark-mode .em-menu-item {
                color: #e0e0e0 !important;
            }
            
            .em-menu-item:hover {
                background: rgba(0,0,0,0.05) !important;
            }
            
            .dark-mode .em-menu-item:hover {
                background: rgba(255, 255, 255, 0.05) !important;
            }
            
            .em-menu-item:active {
                background: rgba(0,0,0,0.1) !important;
            }
            
            .dark-mode .em-menu-item:active {
                background: rgba(255, 255, 255, 0.1) !important;
            }
            
            .em-menu-item i {
                font-size: 18px !important;
                width: 24px !important;
                text-align: center !important;
            }
            
            .em-menu-header {
                padding: 16px 20px !important;
                font-weight: 600 !important;
                color: #666 !important;
                border-bottom: 1px solid rgba(0,0,0,0.1) !important;
                background: rgba(0,0,0,0.03) !important;
            }
            
            .dark-mode .em-menu-header {
                color: #999 !important;
                border-color: rgba(255, 255, 255, 0.1) !important;
                background: rgba(255, 255, 255, 0.03) !important;
            }
            
            /* 通知条 */
            .em-notification {
                position: fixed !important;
                top: 20px !important;
                right: 20px !important;
                padding: 16px 24px !important;
                border-radius: 12px !important;
                box-shadow: 
                    0 10px 40px rgba(0,0,0,0.2),
                    0 0 0 1px rgba(0,0,0,0.05) !important;
                z-index: 10000 !important;
                animation: slideInRight 0.3s ease-out !important;
                backdrop-filter: blur(20px) !important;
                -webkit-backdrop-filter: blur(20px) !important;
                border: 1px solid rgba(255, 255, 255, 0.2) !important;
                max-width: 300px !important;
                word-break: break-word !important;
            }
            
            .em-notification.success {
                background: rgba(76, 175, 80, 0.95) !important;
                color: white !important;
            }
            
            .em-notification.error {
                background: rgba(244, 67, 54, 0.95) !important;
                color: white !important;
            }
            
            .em-notification.info {
                background: rgba(33, 150, 243, 0.95) !important;
                color: white !important;
            }
            
            .em-notification.warning {
                background: rgba(255, 152, 0, 0.95) !important;
                color: white !important;
            }
            
            /* 网络状态指示器 */
            #em-network-status {
                position: fixed !important;
                top: 10px !important;
                left: 10px !important;
                width: 12px !important;
                height: 12px !important;
                border-radius: 50% !important;
                z-index: 9999 !important;
                animation: pulse 2s infinite !important;
            }
            
            #em-network-status.online {
                background: #4CAF50 !important;
                box-shadow: 0 0 0 rgba(76, 175, 80, 0.4) !important;
            }
            
            #em-network-status.offline {
                background: #f44336 !important;
                box-shadow: 0 0 0 rgba(244, 67, 54, 0.4) !important;
            }
            
            /* 性能优化 */
            [data-em-optimized="true"] {
                will-change: transform, opacity;
            }
            
            /* 兼容性修复 */
            body[data-everything-mobile="enabled"] {
                position: relative !important;
            }
        `;
        
        GM_addStyle(styles);
        log('样式已添加');
    }
    
    // 添加viewport meta标签
    function addViewportMeta() {
        let meta = document.querySelector('meta[name="viewport"]');
        
        if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'viewport';
            document.head.appendChild(meta);
        }
        
        meta.content = CONFIG.viewportMeta;
        
        // 添加iOS特定meta
        const appleMeta = document.createElement('meta');
        appleMeta.name = 'apple-mobile-web-app-capable';
        appleMeta.content = 'yes';
        document.head.appendChild(appleMeta);
        
        log('Viewport meta标签已添加');
    }
    
    // 检测移动设备
    function isMobileDevice() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }
    
    // 检测触摸设备
    function isTouchDevice() {
        return 'ontouchstart' in window || 
               navigator.maxTouchPoints > 0 || 
               navigator.msMaxTouchPoints > 0;
    }
    
    // 优化搜索表单
    function optimizeSearchForm() {
        const forms = document.querySelectorAll('form[action="/"]');
        
        forms.forEach(form => {
            // 设置搜索框占位符
            const searchInput = form.querySelector('input[type="text"]');
            if (searchInput && !searchInput.placeholder) {
                searchInput.placeholder = '搜索文件或文件夹...';
            }
            
            // 为按钮添加容器
            const buttons = form.querySelectorAll('input[type="submit"], input[type="button"]');
            if (buttons.length > 0) {
                const container = document.createElement('div');
                container.className = 'em-button-container';
                
                buttons.forEach(button => {
                    container.appendChild(button.cloneNode(true));
                    button.remove();
                });
                
                form.appendChild(container);
            }
            
            // 添加搜索统计
            const fileCount = document.querySelectorAll('tbody tr').length;
            if (fileCount > 0) {
                const resultCount = document.createElement('small');
                resultCount.textContent = `找到 ${fileCount} 个项目`;
                resultCount.style.cssText = 'display:block; margin:12px 0 0 0; font-size:14px; color:#666;';
                form.appendChild(resultCount);
            }
            
            // 添加移动端输入优化
            if (isMobileDevice()) {
                searchInput.setAttribute('inputmode', 'search');
                searchInput.setAttribute('autocapitalize', 'off');
                searchInput.setAttribute('autocorrect', 'off');
                searchInput.setAttribute('spellcheck', 'false');
            }
        });
        
        log('搜索表单已优化');
    }
    
    // 优化表格结构
    function optimizeTable() {
        const tables = document.querySelectorAll('table');
        
        tables.forEach(table => {
            table.setAttribute('data-em-optimized', 'true');
            
            // 确保表格宽度适应
            table.style.cssText = 'width:100% !important; max-width:100% !important; overflow-x:auto !important;';
            
            // 为每行添加动画延迟
            const rows = table.querySelectorAll('tbody tr');
            rows.forEach((row, index) => {
                row.style.animationDelay = `${index * 0.05}s`;
                row.style.animation = 'fadeInUp 0.4s ease-out forwards';
                row.style.opacity = '0';
                
                // 添加点击事件
                if (CONFIG.enableTouchGestures && isTouchDevice()) {
                    row.addEventListener('touchstart', function() {
                        this.style.transform = 'translateY(-2px) scale(1.02)';
                    });
                    
                    row.addEventListener('touchend', function() {
                        this.style.transform = '';
                    });
                }
                
                // 点击整行跳转
                row.addEventListener('click', function(e) {
                    if (e.target.tagName !== 'A' && !e.target.closest('a')) {
                        const link = this.querySelector('a');
                        if (link && !link.href.includes('javascript:')) {
                            e.preventDefault();
                            window.location.href = link.href;
                        }
                    }
                });
            });
        });
        
        log('表格已优化');
    }
    
    // 添加返回顶部按钮
    function addBackToTopButton() {
        if (!CONFIG.enableBackToTop) return;
        
        // 移除已存在的按钮
        const existingBtn = document.getElementById('em-back-to-top');
        if (existingBtn) existingBtn.remove();
        
        const btn = document.createElement('button');
        btn.id = 'em-back-to-top';
        btn.innerHTML = '↑';
        btn.title = '返回顶部';
        btn.setAttribute('aria-label', '返回顶部');
        
        document.body.appendChild(btn);
        
        // 显示/隐藏按钮
        let scrollTimeout;
        function updateButtonVisibility() {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            
            if (scrollTop > 300) {
                btn.classList.add('show');
            } else {
                btn.classList.remove('show');
            }
            
            // 更新按钮位置，防止遮挡
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                btn.style.opacity = '0.9';
            }, 1000);
        }
        
        window.addEventListener('scroll', updateButtonVisibility, { passive: true });
        updateButtonVisibility();
        
        // 点击返回顶部
        btn.addEventListener('click', function() {
            if (CONFIG.enableSmoothScroll) {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            } else {
                window.scrollTo(0, 0);
            }
        });
        
        log('返回顶部按钮已添加');
    }
    
    // 添加上下文菜单
    function addContextMenu() {
        if (!CONFIG.enableContextMenu || !isTouchDevice()) return;
        
        // 创建菜单
        const menu = document.createElement('div');
        menu.id = 'em-context-menu';
        
        document.body.appendChild(menu);
        
        // 长按触发
        let longPressTimer;
        let longPressedLink;
        
        document.addEventListener('touchstart', function(e) {
            const target = e.target.closest('tr');
            if (!target || !target.querySelector('a')) return;
            
            longPressedLink = target.querySelector('a');
            longPressTimer = setTimeout(() => {
                showContextMenu(e.touches[0].clientX, e.touches[0].clientY, longPressedLink);
            }, 600); // 600ms长按
        }, { passive: true });
        
        document.addEventListener('touchend', function() {
            clearTimeout(longPressTimer);
        }, { passive: true });
        
        document.addEventListener('touchmove', function() {
            clearTimeout(longPressTimer);
        }, { passive: true });
        
        function showContextMenu(x, y, link) {
            const href = link.getAttribute('href');
            const text = link.textContent.trim();
            
            // 构建菜单内容
            menu.innerHTML = `
                <div class="em-menu-header">${text.substring(0, 30)}${text.length > 30 ? '...' : ''}</div>
                <button class="em-menu-item" data-action="open">
                    <i>📂</i> 打开
                </button>
                <button class="em-menu-item" data-action="new-tab">
                    <i>➕</i> 新标签页打开
                </button>
                <button class="em-menu-item" data-action="copy">
                    <i>📋</i> 复制链接
                </button>
                <button class="em-menu-item" data-action="share">
                    <i>↗️</i> 分享
                </button>
                <button class="em-menu-item" data-action="cancel">
                    <i>✖️</i> 取消
                </button>
            `;
            
            // 定位菜单
            const rect = menu.getBoundingClientRect();
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;
            
            let posX = x;
            let posY = y;
            
            if (x + rect.width > viewportWidth) {
                posX = viewportWidth - rect.width - 20;
            }
            
            if (y + rect.height > viewportHeight) {
                posY = viewportHeight - rect.height - 20;
            }
            
            menu.style.left = posX + 'px';
            menu.style.top = posY + 'px';
            menu.style.display = 'flex';
            
            // 菜单操作
            menu.addEventListener('click', function(e) {
                const action = e.target.closest('.em-menu-item')?.getAttribute('data-action');
                
                switch(action) {
                    case 'open':
                        window.location.href = href;
                        break;
                    case 'new-tab':
                        window.open(href, '_blank');
                        break;
                    case 'copy':
                        const fullUrl = new URL(href, window.location.href).href;
                        navigator.clipboard.writeText(fullUrl)
                            .then(() => showNotification('链接已复制到剪贴板', 'success'))
                            .catch(err => {
                                console.error('复制失败:', err);
                                showNotification('复制失败，请手动复制', 'error');
                            });
                        break;
                    case 'share':
                        if (navigator.share) {
                            navigator.share({
                                title: text,
                                url: new URL(href, window.location.href).href
                            });
                        } else {
                            showNotification('您的浏览器不支持分享功能', 'warning');
                        }
                        break;
                }
                
                menu.style.display = 'none';
            });
            
            // 点击其他地方关闭菜单
            setTimeout(() => {
                const closeMenuHandler = function() {
                    menu.style.display = 'none';
                    document.removeEventListener('click', closeMenuHandler);
                    document.removeEventListener('touchstart', closeMenuHandler);
                };
                
                document.addEventListener('click', closeMenuHandler);
                document.addEventListener('touchstart', closeMenuHandler);
            }, 100);
        }
        
        log('上下文菜单已添加');
    }
    
    // 显示通知
    function showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `em-notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(30px)';
            notification.style.transition = 'all 0.3s ease';
            
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, duration);
    }
    
    // 添加网络状态指示器
    function addNetworkStatusIndicator() {
        if (!CONFIG.enableOfflineSupport) return;
        
        const indicator = document.createElement('div');
        indicator.id = 'em-network-status';
        indicator.className = navigator.onLine ? 'online' : 'offline';
        
        document.body.appendChild(indicator);
        
        window.addEventListener('online', function() {
            indicator.className = 'online';
            showNotification('网络连接已恢复', 'success');
        });
        
        window.addEventListener('offline', function() {
            indicator.className = 'offline';
            showNotification('网络连接已断开', 'error');
        });
        
        log('网络状态指示器已添加');
    }
    
    // 添加Tampermonkey菜单
    function addTampermonkeyMenu() {
        try {
            // 添加设置菜单
            GM_registerMenuCommand('🎨 Everything设置', function() {
                showSettingsDialog();
            });
            
            // 添加重新加载菜单
            GM_registerMenuCommand('🔄 重新加载页面', function() {
                location.reload();
            });
            
            // 添加关于菜单
            GM_registerMenuCommand('ℹ️ 关于此脚本', function() {
                showAboutDialog();
            });
            
            log('Tampermonkey菜单已添加');
        } catch (e) {
            logError(e, '添加Tampermonkey菜单');
        }
    }
    
    // 显示设置对话框
    function showSettingsDialog() {
        const dialog = document.createElement('div');
        dialog.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: white;
            border-radius: 20px;
            box-shadow: 0 30px 80px rgba(0,0,0,0.3);
            z-index: 10001;
            padding: 30px;
            max-width: 90%;
            width: 400px;
            max-height: 80vh;
            overflow-y: auto;
        `;
        
        const darkMode = document.body.classList.contains('dark-mode') || 
                        window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (darkMode) {
            dialog.style.background = '#1e1e1e';
            dialog.style.color = '#e0e0e0';
        }
        
        dialog.innerHTML = `
            <h3 style="margin-top:0; color:#4d90fe;">Everything移动端设置</h3>
            <div style="margin-bottom:20px;">
                <label style="display:flex; align-items:center; margin:12px 0;">
                    <input type="checkbox" id="em-setting-debug" ${CONFIG.debug ? 'checked' : ''} style="margin-right:10px;">
                    <span>调试模式</span>
                </label>
                <label style="display:flex; align-items:center; margin:12px 0;">
                    <input type="checkbox" id="em-setting-touch" ${CONFIG.enableTouchGestures ? 'checked' : ''} style="margin-right:10px;">
                    <span>触摸手势支持</span>
                </label>
                <label style="display:flex; align-items:center; margin:12px 0;">
                    <input type="checkbox" id="em-setting-dark" ${CONFIG.enableDarkMode ? 'checked' : ''} style="margin-right:10px;">
                    <span>黑暗模式</span>
                </label>
                <label style="display:flex; align-items:center; margin:12px 0;">
                    <input type="checkbox" id="em-setting-icons" ${CONFIG.enableFileIcons ? 'checked' : ''} style="margin-right:10px;">
                    <span>文件图标</span>
                </label>
                <label style="display:flex; align-items:center; margin:12px 0;">
                    <input type="checkbox" id="em-setting-card" ${CONFIG.enableCardView ? 'checked' : ''} style="margin-right:10px;">
                    <span>卡片式布局</span>
                </label>
                <label style="display:flex; align-items:center; margin:12px 0;">
                    <input type="checkbox" id="em-setting-smooth" ${CONFIG.enableSmoothScroll ? 'checked' : ''} style="margin-right:10px;">
                    <span>平滑滚动</span>
                </label>
                <label style="display:flex; align-items:center; margin:12px 0;">
                    <input type="checkbox" id="em-setting-menu" ${CONFIG.enableContextMenu ? 'checked' : ''} style="margin-right:10px;">
                    <span>上下文菜单</span>
                </label>
                <label style="display:flex; align-items:center; margin:12px 0;">
                    <input type="checkbox" id="em-setting-backtop" ${CONFIG.enableBackToTop ? 'checked' : ''} style="margin-right:10px;">
                    <span>返回顶部按钮</span>
                </label>
                <label style="display:flex; align-items:center; margin:12px 0;">
                    <input type="checkbox" id="em-setting-offline" ${CONFIG.enableOfflineSupport ? 'checked' : ''} style="margin-right:10px;">
                    <span>离线支持</span>
                </label>
            </div>
            <div style="display:flex; gap:10px; margin-top:20px;">
                <button id="em-settings-save" style="flex:1; padding:12px; background:#4d90fe; color:white; border:none; border-radius:8px; cursor:pointer;">保存设置</button>
                <button id="em-settings-reset" style="flex:1; padding:12px; background:#f44336; color:white; border:none; border-radius:8px; cursor:pointer;">恢复默认</button>
                <button id="em-settings-close" style="flex:1; padding:12px; background:#666; color:white; border:none; border-radius:8px; cursor:pointer;">关闭</button>
            </div>
        `;
        
        document.body.appendChild(dialog);
        
        // 添加遮罩
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.5);
            z-index: 10000;
        `;
        document.body.appendChild(overlay);
        
        // 保存设置
        document.getElementById('em-settings-save').addEventListener('click', function() {
            CONFIG.debug = document.getElementById('em-setting-debug').checked;
            CONFIG.enableTouchGestures = document.getElementById('em-setting-touch').checked;
            CONFIG.enableDarkMode = document.getElementById('em-setting-dark').checked;
            CONFIG.enableFileIcons = document.getElementById('em-setting-icons').checked;
            CONFIG.enableCardView = document.getElementById('em-setting-card').checked;
            CONFIG.enableSmoothScroll = document.getElementById('em-setting-smooth').checked;
            CONFIG.enableContextMenu = document.getElementById('em-setting-menu').checked;
            CONFIG.enableBackToTop = document.getElementById('em-setting-backtop').checked;
            CONFIG.enableOfflineSupport = document.getElementById('em-setting-offline').checked;
            
            saveConfig();
            showNotification('设置已保存，刷新页面生效', 'success');
            
            document.body.removeChild(dialog);
            document.body.removeChild(overlay);
        });
        
        // 恢复默认
        document.getElementById('em-settings-reset').addEventListener('click', function() {
            const defaults = {
                debug: false,
                enableTouchGestures: true,
                enableDarkMode: true,
                enableFileIcons: true,
                enableCardView: true,
                enableSmoothScroll: true,
                enableContextMenu: true,
                enableBackToTop: true,
                enableOfflineSupport: true
            };
            
            Object.assign(CONFIG, defaults);
            saveConfig();
            
            // 更新复选框
            document.getElementById('em-setting-debug').checked = CONFIG.debug;
            document.getElementById('em-setting-touch').checked = CONFIG.enableTouchGestures;
            document.getElementById('em-setting-dark').checked = CONFIG.enableDarkMode;
            document.getElementById('em-setting-icons').checked = CONFIG.enableFileIcons;
            document.getElementById('em-setting-card').checked = CONFIG.enableCardView;
            document.getElementById('em-setting-smooth').checked = CONFIG.enableSmoothScroll;
            document.getElementById('em-setting-menu').checked = CONFIG.enableContextMenu;
            document.getElementById('em-setting-backtop').checked = CONFIG.enableBackToTop;
            document.getElementById('em-setting-offline').checked = CONFIG.enableOfflineSupport;
            
            showNotification('已恢复默认设置', 'info');
        });
        
        // 关闭
        document.getElementById('em-settings-close').addEventListener('click', function() {
            document.body.removeChild(dialog);
            document.body.removeChild(overlay);
        });
        
        // 点击遮罩关闭
        overlay.addEventListener('click', function() {
            document.body.removeChild(dialog);
            document.body.removeChild(overlay);
        });
    }
    
    // 显示关于对话框
    function showAboutDialog() {
        const dialog = document.createElement('div');
        dialog.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: white;
            border-radius: 20px;
            box-shadow: 0 30px 80px rgba(0,0,0,0.3);
            z-index: 10001;
            padding: 30px;
            max-width: 90%;
            width: 400px;
            max-height: 80vh;
            overflow-y: auto;
        `;
        
        const darkMode = document.body.classList.contains('dark-mode') || 
                        window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (darkMode) {
            dialog.style.background = '#1e1e1e';
            dialog.style.color = '#e0e0e0';
        }
        
        dialog.innerHTML = `
            <h3 style="margin-top:0; color:#4d90fe;">Everything移动端适配器</h3>
            <p><strong>版本:</strong> v${CONFIG.version}</p>
            <p><strong>作者:</strong> Everything用户</p>
            <p><strong>描述:</strong> 优化Everything HTTP服务器在移动端的显示体验</p>
            
            <h4>功能特性:</h4>
            <ul>
                <li>📱 完全响应式设计</li>
                <li>🃏 卡片式文件列表</li>
                <li>👆 触摸手势支持</li>
                <li>🌙 黑暗模式自动适应</li>
                <li>📂 文件类型图标</li>
                <li>📋 上下文操作菜单</li>
                <li>⬆️ 返回顶部按钮</li>
                <li>📶 网络状态检测</li>
            </ul>
            
            <h4>使用方法:</h4>
            <ol>
                <li>确保Everything HTTP服务器已启用（默认端口8080）</li>
                <li>在手机浏览器访问: http://电脑IP:8080</li>
                <li>脚本会自动优化页面显示</li>
            </ol>
            
            <div style="margin-top:20px; text-align:center;">
                <button id="em-about-close" style="padding:12px 24px; background:#4d90fe; color:white; border:none; border-radius:8px; cursor:pointer;">关闭</button>
            </div>
        `;
        
        document.body.appendChild(dialog);
        
        // 添加遮罩
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.5);
            z-index: 10000;
        `;
        document.body.appendChild(overlay);
        
        // 关闭按钮
        document.getElementById('em-about-close').addEventListener('click', function() {
            document.body.removeChild(dialog);
            document.body.removeChild(overlay);
        });
        
        // 点击遮罩关闭
        overlay.addEventListener('click', function() {
            document.body.removeChild(dialog);
            document.body.removeChild(overlay);
        });
    }
    
    // 优化视频播放
    function optimizeVideoPlayback() {
        const videos = document.querySelectorAll('video');
        
        videos.forEach(video => {
            // iOS内联播放支持
            video.setAttribute('playsinline', '');
            video.setAttribute('webkit-playsinline', '');
            video.setAttribute('x5-playsinline', '');
            video.setAttribute('x5-video-player-type', 'h5');
            video.setAttribute('x5-video-player-fullscreen', 'false');
            
            // 添加自定义控制条提示
            video.addEventListener('loadedmetadata', function() {
                const duration = this.duration;
                if (duration > 0) {
                    const minutes = Math.floor(duration / 60);
                    const seconds = Math.floor(duration % 60);
                    this.setAttribute('title', `时长: ${minutes}:${seconds.toString().padStart(2, '0')}`);
                }
            });
        });
        
        if (videos.length > 0) {
            log(`${videos.length} 个视频播放器已优化`);
        }
    }
    
    // 优化图片显示
    function optimizeImages() {
        const images = document.querySelectorAll('img[src*="?fs="]');
        
        images.forEach(img => {
            // 添加懒加载
            img.setAttribute('loading', 'lazy');
            
            // 添加点击预览
            img.style.cursor = 'zoom-in';
            img.addEventListener('click', function() {
                const overlay = document.createElement('div');
                overlay.style.cssText = `
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.9);
                    z-index: 10000;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: zoom-out;
                `;
                
                const fullImg = document.createElement('img');
                fullImg.src = this.src;
                fullImg.style.cssText = `
                    max-width: 95%;
                    max-height: 95%;
                    object-fit: contain;
                    border-radius: 8px;
                `;
                
                overlay.appendChild(fullImg);
                document.body.appendChild(overlay);
                
                overlay.addEventListener('click', function() {
                    document.body.removeChild(overlay);
                });
            });
        });
        
        if (images.length > 0) {
            log(`${images.length} 张图片已优化`);
        }
    }
    
    // 添加黑暗模式类
    function addDarkModeClass() {
        if (!CONFIG.enableDarkMode) return;
        
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
        
        function updateDarkMode() {
            if (prefersDark.matches) {
                document.body.classList.add('dark-mode');
            } else {
                document.body.classList.remove('dark-mode');
            }
        }
        
        // 初始设置
        updateDarkMode();
        
        // 监听系统主题变化
        prefersDark.addEventListener('change', updateDarkMode);
        
        log('黑暗模式支持已启用');
    }
    
    // 主初始化函数
    function initialize() {
        log(`Everything移动端适配器 v${CONFIG.version} 初始化中...`);
        
        // 加载配置
        loadConfig();
        
        // 添加标识
        document.documentElement.setAttribute('data-everything-mobile', 'enabled');
        
        // 添加样式
        addStyles();
        
        // 添加viewport
        addViewportMeta();
        
        // 添加黑暗模式支持
        addDarkModeClass();
        
        // 执行优化
        if (isMobileDevice()) {
            log('检测到移动设备，应用移动端优化');
            
            optimizeSearchForm();
            optimizeTable();
            optimizeVideoPlayback();
            optimizeImages();
            
            if (CONFIG.enableTouchGestures) {
                addContextMenu();
            }
            
            if (CONFIG.enableBackToTop) {
                addBackToTopButton();
            }
            
            if (CONFIG.enableOfflineSupport) {
                addNetworkStatusIndicator();
            }
            
            showNotification('Everything移动端优化已启用 ✅', 'success');
        } else {
            log('检测到桌面设备，应用基本优化');
            optimizeTable();
            addBackToTopButton();
            showNotification('Everything基本优化已启用', 'info');
        }
        
        // 添加Tampermonkey菜单
        addTampermonkeyMenu();
        
        log('Everything移动端适配器初始化完成');
    }
    
    // 启动脚本
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    } else {
        initialize();
    }
    
})();