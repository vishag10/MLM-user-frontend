import React from 'react';
import { motion } from 'framer-motion';

const RecoveryNotification = ({ isVisible, onDismiss, txHash }) => {
  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -50 }}
      className="fixed top-4 right-4 z-50 max-w-sm"
    >
      <div className="bg-blue-900/90 border border-blue-600/50 rounded-lg p-4 shadow-lg backdrop-blur-sm">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-blue-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-medium text-blue-100 mb-1">
              Transaction Recovery
            </h4>
            <p className="text-xs text-blue-200 mb-2">
              We detected a pending transaction and are verifying its status.
            </p>
            {txHash && (
              <p className="text-xs text-blue-300 font-mono break-all">
                {txHash.slice(0, 20)}...
              </p>
            )}
          </div>
          <button
            onClick={onDismiss}
            className="flex-shrink-0 text-blue-400 hover:text-blue-300 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default RecoveryNotification;