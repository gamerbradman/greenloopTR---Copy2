export interface VerificationRequest {
    actionId: string;
    walletAddress: string;
    proofFile: string;
    timestamp: Date;
    status: 'pending' | 'verified' | 'rejected';
}
export declare class VerificationService {
    constructor();
    /**
     * Process verification request (simulated for demo)
     */
    processVerification(requestId: string, request: VerificationRequest): Promise<boolean>;
    /**
     * Validate proof file and content
     */
    private validateProof;
    /**
     * Validate proof based on action type
     */
    private validateProofForAction;
    /**
     * AI-powered content verification (placeholder for future implementation)
     */
    private verifyContentWithAI;
    /**
     * Check for duplicate submissions
     */
    checkForDuplicates(walletAddress: string, actionId: string): Promise<boolean>;
    /**
     * Generate verification report
     */
    generateVerificationReport(request: VerificationRequest, result: boolean): any;
    /**
     * Utility function to delay execution
     */
    private delay;
    /**
     * Get verification statistics
     */
    getVerificationStats(): Promise<any>;
}
//# sourceMappingURL=verificationService.d.ts.map