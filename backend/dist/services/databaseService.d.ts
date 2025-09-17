export interface User {
    walletAddress: string;
    completedActions: string[];
    totalRewards: number;
    joinedAt: Date;
}
export interface VerificationRequest {
    id: string;
    actionId: string;
    walletAddress: string;
    proofFile: string;
    timestamp: Date;
    status: 'pending' | 'verified' | 'rejected';
    transactionId?: string;
    rewardAmount?: number;
}
export interface DatabaseSchema {
    users: {
        [walletAddress: string]: User;
    };
    verificationRequests: {
        [id: string]: VerificationRequest;
    };
    metadata: {
        lastUpdated: Date;
        totalUsers: number;
        totalRewards: number;
    };
}
export declare class DatabaseService {
    private dbPath;
    private data;
    constructor(dbPath?: string);
    /**
     * Initialize database file and directory if they don't exist
     */
    private initDatabase;
    /**
     * Load data from JSON file
     */
    private loadData;
    /**
     * Save data to JSON file
     */
    private saveData;
    /**
     * Get user by wallet address
     */
    getUser(walletAddress: string): Promise<User | null>;
    /**
     * Create or update user
     */
    saveUser(user: User): Promise<void>;
    /**
     * Add completed action for user
     */
    addCompletedAction(walletAddress: string, actionId: string, rewardAmount?: number): Promise<void>;
    /**
     * Save verification request
     */
    saveVerificationRequest(request: Omit<VerificationRequest, 'id'>): Promise<string>;
    /**
     * Get verification request by ID
     */
    getVerificationRequest(id: string): Promise<VerificationRequest | null>;
    /**
     * Update verification status
     */
    updateVerificationStatus(id: string, status: 'pending' | 'verified' | 'rejected', transactionId?: string, rewardAmount?: number): Promise<void>;
    /**
     * Get all verification requests for a user
     */
    getUserVerificationRequests(walletAddress: string): Promise<VerificationRequest[]>;
    /**
     * Get pending verification requests
     */
    getPendingVerificationRequests(): Promise<VerificationRequest[]>;
    /**
     * Get database statistics
     */
    getStats(): Promise<any>;
    /**
     * Generate unique ID
     */
    private generateId;
    /**
     * Backup database
     */
    backup(): Promise<string>;
    /**
     * Clear all data (use with caution)
     */
    clearAll(): Promise<void>;
}
//# sourceMappingURL=databaseService.d.ts.map