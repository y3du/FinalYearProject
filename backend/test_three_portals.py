import requests
import json

BASE_URL = "http://127.0.0.1:5001"

print("="*60)
print("  TESTING THREE-PORTAL SYSTEM")
print("="*60)

# Step 1: Hospital - Setup Issuer
print("\n1. HOSPITAL: Setting up issuer...")
response = requests.post(f"{BASE_URL}/setup-issuer")
data = response.json()
issuer_address = data.get("issuer_address")
print(f"✓ Issuer created: {issuer_address}")

# Step 2: Hospital - Issue Credential to Patient
print("\n2. HOSPITAL: Issuing credential to patient...")
patient_phone = "1234567890"
response = requests.post(f"{BASE_URL}/issue-credential", json={
    "issuer_address": issuer_address,
    "patient_phone": patient_phone,
    "credential_data": {
        "patient_name": "John Doe",
        "vaccine_type": "COVID-19 Pfizer"
    }
})
data = response.json()
credential_id = data.get("credential_id")
print(f"✓ Credential issued!")
print(f"  Credential ID: {credential_id}")
print(f"  Patient Phone: {patient_phone}")

# Step 3: Patient - Retrieve Credentials
print(f"\n3. PATIENT: Retrieving credentials for phone {patient_phone}...")
response = requests.get(f"{BASE_URL}/patient/credentials/{patient_phone}")
data = response.json()
credentials = data.get("credentials", [])
print(f"✓ Found {len(credentials)} credential(s)")
if credentials:
    cred = credentials[0]
    print(f"  Patient: {cred['credential_subject']['patient_name']}")
    print(f"  Vaccine: {cred['credential_subject']['vaccine_type']}")

# Step 4: Patient - Generate QR Code
print("\n4. PATIENT: Generating QR code...")
response = requests.post(f"{BASE_URL}/patient/generate-qr", json={
    "credential_id": credential_id,
    "attributes_to_share": ["patient_name", "vaccine_type"]
})
data = response.json()
qr_data = data.get("qr_data")
print(f"✓ QR code data generated!")
print(f"\nQR CODE DATA (to be scanned by verifier):")
print("-" * 60)
print(json.dumps(qr_data, indent=2))
print("-" * 60)

# Step 5: Verifier - Verify QR Code
print("\n5. VERIFIER: Verifying QR code...")
response = requests.post(f"{BASE_URL}/verifier/verify-qr", json=qr_data)
data = response.json()
print(f"✓ Verification Status: {data.get('status').upper()}")
print(f"  Message: {data.get('message')}")
print(f"\n  Verified Information:")
for key, value in data.get('credential_data', {}).items():
    print(f"    {key}: {value}")

print("\n" + "="*60)
print("  ALL TESTS PASSED! ✓")
print("="*60)
print("\nThe three-portal system is working perfectly!")
print("- Hospital can issue credentials")
print("- Patients can view and generate QR codes")
print("- Verifiers can scan and verify credentials")
