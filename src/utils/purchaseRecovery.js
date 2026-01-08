// Purchase recovery utility for handling page refreshes during transactions
export class PurchaseRecovery {
  static STORAGE_KEY = 'pending_purchase_data';
  static RECOVERY_TIMEOUT = 180000; // 3 minutes

  static savePendingPurchase(data) {
    const purchaseData = {
      ...data,
      timestamp: Date.now(),
      expiresAt: Date.now() + this.RECOVERY_TIMEOUT
    };
    
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(purchaseData));
    } catch (error) {
      console.error('Failed to save pending purchase data:', error);
    }
  }

  static getPendingPurchase() {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return null;

      const data = JSON.parse(stored);
      
      // Check if data has expired
      if (Date.now() > data.expiresAt) {
        this.clearPendingPurchase();
        return null;
      }

      return data;
    } catch (error) {
      console.error('Failed to retrieve pending purchase data:', error);
      this.clearPendingPurchase();
      return null;
    }
  }

  static clearPendingPurchase() {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear pending purchase data:', error);
    }
  }

  static isRecoveryNeeded() {
    const pending = this.getPendingPurchase();
    return pending && pending.txHash && !pending.confirmed;
  }

  static updatePurchaseStatus(txHash, confirmed = true) {
    const pending = this.getPendingPurchase();
    if (pending && pending.txHash === txHash) {
      if (confirmed) {
        this.clearPendingPurchase();
      } else {
        pending.confirmed = false;
        this.savePendingPurchase(pending);
      }
    }
  }
}