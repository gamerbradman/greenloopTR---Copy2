// src/components/Greenloop.tsx - Enhanced frontend with wallet integration
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { CheckCircle, Leaf, Train, Lightbulb, TreePine, Camera, Clock, Wallet, AlertCircle, Copy, RefreshCw } from 'lucide-react';
import { PeraWalletConnect } from '@perawallet/connect';

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001';
const peraWallet = new PeraWalletConnect();


interface ClimateAction {
  id: string;
  title: string;
  description: string;
  reward: number;
  category: string;
  icon: React.ReactNode;
  color: string;
}

interface User {
  walletAddress: string;
  algoBalance: number;
  loopTokenBalance: number;
  completedActions: string[];
  totalRewards: number;
}

interface VerificationRequest {
  id: string;
  status: 'pending' | 'verified' | 'rejected';
  transactionId?: string;
  rewardAmount?: number;
}

const Greenloop = () => {
  const [selectedAction, setSelectedAction] = useState<ClimateAction | null>(null);
  const [, setUploadedFile] = useState<File | null>(null);
  const [verificationStatus, setVerificationStatus] = useState<'pending' | 'uploading' | 'verifying' | 'minting' | 'verified' | 'rejected'>('pending');
  const [walletConnected, setWalletConnected] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [, setCurrentRequestId] = useState<string | null>(null);
  const [transactionId, setTransactionId] = useState('');
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loopAssetId, setLoopAssetId] = useState<string>('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Climate actions with icons
  const climateActions: ClimateAction[] = [
    {
      id: 'reusable-cups',
      title: 'Use Reusable Cups',
      description: 'Replace single-use cups with reusable alternatives',
      reward: 25,
      icon: <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">♻️</div>,
      color: 'blue',
      category: 'waste-reduction'
    },
    {
      id: 'public-transport',
      title: 'Use Public Transport',
      description: 'Choose eco-friendly transportation options',
      reward: 30,
      icon: <Train className="w-8 h-8 text-green-600" />,
      color: 'green',
      category: 'transportation'
    },
    {
      id: 'plant-trees',
      title: 'Plant Trees',
      description: 'Contribute to reforestation efforts',
      reward: 50,
      icon: <TreePine className="w-8 h-8 text-emerald-600" />,
      color: 'emerald',
      category: 'conservation'
    },
    {
      id: 'use-leds',
      title: 'Use LED Bulbs',
      description: 'Switch to energy-efficient lighting',
      reward: 20,
      icon: <Lightbulb className="w-8 h-8 text-yellow-500" />,
      color: 'yellow',
      category: 'energy'
    }
  ];

  // Fetch token info on component mount
  useEffect(() => {
    fetchTokenInfo();
  }, []);

  // Fetch user data when wallet is connected
  useEffect(() => {
    if (walletConnected && user?.walletAddress) {
      fetchUserData(user.walletAddress);
    }
  }, [walletConnected, user?.walletAddress]);

  const fetchTokenInfo = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/token-info`);
      if (response.ok) {
        const tokenInfo = await response.json();
        setLoopAssetId(tokenInfo.id?.toString() || '12345678');
      }
    } catch (error) {
      console.log('Token info not yet available');
      setLoopAssetId('12345678'); // Fallback for demo
    }
  };

  const fetchUserData = async (walletAddress: string) => {
    try {
      setIsLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/user/${walletAddress}`);
      
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      } else {
        console.error('Failed to fetch user data');
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Mock wallet connection for demo purposes
  const connectWallet = async () => {
  try {
    setIsLoading(true);
    setError(null);
    
    // Connect to Pera Wallet
    const accounts = await peraWallet.connect();
    
    if (accounts.length === 0) {
      throw new Error('No accounts found in wallet');
    }
    
    // Use the first account
    const walletAddress = accounts[0];
    
    console.log('Real wallet connected:', walletAddress);
    
    // Create user object with real wallet address
    const mockUser: User = {
      walletAddress: walletAddress, // This is now the REAL address from Pera wallet
      algoBalance: 0, // Will be fetched from backend
      loopTokenBalance: 0,
      completedActions: [],
      totalRewards: 0
    };
    
    setUser(mockUser);
    setWalletConnected(true);
    
    // Fetch real user data from backend using the real address
    await fetchUserData(walletAddress);
    
  } catch (error) {
    console.error('Failed to connect wallet:', error);
    setError('Failed to connect to Pera Wallet. Make sure you have it installed.');
  } finally {
    setIsLoading(false);
  }
};

  const disconnectWallet = async () => {
  try {
    await peraWallet.disconnect();
  } catch (error) {
    console.error('Error disconnecting:', error);
  }
  setWalletConnected(false);
  setUser(null);
  setError(null);
};

  const handleActionClick = (action: ClimateAction) => {
    if (!walletConnected || !user) {
      setError('Please connect your wallet first');
      return;
    }

    if (user.completedActions.includes(action.id)) {
      setError('You have already completed this action');
      return;
    }
    
    setSelectedAction(action);
    setUploadedFile(null);
    setVerificationStatus('pending');
    setError(null);
  };

const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
  const file = event.target.files?.[0];
  if (!file || !selectedAction || !user) return;

  try {
    setUploadedFile(file);
    setVerificationStatus('uploading');
    setError(null);

    // Step 1: Check if user has opted into LOOP token
    console.log('Checking if wallet has opted into LOOP token...');
    const hasOptedIn = await checkOptInStatus(user.walletAddress);
    
    if (!hasOptedIn) {
      console.log('Wallet needs to opt-in to LOOP token');
      setError('You need to opt-in to receive LOOP tokens. Please approve the opt-in transaction.');
      
      // Create opt-in transaction
      const optInResult = await createOptInTransaction(user.walletAddress);
      if (!optInResult) {
        setError('Failed to create opt-in transaction');
        setVerificationStatus('pending');
        return;
      }
      
      setError(null);
    }

    // Step 2: Submit proof to backend
    const formData = new FormData();
    formData.append('proof', file);
    formData.append('actionId', selectedAction.id);
    formData.append('walletAddress', user.walletAddress);

    console.log('Submitting proof with wallet address:', user.walletAddress);

    const response = await fetch(`${API_BASE_URL}/api/submit-proof`, {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Failed to submit proof');
    }

    setCurrentRequestId(result.requestId);
    setVerificationStatus('verifying');

    // Start polling for verification status
    pollVerificationStatus(result.requestId);

  } catch (error) {
    console.error('Error uploading file:', error);
    setError(error instanceof Error ? error.message : 'Failed to upload proof');
    setVerificationStatus('pending');
  }
};

// Add these helper functions to your component:

const checkOptInStatus = async (walletAddress: string): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/user/${walletAddress}`);
    if (response.ok) {
      const userData = await response.json();
      // If loopTokenBalance exists (even if 0), user has opted in
      return userData.loopTokenBalance !== undefined;
    }
    return false;
  } catch (error) {
    console.error('Error checking opt-in status:', error);
    return false;
  }
};

const createOptInTransaction = async (walletAddress: string): Promise<boolean> => {
  try {
    // Get opt-in transaction from backend
    const response = await fetch(`${API_BASE_URL}/api/create-optin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ walletAddress })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to create opt-in transaction');
    }

    const { transaction } = await response.json();
    
    if (!transaction) {
      // Already opted in
      return true;
    }
    
    // Sign transaction with Pera wallet - CORRECT FORMAT
    const signedTxns = await peraWallet.signTransaction([{
      txn: new Uint8Array(transaction)
    }] as any);

    // Submit signed transaction
    const submitResponse = await fetch(`${API_BASE_URL}/api/submit-transaction`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        signedTransaction: Array.from(signedTxns[0])
      })
    });

    if (submitResponse.ok) {
      console.log('Opt-in transaction successful');
      return true;
    } else {
      const errorData = await submitResponse.json();
      throw new Error(errorData.error || 'Failed to submit opt-in transaction');
    }
  } catch (error) {
    console.error('Opt-in error:', error);
    setError(`Failed to opt-in to LOOP token: ${error instanceof Error ? error.message : 'Unknown error'}`);
    return false;
  }
};

  const pollVerificationStatus = useCallback(async (requestId: string) => {
    const maxAttempts = 60; // 1 minute with 1 second intervals
    let attempts = 0;

    const poll = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/verification-status/${requestId}`);
        
        if (!response.ok) {
          throw new Error('Failed to check verification status');
        }

        const verification: VerificationRequest = await response.json();

        switch (verification.status) {
          case 'pending':
            setVerificationStatus('verifying');
            break;
          case 'verified':
            setVerificationStatus('minting');
            setTimeout(() => {
              setVerificationStatus('verified');
              setTransactionId(verification.transactionId || '');
              
              // Update user data
              if (user && selectedAction) {
                setUser(prev => prev ? {
                  ...prev,
                  loopTokenBalance: prev.loopTokenBalance + selectedAction.reward,
                  completedActions: [...prev.completedActions, selectedAction.id],
                  totalRewards: prev.totalRewards + selectedAction.reward
                } : prev);
              }
              
              // Show transaction modal after a delay
              setTimeout(() => {
                setShowTransactionModal(true);
              }, 1000);
            }, 2000);
            return; // Stop polling
          case 'rejected':
            setVerificationStatus('rejected');
            setError('Verification failed. Please try again with better proof.');
            return; // Stop polling
        }

        // Continue polling if still pending
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(poll, 1000);
        } else {
          setError('Verification timeout. Please try again.');
          setVerificationStatus('rejected');
        }
      } catch (error) {
        console.error('Error polling verification status:', error);
        setError('Failed to check verification status');
        setVerificationStatus('rejected');
      }
    };

    poll();
  }, [user, selectedAction]);

  const closeModal = () => {
    setSelectedAction(null);
    setUploadedFile(null);
    setVerificationStatus('pending');
    setCurrentRequestId(null);
    setError(null);
  };

  const closeTransactionModal = () => {
    setShowTransactionModal(false);
    setTransactionId('');
    closeModal();
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const refreshUserData = () => {
    if (user?.walletAddress) {
      fetchUserData(user.walletAddress);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-emerald-50">
      {/* Header */}
      <header className="bg-white/70 backdrop-blur-md border-b border-green-100 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  Greenloop
                </h1>
                <p className="text-sm text-gray-500">Climate Action Rewards on Algorand</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {walletConnected && user ? (
                <>
                  <div className="bg-white/80 backdrop-blur-sm rounded-2xl px-4 py-2 border border-gray-200/50 shadow-sm">
                    <div className="flex items-center space-x-2">
                      <Leaf className="w-4 h-4 text-green-600" />
                      <span className="font-semibold text-gray-700">{user.loopTokenBalance} LOOP</span>
                    </div>
                  </div>
                  
                  <button
                    onClick={refreshUserData}
                    className="bg-white/80 backdrop-blur-sm rounded-2xl p-2 border border-gray-200/50 shadow-sm hover:bg-white/90 transition-colors"
                    disabled={isLoading}
                  >
                    <RefreshCw className={`w-4 h-4 text-gray-600 ${isLoading ? 'animate-spin' : ''}`} />
                  </button>
                  
                  <div className="flex items-center space-x-2">
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Connected</p>
                      <p className="text-xs text-gray-500 font-mono">{user.walletAddress.substring(0, 8)}...</p>
                    </div>
                    <button
                      onClick={disconnectWallet}
                      className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-2 rounded-xl transition-colors text-sm"
                    >
                      Disconnect
                    </button>
                  </div>
                </>
              ) : (
                <button
                  onClick={connectWallet}
                  disabled={isLoading}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 rounded-2xl font-medium transition-all duration-200 flex items-center space-x-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <Wallet className="w-5 h-5" />
                  )}
                  <span>{isLoading ? 'Connecting...' : 'Connect Wallet'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Take Climate Action, Earn LOOP Tokens
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-6">
            Complete sustainable actions and earn LOOP tokens as Algorand Standard Assets (ASA)
          </p>
          
          {!walletConnected && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 max-w-md mx-auto">
              <div className="flex items-center justify-center space-x-2 text-amber-700">
                <AlertCircle className="w-5 h-5" />
                <span className="text-sm font-medium">Connect your wallet to start earning rewards</span>
              </div>
            </div>
          )}
          
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 max-w-md mx-auto mt-4">
              <div className="flex items-center justify-center space-x-2 text-red-700">
                <AlertCircle className="w-5 h-5" />
                <span className="text-sm font-medium">{error}</span>
              </div>
            </div>
          )}
        </div>

        {/* Token Info Banner */}
        {walletConnected && user && (
          <div className="bg-gradient-to-r from-green-100 to-emerald-100 border border-green-200 rounded-3xl p-6 mb-12">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-green-800 mb-1">LOOP Token (ASA)</h3>
                <p className="text-green-600 text-sm">Asset ID: {loopAssetId}</p>
                <p className="text-green-600 text-sm">Algorand Standard Asset for climate rewards</p>
                <p className="text-green-600 text-sm">Total Rewards Earned: {user.totalRewards} LOOP</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-green-800">{user.loopTokenBalance}</p>
                <p className="text-green-600 text-sm">LOOP Balance</p>
              </div>
            </div>
          </div>
        )}

        {/* Action Cards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {climateActions.map((action) => {
            const isCompleted = user?.completedActions.includes(action.id) || false;
            
            return (
              <div
                key={action.id}
                onClick={() => !isCompleted && handleActionClick(action)}
                className={`group relative bg-white/80 backdrop-blur-sm rounded-3xl p-6 border transition-all duration-300 hover:scale-105 hover:shadow-xl ${
                  !walletConnected 
                    ? 'cursor-not-allowed opacity-60' 
                    : isCompleted 
                      ? 'border-green-200 bg-green-50/50 cursor-default' 
                      : 'border-gray-200/50 hover:border-green-300 cursor-pointer'
                }`}
              >
                {isCompleted && (
                  <div className="absolute top-3 right-3">
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  </div>
                )}
                
                <div className="text-center">
                  <div className="flex justify-center mb-4">
                    {action.icon}
                  </div>
                  
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    {action.title}
                  </h3>
                  
                  <p className="text-sm text-gray-600 mb-4">
                    {action.description}
                  </p>
                  
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    isCompleted 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-blue-100 text-blue-700'
                  }`}>
                    {isCompleted ? 'Completed' : `+${action.reward} LOOP`}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Upload Modal */}
      {selectedAction && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="text-center mb-6">
              <div className="flex justify-center mb-4">
                {selectedAction.icon}
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                {selectedAction.title}
              </h3>
              <p className="text-gray-600">
                Upload proof to earn {selectedAction.reward} LOOP tokens
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-3 mb-4">
                <p className="text-red-700 text-sm text-center">{error}</p>
              </div>
            )}

            {verificationStatus === 'pending' && (
              <div className="space-y-4">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:border-green-400 transition-colors cursor-pointer"
                >
                  <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">Upload photo or video proof</p>
                  <p className="text-sm text-gray-500">JPG, PNG, MP4 up to 10MB</p>
                </div>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
            )}

            {verificationStatus === 'uploading' && (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mx-auto"></div>
                <div>
                  <h4 className="text-lg font-semibold text-blue-600 mb-2">Uploading Proof...</h4>
                  <p className="text-gray-600">Submitting your climate action proof</p>
                </div>
              </div>
            )}

            {verificationStatus === 'verifying' && (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto"></div>
                <div>
                  <h4 className="text-lg font-semibold text-gray-800 mb-2">Verifying Action...</h4>
                  <p className="text-gray-600">Validating your climate action proof</p>
                  <div className="flex items-center justify-center mt-2 text-sm text-gray-500">
                    <Clock className="w-4 h-4 mr-1" />
                    <span>This may take up to 10 seconds</span>
                  </div>
                </div>
              </div>
            )}

            {verificationStatus === 'minting' && (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mx-auto"></div>
                <div>
                  <h4 className="text-lg font-semibold text-blue-600 mb-2">Minting LOOP Tokens...</h4>
                  <p className="text-gray-600">Creating ASA transaction on Algorand blockchain</p>
                  <div className="bg-blue-50 rounded-2xl p-4 border border-blue-200 mt-4">
                    <p className="text-blue-700 text-sm font-medium">Blockchain Transaction in Progress</p>
                    <p className="text-blue-600 text-xs">Asset ID: {loopAssetId}</p>
                  </div>
                </div>
              </div>
            )}

            {verificationStatus === 'verified' && (
              <div className="text-center space-y-4">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
                <div>
                  <h4 className="text-lg font-semibold text-green-600 mb-2">Tokens Minted Successfully!</h4>
                  <p className="text-gray-600 mb-4">
                    {selectedAction.reward} LOOP tokens have been minted and added to your wallet
                  </p>
                  <div className="bg-green-50 rounded-2xl p-4 border border-green-200">
                    <p className="text-green-700 font-medium">ASA Transaction Confirmed</p>
                    <p className="text-sm text-green-600">Algorand blockchain verified</p>
                    {transactionId && (
                      <p className="text-xs text-green-500 font-mono mt-1">TX: {transactionId}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {verificationStatus === 'rejected' && (
              <div className="text-center space-y-4">
                <AlertCircle className="w-16 h-16 text-red-500 mx-auto" />
                <div>
                  <h4 className="text-lg font-semibold text-red-600 mb-2">Verification Failed</h4>
                  <p className="text-gray-600 mb-4">
                    Your submission could not be verified. Please try again with clearer proof.
                  </p>
                </div>
              </div>
            )}

            <div className="flex space-x-3 mt-6">
              {verificationStatus === 'pending' || verificationStatus === 'rejected' ? (
                <button
                  onClick={closeModal}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-2xl hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              ) : verificationStatus === 'verified' ? (
                <button
                  onClick={closeModal}
                  className="flex-1 px-4 py-3 bg-green-500 text-white rounded-2xl hover:bg-green-600 transition-colors"
                >
                  Close
                </button>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Transaction Success Modal */}
      {showTransactionModal && selectedAction && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="text-center space-y-4">
              <CheckCircle className="w-20 h-20 text-green-500 mx-auto" />
              <h3 className="text-2xl font-bold text-green-600">Transaction Complete!</h3>
              <p className="text-gray-600">Your LOOP tokens have been successfully minted on Algorand</p>
              
              <div className="bg-gray-50 rounded-2xl p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount:</span>
                  <span className="font-semibold">{selectedAction.reward} LOOP</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Asset ID:</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-sm">{loopAssetId}</span>
                    <button onClick={() => copyToClipboard(loopAssetId)} className="text-blue-500 hover:text-blue-700">
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {transactionId && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Transaction:</span>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-sm">{transactionId.substring(0, 8)}...</span>
                      <button onClick={() => copyToClipboard(transactionId)} className="text-blue-500 hover:text-blue-700">
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
              
              <button
                onClick={closeTransactionModal}
                className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-2xl font-medium hover:from-green-600 hover:to-green-700 transition-all"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Greenloop;