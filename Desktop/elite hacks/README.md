# 🌾 KrishiSaathi: The Autonomous Agricultural Ecosystem

![KrishiSaathi Banner](https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=1200&auto=format&fit=crop)

> **"Equipping the Indian Farmer with 21st Century Deep Tech."**

KrishiSaathi is an advanced, offline-capable Progressive Web Application (PWA) built to solve the modern agricultural crisis. We move away from simple WhatsApp groups and fragmented tools to provide farmers with an integrated, intelligent ecosystem consisting of Visual AI Diagnostics, Gamified Community Sourcing, Realtime Market Analytics, and Transparent Logistics.

---

## 🚀 God-Tier Features (The "Unfair Advantage")

*   **100% Offline PWA**: Built with `next-pwa`. If a farmer loses their internet connection in the field, KrishiSaathi seamlessly serves the entire cached application, ensuring vital data is never out of reach.
*   **AI Disease Scanner (Llama 3.2 Vision)**: Powered by Groq's high-speed inference LPUs, farmers can upload a photo of a sick plant and our vision model will diagnose the exact fungal strain, severity, and output localized chemical treatment dosages in **under 2 seconds**.
*   **Live Voice Dictation (Accessibility)**: Integrated Native Browser Speech-to-Text. Farmers struggling to type can simply tap the Microphone 🎙️ on the Community Forum and speak their questions directly into the platform.
*   **Multilingual Auto-Translation Engine**: Using a dedicated Groq text model, any English Q&A string can be instantly translated into Hindi via the click of the `A/अ` button, eradicating the language barrier.
*   **Dynamic Profit Calculator**: Utilizing `Recharts`, farmers input their crop size and costs to generate a dynamic Pie Chart projecting Net Profit correlated exactly to real-time Mandi market rates.
*   **Interactive Analytics (Recharts)**: Static prices are useless. We provide interactive 30-day historical line charts plotting market volatility directly against the Government Minimum Support Price (MSP).
*   **Logistics State-Machine**: Integrated global `LocalStorage` Provider to simulate a complete Uber-style shipment request lifecycle, generating dynamic trucking quotes from verified providers.
*   **Gamified Trust Architecture**: Farmers earn Trust Points for interacting with the community. Breaking 50 points dynamically unlocks an "Expert Contributor" badge globally across the platform.

---

## 🛠️ Tech Stack & Architecture

*   **Frontend Ecosystem**: Next.js 14 (App Router), React 18
*   **Styling**: Vanilla CSS Modules (Zero-dependency, hyper-optimized)
*   **Data Visualization**: Recharts
*   **State Management**: React Context API (`FarmerContext`, `DataContext`)
*   **Persistence**: Browser `localStorage` (acting as a zero-latency dynamic DB for the prototype)
*   **Offline Support**: `next-pwa` (Service Workers)
*   **Artificial Intelligence**: 
    *   Groq API (Inference Engine)
    *   `llama-3.2-11b-vision-preview` (Image Analysis)
    *   `llama3-8b-8192` (Translation & Fallback)
*   **Third-Party Integrations**: OpenWeatherMap Proxy (`wttr.in`), Webkit Speech API

---

## 💻 Running the Ecosystem Locally

### 1. Requirements
*   Node.js v18.0.0 or higher
*   A free Groq Cloud API Key (`gsk_...`)

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/your-username/krishisaathi.git

# Enter the directory
cd krishisaathi

# Install all dependencies
npm install
```

### 3. Environment Configuration
Create a `.env.local` file in the root directory and add your Groq key:
```env
GROQ_API_KEY=gsk_your_actual_api_key_here
```

### 4. Initialization
To run the standard development server:
```bash
npm run dev
```

**⚠️ Note for Judges - Testing offline PWA mode:**
To test the offline Service Workers, you *must* generate a production build.
```bash
npm run build
npm run start
```
*Open `http://localhost:3000`, disconnect your WiFi, and watch it still work!*

---

## 🎨 Design Philosophy
*"Agricultural software shouldn't look like an Excel spreadsheet from 2004."* 
KrishiSaathi employs a premium, glass-morphic UI, responsive fluid typography, and micro-animations to create an interface that is beautiful, trustworthy, and instantly intuitive to use in harsh lighting conditions.

---
*Built with ❤️ for the Hackathon.*
