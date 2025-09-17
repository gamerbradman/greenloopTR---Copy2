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
export declare class WalletService {
    private algodClient;
    private currentWallet;
    private walletType;
    constructor(algodToken: string, algodServer: string, algodPort: number);
    /**
     * Connect to Pera Wallet
     */
    connectPeraWallet(): Promise<string[]>;
    /**
     * Connect to MyAlgo Wallet
     */
    connectMyAlgoWallet(): Promise<any[]>;
    /**
     * Disconnect wallet
     */
    disconnect(): Promise<void>;
    /**
     * Get wallet state for an address
     */
    getWalletState(address: string): Promise<WalletState>;
    /**
     * Create asset opt-in transaction
     */
    createOptInTransaction(address: string, assetId: number): Promise<algosdk.Transaction>;
    /**
     * Sign transaction with connected wallet
     */
    signTransaction(transaction: algosdk.Transaction): Promise<Uint8Array>;
    /**
     * Submit signed transaction to network
     */
    submitTransaction(signedTxn: Uint8Array): Promise<TransactionResult>;
    /**
     * Check if user has opted into asset
     */
    hasOptedIntoAsset(address: string, assetId: number): Promise<boolean>;
    /**
     * Get asset balance for address
     */
    getAssetBalance(address: string, assetId: number): Promise<number>;
    /**
     * Wait for transaction confirmation
     */
    private waitForConfirmation;
    /**
     * Create payment transaction
     */
    createPaymentTransaction(from: string, to: string, amount: number, note?: string): Promise<algosdk.Transaction>;
    /**
     * Get available wallet types
     */
    static getAvailableWallets(): string[];
    /**
     * Validate Algorand address
     */
    static isValidAddress(address: string): boolean;
}
//# sourceMappingURL=walletService.d.ts.map