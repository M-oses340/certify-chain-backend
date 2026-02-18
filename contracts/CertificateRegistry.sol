// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract CertificateRegistry {
    struct Certificate {
        string certificateHash;
        string ipfsHash;
        address issuer;
        string recipientName;
        string courseName;
        uint256 issueDate;
        bool isValid;
    }
    
    mapping(string => Certificate) public certificates;
    mapping(address => bool) public authorizedIssuers;
    address public admin;
    
    event CertificateIssued(
        string indexed certificateId,
        string ipfsHash,
        address issuer,
        string recipientName,
        uint256 issueDate
    );
    
    event CertificateRevoked(string indexed certificateId);
    
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }
    
    modifier onlyAuthorized() {
        require(authorizedIssuers[msg.sender], "Not authorized to issue certificates");
        _;
    }
    
    constructor() {
        admin = msg.sender;
        authorizedIssuers[msg.sender] = true;
    }
    
    function addIssuer(address issuer) external onlyAdmin {
        authorizedIssuers[issuer] = true;
    }
    
    function removeIssuer(address issuer) external onlyAdmin {
        authorizedIssuers[issuer] = false;
    }
    
    function issueCertificate(
        string memory certificateId,
        string memory certificateHash,
        string memory ipfsHash,
        string memory recipientName,
        string memory courseName
    ) external onlyAuthorized {
        require(bytes(certificates[certificateId].certificateHash).length == 0, "Certificate already exists");
        
        certificates[certificateId] = Certificate({
            certificateHash: certificateHash,
            ipfsHash: ipfsHash,
            issuer: msg.sender,
            recipientName: recipientName,
            courseName: courseName,
            issueDate: block.timestamp,
            isValid: true
        });
        
        emit CertificateIssued(certificateId, ipfsHash, msg.sender, recipientName, block.timestamp);
    }
    
    function verifyCertificate(string memory certificateId) 
        external 
        view 
        returns (
            bool exists,
            bool isValid,
            string memory ipfsHash,
            address issuer,
            string memory recipientName,
            string memory courseName,
            uint256 issueDate
        ) 
    {
        Certificate memory cert = certificates[certificateId];
        exists = bytes(cert.certificateHash).length > 0;
        
        return (
            exists,
            cert.isValid,
            cert.ipfsHash,
            cert.issuer,
            cert.recipientName,
            cert.courseName,
            cert.issueDate
        );
    }
    
    function revokeCertificate(string memory certificateId) external onlyAuthorized {
        require(bytes(certificates[certificateId].certificateHash).length > 0, "Certificate does not exist");
        require(certificates[certificateId].issuer == msg.sender || msg.sender == admin, "Not authorized");
        
        certificates[certificateId].isValid = false;
        emit CertificateRevoked(certificateId);
    }
}
