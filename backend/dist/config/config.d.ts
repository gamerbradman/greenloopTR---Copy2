export declare const config: {
    port: string | number;
    nodeEnv: string;
    algorand: {
        network: "testnet" | "mainnet" | "localnet";
        algodToken: string;
        algodServer: string;
        algodPort: number;
        kmdToken: string | undefined;
        kmdServer: string | undefined;
        kmdPort: number | undefined;
        creatorMnemonic: string;
        loopAssetId: number;
    };
    database: {
        type: string;
        path: string;
    };
    uploads: {
        maxSize: number;
        allowedTypes: string[];
        directory: string;
    };
    verification: {
        autoVerifyDelay: number;
        enableAIVerification: boolean;
        openaiApiKey: string | undefined;
    };
};
//# sourceMappingURL=config.d.ts.map