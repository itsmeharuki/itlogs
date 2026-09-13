// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * EggBatch - A simple smart contract for anchoring egg batch events to the Besu ledger.
 * 
 * This contract provides the on-chain storage and events for:
 * - Batch creation (minting)
 * - Custody transfers
 * - Regulatory recalls
 * - State hash retrieval
 */
contract EggBatch {
    struct BatchRecord {
        bytes32 stateHash;
        uint256 timestamp;
        uint256 creator;
        string action;
        uint256 quantity;
        address indexed fromUser;
        address indexed toUser;
        bytes metadata;
    }
    
    // Event for batch creation
    event BatchCreated(
        uint256 indexed batchId,
        bytes32 stateHash,
        address creator,
        uint256 quantity,
        string action
    );
    
    // Event for custody transfer
    event Transfer(
        uint256 indexed batchId,
        address fromUser,
        address toUser,
        uint256 quantity,
        bytes32 stateHash,
        string action
    );
    
    // Event for recall
    event Recall(
        uint256 indexed batchId,
        bytes32 stateHash,
        address actor,
        string action
    );
    
    // Mapping of batch IDs to their records
    mapping(uint256 => BatchRecord) public batchRecords;
    mapping(uint256 => uint256) public batchTimestamps;
    uint256 public totalBatches;
    
    // Mapping for tracking ownership
    mapping(uint256 => address) public batchCurrentOwner;
    
    constructor() {
        totalBatches = 0;
    }
    
    /**
     * @dev Record a new batch creation (minting) to the ledger
     * @param _stateHash The SHA-256 hash of the batch's current state
     * @param _quantity The quantity of trays
     * @param _action The action string (e.g., "MINTED")
     */
    function createBatch(bytes32 _stateHash, uint256 _quantity, string calldata _action) external {
        totalBatches++;
        uint256 batchId = totalBatches;
        
        batchRecords[batchId] = BatchRecord({
            stateHash: _stateHash,
            timestamp: block.timestamp,
            creator: msg.sender,
            action: _action,
            quantity: _quantity,
            fromUser: address(0),
            toUser: address(0),
            metadata: ""
        });
        
        batchTimestamps[batchId] = block.timestamp;
        batchCurrentOwner[batchId] = msg.sender;
        
        emit BatchCreated(batchId, _stateHash, msg.sender, _quantity, _action);
    }
    
    /**
     * @dev Record a custody transfer to the ledger
     * @param _stateHash The SHA-256 hash of the batch's current state
     * @param _from The sender address
     * @param _to The receiver address
     * @param _quantity The quantity of trays being transferred
     * @param _action The action string (e.g., "ACCEPTED", "REJECTED")
     */
    function transferBatch(uint256 _batchId, bytes32 _stateHash, address _from, address _to, uint256 _quantity, string calldata _action) external {
        require(batchRecords[_batchId].stateHash == _stateHash, "Invalid state hash");
        
        batchRecords[_batchId] = BatchRecord({
            stateHash: _stateHash,
            timestamp: block.timestamp,
            creator: batchRecords[_batchId].creator,
            action: _action,
            quantity: _quantity,
            fromUser: _from,
            toUser: _to,
            metadata: batchRecords[_batchId].metadata
        });
        
        batchCurrentOwner[_batchId] = _to;
        
        emit Transfer(_batchId, _from, _to, _quantity, _stateHash, _action);
    }
    
    /**
     * @dev Record a regulatory recall to the ledger
     * @param _batchId The batch ID
     * @param _stateHash The SHA-256 hash of the batch's current state
     * @param _actor The actor triggering the recall
     * @param _action The action string (e.g., "RECALLED")
     */
    function recallBatch(uint256 _batchId, bytes32 _stateHash, address _actor, string calldata _action) external {
        require(batchRecords[_batchId].stateHash == _stateHash, "Invalid state hash");
        
        batchRecords[_batchId] = BatchRecord({
            stateHash: _stateHash,
            timestamp: block.timestamp,
            creator: batchRecords[_batchId].creator,
            action: _action,
            quantity: batchRecords[_batchId].quantity,
            fromUser: batchRecords[_batchId].fromUser,
            toUser: address(0),
            metadata: batchRecords[_batchId].metadata
        });
        
        emit Recall(_batchId, _stateHash, _actor, _action);
    }
    
    /**
     * @dev Get the state hash for a batch
     * @param _batchId The batch ID
     * @return The state hash
     */
    function getBatchStateHash(uint256 _batchId) external view returns (bytes32) {
        return batchRecords[_batchId].stateHash;
    }
    
    /**
     * @dev Get the full transaction history for a batch
     * @param _batchId The batch ID
     * @return The batch record
     */
    function getBatchRecord(uint256 _batchId) external view returns (
        bytes32 stateHash,
        uint256 timestamp,
        uint256 creator,
        string action,
        uint256 quantity,
        address fromUser,
        address toUser,
        bytes metadata
    ) {
        return (
            batchRecords[_batchId].stateHash,
            batchRecords[_batchId].timestamp,
            batchRecords[_batchId].creator,
            batchRecords[_batchId].action,
            batchRecords[_batchId].quantity,
            batchRecords[_batchId].fromUser,
            batchRecords[_batchId].toUser,
            batchRecords[_batchId].metadata
        );
    }
    
    /**
     * @dev Check if the ledger is healthy (always true for this mock)
     * @return True if the node is reachable
     */
    function isHealthy() external view returns (bool) {
        return true;
    }
    
    /**
     * @dev Get the full transaction history for a batch
     * @param _batchId The batch ID
     * @return Array of transactions
     */
    function getTransactions(uint256 _batchId) external view returns (uint256[] memory) {
        // Return transaction hashes or IDs
        // In a real implementation, this would query the event logs
        uint256[] memory txs = new uint256[](1);
        txs[0] = _batchId;
        return txs;
    }
}
