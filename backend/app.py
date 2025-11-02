from flask import Flask, jsonify, request
from flask_cors import CORS
import json
from web3 import Web3
from eth_account.messages import encode_defunct
from solcx import compile_source, install_solc, set_solc_version
import os
import uuid
from datetime import datetime

# --- Compiler Setup ---
print("Checking for Solidity compiler...")
install_solc('0.8.0')
set_solc_version('0.8.0')
print("Compiler is ready.")

app = Flask(__name__)
CORS(app)

# --- 1. BLOCKCHAIN & DATA CONFIGURATION ---
GANACHE_URL = "http://127.0.0.1:7545"
w3 = Web3(Web3.HTTPProvider(GANACHE_URL))
w3.eth.default_account = w3.eth.accounts[0]
DEPLOYER_PRIVATE_KEY = "0x5fbc4db1da64c9108f9fd86596fb5d8400142f1d152746d7f469d8dc425885df" 

# --- Global variables ---
contract_address = None
contract_abi = None
registry_contract = None # Will hold our contract object

# --- Classes for Issuers and Holders ---
class Issuer:
    def __init__(self, name):
        self.name = name
        self.account = w3.eth.account.create()
        self.address = self.account.address
        self.private_key = self.account.key.hex()
    def sign_credential(self, credential_body):
        # Include credential_id in the signed message
        message_to_sign = json.dumps(credential_body, sort_keys=True)
        message_hash = encode_defunct(text=message_to_sign)
        signed_message = w3.eth.account.sign_message(message_hash, private_key=self.private_key)
        return signed_message.signature.hex()

class Holder:
    def __init__(self, name):
        self.name = name
        self.account = w3.eth.account.create()
        self.address = self.account.address
        self.private_key = self.account.key.hex()
        self.wallet = []
    def add_credential(self, credential):
        self.wallet.append(credential)

issuer_manager = {}
holder_manager = {}
default_holder = Holder(name="default_user")
holder_manager[default_holder.address] = default_holder

# NEW: Credential storage with unique IDs for patient retrieval
credentials_db = {}  # credential_id -> credential data
patient_credentials = {}  # patient_phone -> list of credential_ids

CREDENTIAL_SCHEMAS = {
    "VaccinationCredential": {
        "schema_name": "VaccinationCredential",
        "attributes": [
            "patient_name", 
            "vaccine_type", 
            "doses", 
            "date_of_vaccination"
        ]
    },
    "BloodReport": {
        "schema_name": "BloodReport",
        "attributes": ["patient_name"], # Patient name is a fixed attribute
        "dynamic_attributes": True # Indicates that other attributes can be dynamic
    }
}

# --- API ENDPOINTS ---

@app.route('/schemas', methods=['GET'])
def get_schemas():
    # NEW: Endpoint to get available credential schemas, returning full schema details
    return jsonify({"schemas": list(CREDENTIAL_SCHEMAS.values())}), 200
@app.route('/')
def home():
    return f"Smart Contract Registry is live at: {contract_address}"

# UPDATED to call the smart contract
@app.route('/setup-issuer', methods=['POST'])
def setup_issuer():
    new_issuer = Issuer(name="KIMS Health")
    issuer_manager[new_issuer.address] = new_issuer
    
    try:
        # Build a transaction to call the addIssuer function
        nonce = w3.eth.get_transaction_count(w3.eth.default_account)
        tx = registry_contract.functions.addIssuer(new_issuer.address).build_transaction({
            "nonce": nonce,
            "gasPrice": w3.eth.gas_price
        })
        
        # Sign and send the transaction
        signed_tx = w3.eth.account.sign_transaction(tx, private_key=DEPLOYER_PRIVATE_KEY)
        tx_hash = w3.eth.send_raw_transaction(signed_tx.raw_transaction)
        w3.eth.wait_for_transaction_receipt(tx_hash)

        # NEW: Fund the new issuer's account with some Ether for gas fees
        fund_amount = w3.to_wei(1, 'ether') # Send 1 Ether
        fund_tx = w3.eth.send_transaction({
            'from': w3.eth.default_account,
            'to': new_issuer.address,
            'value': fund_amount,
            'nonce': w3.eth.get_transaction_count(w3.eth.default_account),
            'gas': 21000, # Standard gas limit for a simple transfer
            'gasPrice': w3.eth.gas_price
        })
        w3.eth.wait_for_transaction_receipt(fund_tx)
        print(f"Funded new issuer {new_issuer.address} with 1 Ether.")

    except Exception as e:
        return jsonify({"status": "error", "message": f"Smart contract call failed: {e}"}), 500

    return jsonify({
        "status": "success",
        "message": "Issuer created locally and registered on the smart contract.",
        "issuer_address": new_issuer.address,
        "transactionHash": tx_hash.hex()
    }), 200

@app.route('/issue-credential', methods=['POST'])
def issue_credential():
    data = request.get_json()
    issuer_address = data.get("issuer_address")
    credential_data = data.get("credential_data")
    patient_phone = data.get("patient_phone")  # NEW: Patient phone number
    
    if issuer_address not in issuer_manager:
        return jsonify({"status": "error", "message": "Issuer not found locally."}), 404
    
    # NEW: Check if the issuer is registered on-chain before issuing
    is_trusted = registry_contract.functions.isIssuer(issuer_address).call()
    if not is_trusted:
        return jsonify({"status": "error", "message": "Issuer is not registered on the blockchain registry."}), 403

    issuer = issuer_manager[issuer_address]
    
    # Generate unique credential ID
    credential_id = str(uuid.uuid4())
    
    schema_name = data.get("schema_name")
    if not schema_name or schema_name not in CREDENTIAL_SCHEMAS:
        return jsonify({"status": "error", "message": "Invalid or missing schema name."}), 400

    schema = CREDENTIAL_SCHEMAS[schema_name]

    # NEW: Handle dynamic attributes for BloodReport schema
    final_credential_subject = {}
    if schema.get("dynamic_attributes") and schema_name == "BloodReport":
        final_credential_subject["patient_name"] = credential_data.get("patient_name")
        final_credential_subject.update(credential_data.get("report_details", {}))
    else:
        final_credential_subject = credential_data

    verifiable_credential = {
        "credential_id": credential_id,
        "issuer": issuer.address,
        "schema": schema["schema_name"],
        "credential_subject": final_credential_subject,
        "issued_at": datetime.now().isoformat()
    }
    signature = issuer.sign_credential(verifiable_credential)
    verifiable_credential["proof"] = {"type": "EcdsaSecp2c256k1Signature2019", "signature_value": signature}
    
    # Store credential in database
    credentials_db[credential_id] = verifiable_credential
    
    # Link credential to patient phone
    if patient_phone:
        if patient_phone not in patient_credentials:
            patient_credentials[patient_phone] = []
        patient_credentials[patient_phone].append(credential_id)
    
    # Also add to default holder for backward compatibility
    holder = holder_manager[default_holder.address]
    holder.add_credential(verifiable_credential)
    
    return jsonify({
        "status": "success",
        "message": "Credential signed and stored.",
        "credential": verifiable_credential,
        "credential_id": credential_id
    }), 200

# NEW: Endpoint to revoke a credential
@app.route('/revoke-credential', methods=['POST'])
def revoke_credential():
    data = request.get_json()
    issuer_address = data.get("issuer_address")
    credential_id = data.get("credential_id")

    if not issuer_address or not credential_id:
        return jsonify({"status": "error", "message": "Missing issuer address or credential ID."}), 400

    if issuer_address not in issuer_manager:
        return jsonify({"status": "error", "message": "Issuer not found locally."}), 404

    # Check if the issuer is registered on-chain
    is_trusted = registry_contract.functions.isIssuer(issuer_address).call()
    if not is_trusted:
        return jsonify({"status": "error", "message": "Issuer is not registered on the blockchain registry."}), 403

    # Hash the credential_id to bytes32 for smart contract interaction
    credential_hash = w3.keccak(text=credential_id)

    try:
        # Build a transaction to call the revokeCredential function
        nonce = w3.eth.get_transaction_count(issuer_manager[issuer_address].address)
        tx = registry_contract.functions.revokeCredential(credential_hash).build_transaction({
            "nonce": nonce,
            "gasPrice": w3.eth.gas_price,
            "from": issuer_address  # Explicitly set the sender of the transaction
        })

        # Get the issuer's private key to sign the transaction
        # IMPORTANT: In a real application, this private key should not be stored directly
        # and should be managed securely (e.g., via a wallet service).
        issuer_private_key = issuer_manager[issuer_address].private_key
        signed_tx = w3.eth.account.sign_transaction(tx, private_key=issuer_private_key)
        tx_hash = w3.eth.send_raw_transaction(signed_tx.raw_transaction)
        w3.eth.wait_for_transaction_receipt(tx_hash)

        # Update local storage to mark as revoked
        if credential_id in credentials_db:
            credentials_db[credential_id]["revoked"] = True

    except Exception as e:
        return jsonify({"status": "error", "message": f"Smart contract call failed: {e}"}), 500

    return jsonify({
        "status": "success",
        "message": f"Credential {credential_id} revoked on-chain and locally.",
        "transactionHash": tx_hash.hex()
    }), 200


# UPDATED to check the smart contract first
@app.route('/verify-proof', methods=['POST'])
def verify_proof():
    proof_request = request.get_json()
    issuer_address = proof_request.get("issuer_address")
    requested_attributes = proof_request.get("attributes_to_reveal")
    
    # 1. On-Chain Check: Is the issuer trusted?
    is_trusted = registry_contract.functions.isIssuer(issuer_address).call()
    if not is_trusted:
        return jsonify({"status": "failed", "message": "Verification failed: Issuer is not listed in the on-chain registry."}), 400

    holder = holder_manager[default_holder.address]
    found_credential = None
    for cred in holder.wallet:
        if cred.get("issuer") == issuer_address:
            found_credential = cred
            break
    if not found_credential:
        return jsonify({"status": "failed", "message": "No matching credential found."}), 404

    # NEW: Check if the credential has been revoked on-chain
    credential_hash = w3.keccak(text=found_credential["credential_id"])
    is_revoked = registry_contract.functions.revokedCredentials(credential_hash).call()
    if is_revoked:
        return jsonify({"status": "failed", "message": "Verification failed: Credential has been revoked."}), 400

    # 2. Cryptographic Check: Is the signature valid?
    try:
        signature = found_credential["proof"]["signature_value"]
        original_credential_body = {
            "issuer": found_credential["issuer"],
            "schema": found_credential["schema"],
            "credential_subject": found_credential["credential_subject"],
            "credential_id": found_credential["credential_id"], # Include credential_id
            "issued_at": found_credential["issued_at"]
        }
        message_to_verify = json.dumps(original_credential_body, sort_keys=True)
        message_hash = encode_defunct(text=message_to_verify)
        signer_address = w3.eth.account.recover_message(message_hash, signature=signature)
        if signer_address.lower() != issuer_address.lower():
            return jsonify({"status": "failed", "message": "Signature is invalid!"}), 400
    except Exception as e:
        return jsonify({"status": "error", "message": f"Verification failed: {e}"}), 500
    
    # 3. If both checks pass, reveal the data
    selectively_disclosed_proof = {}
    for attr in requested_attributes:
        if attr in found_credential["credential_subject"]:
            selectively_disclosed_proof[attr] = found_credential["credential_subject"][attr]
    
    return jsonify({"status": "success", "message": "ON-CHAIN TRUST VERIFIED. Signature VERIFIED.", "proof": selectively_disclosed_proof}), 200

# --- NEW ENDPOINTS FOR THREE-PORTAL SYSTEM ---

# Patient Portal: Get all credentials for a patient by phone number
@app.route('/patient/credentials/<phone>', methods=['GET'])
def get_patient_credentials(phone):
    if phone not in patient_credentials:
        return jsonify({"status": "success", "credentials": []}), 200
    
    credential_ids = patient_credentials[phone]
    credentials = []
    for cred_id in credential_ids:
        if cred_id in credentials_db:
            credentials.append(credentials_db[cred_id])
    
    return jsonify({"status": "success", "credentials": credentials}), 200

# NEW: Issuer Portal: Get all credentials for an issuer by address
@app.route('/issuer/credentials/<issuer_address>', methods=['GET'])
def get_issuer_credentials(issuer_address):
    issued_credentials = []
    for cred_id, cred_data in credentials_db.items():
        if cred_data.get("issuer") == issuer_address:
            issued_credentials.append(cred_data)
    return jsonify({"status": "success", "credentials": issued_credentials}), 200

# Patient Portal: Generate QR code data for a specific credential
@app.route('/patient/generate-qr', methods=['POST'])
def generate_qr_data():
    data = request.get_json()
    credential_id = data.get("credential_id")
    attributes_to_share = data.get("attributes_to_share", [])
    
    if credential_id not in credentials_db:
        return jsonify({"status": "error", "message": "Credential not found."}), 404
    
    credential = credentials_db[credential_id]
    
    # Create QR data with only selected attributes
    qr_data = {
        "credential_id": credential_id,
        "issuer": credential["issuer"],
        "schema": credential["schema"],
        "attributes_to_share": attributes_to_share,
        "issued_at": credential["issued_at"]
    }
    
    return jsonify({"status": "success", "qr_data": qr_data}), 200

# Verifier Portal: Verify credential from QR code
@app.route('/verifier/verify-qr', methods=['POST'])
def verify_qr():
    data = request.get_json()
    credential_id = data.get("credential_id")
    
    if not credential_id:
        return jsonify({"status": "error", "message": "Invalid QR code: Missing credential ID."}), 400
    
    if credential_id not in credentials_db:
        return jsonify({"status": "error", "message": "Invalid QR code: Credential not found."}), 404
    
    credential = credentials_db[credential_id]
    issuer_address = credential["issuer"]
    
    # 1. On-Chain Check: Is the issuer trusted?
    try:
        is_trusted = registry_contract.functions.isIssuer(issuer_address).call()
        if not is_trusted:
            return jsonify({
                "status": "failed",
                "message": "Verification failed: Issuer is not registered on the blockchain."
            }), 400
    except Exception as e:
        return jsonify({"status": "error", "message": f"Blockchain verification failed: {e}"}), 500
    
    # NEW: Check if the credential has been revoked on-chain
    credential_hash = w3.keccak(text=credential_id)
    is_revoked = registry_contract.functions.revokedCredentials(credential_hash).call()
    if is_revoked:
        return jsonify({
            "status": "failed",
            "message": "Verification failed: Credential has been revoked."
        }), 400

    # 2. Cryptographic Check: Is the signature valid?
    try:
        signature = credential["proof"]["signature_value"]
        original_credential_body = {
            "credential_id": credential["credential_id"],
            "issuer": credential["issuer"],
            "schema": credential["schema"],
            "credential_subject": credential["credential_subject"],
            "issued_at": credential["issued_at"]
        }
        message_to_verify = json.dumps(original_credential_body, sort_keys=True)
        message_hash = encode_defunct(text=message_to_verify)
        signer_address = w3.eth.account.recover_message(message_hash, signature=signature)
        
        if signer_address.lower() != issuer_address.lower():
            return jsonify({
                "status": "failed",
                "message": "Verification failed: Invalid signature."
            }), 400
    except Exception as e:
        return jsonify({"status": "error", "message": f"Signature verification failed: {e}"}), 500
    
    # 3. Return credential data with only requested attributes
    attributes_to_share = data.get("attributes_to_share", [])
    disclosed_data = {}
    for attr in attributes_to_share:
        if attr in credential["credential_subject"]:
            disclosed_data[attr] = credential["credential_subject"][attr]
    
    return jsonify({
        "status": "success",
        "message": "✓ ON-CHAIN TRUST VERIFIED. ✓ SIGNATURE VERIFIED.",
        "credential_data": disclosed_data,
        "issuer": issuer_address,
        "issued_at": credential["issued_at"],
        "schema": credential["schema"]
    }), 200

# --- SETUP SCRIPT TO DEPLOY THE CONTRACT ---
def compile_and_deploy_contract():
    global contract_address, contract_abi, registry_contract
    contract_path = os.path.join("contracts", "IssuerRegistry.sol")
    with open(contract_path, "r") as file:
        contract_source_code = file.read()
    compiled_sol = compile_source(contract_source_code, output_values=["abi", "bin"])
    contract_id, contract_interface = compiled_sol.popitem()
    contract_abi = contract_interface["abi"]
    bytecode = contract_interface["bin"]
    Contract = w3.eth.contract(abi=contract_abi, bytecode=bytecode)
    nonce = w3.eth.get_transaction_count(w3.eth.default_account)
    tx = Contract.constructor().build_transaction({"nonce": nonce, "gasPrice": w3.eth.gas_price})
    signed_tx = w3.eth.account.sign_transaction(tx, private_key=DEPLOYER_PRIVATE_KEY)
    tx_hash = w3.eth.send_raw_transaction(signed_tx.raw_transaction)
    tx_receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
    contract_address = tx_receipt.contractAddress
    
    # Create a contract object that we can interact with later
    registry_contract = w3.eth.contract(address=contract_address, abi=contract_abi)
    
    print(f"Contract '{contract_id}' deployed successfully at address: {contract_address}")

if __name__ == '__main__':
    print("Deploying smart contract to Ganache...")
    compile_and_deploy_contract()
    print("Starting Flask server...")
    app.run(debug=True, port=5001)