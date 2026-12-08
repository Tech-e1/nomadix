# Nomadix

> A modern mock location dashboard for Android — spoof your GPS location, schedule automatic changes, and simulate movement patterns with a beautiful web-based interface wrapped in Capacitor.

<p align="center">
  <img src="https://img.shields.io/badge/React-TypeScript-blue?style=for-the-badge&logo=react" />
  <img src="https://img.shields.io/badge/Capacitor-Android-4E9EFF?style=for-the-badge&logo=capacitor" />
  <img src="https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwindcss" />
  <img src="https://img.shields.io/badge/shadcn/ui-000000?style=for-the-badge" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" />
</p>

---

## 📱 Overview

**Nomadix** lets you take control of your device's location. Whether you're testing location-based apps, protecting your privacy, or simulating movement from anywhere in the world, Nomadix provides a complete toolkit for mock location management.

Unlike basic mock location apps that only let you set a single static coordinate, Nomadix offers scheduled location changes, movement simulation, device verification, interactive mapping, and full configuration import/export.

---

## ✨ Features

- **📍 Set Mock Location** — Spoof your GPS to any coordinates or location name worldwide
- **🗺️ Interactive Map** — Visualize your mock location on a map
- **⏰ Scheduled Changes** — Automatically rotate your location on a schedule (15s, 15min, 30min, 1hr, 1day)
- **🚶 Movement Simulation** — Choose walking, driving, or stationary movement patterns
- **🔐 Device Verification** — Splash screen verifies location services, mock app selection, and permissions before launch
- **📜 Location Logs** — Complete history of every mock location applied with timestamps
- **⚙️ Config Import/Export** — Save and share mock location configurations as JSON files
- **🎨 Modern UI** — shadcn/ui components with Tailwind CSS, dark-themed interface

---

## 🚀 Getting Started

### Prerequisites

- **Android device** (API 23 / Android 6.0 or higher)
- **Developer Options** enabled on your device
- **Node.js** and **npm** installed
- **Android Studio** (for building the native Android app)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/nomadix.git
   cd nomadix
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Sync Capacitor with Android**
   ```bash
   npx cap sync android
   ```

4. **Open in Android Studio**
   ```bash
   npx cap open android
   ```

5. **Build and run** on your Android device or emulator

---

## 📋 Device Setup

Before using Nomadix, configure your Android device:

1. **Enable Developer Options**
   - Go to **Settings → About Phone**
   - Tap **Build Number** 7 times

2. **Enable Location Services**
   - Go to **Settings → Location** → Turn on

3. **Set Nomadix as Mock Location App**
   - Go to **Settings → Developer Options**
   - Select **Select mock location app**
   - Choose **Nomadix**

4. **Grant Location Permission**
   - Go to **Settings → Apps → Nomadix → Permissions**
   - Allow **Location** access

---

## 🎯 How to Use

1. **Launch the app** — The Device Verification splash screen will check your setup
2. **Verify device requirements** — Tap "Verify Device Setup" (or "Proceed Anyway" if checks don't pass)
3. **Set your location** — Choose a preset, enter coordinates, or search by place name
4. **Configure schedule** — Pick how often the location should change and movement type
5. **Start obfuscation** — Tap "Start Obfuscation" to begin spoofing your location

---

## 📁 Project Structure

```
nomadix/
├── android/                 # Native Android project (Capacitor)
├── src/
│   ├── App.tsx              # App entry point with routing
│   ├── main.tsx             # React entry point
│   ├── pages/
│   │   ├── Index.tsx        # Main dashboard
│   │   ├── DeviceVerification.tsx  # Splash screen / device checks
│   │   ├── LocationObfuscation.tsx # Location, schedule, logs, settings tabs
│   │   └── NotFound.tsx     # 404 page
│   ├── components/
│   │   ├── ui/              # shadcn/ui components
│   │   ├── Map.tsx          # Map visualization
│   │   ├── LocationSelector.tsx    # Location picker
│   │   └── NomadixLogo.tsx         # App logo
│   ├── plugins/
│   │   └── mock-location-provider.ts  # Capacitor plugin bridge
│   ├── hooks/
│   ├── lib/
│   └── utils/
├── android/app/src/main/java/com/teche/nomadix/
│   └── MockLocationProviderPlugin.java  # Native Android mock location plugin
└── README.md
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18 + TypeScript |
| **Styling** | Tailwind CSS |
| **UI Components** | shadcn/ui (Radix UI) |
| **Routing** | React Router DOM |
| **Mobile Wrapper** | Capacitor |
| **Icons** | Lucide React |
| **Native** | Android Java (LocationManager test providers) |
| **Build Tool** | Vite |

---

## 📸 Screenshots

<!-- Add screenshots here -->
- Device Verification Splash Screen
- Location Tab with Map
- Schedule Tab
- Location Logs
- Settings Tab

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## ⚠️ Disclaimer

Nomadix is intended for legitimate purposes such as app testing, privacy protection, and development. Users are responsible for complying with applicable laws and terms of service of location-based applications. The authors are not responsible for misuse of this application.

---

<p align="center">
  Built with ❤️ using React, Capacitor, and shadcn/ui
</p>
