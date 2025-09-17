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
export declare class AlgorandService {
    private algodClient;
    private kmdClient?;
    private creatorAccount;
    private config;
    constructor(config: AlgorandConfig);
    /**
     * Get account balance in ALGO
     */
    getAccountBalance(address: string): Promise<number>;
    /**
     * Get asset balance for a specific ASA
     */
    getAssetBalance(address: string, assetId: number): Promise<number>;
    /**
     * Get asset information
     */
    getAssetInfo(assetId: number): Promise<any>;
    /**
     * Create LOOP token as Algorand Standard Asset (ASA)
     */
    createLoopToken(): Promise<number>;
    /**
     * Mint LOOP tokens to a user's address
     */
    mintLoopTokens(recipientAddress: string, amount: number): Promise<string>;
    /**
     * Ensure user has opted in to receive LOOP tokens
     */
    private ensureAssetOptIn;
    /**
     * Create opt-in transaction for user to sign
     */
    createOptInTransaction(userAddress: string, assetId: number): Promise<any>;
    /**
     * Submit signed transaction
     */
    submitSignedTransaction(signedTxnBytes: Uint8Array): Promise<string>;
    /**
     * Wait for transaction confirmation
     */
    private waitForConfirmation;
    /**
     * Get transaction history for an account
     */
    getTransactionHistory(address: string, assetId?: number): Promise<any[]>;
    /**
     * Validate Algorand address
     */
    static isValidAddress(address: string): boolean;
    /**
     * Convert microAlgos to Algos
     */
    static microAlgosToAlgos(microAlgos: number): number;
    /**
     * Convert Algos to microAlgos
     */
    static algosToMicroAlgos(algos: number): number;
}
//# sourceMappingURL=algorandService.d.ts.map