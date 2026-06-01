# 🚗 LotManager

[![React Native](https://img.shields.io/badge/React_Native-0.81.5-blue?style=flat-square&logo=react&logoColor=white)](https://reactnative.dev)
[![Expo](https://img.shields.io/badge/Expo-^54.0.33-black?style=flat-square&logo=expo&logoColor=white)](https://expo.dev)
[![SQLite](https://img.shields.io/badge/SQLite-Offline_First-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://sqlite.org)
[![Security](https://img.shields.io/badge/Security-Biometrics_%26_PIN-success?style=flat-square&logo=faceid&logoColor=white)]()
[![Platform](https://img.shields.io/badge/Platform-Android-green?style=flat-square&logo=android&logoColor=white)]()
[![Google Play](https://img.shields.io/badge/Google_Play-Beta_Testing-00c6ff?style=flat-square&logo=googleplay&logoColor=white)](https://play.google.com/store/apps/details?id=com.purelyn.lotmanager)

LotManager is a **premium, fully offline-first** React Native mobile application built on Expo to manage car dealership inventory, lot transactions, and financial analytics. Designed with a gorgeous glassmorphic UI, responsive layouts, and highly customizable schemas, it enables car dealers to operate completely on-device without any cloud dependency, REST/GraphQL APIs, or network requests.

> [!NOTE]
> **Google Play Store Status:** The application is currently in the active **Testing Phase** as **LotManager: Car Inventory** (Package Name: `com.purelyn.lotmanager`).

---

## 🌟 Key Features

*   **🔒 Secure Auth Gate:** Integrated PIN auth setup, secure password recovery question, and local biometric lock (FaceID/Fingerprint support) using platform keychain integration.
*   **📂 Comprehensive Inventory:** Detailed vehicle tracking containing license plates, year, purchase price, ownership details, loan status, status, custom EAV fields, and image attachments.
*   **🔄 Core Transactions:** Live workflows for selling, restocking, and trading-in/exchanging cars.
*   **📊 Profit & Analytics Dashboard:** High-fidelity financial charts and tables detailing revenue, investment, and return-on-investment (ROI) over time.
*   **🎨 Dynamic Styles & Glassmorphism:** Adaptive styling, rich dark/light mode toggle with 30+ color tokens, and a premium glassmorphic bottom navigation bar.
*   **📐 Layout Engine:** Supports full, compact, and grid-based responsive lists for viewing inventory.
*   **⚙️ Custom Schema Builder:** Dynamic schema builder allowing dealers to add custom fields (e.g. "Color", "Number of Owners") via the Entity-Attribute-Value (EAV) model.

---

## 🛠️ Tech Stack & Architecture

### Runtime & Core
*   **Runtime:** React Native (0.81.5)
*   **Framework:** Expo SDK (^54.0.33)
*   **Language:** JavaScript (ES2020+)
*   **UI Toolkit:** React Native Core + `@expo/vector-icons`

### Navigation & Storage
*   **Navigation Container:** `@react-navigation/native` & `native-stack`
*   **Bottom Tabs:** `@react-navigation/bottom-tabs`
*   **Database:** `expo-sqlite` (Synchronous offline relational engine)
*   **Key-Value Store:** `@react-native-async-storage/async-storage` for app layouts, settings, and fields configuration.
*   **Secure Secrets:** `expo-secure-store` for storing encrypted PIN credentials.

### Platform APIs
*   **Biometrics:** `expo-local-authentication`
*   **Media/Camera Picker:** `expo-image-picker`
*   **Visual Enhancements:** `expo-linear-gradient`

---

## 🏛️ Application Architecture

LotManager utilizes a **Flat Feature-Screen Architecture** designed around isolated screen views and shared contextual providers. All database CRUD queries are handled inline and synchronously.

```
App.js (Entry)
  └─ ThemeProvider (React Context)
       └─ SettingsProvider (React Context)
            └─ AppNavigator
                 ├─ initDB() on mount
                 └─ NavigationContainer
                      └─ Stack.Navigator
                           ├─ PinScreen (auth gate)
                           ├─ TabNavigator (MainTabs)
                           │    ├─ HomeScreen
                           │    ├─ CarListScreen
                           │    ├─ AddCarScreen
                           │    ├─ SoldCarsScreen
                           │    └─ MoreScreen
                           ├─ CarDetailScreen
                           ├─ ProfitBreakdownScreen
                           └─ SettingsScreen
```

### Database Schema (SQLite)

The local `cars.db` database is initialized immediately on app launch and contains two primary tables:

1.  **`cars`:** The core inventory registry.
    ```sql
    CREATE TABLE IF NOT EXISTS cars (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plate_number TEXT UNIQUE,
      model_name TEXT NOT NULL,
      year INTEGER NOT NULL,
      ownership TEXT,
      loan REAL,
      purchase_price REAL NOT NULL,
      sold_price REAL,
      image_uri TEXT,
      status TEXT DEFAULT 'IN',
      created_at TEXT,
      sold_at TEXT
    );
    ```
2.  **`car_custom_fields`:** Entity-Attribute-Value (EAV) pattern table mapping dynamic user-defined fields back to specific vehicles.
    ```sql
    CREATE TABLE IF NOT EXISTS car_custom_fields (
      car_id INTEGER,
      field_id TEXT,
      field_value TEXT,
      PRIMARY KEY (car_id, field_id),
      FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE
    );
    ```

---

## 📂 Directory Layout

```
car-inventory-full-project/
├── App.js                   # Main application entry point & context providers
├── app.json                 # Expo configuration & native permissions
├── eas.json                 # Expo Application Services build configurations
├── package.json             # Package scripts & project dependencies
├── assets/                  # Icons, splash screens, and image assets
└── src/
    ├── components/          # Reusable, atomic UI components (Badge, Button, Card, Skeleton...)
    ├── db/                  # SQLite connection & EAV mapper utilities
    ├── navigation/          # Premium glassmorphic Tab navigator
    ├── screens/             # Functional screen components (PIN, Home, Inventory, Profit...)
    ├── styles/              # Global & modular screen stylesheets
    └── utils/               # App context providers, hooks, and helpers
```

---

## ⚡ Quick Start

Follow these steps to run LotManager locally on your computer or an emulator:

### 1. Prerequisites
Ensure you have Node.js and the Expo Go app installed on your physical device, or an Android Emulator set up.

### 2. Installation
Clone the repository and install the dependencies:
```bash
npm install
```

### 3. Running Locally
Start the Expo development server:
```bash
npx expo start
```
*   Press **`a`** to launch on an Android Emulator.
*   Scan the QR code with your Expo Go app to run it on a physical device.

### 4. Build Setup (EAS)
LotManager compiles into pure native packages via EAS (Expo Application Services).
```bash
# Log in to your Expo account
npx expo login

# Initialize EAS project (if setting up fresh)
eas init

# Build preview APK for Android devices
eas build -p android --profile preview
```

---

## 📋 Code Conventions & Best Practices

*   **Offline Security (OWASP M4):** User inputs are sanitized via dedicated regex matches (`sanitizeString()`, `validatePrice()`) before being written to SQLite to protect against database errors.
*   **Theme Token Engine:** Dynamic, performance-optimized light/dark styles configured with 30+ color variables via the custom `ThemeContext` API.
*   **Layout Modes:** Persistent display preferences allowing the inventory list to morph instantly between Full, Compact, and Grid modes via the `LayoutToggle` hook.
*   **Synchronous SQLite API:** Leverages standard synchronous SQLite commands (`openDatabaseSync`, `runSync`, `getAllSync`) for seamless performance without async overhead.
*   **Numerical Customization:** Formatted using the Indian Numbering System (`k`, `Lakh`, `Crore`) to match standard regional preferences.
