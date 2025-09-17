// services/algorandService.ts
import algosdk from 'algosdk';

export interface AlgorandConfig {
  network: 'testnet' | 'mainnet' | 'localnet';
  algodToken: string;
  algodServer: string;
  algodPort: number;
  kmdToken?: string;
  kmdServer?: string;
  kmdPort?: number;
  creatorMnemonic: string;
  loopAssetId?: number;
}

export class AlgorandService {
  private algodClient: algosdk.Algodv2;
  private kmdClient?: algosdk.Kmd;
  private creatorAccount: algosdk.Account;
  private config: AlgorandConfig;

  constructor(config: AlgorandConfig) {
    this.config = config;
    
    // Initialize Algod client
    this.algodClient = new algosdk.Algodv2(
      config.algodToken,
      config.algodServer,
      config.algodPort
    );

    // Initialize KMD client if provided
    if (config.kmdToken && config.kmdServer && config.kmdPort) {
      this.kmdClient = new algosdk.Kmd(
        config.kmdToken,
        config.kmdServer,
        config.kmdPort
      );
    }

    // Initialize creator account from mnemonic
    this.creatorAccount = algosdk.mnemonicToSecretKey(config.creatorMnemonic);
    
    console.log(`ðŸ”— Algorand Service initialized for ${config.network}`);
    console.log(`ðŸ“‹ Creator address: ${this.creatorAccount.addr}`);
  }

  /**
   * Get account balance in ALGO
   */
  async getAccountBalance(address: string): Promise<number> {
    try {
      const accountInfo = await this.algodClient.accountInformation(address).do();
      return Number(accountInfo.amount) / 1000000; // Convert microAlgos to Algos
    } catch (error) {
      console.error('Error getting account balance:', error);
      throw new Error('Failed to get account balance');
    }
  }

  /**
   * Get asset balance for a specific ASA
   */
  async getAssetBalance(address: string, assetId: number): Promise<number> {
    try {
      const accountInfo = await this.algodClient.accountInformation(address).do();
      const asset = accountInfo.assets?.find((a: any) => a['asset-id'] === assetId);
      return asset ? Number(asset.amount) : 0;
    } catch (error) {
      console.error('Error getting asset balance:', error);
      return 0; // Return 0 if account doesn't exist or doesn't have the asset
    }
  }

  /**
   * Get asset information
   */
  async getAssetInfo(assetId: number): Promise<any> {
    try {
      const assetInfo = await this.algodClient.getAssetByID(assetId).do();
      return {
        id: assetId,
        name: assetInfo.params.name,
        unitName: assetInfo.params.unitName,
        total: assetInfo.params.total,
        decimals: assetInfo.params.decimals,
        creator: assetInfo.params.creator,
        url: assetInfo.params.url,
        metadataHash: assetInfo.params.metadataHash
      };
    } catch (error) {
      console.error('Error getting asset info:', error);
      throw new Error('Failed to get asset information');
    }
  }

  /**
   * Create LOOP token as Algorand Standard Asset (ASA)
   */
  async createLoopToken(): Promise<number> {
    try {
      // Get suggested transaction parameters
      const suggestedParams = await this.algodClient.getTransactionParams().do();

      // Create asset creation transaction
      const assetCreateTxn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
        suggestedParams,
        sender: this.creatorAccount.addr,
        defaultFrozen: false,
        unitName: 'LOOP',
        assetName: 'Greenloop Climate Token',
        manager: this.creatorAccount.addr,
        reserve: this.creatorAccount.addr,
        freeze: undefined,
        clawback: undefined,
        assetURL: 'https://greenloop.io/token',
        assetMetadataHash: undefined,
        total: 1000000000, // 1 billion tokens (considering decimals)
        decimals: 0
      });

      // Sign the transaction
      const signedTxn = assetCreateTxn.signTxn(this.creatorAccount.sk);

      // Submit transaction
      const response = await this.algodClient.sendRawTransaction(signedTxn).do();
      const txId = response.txid;

      // Wait for confirmation
      const confirmedTxn = await this.waitForConfirmation(txId);

      // Extract asset ID from transaction
      const assetId = confirmedTxn['asset-index'];
      
      console.log(`âœ… LOOP token created with Asset ID: ${assetId}`);
      return assetId;
    } catch (error) {
      console.error('Error creating LOOP token:', error);
      throw new Error('Failed to create LOOP token');
    }
  }

  /**
   * Mint LOOP tokens to a user's address
   */
  async mintLoopTokens(recipientAddress: string, amount: number): Promise<string> {
  try {
    if (!this.config.loopAssetId) {
      throw new Error('LOOP asset ID not configured');
    }

      // Get suggested transaction parameters
      const suggestedParams = await this.algodClient.getTransactionParams().do();

      // Check if recipient has opted in to the asset
      await this.ensureAssetOptIn(recipientAddress, this.config.loopAssetId);

      // Create asset transfer transaction (from creator to recipient)
      const assetTransferTxn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
        suggestedParams,
        sender: this.creatorAccount.addr,
        receiver: recipientAddress,
        amount: amount,
        assetIndex: this.config.loopAssetId
      });

      // Sign the transaction
      const signedTxn = assetTransferTxn.signTxn(this.creatorAccount.sk);

      // Submit transaction
      const response = await this.algodClient.sendRawTransaction(signedTxn).do();
      const txId = response.txid;

      // Wait for confirmation
      await this.waitForConfirmation(txId);

      console.log(`âœ… Minted ${amount} LOOP tokens to ${recipientAddress}`);
      console.log(`ðŸ“„ Transaction ID: ${txId}`);

      return txId;
    } catch (error) {
      console.error('Error minting LOOP tokens:', error);
      throw new Error('Failed to mint LOOP tokens');
    }
  }

  /**
   * Ensure user has opted in to receive LOOP tokens
   */
  private async ensureAssetOptIn(address: string, assetId: number): Promise<void> {
    try {
      const accountInfo = await this.algodClient.accountInformation(address).do();
      const hasAsset = accountInfo.assets?.some((asset: any) => asset['asset-id'] === assetId) || false;

      if (!hasAsset) {
        // User needs to opt in to the asset
        console.log(`â„¹ï¸ User ${address} needs to opt in to LOOP token`);
        // In a real implementation, you would either:
        // 1. Return an error asking user to opt in
        // 2. Create an opt-in transaction for the user to sign
        // 3. Handle opt-in automatically if you have the user's private key (not recommended)
        
        // For this demo, we'll assume the opt-in is handled on the frontend
        throw new Error('User must opt in to LOOP token first');
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('account does not exist')) {
        throw new Error('Recipient account does not exist on Algorand');
      }
      throw error;
    }
  }

  /**
   * Create opt-in transaction for user to sign
   */
 async createOptInTransaction(userAddress: string, assetId: number): Promise<any> {
  try {
    const suggestedParams = await this.algodClient.getTransactionParams().do();

    const optInTxn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
      sender: userAddress,
      receiver: userAddress,
      amount: 0,
      assetIndex: assetId,
      suggestedParams
    });

    // Return transaction as bytes for signing
    return {
      txn: optInTxn,
      txnBytes: Array.from(algosdk.encodeUnsignedTransaction(optInTxn))
    };
  } catch (error) {
    console.error('Error creating opt-in transaction:', error);
    throw new Error('Failed to create opt-in transaction');
  }
}

  /**
   * Submit signed transaction
   */
  async submitSignedTransaction(signedTxnBytes: Uint8Array): Promise<string> {
    try {
      const response = await this.algodClient.sendRawTransaction(signedTxnBytes).do();
      const txId = response.txid;
      await this.waitForConfirmation(txId);
      return txId;
    } catch (error) {
      console.error('Error submitting signed transaction:', error);
      throw new Error('Failed to submit transaction');
    }
  }

  /**
   * Wait for transaction confirmation
   */
  private async waitForConfirmation(txId: string, maxRounds: number = 4): Promise<any> {
    try {
      const status = await this.algodClient.status().do();
      let lastRound = status.lastRound;

      while (true) {
        const pendingInfo = await this.algodClient.pendingTransactionInformation(txId).do();
        
        if (pendingInfo.confirmedRound !== null && pendingInfo.confirmedRound !== undefined && pendingInfo.confirmedRound > 0) {
          console.log(`✅ Transaction ${txId} confirmed in round ${pendingInfo.confirmedRound}`);
          return pendingInfo;
        }

        if (pendingInfo.poolError) {
          throw new Error(`Transaction ${txId} was rejected: ${pendingInfo.poolError}`);
        }

        lastRound++;
        await this.algodClient.statusAfterBlock(lastRound).do();

        if (lastRound > Number(status.lastRound) + maxRounds) {
          throw new Error(`Transaction ${txId} not confirmed after ${maxRounds} rounds`);
        }
      }
    } catch (error) {
      console.error('Error waiting for confirmation:', error);
      throw new Error('Transaction confirmation failed');
    }
  }

  /**
   * Get transaction history for an account
   */
  async getTransactionHistory(address: string, assetId?: number): Promise<any[]> {
    try {
      // Note: This would typically use the Indexer API for better performance
      // For now, we'll return a placeholder
      console.log(`ðŸ“‹ Getting transaction history for ${address}`);
      return [];
    } catch (error) {
      console.error('Error getting transaction history:', error);
      throw new Error('Failed to get transaction history');
    }
  }

  /**
   * Validate Algorand address
   */
  static isValidAddress(address: string): boolean {
    try {
      return algosdk.isValidAddress(address);
    } catch {
      return false;
    }
  }

  /**
   * Convert microAlgos to Algos
   */
  static microAlgosToAlgos(microAlgos: number): number {
    return microAlgos / 1000000;
  }

  /**
   * Convert Algos to microAlgos
   */
  static algosToMicroAlgos(algos: number): number {
    return Math.round(algos * 1000000);
  }
}