# Atelier — Mobile App

> Gérez vos chantiers et vos devis en toute simplicité.

A full-stack mobile application for professionals to manage appointments, built with **Expo React Native** (mobile) and **Express.js + MongoDB** (backend).

---

## 📁 Repository Structure

```
/
├── mobile/    # Expo React Native app
└── backend/   # Express.js REST API
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18
- MongoDB (local or Atlas)
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (for testing)

---

## 🖥 Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Fill in your .env values
npm run dev
```

### Backend `.env` variables

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 3000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for JWT signing |
| `JWT_EXPIRES_IN` | Token expiry (default: 7d) |
| `RESEND_API_KEY` | Resend API key for sending emails |
| `RESEND_SENDER_EMAIL` | Verified sender email on Resend |
| `APP_URL` | Deep link base URL for password reset |
| `FIREBASE_PROJECT_ID` | Firebase project ID |
| `FIREBASE_CLIENT_EMAIL` | Firebase service account email |
| `FIREBASE_PRIVATE_KEY` | Firebase service account private key |

### API Endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Register new user | ✅ |
| POST | `/api/auth/verify-otp` | Verify email OTP | ✅ |
| POST | `/api/auth/resend-otp` | Resend OTP | ✅ |
| POST | `/api/auth/login` | Email/password login | ✅ |
| POST | `/api/auth/social-login` | Firebase social login | ✅ |
| POST | `/api/auth/forgot-password` | Request password reset | ✅ |
| POST | `/api/auth/reset-password` | Reset password with token | ✅ |
| POST | `/api/auth/accept-terms` | Accept terms of service | ✅ |
| GET | `/api/users/me` | Get current user | ✅ |
| PATCH | `/api/users/me` | Update current user | ✅ |
| GET | `/api/appointments` | List appointments | ✅ |
| POST | `/api/appointments` | Create appointment | ✅ |
| GET | `/api/appointments/:id` | Get single appointment | ✅ |
| PATCH | `/api/appointments/:id/confirm` | Confirm appointment | ✅ |
| PATCH | `/api/appointments/:id/cancel` | Cancel appointment | ✅ |
| GET | `/api/appointments/available-slots?date=YYYY-MM-DD` | Get available slots | ✅ |

---

## 📱 Mobile Setup

```bash
cd mobile
npm install
cp .env.example .env
# Fill in your API URL
npx expo start
```

Scan the QR code with Expo Go on your phone.

### Mobile `.env` variables

| Variable | Description |
|---|---|
| `EXPO_PUBLIC_API_URL` | Backend API base URL |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Google OAuth client ID from Firebase |

---

## 🔥 Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable **Authentication** → Sign-in methods → Google (and optionally Apple)
4. For the backend: Go to **Project Settings → Service Accounts** → Generate new private key → download JSON
5. Copy `project_id`, `client_email`, `private_key` to backend `.env`
6. For the mobile: copy the **Web Client ID** from Firebase Google sign-in settings

---

## 🧱 Tech Stack

### Mobile
- **Expo** (React Native)
- **React Navigation** (Stack + Bottom Tabs)
- **AsyncStorage** (token persistence)
- **React Native Safe Area Context**
- **Google Sign-In** via Firebase

### Backend
- **Express.js**
- **MongoDB + Mongoose**
- **JWT** (authentication)
- **Resend** (OTP & transactional emails)
- **Firebase Admin SDK** (social auth verification)
- **express-validator** (input validation)
- **bcryptjs** (password hashing)
- **helmet + cors** (security)

---

## 📲 Screens

| Screen | Description |
|---|---|
| Login | Email/password + Google/Apple SSO |
| Register (Step 1 - Identité) | Professional profile form |
| Register (Step 2 - Accès) | OTP email verification |
| Register (Step 3 - CGU) | Terms of service acceptance |
| Welcome | Onboarding with quick-start guide |
| Forgot Password | Send reset link to email |
| Reset Password | Set new password with requirements |
| Appointments (List) | List view of all appointments |
| Appointments (Calendar) | Calendar view with appointment dots |
| Choose Date | Date picker for new appointment |
| Choose Slot | Time slot picker |
| Client Info | Client details form |

---

## 🔐 Security

- All passwords hashed with bcrypt (12 rounds)
- JWT tokens with configurable expiry
- OTP codes expire after 15 minutes
- Password reset links expire after 1 hour
- Input validation on all routes
- Protected routes require valid JWT
- Email enumeration protection on forgot-password

---

## 📧 Email Service (Resend)

OTP verification and password reset emails are sent via the [Resend](https://resend.com) API.

- Sender: `send@aserrar.dev`
- OTP validity: **15 minutes**
- Password reset link validity: **1 hour**

---

## ⚙️ Real Credentials Setup

Both `.env` files are included in the zip with **real credentials** already filled in. Here's what each one does:

### Backend `.env` — ready to run
```
PORT=4000
MONGODB_URI=mongodb+srv://admin:admin@cluster0.elqc5.mongodb.net/...
RESEND_API_KEY=re_dKa9bz8g_...         ← live Resend key
RESEND_SENDER_EMAIL=abdelhamidjaafar3@gmail.com
FIREBASE_PROJECT_ID=hits-3cdac
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-6rejh@hits-3cdac.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="..."              ← live Firebase Admin key
```

### Mobile `.env` — ready to run
```
EXPO_PUBLIC_API_URL=http://localhost:4000/api
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=623125555410-ki41v5...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=hits-3cdac
...
```

### Running on a Physical Device
Change `EXPO_PUBLIC_API_URL` in `mobile/.env` from `localhost` to your machine's LAN IP:
```
EXPO_PUBLIC_API_URL=http://192.168.x.x:4000/api
```

### Google Sign-In on Native Builds (EAS / bare workflow)
1. Download `GoogleService-Info.plist` (iOS) and `google-services.json` (Android) from Firebase Console
2. Place them in `mobile/` root
3. Add iOS/Android OAuth client IDs to `mobile/.env`:
   ```
   EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=...
   EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=...
   ```
