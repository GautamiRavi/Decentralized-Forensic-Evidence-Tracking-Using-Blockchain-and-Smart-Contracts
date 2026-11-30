// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title ForensicEvidenceRegistry
 * @dev Immutable on-chain registry for cryptographic proofs of digital evidence,
 * multi-tier custody transfer authorizations, and tamper audit trails.
 */
contract ForensicEvidenceRegistry {
    enum TransferStatus { PENDING_L1, PENDING_L2, PENDING_RECIPIENT, COMPLETED, REJECTED }

    struct EvidenceRecord {
        bytes32 evidenceId;
        bytes32 fileHash;
        bytes32 caseReferenceHash;
        address registeredBy;
        address currentCustodian;
        uint256 registeredAt;
        bool isSealed;
        bool exists;
    }

    struct TransferRequest {
        uint256 id;
        bytes32 evidenceId;
        address fromCustodian;
        address toRecipient;
        bytes32 requestHash;
        TransferStatus status;
        bool level1Approved;
        address level1Approver;
        bool level2Approved;
        address level2Approver;
        bool recipientAccepted;
        uint256 createdAt;
        uint256 completedAt;
    }

    struct VerificationLog {
        bytes32 evidenceId;
        bytes32 computedHash;
        bool passed;
        address verifiedBy;
        uint256 verifiedAt;
    }

    struct CourtReportAnchor {
        bytes32 evidenceId;
        bytes32 reportHash;
        address generatedBy;
        uint256 timestamp;
    }

    // State mappings
    mapping(bytes32 => EvidenceRecord) public evidenceRegistry;
    mapping(uint256 => TransferRequest) public transferRequests;
    mapping(bytes32 => VerificationLog[]) internal verificationHistory;
    mapping(bytes32 => CourtReportAnchor[]) internal courtReportHistory;
    mapping(bytes32 => bool) public legalHolds;
    mapping(bytes32 => bytes32) public archiveManifests;

    uint256 public nextTransferId = 1;

    // Events
    event EvidenceRegistered(bytes32 indexed evidenceId, bytes32 indexed fileHash, bytes32 indexed caseReferenceHash, address registeredBy, uint256 timestamp);
    event TransferRequested(uint256 indexed transferId, bytes32 indexed evidenceId, address indexed fromCustodian, address toRecipient, bytes32 requestHash);
    event TransferApproved(uint256 indexed transferId, uint8 level, address approver, uint256 timestamp);
    event TransferAccepted(uint256 indexed transferId, bytes32 indexed evidenceId, address newCustodian, uint256 timestamp);
    event VerificationRecorded(bytes32 indexed evidenceId, bytes32 computedHash, bool passed, address verifiedBy, uint256 timestamp);
    event CourtReportAnchored(bytes32 indexed evidenceId, bytes32 reportHash, address generatedBy, uint256 timestamp);
    event EvidenceSealed(bytes32 indexed evidenceId, bytes32 archiveManifestHash, address sealedBy, uint256 timestamp);
    event LegalHoldUpdated(bytes32 indexed caseReferenceHash, bool active, address updatedBy, uint256 timestamp);

    // Modifiers
    modifier evidenceExists(bytes32 evidenceId) {
        require(evidenceRegistry[evidenceId].exists, "Evidence does not exist in registry");
        _;
    }

    modifier notSealed(bytes32 evidenceId) {
        require(!evidenceRegistry[evidenceId].isSealed, "Evidence artifact is permanently sealed/archived");
        _;
    }

    /**
     * @notice Registers cryptographic proof of a digital evidence artifact
     */
    function registerEvidence(
        bytes32 evidenceId,
        bytes32 fileHash,
        bytes32 caseReferenceHash
    ) external returns (bool) {
        require(!evidenceRegistry[evidenceId].exists, "Evidence ID already registered on-chain");

        evidenceRegistry[evidenceId] = EvidenceRecord({
            evidenceId: evidenceId,
            fileHash: fileHash,
            caseReferenceHash: caseReferenceHash,
            registeredBy: msg.sender,
            currentCustodian: msg.sender,
            registeredAt: block.timestamp,
            isSealed: false,
            exists: true
        });

        emit EvidenceRegistered(evidenceId, fileHash, caseReferenceHash, msg.sender, block.timestamp);
        return true;
    }

    /**
     * @notice Initiates a multi-tier custody transfer request
     */
    function requestTransfer(
        bytes32 evidenceId,
        address recipientWallet,
        bytes32 requestHash
    ) external evidenceExists(evidenceId) notSealed(evidenceId) returns (uint256) {
        require(evidenceRegistry[evidenceId].currentCustodian == msg.sender, "Only current custodian can initiate transfer");

        uint256 transferId = nextTransferId++;
        transferRequests[transferId] = TransferRequest({
            id: transferId,
            evidenceId: evidenceId,
            fromCustodian: msg.sender,
            toRecipient: recipientWallet,
            requestHash: requestHash,
            status: TransferStatus.PENDING_L1,
            level1Approved: false,
            level1Approver: address(0),
            level2Approved: false,
            level2Approver: address(0),
            recipientAccepted: false,
            createdAt: block.timestamp,
            completedAt: 0
        });

        emit TransferRequested(transferId, evidenceId, msg.sender, recipientWallet, requestHash);
        return transferId;
    }

    /**
     * @notice Approves a custody transfer (Level 1 = Supervisory, Level 2 = Forensic Head)
     */
    function approveTransfer(uint256 transferId, uint8 level) external {
        TransferRequest storage req = transferRequests[transferId];
        require(req.id != 0, "Transfer request does not exist");
        require(req.status != TransferStatus.REJECTED && req.status != TransferStatus.COMPLETED, "Transfer already resolved");

        if (level == 1) {
            require(req.status == TransferStatus.PENDING_L1, "Invalid state for Level 1 approval");
            req.level1Approved = true;
            req.level1Approver = msg.sender;
            req.status = TransferStatus.PENDING_L2;
            emit TransferApproved(transferId, 1, msg.sender, block.timestamp);
        } else if (level == 2) {
            require(req.status == TransferStatus.PENDING_L2, "Invalid state for Level 2 approval");
            req.level2Approved = true;
            req.level2Approver = msg.sender;
            req.status = TransferStatus.PENDING_RECIPIENT;
            emit TransferApproved(transferId, 2, msg.sender, block.timestamp);
        } else {
            revert("Invalid approval level");
        }
    }

    /**
     * @notice Final recipient acceptance of physical/digital custody
     */
    function acceptTransfer(uint256 transferId) external {
        TransferRequest storage req = transferRequests[transferId];
        require(req.id != 0, "Transfer request does not exist");
        require(req.status == TransferStatus.PENDING_RECIPIENT, "Transfer not cleared for recipient acceptance");
        require(req.toRecipient == msg.sender, "Only designated recipient can accept transfer");

        req.recipientAccepted = true;
        req.status = TransferStatus.COMPLETED;
        req.completedAt = block.timestamp;

        // Update on-chain custodian
        evidenceRegistry[req.evidenceId].currentCustodian = msg.sender;

        emit TransferAccepted(transferId, req.evidenceId, msg.sender, block.timestamp);
    }

    /**
     * @notice Records an independent SHA-256 integrity verification event
     */
    function recordVerification(
        bytes32 evidenceId,
        bytes32 computedHash,
        bool passed
    ) external evidenceExists(evidenceId) {
        verificationHistory[evidenceId].push(VerificationLog({
            evidenceId: evidenceId,
            computedHash: computedHash,
            passed: passed,
            verifiedBy: msg.sender,
            verifiedAt: block.timestamp
        }));

        emit VerificationRecorded(evidenceId, computedHash, passed, msg.sender, block.timestamp);
    }

    /**
     * @notice Anchors court-ready package digest to Ethereum smart contract
     */
    function anchorCourtReport(
        bytes32 evidenceId,
        bytes32 reportHash
    ) external evidenceExists(evidenceId) {
        courtReportHistory[evidenceId].push(CourtReportAnchor({
            evidenceId: evidenceId,
            reportHash: reportHash,
            generatedBy: msg.sender,
            timestamp: block.timestamp
        }));

        emit CourtReportAnchored(evidenceId, reportHash, msg.sender, block.timestamp);
    }

    /**
     * @notice Permanently seals and archives evidence item
     */
    function sealForArchive(
        bytes32 evidenceId,
        bytes32 archiveManifestHash
    ) external evidenceExists(evidenceId) {
        evidenceRegistry[evidenceId].isSealed = true;
        archiveManifests[evidenceId] = archiveManifestHash;

        emit EvidenceSealed(evidenceId, archiveManifestHash, msg.sender, block.timestamp);
    }

    /**
     * @notice Sets or releases active legal hold on a case reference
     */
    function setLegalHold(bytes32 caseReferenceHash, bool active) external {
        legalHolds[caseReferenceHash] = active;
        emit LegalHoldUpdated(caseReferenceHash, active, msg.sender, block.timestamp);
    }

    /**
     * @notice Read verification count for an evidence item
     */
    function getVerificationCount(bytes32 evidenceId) external view returns (uint256) {
        return verificationHistory[evidenceId].length;
    }
}
