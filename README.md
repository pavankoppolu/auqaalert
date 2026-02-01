# Aura Alert 🌍🔥

**Aura Alert** is a beautiful, hyper-local risk assessment application that helps you stay safe from extreme heat and poor air quality. Built with **React Native (Expo)** and **TypeScript**, it runs seamlessly on Android, iOS, and the Web.

## 🚀 Features

*   **📍 Hyper-Local Accuracy**: Automatically detects your city to provide relevant data.
*   **🔍 Global Search**: Search for any city worldwide to check conditions for friends and family.
*   **🌡️ Heat Index Analysis**: Calculates the "Real Feel" temperature and warns of heatstroke risks.
*   **💨 Air Quality (AQI) Insights**: Real-time pollution tracking with health advice.
*   **💡 Smart Suggestions**:
    *   Get **3 actionable tips** customized to the current risk level.
    *   Expandable cards for a clean UI that reveals details on demand.
*   **📱 Cross-Platform**: Optimized for Mobile (Android/iOS) and Responsive Web.
*   **🌑 Dark Mode**: Premium dark-themed UI for comfortable viewing.

## 🛠️ Tech Stack

*   **Framework**: [Expo](https://expo.dev) (React Native)
*   **Language**: TypeScript
*   **Routing**: Expo Router (File-based routing)
*   **UI Library**: React Native Paper
*   **Data Source**: OpenWeatherMap API (OneCall 3.0, Pollution, Geocoding)
*   **State**: React Hooks + AsyncStorage (for caching)

## 🏃‍♂️ Running Locally

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/pavankoppolu/auqaalert.git
    cd auraalert
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Setup Environment**:
    *   The project uses a client-side API Key configuration.
    *   Create a `.env` file (optional, or use the default provided in code for testing).
    *   *Note: For production, ensure your OpenWeatherMap key has HTTP Referrer restrictions enabled.*

4.  **Start the app**:
    ```bash
    npx expo start
    ```
    *   Press `a` for Android Emulator.
    *   Press `w` for Web Browser.

## ☁️ Deployment (Vercel)

This project is configured for easy deployment on Vercel.

1.  Push your code to GitHub (Done!).
2.  Go to [Vercel Dashboard](https://vercel.com/new).
3.  **Import** the `auqaalert` repository.
4.  **Framework Preset**: Select **Other** (or let it auto-detect Expo).
5.  **Build Command**: `npx expo export -p web`
6.  **Output Directory**: `dist`
7.  Click **Deploy**.

## 🔒 Security

*   **API Key**: The app currently uses a client-side key strategy suitable for MVPs.
*   **Protection**: Please log in to your OpenWeatherMap console and restrict your API specific Key to your App Bundle ID or Web Domain to prevent unauthorized usage.

---
*Built with ❤️ by Pavan & Deepmind Agent*
