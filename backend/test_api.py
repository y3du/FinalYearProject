import requests
import json

BASE_URL = "http://127.0.0.1:5001"

print("Testing API Endpoints...\n")

# 1. Test Home
print("1. GET /")
response = requests.get(f"{BASE_URL}/")
print(f"Response: {response.text}\n")

# 2. Setup Issuer
print("2. POST /setup-issuer")
response = requests.post(f"{BASE_URL}/setup-issuer")
print(f"Status: {response.status_code}")
print(f"Response: {json.dumps(response.json(), indent=2)}\n")

# Save issuer address for next steps
if response.status_code == 200:
    issuer_address = response.json()["issuer_address"]
    
    # 3. Issue Credential
    print("3. POST /issue-credential")
    credential_data = {
        "issuer_address": issuer_address,
        "credential_data": {
            "patient_name": "John Doe",
            "vaccine_type": "COVID-19 Pfizer"
        }
    }
    response = requests.post(f"{BASE_URL}/issue-credential", json=credential_data)
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}\n")
    
    # 4. Verify Proof
    print("4. POST /verify-proof")
    proof_request = {
        "issuer_address": issuer_address,
        "attributes_to_reveal": ["patient_name", "vaccine_type"]
    }
    response = requests.post(f"{BASE_URL}/verify-proof", json=proof_request)
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}\n")

print("Testing complete!")
