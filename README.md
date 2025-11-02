<<<<<<< HEAD
<<<<<<< HEAD
# Blockchain Verifiable Credentials System

A full-stack application for issuing and verifying blockchain-backed verifiable credentials using Ethereum smart contracts.

## 🎯 Project Overview

This system allows trusted issuers to issue verifiable vaccination credentials that are:
- **Blockchain-verified**: Issuer trust is verified on-chain
- **Cryptographically signed**: Credentials are signed with private keys
- **Privacy-preserving**: Selective disclosure of attributes
- **Tamper-proof**: Any modification invalidates the signature

## 🏗️ Architecture

```
FinalYearProject/
├── backend/                 # Flask API + Smart Contracts
│   ├── app.py              # Main Flask application
│   ├── contracts/          # Solidity smart contracts
│   ├── requirements.txt    # Python dependencies
│   └── README.md
│
├── frontend/               # React Web Application
│   ├── src/
│   │   ├── components/    # React components
│   │   └── App.jsx        # Main app
│   ├── package.json       # Node dependencies
│   └── README.md
│
└── README.md              # This file
```

## 🚀 Quick Start

### Prerequisites
- Python 3.12+
- Node.js 16+
- Ganache (for local blockchain)

### 1. Start Ganache
- Open Ganache and start a workspace on port 7545
- Copy the private key from the first account

### 2. Setup Backend
```bash
cd backend
pip install -r requirements.txt
# Update DEPLOYER_PRIVATE_KEY in app.py with your Ganache private key
python app.py
```
Backend runs on: `http://127.0.0.1:5001`

### 3. Setup Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: `http://localhost:3000`

## 🔑 Key Features

### Backend
- ✅ Smart contract deployment (IssuerRegistry.sol)
- ✅ Issuer registration on blockchain
- ✅ Credential issuance with cryptographic signatures
- ✅ On-chain trust verification
- ✅ Signature verification
- ✅ RESTful API endpoints

### Frontend
- ✅ Modern, responsive UI with TailwindCSS
- ✅ Issuer setup interface
- ✅ Credential issuance form
- ✅ Verification with selective disclosure
- ✅ Real-time feedback and error handling

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get contract address |
| POST | `/setup-issuer` | Register new issuer |
| POST | `/issue-credential` | Issue a credential |
| POST | `/verify-proof` | Verify a credential |

## 🔐 Security Features

1. **On-chain Trust**: Only registered issuers can issue valid credentials
2. **Cryptographic Signatures**: ECDSA signatures prevent tampering
3. **Selective Disclosure**: Users control which attributes to reveal
4. **Blockchain Immutability**: Issuer registry is tamper-proof

## 🧪 Testing

### Backend Tests
```bash
cd backend
python comprehensive_test.py
```

### Manual Testing
Use the frontend UI or tools like Postman to test API endpoints.

## 📚 Technology Stack

**Backend:**
- Flask (Web framework)
- Web3.py (Blockchain interaction)
- Solidity (Smart contracts)
- Ganache (Local blockchain)

**Frontend:**
- React 18 (UI framework)
- Vite (Build tool)
- TailwindCSS (Styling)
- Axios (HTTP client)
- Lucide React (Icons)

## 📝 Workflow

1. **Setup Issuer**: Create and register issuer on blockchain
2. **Issue Credential**: Issuer signs and issues vaccination credential
3. **Store Credential**: Credential stored in holder's wallet (in-memory)
4. **Verify Proof**: Verifier checks on-chain trust + signature validity
5. **Selective Disclosure**: Only requested attributes are revealed

## ⚠️ Important Notes

- This is a development/academic project
- Uses local Ganache blockchain (not production-ready)
- Private keys are stored in code (NOT for production use)
- In-memory storage (credentials lost on restart)

## 🎓 Final Year Project

This project demonstrates:
- Blockchain integration with web applications
- Verifiable credentials and digital identity
- Cryptographic signature schemes
- Privacy-preserving technologies
- Full-stack development skills

## 📄 License

Academic/Educational Use

---

**Developed as a Final Year Project**
=======
# Final-Year-Project
>>>>>>> ef40ec4e09a9128c69ac73e63a6d5ee01dff756c
=======
# Final-Year-Project
>>>>>>> d58e1ed22c4dd6805a86d16dbdeb3502859dcf71
