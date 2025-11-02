# Backend - Blockchain Verifiable Credentials System

## Overview
Flask-based backend for issuing and verifying blockchain-backed verifiable credentials.

## Tech Stack
- **Flask**: Web framework
- **Web3.py**: Ethereum blockchain interaction
- **Ganache**: Local blockchain for development
- **Solidity**: Smart contract (IssuerRegistry.sol)

## Prerequisites
- Python 3.12+
- Ganache running on port 7545

## Setup & Run

1. **Install dependencies**:
```bash
pip install -r requirements.txt
```

2. **Start Ganache** on port 7545

3. **Update private key** in `app.py` line 22 with your Ganache account private key

4. **Run the server**:
```bash
python app.py
```

Server will start on `http://127.0.0.1:5001`

## API Endpoints

### GET /
Returns the deployed smart contract address

### POST /setup-issuer
Creates and registers a new issuer on the blockchain
- **Response**: `{ issuer_address, transactionHash, status, message }`

### POST /issue-credential
Issues a verifiable credential
- **Body**: `{ issuer_address, credential_data: { patient_name, vaccine_type } }`
- **Response**: `{ credential, status, message }`

### POST /verify-proof
Verifies a credential with on-chain trust and cryptographic signature
- **Body**: `{ issuer_address, attributes_to_reveal: [...] }`
- **Response**: `{ proof, status, message }`

## Testing
Run comprehensive tests:
```bash
python comprehensive_test.py
```

## Important Notes
⚠️ **DO NOT modify backend functionality** - Frontend depends on current API structure
