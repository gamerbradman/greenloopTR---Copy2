"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WalletService = void 0;
// services/walletService.ts
const algosdk_1 = __importDefault(require("algosdk"));
class WalletService {
    constructor(algodToken, algodServer, algodPort) {
        this.currentWallet = null;
        this.walletType = null;
        this.algodClient = new algosdk_1.default.Algodv2(algodToken, algodServer, algodPort);
    }
    /**
     * Connect to Pera Wallet
     */
    async connectPeraWallet() {
        try {
            // Dynamic import for Pera Wallet
            // Note: @perawallet/connect would need to be installed
            // const { PeraWalletConnect } = await import('@perawallet/connect');
            throw new Error('Pera Wallet not available - package not installed');
        }
        catch (error) {
            console.error('Failed to connect to Pera Wallet:', error);
            throw new Error('Failed to connect to Pera Wallet');
        }
    }
    /**
     * Connect to MyAlgo Wallet
     */
    async connectMyAlgoWallet() {
        try {
            // Dynamic import for MyAlgo
            // Note: @myalgo/connect would need to be installed
            // const MyAlgoConnect = await import('@myalgo/connect');
            throw new Error('MyAlgo Wallet not available - package not installed');
        }
        catch (error) {
            console.error('Failed to connect to MyAlgo Wallet:', error);
            throw new Error('Failed to connect to MyAlgo Wallet');
        }
    }
    /**
     * Disconnect wallet
     */
    async disconnect() {
        try {
            if (this.currentWallet && this.walletType === 'pera') {
                await this.currentWallet.disconnect();
            }
            this.currentWallet = null;
            this.walletType = null;
            console.log('Wallet disconnected');
        }
        catch (error) {
            console.error('Error disconnecting wallet:', error);
        }
    }
    /**
     * Get wallet state for an address
     */
    async getWalletState(address) {
        try {
            const accountInfo = await this.algodClient.accountInformation(address).do();
            const assets = accountInfo.assets?.map((asset) => ({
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
        }
        catch (error) {
            console.error('Error getting wallet state:', error);
            throw new Error('Failed to get wallet information');
        }
    }
    /**
     * Create asset opt-in transaction
     */
    async createOptInTransaction(address, assetId) {
        try {
            const suggestedParams = await this.algodClient.getTransactionParams().do();
            const optInTxn = algosdk_1.default.makeAssetTransferTxnWithSuggestedParamsFromObject({
                suggestedParams,
                sender: address,
                receiver: address,
                amount: 0,
                assetIndex: assetId
            });
            return optInTxn;
        }
        catch (error) {
            console.error('Error creating opt-in transaction:', error);
            throw new Error('Failed to create opt-in transaction');
        }
    }
    /**
     * Sign transaction with connected wallet
     */
    async signTransaction(transaction) {
        if (!this.currentWallet) {
            throw new Error('No wallet connected');
        }
        try {
            let signedTxn;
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
        }
        catch (error) {
            console.error('Error signing transaction:', error);
            throw new Error('Failed to sign transaction');
        }
    }
    /**
     * Submit signed transaction to network
     */
    async submitTransaction(signedTxn) {
        try {
            const response = await this.algodClient.sendRawTransaction(signedTxn).do();
            const txId = response.txid;
            // Wait for confirmation
            const confirmedTxn = await this.waitForConfirmation(txId);
            return {
                txId: txId,
                confirmedRound: confirmedTxn['confirmed-round']
            };
        }
        catch (error) {
            console.error('Error submitting transaction:', error);
            throw new Error('Failed to submit transaction');
        }
    }
    /**
     * Check if user has opted into asset
     */
    async hasOptedIntoAsset(address, assetId) {
        try {
            const accountInfo = await this.algodClient.accountInformation(address).do();
            return accountInfo.assets?.some((asset) => asset['asset-id'] === assetId) || false;
        }
        catch (error) {
            console.error('Error checking asset opt-in status:', error);
            return false;
        }
    }
    /**
     * Get asset balance for address
     */
    async getAssetBalance(address, assetId) {
        try {
            const accountInfo = await this.algodClient.accountInformation(address).do();
            const asset = accountInfo.assets?.find((a) => a['asset-id'] === assetId);
            return asset ? Number(asset.amount) : 0;
        }
        catch (error) {
            console.error('Error getting asset balance:', error);
            return 0;
        }
    }
    /**
     * Wait for transaction confirmation
     */
    async waitForConfirmation(txId, maxRounds = 4) {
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
        }
        catch (error) {
            console.error('Error waiting for confirmation:', error);
            throw new Error('Transaction confirmation failed');
        }
    }
    /**
     * Create payment transaction
     */
    async createPaymentTransaction(from, to, amount, note) {
        try {
            const suggestedParams = await this.algodClient.getTransactionParams().do();
            const paymentTxn = algosdk_1.default.makePaymentTxnWithSuggestedParamsFromObject({
                suggestedParams,
                sender: from,
                receiver: to,
                amount: algosdk_1.default.algosToMicroalgos(amount),
                note: note ? new TextEncoder().encode(note) : undefined
            });
            return paymentTxn;
        }
        catch (error) {
            console.error('Error creating payment transaction:', error);
            throw new Error('Failed to create payment transaction');
        }
    }
    /**
     * Get available wallet types
     */
    static getAvailableWallets() {
        const wallets = [];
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
    static isValidAddress(address) {
        try {
            return algosdk_1.default.isValidAddress(address);
        }
        catch {
            return false;
        }
    }
}
exports.WalletService = WalletService;
//# sourceMappingURL=walletService.js.map