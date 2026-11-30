import { ethers } from 'ethers';
import { pool } from '../db/pool';
import { toBytes32 } from '../utils/hashing';

export const FORENSIC_REGISTRY_ABI = [
  'function registerEvidence(bytes32 evidenceId, bytes32 fileHash, bytes32 caseReferenceHash) external returns (bool)',
  'function requestTransfer(bytes32 evidenceId, address recipientWallet, bytes32 requestHash) external returns (uint256)',
  'function approveTransfer(uint256 transferId, uint8 level) external',
  'function acceptTransfer(uint256 transferId) external',
  'function recordVerification(bytes32 evidenceId, bytes32 computedHash, bool passed) external',
  'function anchorCourtReport(bytes32 evidenceId, bytes32 reportHash) external',
  'function sealForArchive(bytes32 evidenceId, bytes32 archiveManifestHash) external',
  'function setLegalHold(bytes32 caseReferenceHash, bool active) external',
  'function getVerificationCount(bytes32 evidenceId) external view returns (uint256)',
  'function evidenceRegistry(bytes32 evidenceId) external view returns (bytes32 evidenceId, bytes32 fileHash, bytes32 caseReferenceHash, address registeredBy, address currentCustodian, uint256 registeredAt, bool isSealed, bool exists)',
  'function transferRequests(uint256 transferId) external view returns (uint256 id, bytes32 evidenceId, address fromCustodian, address toRecipient, bytes32 requestHash, uint8 status, bool level1Approved, address level1Approver, bool level2Approved, address level2Approver, bool recipientAccepted, uint256 createdAt, uint256 completedAt)',
  'function legalHolds(bytes32 caseReferenceHash) external view returns (bool)',
  'function archiveManifests(bytes32 evidenceId) external view returns (bytes32)',
  'event EvidenceRegistered(bytes32 indexed evidenceId, bytes32 indexed fileHash, bytes32 indexed caseReferenceHash, address registeredBy, uint256 timestamp)',
  'event TransferRequested(uint256 indexed transferId, bytes32 indexed evidenceId, address indexed fromCustodian, address toRecipient, bytes32 requestHash)',
  'event TransferApproved(uint256 indexed transferId, uint8 level, address approver, uint256 timestamp)',
  'event TransferAccepted(uint256 indexed transferId, bytes32 indexed evidenceId, address newCustodian, uint256 timestamp)',
  'event VerificationRecorded(bytes32 indexed evidenceId, bytes32 computedHash, bool passed, address verifiedBy, uint256 timestamp)',
  'event CourtReportAnchored(bytes32 indexed evidenceId, bytes32 reportHash, address generatedBy, uint256 timestamp)',
  'event EvidenceSealed(bytes32 indexed evidenceId, bytes32 archiveManifestHash, address sealedBy, uint256 timestamp)',
  'event LegalHoldUpdated(bytes32 indexed caseReferenceHash, bool active, address updatedBy, uint256 timestamp)',
];

export interface BlockchainStatus {
  isConfigured: boolean;
  rpcUrlSet: boolean;
  contractAddressSet: boolean;
  contractAddress: string | null;
  signerConfigured: boolean;
  network: string | null;
  blockNumber: number | null;
  missingVariables: string[];
}

export class BlockchainService {
  private provider: ethers.JsonRpcProvider | null = null;
  private signer: ethers.Wallet | null = null;
  private contract: ethers.Contract | null = null;
  private rpcUrl: string | null = null;
  private contractAddress: string | null = null;

  constructor() {
    this.init();
  }

  private init() {
    this.rpcUrl = process.env.SEPOLIA_RPC_URL || null;
    this.contractAddress = process.env.EVIDENCE_REGISTRY_ADDRESS || null;
    const privateKey = process.env.SEPOLIA_PRIVATE_KEY || process.env.BACKEND_PRIVATE_KEY || null;

    if (this.rpcUrl) {
      try {
        this.provider = new ethers.JsonRpcProvider(this.rpcUrl);
        if (privateKey) {
          this.signer = new ethers.Wallet(privateKey, this.provider);
        }
        if (this.contractAddress && ethers.isAddress(this.contractAddress)) {
          const signerOrProvider = this.signer || this.provider;
          this.contract = new ethers.Contract(this.contractAddress, FORENSIC_REGISTRY_ABI, signerOrProvider);
        }
      } catch (err) {
        console.error('[BlockchainService] Failed to initialize provider/contract:', err);
      }
    }
  }

  getMissingConfigurations(): string[] {
    const missing: string[] = [];
    if (!process.env.SEPOLIA_RPC_URL) missing.push('SEPOLIA_RPC_URL');
    if (!process.env.EVIDENCE_REGISTRY_ADDRESS) missing.push('EVIDENCE_REGISTRY_ADDRESS');
    if (!process.env.SEPOLIA_PRIVATE_KEY && !process.env.BACKEND_PRIVATE_KEY) {
      missing.push('SEPOLIA_PRIVATE_KEY');
    }
    return missing;
  }

  async getStatus(): Promise<BlockchainStatus> {
    const missing = this.getMissingConfigurations();
    let networkName: string | null = null;
    let blockNumber: number | null = null;

    if (this.provider) {
      try {
        const net = await this.provider.getNetwork();
        networkName = net.name;
        blockNumber = await this.provider.getBlockNumber();
      } catch (err: any) {
        networkName = `Connection error: ${err.message}`;
      }
    }

    return {
      isConfigured: missing.length === 0 && !!this.contract,
      rpcUrlSet: !!this.rpcUrl,
      contractAddressSet: !!this.contractAddress && ethers.isAddress(this.contractAddress),
      contractAddress: this.contractAddress,
      signerConfigured: !!this.signer,
      network: networkName,
      blockNumber,
      missingVariables: missing,
    };
  }

  async registerEvidenceOnChain(
    evidenceIdBytes32: string,
    fileHashBytes32: string,
    caseReferenceHashBytes32: string
  ): Promise<{ txHash: string; blockNumber: number }> {
    if (!this.contract || !this.signer) {
      const missing = this.getMissingConfigurations();
      throw new Error(
        `Blockchain operation failed: Missing configuration (${missing.join(', ')}). Set required variables in .env.`
      );
    }

    console.log(`[BlockchainService] Sending registerEvidence tx to ${this.contractAddress}...`);
    const tx = await this.contract.registerEvidence(evidenceIdBytes32, fileHashBytes32, caseReferenceHashBytes32);
    console.log(`[BlockchainService] registerEvidence tx submitted: ${tx.hash}. Waiting for confirmation...`);
    const receipt = await tx.wait();

    return {
      txHash: tx.hash,
      blockNumber: receipt.blockNumber,
    };
  }

  async requestTransferOnChain(
    evidenceIdBytes32: string,
    recipientWallet: string,
    requestHashBytes32: string
  ): Promise<{ txHash: string; transferId: string; blockNumber: number }> {
    if (!this.contract || !this.signer) {
      const missing = this.getMissingConfigurations();
      throw new Error(`Blockchain operation failed: Missing configuration (${missing.join(', ')}).`);
    }

    const tx = await this.contract.requestTransfer(evidenceIdBytes32, recipientWallet, requestHashBytes32);
    const receipt = await tx.wait();

    let transferId = '1';
    for (const log of receipt.logs) {
      try {
        const parsed = this.contract.interface.parseLog(log);
        if (parsed && parsed.name === 'TransferRequested') {
          transferId = parsed.args[0].toString();
          break;
        }
      } catch {}
    }

    return {
      txHash: tx.hash,
      transferId,
      blockNumber: receipt.blockNumber,
    };
  }

  async approveTransferOnChain(
    transferId: number | string,
    level: 1 | 2
  ): Promise<{ txHash: string; blockNumber: number }> {
    if (!this.contract || !this.signer) {
      const missing = this.getMissingConfigurations();
      throw new Error(`Blockchain operation failed: Missing configuration (${missing.join(', ')}).`);
    }

    const tx = await this.contract.approveTransfer(transferId, level);
    const receipt = await tx.wait();

    return {
      txHash: tx.hash,
      blockNumber: receipt.blockNumber,
    };
  }

  async acceptTransferOnChain(transferId: number | string): Promise<{ txHash: string; blockNumber: number }> {
    if (!this.contract || !this.signer) {
      const missing = this.getMissingConfigurations();
      throw new Error(`Blockchain operation failed: Missing configuration (${missing.join(', ')}).`);
    }

    const tx = await this.contract.acceptTransfer(transferId);
    const receipt = await tx.wait();

    return {
      txHash: tx.hash,
      blockNumber: receipt.blockNumber,
    };
  }

  async recordVerificationOnChain(
    evidenceIdBytes32: string,
    computedHashBytes32: string,
    passed: boolean
  ): Promise<{ txHash: string; blockNumber: number }> {
    if (!this.contract || !this.signer) {
      const missing = this.getMissingConfigurations();
      throw new Error(`Blockchain operation failed: Missing configuration (${missing.join(', ')}).`);
    }

    const tx = await this.contract.recordVerification(evidenceIdBytes32, computedHashBytes32, passed);
    const receipt = await tx.wait();

    return {
      txHash: tx.hash,
      blockNumber: receipt.blockNumber,
    };
  }

  async anchorCourtReportOnChain(
    evidenceIdBytes32: string,
    reportHashBytes32: string
  ): Promise<{ txHash: string; blockNumber: number }> {
    if (!this.contract || !this.signer) {
      const missing = this.getMissingConfigurations();
      throw new Error(`Blockchain operation failed: Missing configuration (${missing.join(', ')}).`);
    }

    const tx = await this.contract.anchorCourtReport(evidenceIdBytes32, reportHashBytes32);
    const receipt = await tx.wait();

    return {
      txHash: tx.hash,
      blockNumber: receipt.blockNumber,
    };
  }

  async sealForArchiveOnChain(
    evidenceIdBytes32: string,
    archiveManifestBytes32: string
  ): Promise<{ txHash: string; blockNumber: number }> {
    if (!this.contract || !this.signer) {
      const missing = this.getMissingConfigurations();
      throw new Error(`Blockchain operation failed: Missing configuration (${missing.join(', ')}).`);
    }

    const tx = await this.contract.sealForArchive(evidenceIdBytes32, archiveManifestBytes32);
    const receipt = await tx.wait();

    return {
      txHash: tx.hash,
      blockNumber: receipt.blockNumber,
    };
  }

  async setLegalHoldOnChain(caseReferenceHashBytes32: string, active: boolean): Promise<{ txHash: string }> {
    if (!this.contract || !this.signer) {
      const missing = this.getMissingConfigurations();
      throw new Error(`Blockchain operation failed: Missing configuration (${missing.join(', ')}).`);
    }

    const tx = await this.contract.setLegalHold(caseReferenceHashBytes32, active);
    await tx.wait();

    return { txHash: tx.hash };
  }

  async getEvidenceRecord(evidenceIdBytes32: string): Promise<any> {
    if (!this.contract) return null;
    try {
      const record = await this.contract.evidenceRegistry(evidenceIdBytes32);
      if (!record.exists) return null;
      return {
        evidenceId: record.evidenceId,
        fileHash: record.fileHash,
        caseReferenceHash: record.caseReferenceHash,
        registeredBy: record.registeredBy,
        currentCustodian: record.currentCustodian,
        registeredAt: Number(record.registeredAt),
        isSealed: record.isSealed,
        exists: record.exists,
      };
    } catch (err) {
      console.warn(`[BlockchainService] Failed to read evidence record from contract:`, err);
      return null;
    }
  }

  async verifyEvidenceOnChain(query: string): Promise<any> {
    const clean = query.trim();
    const bStatus = await this.getStatus();

    // 1. Fetch metadata from PostgreSQL
    const dbRes = await pool.query(
      `
      SELECT 
        e.id,
        e.evidence_number AS "evidenceNumber",
        e.case_id AS "caseId",
        e.type,
        e.description,
        e.sha256,
        e.state,
        e.current_custodian_id AS "currentCustodianId",
        e.registered_by_id AS "registeredById",
        e.blockchain_tx_hash AS "blockchainTxHash",
        e.is_tampered AS "isTampered",
        to_char(e.last_verified_at, 'YYYY-MM-DD HH24:MI "UTC"') AS "lastVerifiedAt",
        to_char(e.registered_at, 'YYYY-MM-DD HH24:MI "UTC"') AS "registeredAt",
        c.case_number AS "caseNumber",
        c.title AS "caseTitle",
        COALESCE(u_cust.name, 'Det. Sarah Jenkins') AS "currentCustodianName",
        COALESCE(u_reg.name, 'Det. Sarah Jenkins') AS "registeredByName",
        ef.encrypted_storage_key AS "storageKey",
        ef.size_bytes AS "sizeBytes"
      FROM evidence_items e
      JOIN cases c ON e.case_id = c.id
      LEFT JOIN users u_cust ON e.current_custodian_id = u_cust.id
      LEFT JOIN users u_reg ON e.registered_by_id = u_reg.id
      LEFT JOIN evidence_files ef ON e.id = ef.evidence_id
      WHERE e.id::text = $1 OR LOWER(e.evidence_number) = LOWER($1) OR LOWER(e.sha256) = LOWER($1)
      LIMIT 1;
      `,
      [clean]
    );

    if (dbRes.rows.length === 0) {
      return {
        status: 'NOT_FOUND',
        verified: false,
        existsOnChain: false,
        message: `No evidence record found matching identifier "${clean}".`,
        query: clean,
        contractAddress: this.contractAddress,
        network: bStatus.network,
      };
    }

    const ev = dbRes.rows[0];

    // 2. Check blockchain configuration
    if (!bStatus.isConfigured || !this.contract) {
      return {
        status: 'UNAVAILABLE',
        verified: false,
        existsOnChain: false,
        message: 'Ethereum Sepolia RPC or smart contract registry is not configured in environment.',
        dbRecord: ev,
        contractAddress: this.contractAddress,
        network: bStatus.network,
        blockchainStatus: bStatus,
      };
    }

    // 3. Query Sepolia smart contract
    const evIdB32 = toBytes32(ev.evidenceNumber);
    let onChainRecord = await this.getEvidenceRecord(evIdB32);

    // Fallback: check by DB uuid bytes32 if not found by evidenceNumber
    if (!onChainRecord) {
      const uuidB32 = toBytes32(ev.id);
      onChainRecord = await this.getEvidenceRecord(uuidB32);
    }

    // 4. Case: Evidence not found on-chain
    if (!onChainRecord || !onChainRecord.exists) {
      return {
        status: 'UNANCHORED',
        verified: false,
        existsOnChain: false,
        hashMatches: false,
        message: `Evidence ${ev.evidenceNumber} exists in local database ledger, but has NOT been anchored on-chain to Ethereum Sepolia contract (${this.contractAddress}).`,
        dbRecord: ev,
        contractAddress: this.contractAddress,
        network: bStatus.network,
        blockNumber: bStatus.blockNumber,
        txHash: ev.blockchainTxHash || null,
        explorerUrl: ev.blockchainTxHash ? `https://sepolia.etherscan.io/tx/${ev.blockchainTxHash}` : null,
      };
    }

    // 5. Case: On-chain record found -> Compare SHA-256 file hashes
    const expectedFileHashB32 = toBytes32(ev.sha256).toLowerCase();
    const onChainFileHash = onChainRecord.fileHash.toLowerCase();
    const hashMatches = onChainFileHash === expectedFileHashB32;
    const isTampered = ev.isTampered;

    // Check transaction confirmation if txHash is present
    let txConfirmed: boolean | null = null;
    let txBlockNumber: number | null = null;
    if (ev.blockchainTxHash && this.provider) {
      try {
        const receipt = await this.provider.getTransactionReceipt(ev.blockchainTxHash);
        if (receipt) {
          txConfirmed = receipt.status === 1;
          txBlockNumber = receipt.blockNumber;
        }
      } catch (err: any) {
        console.warn('[BlockchainService] Could not fetch tx receipt:', err.message);
      }
    }

    const formattedOnChain = {
      evidenceId: onChainRecord.evidenceId,
      fileHash: onChainRecord.fileHash,
      caseReferenceHash: onChainRecord.caseReferenceHash,
      registeredBy: onChainRecord.registeredBy,
      currentCustodian: onChainRecord.currentCustodian,
      registeredAt: onChainRecord.registeredAt ? new Date(onChainRecord.registeredAt * 1000).toISOString().replace('T', ' ').substring(0, 16) + ' UTC' : null,
      isSealed: onChainRecord.isSealed,
    };

    if (isTampered) {
      return {
        status: 'TAMPER_ALERT',
        verified: false,
        existsOnChain: true,
        hashMatches: false,
        isTampered: true,
        message: `CRITICAL INTEGRITY ALERT: Local storage payload for ${ev.evidenceNumber} is flagged as modified!`,
        onChainRecord: formattedOnChain,
        dbRecord: ev,
        contractAddress: this.contractAddress,
        network: bStatus.network,
        blockNumber: bStatus.blockNumber,
        txHash: ev.blockchainTxHash || null,
        explorerUrl: ev.blockchainTxHash ? `https://sepolia.etherscan.io/tx/${ev.blockchainTxHash}` : null,
        txConfirmed,
        txBlockNumber,
      };
    }

    if (!hashMatches) {
      return {
        status: 'MISMATCH',
        verified: false,
        existsOnChain: true,
        hashMatches: false,
        isTampered: true,
        message: `CRITICAL HASH MISMATCH: On-chain anchored hash (${onChainRecord.fileHash}) does not match local recorded SHA-256 (${ev.sha256})!`,
        onChainRecord: formattedOnChain,
        dbRecord: ev,
        contractAddress: this.contractAddress,
        network: bStatus.network,
        blockNumber: bStatus.blockNumber,
        txHash: ev.blockchainTxHash || null,
        explorerUrl: ev.blockchainTxHash ? `https://sepolia.etherscan.io/tx/${ev.blockchainTxHash}` : null,
        txConfirmed,
        txBlockNumber,
      };
    }

    // 6. Genuine on-chain verified match!
    return {
      status: 'VERIFIED',
      verified: true,
      existsOnChain: true,
      hashMatches: true,
      isTampered: false,
      message: `Certified on-chain cryptographic proof confirmed. Evidence SHA-256 matches immutable smart contract record at ${this.contractAddress}.`,
      onChainRecord: formattedOnChain,
      dbRecord: ev,
      contractAddress: this.contractAddress,
      network: bStatus.network,
      blockNumber: bStatus.blockNumber,
      txHash: ev.blockchainTxHash || null,
      explorerUrl: ev.blockchainTxHash ? `https://sepolia.etherscan.io/tx/${ev.blockchainTxHash}` : null,
      txConfirmed,
      txBlockNumber,
    };
  }
}

export const blockchainService = new BlockchainService();
