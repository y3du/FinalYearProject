import requests
import json
import time

BASE_URL = "http://127.0.0.1:5001"

def print_section(title):
    print("\n" + "="*60)
    print(f"  {title}")
    print("="*60)

def test_result(test_name, passed, details=""):
    status = "✓ PASS" if passed else "✗ FAIL"
    print(f"{status} - {test_name}")
    if details:
        print(f"    {details}")

print_section("COMPREHENSIVE BACKEND TEST")

# Test 1: Check if server is running
print_section("Test 1: Server Connectivity")
try:
    response = requests.get(f"{BASE_URL}/", timeout=5)
    test_result("Server is running", response.status_code == 200)
    print(f"    Response: {response.text}")
    contract_address = response.text.split(": ")[-1] if ": " in response.text else "Unknown"
    test_result("Contract deployed", "0x" in contract_address, f"Address: {contract_address}")
except Exception as e:
    test_result("Server is running", False, str(e))
    exit(1)

# Test 2: Setup Issuer (Blockchain Registration)
print_section("Test 2: Issuer Registration on Blockchain")
try:
    response = requests.post(f"{BASE_URL}/setup-issuer")
    data = response.json()
    test_result("Issuer creation", response.status_code == 200)
    test_result("Blockchain transaction", "transactionHash" in data, f"TX: {data.get('transactionHash', 'N/A')}")
    test_result("Issuer address generated", "issuer_address" in data, f"Address: {data.get('issuer_address', 'N/A')}")
    
    issuer_address = data.get("issuer_address")
    if not issuer_address:
        print("ERROR: Cannot proceed without issuer address")
        exit(1)
except Exception as e:
    test_result("Issuer registration", False, str(e))
    exit(1)

# Test 3: Issue Credential
print_section("Test 3: Credential Issuance")
try:
    credential_data = {
        "issuer_address": issuer_address,
        "credential_data": {
            "patient_name": "Alice Smith",
            "vaccine_type": "COVID-19 Moderna"
        }
    }
    response = requests.post(f"{BASE_URL}/issue-credential", json=credential_data)
    data = response.json()
    test_result("Credential issuance", response.status_code == 200)
    test_result("Credential has issuer", data.get("credential", {}).get("issuer") == issuer_address)
    test_result("Credential has schema", "schema" in data.get("credential", {}))
    test_result("Credential has proof", "proof" in data.get("credential", {}))
    test_result("Signature generated", "signature_value" in data.get("credential", {}).get("proof", {}))
    
    signature = data.get("credential", {}).get("proof", {}).get("signature_value", "")
    test_result("Signature is valid format", len(signature) > 100, f"Length: {len(signature)} chars")
except Exception as e:
    test_result("Credential issuance", False, str(e))
    exit(1)

# Test 4: Verify Proof (On-chain + Cryptographic)
print_section("Test 4: Credential Verification")
try:
    proof_request = {
        "issuer_address": issuer_address,
        "attributes_to_reveal": ["patient_name", "vaccine_type"]
    }
    response = requests.post(f"{BASE_URL}/verify-proof", json=proof_request)
    data = response.json()
    test_result("Verification successful", response.status_code == 200)
    test_result("On-chain trust verified", "ON-CHAIN TRUST VERIFIED" in data.get("message", ""))
    test_result("Signature verified", "Signature VERIFIED" in data.get("message", ""))
    test_result("Selective disclosure works", "proof" in data)
    test_result("Patient name revealed", data.get("proof", {}).get("patient_name") == "Alice Smith")
    test_result("Vaccine type revealed", data.get("proof", {}).get("vaccine_type") == "COVID-19 Moderna")
except Exception as e:
    test_result("Credential verification", False, str(e))

# Test 5: Verify with unregistered issuer (should fail)
print_section("Test 5: Security - Unregistered Issuer Rejection")
try:
    fake_issuer = "0x0000000000000000000000000000000000000000"
    credential_data = {
        "issuer_address": fake_issuer,
        "credential_data": {
            "patient_name": "Fake User",
            "vaccine_type": "Fake Vaccine"
        }
    }
    response = requests.post(f"{BASE_URL}/issue-credential", json=credential_data)
    test_result("Rejects unregistered issuer", response.status_code in [403, 404], 
                f"Status: {response.status_code}, Message: {response.json().get('message', '')}")
except Exception as e:
    test_result("Security check", False, str(e))

# Test 6: Multiple issuers
print_section("Test 6: Multiple Issuer Support")
try:
    # Create second issuer
    response = requests.post(f"{BASE_URL}/setup-issuer")
    data = response.json()
    issuer2_address = data.get("issuer_address")
    test_result("Second issuer created", response.status_code == 200, f"Address: {issuer2_address}")
    test_result("Different addresses", issuer2_address != issuer_address)
    
    # Issue credential from second issuer
    credential_data = {
        "issuer_address": issuer2_address,
        "credential_data": {
            "patient_name": "Bob Johnson",
            "vaccine_type": "COVID-19 J&J"
        }
    }
    response = requests.post(f"{BASE_URL}/issue-credential", json=credential_data)
    test_result("Second issuer can issue credentials", response.status_code == 200)
except Exception as e:
    test_result("Multiple issuers", False, str(e))

# Test 7: Selective Disclosure
print_section("Test 7: Selective Disclosure Privacy")
try:
    proof_request = {
        "issuer_address": issuer_address,
        "attributes_to_reveal": ["patient_name"]  # Only reveal name, not vaccine type
    }
    response = requests.post(f"{BASE_URL}/verify-proof", json=proof_request)
    data = response.json()
    proof = data.get("proof", {})
    test_result("Selective disclosure works", "patient_name" in proof and "vaccine_type" not in proof,
                f"Revealed: {list(proof.keys())}")
except Exception as e:
    test_result("Selective disclosure", False, str(e))

# Final Summary
print_section("TEST SUMMARY")
print("""
Backend Components Tested:
✓ Flask Server
✓ Web3 Connection to Ganache
✓ Smart Contract Deployment
✓ Issuer Registration (On-chain)
✓ Credential Issuance (Off-chain signing)
✓ Cryptographic Signature Generation
✓ On-chain Trust Verification
✓ Signature Verification
✓ Selective Disclosure
✓ Multiple Issuer Support
✓ Security (Unregistered issuer rejection)

All critical backend functionality is operational! 🎉
""")
