import { useEffect, useRef } from 'react';
import { confirmPurchase } from '../api/serviceApi';

export const useTransactionVerification = () => {
  const verificationTimers = useRef(new Map());

  const startVerification = (txHash, packageType, amount, onSuccess, onError) => {
    // Clear existing timer for this transaction if any
    if (verificationTimers.current.has(txHash)) {
      clearInterval(verificationTimers.current.get(txHash));
    }

    let attempts = 0;
    const maxAttempts = 18; // 3 minutes with 10-second intervals

    const timer = setInterval(async () => {
      attempts++;
      
      try {
        const confirmRes = await confirmPurchase(txHash, packageType, amount);
        
        if (confirmRes?.success) {
          clearInterval(timer);
          verificationTimers.current.delete(txHash);
          onSuccess?.(confirmRes);
          return;
        }
        
        if (attempts >= maxAttempts) {
          clearInterval(timer);
          verificationTimers.current.delete(txHash);
          onError?.('Verification timeout. Please contact support if payment was deducted.');
        }
      } catch (error) {
        console.error('Verification attempt failed:', error);
        
        if (attempts >= maxAttempts) {
          clearInterval(timer);
          verificationTimers.current.delete(txHash);
          onError?.('Verification failed. Please contact support if payment was deducted.');
        }
      }
    }, 10000); // Check every 10 seconds

    verificationTimers.current.set(txHash, timer);
    return timer;
  };

  const stopVerification = (txHash) => {
    if (verificationTimers.current.has(txHash)) {
      clearInterval(verificationTimers.current.get(txHash));
      verificationTimers.current.delete(txHash);
    }
  };

  const stopAllVerifications = () => {
    verificationTimers.current.forEach(timer => clearInterval(timer));
    verificationTimers.current.clear();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => stopAllVerifications();
  }, []);

  return {
    startVerification,
    stopVerification,
    stopAllVerifications
  };
};