# AgroLink - Smart Farming Platform

A comprehensive React-based platform connecting farmers directly with buyers, featuring AI-powered crop advisory, weather alerts, marketplace, and complete agricultural management system.

## Features

### Pages
- **Landing Page**: Comprehensive showcase of all platform features with About Us and Contact sections
- **Sign Up**: Role-based registration for Farmers and Buyers
- **Login**: Secure login with role selection
- **Forgot Password**: Password reset functionality with email verification

### Platform Features Showcased
- 🧑‍🌾 **User Module**: Role-based authentication with KYC and multilingual support
- 🛒 **Marketplace**: Direct farmer-to-buyer marketplace with real-time bidding
- 💬 **Chat & Negotiation**: Real-time messaging with auto-translation
- 🌦️ **Weather Alerts**: Localized forecasts and AI-based planting suggestions
- 🌱 **Crop Advisory**: AI disease detection and smart irrigation tips
- 📈 **Live Market Rates**: Real-time mandi prices and predictive analytics
- 🧾 **Digital Payments**: Secure payment gateway with invoice generation
- 📚 **Agri-Education**: Videos, articles, and certification programs
- 📍 **Geo-Notifications**: Location-based alerts and SMS fallback
- 🧪 **Soil Health**: AI crop recommendations based on soil parameters
- 💡 **Government Schemes**: Latest schemes and eligibility checker
- 💬 **Community Forum**: Agri StackOverflow for farmers
- 🛍️ **Input Marketplace**: Buy seeds and fertilizers from verified vendors
- 📅 **Smart Calendar**: Customizable reminders with Google sync
- 🧑‍💼 **Admin Panel**: Complete management and analytics dashboard

### UI/UX Features
- Clean, modern interface with TailwindCSS
- Fully responsive design for all devices
- Smooth animations and transitions
- Role selection with visual indicators
- Form validation with real-time error messages
- Icons from Lucide React
- Contact form with validation
- Social media integration

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to the local development URL (typically `http://localhost:5173`)

## Build for Production

```bash
npm run build
```

## Project Structure

```
AGROLINK-!/
├── src/
│   ├── components/
│   │   ├── LandingPage.jsx      # Main landing page
│   │   ├── SignUp.jsx           # Signup component
│   │   ├── Login.jsx            # Login component
│   │   └── ForgotPassword.jsx   # Password reset component
│   ├── App.jsx                  # Root component with navigation
│   ├── main.jsx                 # Entry point
│   └── index.css                # Global styles
├── index.html                   # HTML template
├── package.json                 # Dependencies
├── vite.config.js               # Vite configuration
├── tailwind.config.js           # TailwindCSS configuration
└── postcss.config.js            # PostCSS configuration
```

## Page Navigation

The application supports seamless navigation between pages:
- From **Sign Up** → **Login** (via "Already have an account?" link)
- From **Login** → **Sign Up** (via "Don't have an account?" link)
- From **Login** → **Forgot Password** (via "Forgot Password?" link)
- From **Forgot Password** → **Login** (via back button or links)

## Form Fields

### Sign Up - Farmer
- Name (required)
- Email (required, validated)
- Phone Number (required, 10 digits)
- Location (required)
- Password (required, min 6 characters)
- Confirm Password (required, must match)
- Land Area in Acres (required, numeric)

### Sign Up - Buyer
- Name (required)
- Email (required, validated)
- Phone Number (required, 10 digits)
- Location (required)
- Password (required, min 6 characters)
- Confirm Password (required, must match)

### Login (Both Roles)
- Role selection (Farmer/Buyer, required)
- Email (required, validated)
- Password (required, min 6 characters)

### Forgot Password
- Email (required, validated)
- Sends reset instructions to the provided email
- Success confirmation with resend option

## Technologies Used

- **React 18**: Frontend framework
- **Vite**: Build tool and dev server
- **TailwindCSS**: Utility-first CSS framework
- **Lucide React**: Icon library
- **PostCSS & Autoprefixer**: CSS processing
