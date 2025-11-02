// SPDX-License-Identifier: MIT
// Specifies the open-source license

// Tells the compiler which version of Solidity to use
pragma solidity ^0.8.0;

// This is the main body of our smart contract, our "digital rulebook"
contract IssuerRegistry {
    // A mapping is like a dictionary. It will store the addresses of trusted issuers.
    // 'public' means anyone can view this list.
    mapping(address => bool) public isIssuer;
    
    // NEW: Mapping to track revoked credentials.
    // credentialHash => isRevoked (true/false)
    mapping(bytes32 => bool) public revokedCredentials;

    // An event is like a log or a receipt that gets stored on the blockchain
    // to announce that something important happened.
    event IssuerAdded(address indexed issuerAddress);
    
    // NEW: Event to log credential revocations
    event CredentialRevoked(bytes32 indexed credentialHash, address indexed revokerAddress);

    // This is a function that allows us to add a new trusted issuer.
    // It takes a blockchain address as input.
    function addIssuer(address _issuerAddress) public {
        // We set the address to 'true' in our list, marking it as trusted.
        isIssuer[_issuerAddress] = true;
        // We emit the event to create a public log of this action.
        emit IssuerAdded(_issuerAddress);
    }
    
    // NEW: Function to revoke a credential
    function revokeCredential(bytes32 _credentialHash) public {
        // Only a registered issuer can revoke credentials
        require(isIssuer[msg.sender], "Caller is not a registered issuer");
        
        revokedCredentials[_credentialHash] = true;
        emit CredentialRevoked(_credentialHash, msg.sender);
    }
}