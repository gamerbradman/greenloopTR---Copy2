// services/walletService.ts
import algosdk from 'algosdk';

export interface WalletState {
  connected: boolean;
  address: string;
  balance: number;
  assets: AssetHolding[];
}

export interface AssetHolding {
  assetId: number;
  amount: number;
  name?: string;
  unitName?: string;
}

export interface TransactionResult {
  txId: string;
  confirmedRound?: number;
}

export class WalletService {
  private algodClient: algosdk.Algodv2;
  private currentWallet: any = null;
  private walletType: 'pera' | 'myalgo' | 'walletconnect' | null = null;

  constructor(algodToken: string, algodServer: string, algodPort: number) {
    this.algodClient = new algosdk.Algodv2(algodToken, algodServer, algodPort);
  }

  /**
   * Connect to Pera Wallet
   */
  async connectPeraWallet(): Promise<string[]> {
    try {
      // Dynamic import for Pera Wallet
      // Note: @perawallet/connect would need to be installed
      // const { PeraWalletConnect } = await import('@perawallet/connect');
      throw new Error('Pera Wallet not available - package not installed');
    } catch (error) {
      console.error('Failed to connect to Pera Wallet:', error);
      throw new Error('Failed to connect to Pera Wallet');
    }
  }

  /**
   * Connect to MyAlgo Wallet
   */
  async connectMyAlgoWallet(): Promise<any[]> {
    try {
      // Dynamic import for MyAlgo
      // Note: @myalgo/connect would need to be installed
      // const MyAlgoConnect = await import('@myalgo/connect');
      throw new Error('MyAlgo Wallet not available - package not installed');
    } catch (error) {
      console.error('Failed to connect to MyAlgo Wallet:', error);
      throw new Error('Failed to connect to MyAlgo Wallet');
    }
  }

  /**
   * Disconnect wallet
   */
  async disconnect(): Promise<void> {
    try {
      if (this.currentWallet && this.walletType === 'pera') {
        await this.currentWallet.disconnect();
      }
      
      this.currentWallet = null;
      this.walletType = null;
      
      console.log('Wallet disconnected');
    } catch (error) {
      console.error('Error disconnecting wallet:', error);
    }
  }

  /**
   * Get wallet state for an address
   */
  async getWalletState(address: string): Promise<WalletState> {
    try {
      const accountInfo = await this.algodClient.accountInformation(address).do();
      
      const assets: AssetHolding[] = accountInfo.assets?.map((asset: any) => ({
        assetId: asset['asset-id'],
        amount: asset.amount,
        name: asset.name,
        unitName: asset['unit-name']
      })) || [];

      return {
        connected: true,
        address: address,
        balance: Number(accountInfo.amount) / 1000000, // Convert microAlgos to Algos
        assets: assets
      };
    } catch (error) {
      console.error('Error getting wallet state:', error);
      throw new Error('Failed to get wallet information');
    }
  }

  /**
   * Create asset opt-in transaction
   */
  async createOptInTransaction(address: string, assetId: number): Promise<algosdk.Transaction> {
    try {
      const suggestedParams = await this.algodClient.getTransactionParams().do();
      
      const optInTxn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
        suggestedParams,
        sender: address,
        receiver: address,
        amount: 0,
        assetIndex: assetId
      });

      return optInTxn;
    } catch (error) {
      console.error('Error creating opt-in transaction:', error);
      throw new Error('Failed to create opt-in transaction');
    }
  }

  /**
   * Sign transaction with connected wallet
   */
  async signTransaction(transaction: algosdk.Transaction): Promise<Uint8Array> {
    if (!this.currentWallet) {
      throw new Error('No wallet connected');
    }

    try {
      let signedTxn: Uint8Array;

      switch (this.walletType) {
        case 'pera':
          const txnsToSign = [{ txn: transaction }];
          const signedTxns = await this.currentWallet.signTransaction([txnsToSign]);
          signedTxn = signedTxns[0];
          break;
          
        case 'myalgo':
          const signedTx = await this.currentWallet.signTransaction(transaction.toByte());
          signedTxn = signedTx.blob;
          break;
          
        default:
          throw new Error('Unsupported wallet type');
      }

      return signedTxn;
    } catch (error) {
      console.error('Error signing transaction:', error);
      throw new Error('Failed to sign transaction');
    }
  }

  /**
   * Submit signed transaction to network
   */
  async submitTransaction(signedTxn: Uint8Array): Promise<TransactionResult> {
    try {
      const response = await this.algodClient.sendRawTransaction(signedTxn).do();
      const txId = response.txid;
      
      // Wait for confirmation
      const confirmedTxn = await this.waitForConfirmation(txId);
      
      return {
        txId: txId,
        confirmedRound: confirmedTxn['confirmed-round']
      };
    } catch (error) {
      console.error('Error submitting transaction:', error);
      throw new Error('Failed to submit transaction');
    }
  }

  /**
   * Check if user has opted into asset
   */
  async hasOptedIntoAsset(address: string, assetId: number): Promise<boolean> {
    try {
      const accountInfo = await this.algodClient.accountInformation(address).do();
      return accountInfo.assets?.some((asset: any) => asset['asset-id'] === assetId) || false;
    } catch (error) {
      console.error('Error checking asset opt-in status:', error);
      return false;
    }
  }

  /**
   * Get asset balance for address
   */
  async getAssetBalance(address: string, assetId: number): Promise<number> {
    try {
      const accountInfo = await this.algodClient.accountInformation(address).do();
      const asset = accountInfo.assets?.find((a: any) => a['asset-id'] === assetId);
      return asset ? Number(asset.amount) : 0;
    } catch (error) {
      console.error('Error getting asset balance:', error);
      return 0;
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
          console.log(`Transaction ${txId} confirmed in round ${pendingInfo.confirmedRound}`);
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
   * Create payment transaction
   */
  async createPaymentTransaction(
    from: string, 
    to: string, 
    amount: number,
    note?: string
  ): Promise<algosdk.Transaction> {
    try {
      const suggestedParams = await this.algodClient.getTransactionParams().do();
      
      const paymentTxn = algosdk.makePaymentTxnWithSuggestedParamsFromObject({
        suggestedParams,
        sender: from,
        receiver: to,
        amount: algosdk.algosToMicroalgos(amount),
        note: note ? new TextEncoder().encode(note) : undefined
      });

      return paymentTxn;
    } catch (error) {
      console.error('Error creating payment transaction:', error);
      throw new Error('Failed to create payment transaction');
    }
  }

  /**
   * Get available wallet types
   */
  static getAvailableWallets(): string[] {
    const wallets: string[] = [];
    
    // Note: This would be used in a browser environment
    // For now, return empty array since wallet packages are not installed
    // if (typeof window !== 'undefined') {
    //   wallets.push('pera', 'myalgo');
    //   
    //   // Check for WalletConnect support
    //   if (window.localStorage) {
    //     wallets.push('walletconnect');
    //   }
    // }
    
    return wallets;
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
}