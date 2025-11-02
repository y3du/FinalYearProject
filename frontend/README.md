# Frontend - Verifiable Credentials System

## Overview
Modern React-based frontend for the Blockchain Verifiable Credentials System with a beautiful UI built using Vite, React, TailwindCSS, and Lucide icons.

## Tech Stack
- **React 18**: UI framework
- **Vite**: Build tool and dev server
- **TailwindCSS**: Utility-first CSS framework
- **Lucide React**: Modern icon library
- **Axios**: HTTP client for API calls

## Features
- 🎨 Modern, responsive UI design
- 🔐 Setup blockchain issuers
- 📝 Issue verifiable credentials
- ✅ Verify credentials with selective disclosure
- 🎯 Real-time feedback and error handling

## Prerequisites
- Node.js 16+ and npm
- Backend server running on port 5001

## Setup & Run

1. **Install dependencies**:
```bash
npm install
```

2. **Start development server**:
```bash
npm run dev
```

Frontend will start on `http://localhost:3000`

3. **Build for production**:
```bash
npm run build
```

## Project Structure
```
frontend/
├── src/
│   ├── components/
│   │   ├── SetupIssuer.jsx      # Issuer registration component
│   │   ├── IssueCredential.jsx  # Credential issuance component
│   │   └── VerifyProof.jsx      # Verification component
│   ├── App.jsx                  # Main app component
│   ├── main.jsx                 # Entry point
│   └── index.css                # Global styles
├── index.html
├── vite.config.js               # Vite configuration
├── tailwind.config.js           # TailwindCSS configuration
└── package.json

```

## API Integration
The frontend communicates with the backend via proxy configuration in `vite.config.js`:
- All `/api/*` requests are proxied to `http://127.0.0.1:5001`

## Usage Flow
1. **Setup Issuer**: Create and register a new issuer on the blockchain
2. **Issue Credential**: Fill in patient details and issue a vaccination credential
3. **Verify Proof**: Select attributes to reveal and verify the credential

## Notes
- Make sure the backend server is running before starting the frontend
- The app uses modern ES6+ features and requires a recent browser
