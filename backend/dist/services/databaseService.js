"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseService = void 0;
// services/databaseService.ts
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
class DatabaseService {
    constructor(dbPath = './data/database.json') {
        this.dbPath = dbPath;
        this.data = {
            users: {},
            verificationRequests: {},
            metadata: {
                lastUpdated: new Date(),
                totalUsers: 0,
                totalRewards: 0
            }
        };
        this.initDatabase();
        this.loadData();
        console.log('ðŸ“ Database Service initialized');
    }
    /**
     * Initialize database file and directory if they don't exist
     */
    initDatabase() {
        const dbDir = path_1.default.dirname(this.dbPath);
        // Create data directory if it doesn't exist
        if (!fs_1.default.existsSync(dbDir)) {
            fs_1.default.mkdirSync(dbDir, { recursive: true });
        }
        // Create database file if it doesn't exist
        if (!fs_1.default.existsSync(this.dbPath)) {
            const initialData = {
                users: {},
                verificationRequests: {},
                metadata: {
                    lastUpdated: new Date(),
                    totalUsers: 0,
                    totalRewards: 0
                }
            };
            this.saveData(initialData);
        }
    }
    /**
     * Load data from JSON file
     */
    loadData() {
        try {
            const rawData = fs_1.default.readFileSync(this.dbPath, 'utf8');
            this.data = JSON.parse(rawData);
            // Convert string dates back to Date objects
            this.data.metadata.lastUpdated = new Date(this.data.metadata.lastUpdated);
            Object.values(this.data.users).forEach(user => {
                user.joinedAt = new Date(user.joinedAt);
            });
            Object.values(this.data.verificationRequests).forEach(request => {
                request.timestamp = new Date(request.timestamp);
            });
        }
        catch (error) {
            console.error('Error loading database:', error);
            this.data = {
                users: {},
                verificationRequests: {},
                metadata: {
                    lastUpdated: new Date(),
                    totalUsers: 0,
                    totalRewards: 0
                }
            };
        }
    }
    /**
     * Save data to JSON file
     */
    saveData(data) {
        try {
            const dataToSave = data || this.data;
            dataToSave.metadata.lastUpdated = new Date();
            fs_1.default.writeFileSync(this.dbPath, JSON.stringify(dataToSave, null, 2));
        }
        catch (error) {
            console.error('Error saving database:', error);
            throw new Error('Failed to save database');
        }
    }
    /**
     * Get user by wallet address
     */
    async getUser(walletAddress) {
        return this.data.users[walletAddress] || null;
    }
    /**
     * Create or update user
     */
    async saveUser(user) {
        const isNewUser = !this.data.users[user.walletAddress];
        this.data.users[user.walletAddress] = {
            ...user,
            joinedAt: user.joinedAt || new Date()
        };
        if (isNewUser) {
            this.data.metadata.totalUsers++;
        }
        this.saveData();
    }
    /**
     * Add completed action for user
     */
    async addCompletedAction(walletAddress, actionId, rewardAmount = 0) {
        let user = this.data.users[walletAddress];
        if (!user) {
            user = {
                walletAddress,
                completedActions: [],
                totalRewards: 0,
                joinedAt: new Date()
            };
            this.data.metadata.totalUsers++;
        }
        // Don't add duplicate actions
        if (!user.completedActions.includes(actionId)) {
            user.completedActions.push(actionId);
            user.totalRewards += rewardAmount;
            this.data.metadata.totalRewards += rewardAmount;
        }
        this.data.users[walletAddress] = user;
        this.saveData();
    }
    /**
     * Save verification request
     */
    async saveVerificationRequest(request) {
        const id = this.generateId();
        const fullRequest = {
            ...request,
            id,
            timestamp: request.timestamp || new Date()
        };
        this.data.verificationRequests[id] = fullRequest;
        this.saveData();
        return id;
    }
    /**
     * Get verification request by ID
     */
    async getVerificationRequest(id) {
        return this.data.verificationRequests[id] || null;
    }
    /**
     * Update verification status
     */
    async updateVerificationStatus(id, status, transactionId, rewardAmount) {
        const request = this.data.verificationRequests[id];
        if (!request) {
            throw new Error('Verification request not found');
        }
        request.status = status;
        if (transactionId) {
            request.transactionId = transactionId;
        }
        if (rewardAmount) {
            request.rewardAmount = rewardAmount;
        }
        this.saveData();
    }
    /**
     * Get all verification requests for a user
     */
    async getUserVerificationRequests(walletAddress) {
        return Object.values(this.data.verificationRequests)
            .filter(request => request.walletAddress === walletAddress)
            .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    }
    /**
     * Get pending verification requests
     */
    async getPendingVerificationRequests() {
        return Object.values(this.data.verificationRequests)
            .filter(request => request.status === 'pending')
            .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    }
    /**
     * Get database statistics
     */
    async getStats() {
        const totalRequests = Object.keys(this.data.verificationRequests).length;
        const verifiedRequests = Object.values(this.data.verificationRequests)
            .filter(r => r.status === 'verified').length;
        const rejectedRequests = Object.values(this.data.verificationRequests)
            .filter(r => r.status === 'rejected').length;
        const pendingRequests = Object.values(this.data.verificationRequests)
            .filter(r => r.status === 'pending').length;
        return {
            users: this.data.metadata.totalUsers,
            totalRequests,
            verifiedRequests,
            rejectedRequests,
            pendingRequests,
            totalRewards: this.data.metadata.totalRewards,
            lastUpdated: this.data.metadata.lastUpdated
        };
    }
    /**
     * Generate unique ID
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substring(2);
    }
    /**
     * Backup database
     */
    async backup() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupPath = this.dbPath.replace('.json', `_backup_${timestamp}.json`);
        fs_1.default.copyFileSync(this.dbPath, backupPath);
        return backupPath;
    }
    /**
     * Clear all data (use with caution)
     */
    async clearAll() {
        this.data = {
            users: {},
            verificationRequests: {},
            metadata: {
                lastUpdated: new Date(),
                totalUsers: 0,
                totalRewards: 0
            }
        };
        this.saveData();
    }
}
exports.DatabaseService = DatabaseService;
//# sourceMappingURL=databaseService.js.map