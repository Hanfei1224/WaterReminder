# 喝一杯水 (WaterReminder)

<p align="center">
  <img src="build/icon.png" width="96" height="96" alt="WaterReminder Logo" />
</p>

<p align="center">
  <strong>一款轻量优雅、原生亚克力磨砂质感的桌面定时喝水提醒工具</strong>
</p>

<p align="center">
  <a href="https://github.com/Hanfei1224/WaterReminder/releases"><img src="https://img.shields.io/github/v/release/Hanfei1224/WaterReminder?color=0284c7&style=flat-square" alt="Release" /></a>
  <a href="https://github.com/Hanfei1224/WaterReminder/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-emerald?style=flat-square" alt="License" /></a>
  <a href="https://github.com/Hanfei1224/WaterReminder"><img src="https://img.shields.io/badge/platform-Windows-blue?style=flat-square" alt="Platform" /></a>
</p>

---

## ✨ 核心特性

- 🎨 **通透亚克力美学**：基于 Electron + Tailwind CSS 打造的无边框透明半透明毛玻璃拟物界面，全区域无缝拖拽。
- ⏱️ **智能喝水倒计时**：支持 1~120 分钟自由滑动/直接输入调节，支持“无限制循环”与“指定轮数”模式。
- 💧 **沉浸式全屏提醒**：时间一到自动弹出柔和优雅的呼吸感全屏遮罩，站起身活动肩膀，喝水打卡或一键稍后。
- 📅 **饮水打卡日历**：按月份自动归档有喝水记录的历史数据，达标标记与悬浮气泡即时回溯饮水足迹。
- 📦 **系统托盘驻留**：最小化至托盘无感运行，无缝唤醒无闪烁。

---

## 📥 下载安装

前往 [Releases 页面](https://github.com/Hanfei1224/WaterReminder/releases) 下载最新版本的安装包：

- **Windows 安装包**：`WaterReminder 1.0.0-setup.exe`

---

## 🛠️ 本地开发与构建

### 1. 克隆仓库

```bash
git clone https://github.com/Hanfei1224/WaterReminder.git
cd WaterReminder
```

### 2. 安装依赖

```bash
npm install
```

### 3. 本地启动调试

```bash
npm run dev
```

### 4. 打包 Windows 安装程序

```bash
npm run build:installer
```
打包输出路径位于 `release/` 目录下。

---

## 📄 开源许可

本项目基于 [MIT License](LICENSE) 协议开源。
