# 🚀 Smart Civic Issue Reporter

A web-based civic issue reporting and management system that allows users to report, track, and manage real-world problems like potholes, garbage, and infrastructure issues.

---

## 🌟 Overview

This project provides a simple and user-friendly platform where citizens can report civic problems and track their status in a transparent way.

---

## ✨ Features

- Report civic issues with title, description, and location  
- View all reported issues in a clean dashboard  
- Track issue status (Pending, In Progress, Resolved)  
- Filter issues based on status  
- User profile with activity tracking  
- Contribution badge system  
- Language toggle (English / Hindi)  
- Responsive design for mobile and desktop  
- Clean and minimal white UI  

---

## 🧠 Tech Stack

- React (TypeScript)  
- HTML  
- CSS  
- Firebase (Firestore & Storage)  

---
## ⚙️ Setup Instructions

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/mrdhirajpathak/smart-civic-issue-reporte.git
cd smart-civic-issue-reporter
npm install
npm run dev
npm run build

```
# 🔥 **FIREBASE SETUP (SEPARATE SECTION)**

## 🔥 Firebase Setup

### 1️⃣ Create Firebase Project
- Go to Firebase Console  
- Create a new project  

---

### 2️⃣ Enable Services
- Enable Firestore Database  
- Enable Storage (optional)  

---

### 3️⃣ Add Firebase Config

Create a file:
```
src/services/firebase.ts
```
Add your Firebase configuration:

// Replace with your config
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_BUCKET",
  messagingSenderId: "YOUR_ID",
  appId: "YOUR_APP_ID"
};
