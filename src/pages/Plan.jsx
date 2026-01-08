import React, { useState, useEffect } from 'react'
import { confirmPurchase, initiatePurchase, planPackages, purchasePackages, purchasedPackages, userDashboard } from '../api/serviceApi'
import { motion, AnimatePresence } from 'framer-motion'
import { useToast } from '../context/ToastContext'
import { useAccount, useWalletClient } from 'wagmi'
import { BrowserProvider, Contract, ethers, parseUnits } from 'ethers'
import tether from '../assets/plan/tether.png'
import tetherselected from '../assets/plan/tetherSelected.png'
import TokenModal from './TokenModal'
import SuccessModal from './SuccessModal'
import { FaWallet } from "react-icons/fa";
import { useTransactionVerification } from '../hooks/useTransactionVerification';
import { PurchaseRecovery } from '../utils/purchaseRecovery';
import RecoveryNotification from '../components/RecoveryNotification';

const Plan = () => {
  const [activeTab, setActiveTab] = useState("available");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [hoveredPlan, setHoveredPlan] = useState(null);
  const [hoveredPurchased, setHoveredPurchased] = useState(null);
  const [planData, setPlanData] = useState([])
  const [purchasedData, setPurchasedData] = useState([])
  const [loading, setLoading] = useState(null);
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [activeBinaryPackages, setActiveBinaryPackages] = useState([]);
  const [planAmount, setplanAmount] = useState('');
  const [dashboardData, setdashboardData] = useState('')
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedPackageType, setSelectedPackageType] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [pendingTxHash, setPendingTxHash] = useState(null);
  const [countdownTime, setCountdownTime] = useState(180); // 3 minutes
  const [isVerifying, setIsVerifying] = useState(false);
  const [showRecoveryNotification, setShowRecoveryNotification] = useState(false);

  const { showToast } = useToast();
  const { isConnected, address } = useAccount();
  const { data: walletClient } = useWalletClient();
  const { startVerification, stopVerification } = useTransactionVerification();

  const signupAddress = "0x2a4D7158fCCb6818935808b604FEf80bf3F2ace1";
  const usdtAddress = "0x55d398326f99059fF775485246999027B3197955";
  const usdtAbi = [
    "function transfer(address to, uint256 amount) returns (bool)",
    "function balanceOf(address owner) view returns (uint256)",
    "function decimals() view returns (uint8)"
  ];

  // dummy hash--------------------------------------------------
  const transactionHash = '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef'


  const fetchPlans = async () => {
    try {
      const response = await planPackages()
      console.log(response.data)
      setPlanData(response.data)
    } catch (error) {
      console.error('failed to fetch packages');
    }
  }
  useEffect(() => {
    fetchPlans();
    
    // Check for pending purchase recovery on component mount
    const checkPendingPurchase = () => {
      if (PurchaseRecovery.isRecoveryNeeded()) {
        const pending = PurchaseRecovery.getPendingPurchase();
        if (pending) {
          setIsProcessing(true);
          setPendingTxHash(pending.txHash);
          setSelectedPackageType(pending.packageType);
          setShowRecoveryNotification(true);
          
          showToast('Recovering pending purchase...');
          
          // Start verification for recovered transaction
          startVerification(
            pending.txHash,
            pending.packageType,
            pending.amount,
            (confirmRes) => {
              setSuccessMessage(confirmRes.message || 'Package purchased successfully!');
              setShowSuccessModal(true);
              fetchPurchasedPlans();
              resetPurchaseState();
            },
            (error) => {
              showToast(error);
              resetPurchaseState();
            }
          );
        }
      }
    };
    
    // Only check for recovery if wallet is connected
    if (isConnected) {
      checkPendingPurchase();
    }
  }, [isConnected])
  useEffect(() => {
    const getdashboardData = async () => {
      try {
        const response = await userDashboard()
        console.log(response)
        setdashboardData(response.data)
      } catch (error) {
        console.error('failed to fetch profile');
      }
    }
    getdashboardData();
  }, [])

  const handleInvest = (packageType) => {
    if (!isConnected) {
      showToast('Please connect your wallet first');
      return;
    }

    if (!walletClient) {
      showToast('No wallet client found');
      return;
    }

    setSelectedPackageType(packageType);
    setShowConfirmModal(true);
  };

  const resetPurchaseState = () => {
    setIsProcessing(false);
    setPendingTxHash(null);
    setCountdownTime(180);
    setIsVerifying(false);
    PurchaseRecovery.clearPendingPurchase();
  };

  const verifyTransactionStatus = async (txHash, packageType, amount) => {
    setIsVerifying(true);
    try {
      const confirmRes = await confirmPurchase(txHash, packageType, amount);
      if (confirmRes?.success) {
        setSuccessMessage(confirmRes.message || 'Package purchased successfully!');
        setShowSuccessModal(true);
        fetchPurchasedPlans();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Verification failed:', error);
      return false;
    } finally {
      setIsVerifying(false);
    }
  };

  const confirmInvestment = async () => {
    setShowConfirmModal(false);
    setIsProcessing(true);
    setCountdownTime(180);

    try {
      const res = await initiatePurchase(selectedPackageType, address);
      if (res.success) {
        const packageAmount = res?.data?.packageAmount;
        
        // Reset countdown to 3 minutes
        setCountdownTime(180);
        
        try {
          const provider = new ethers.BrowserProvider(walletClient.transport);
          const signer = await provider.getSigner();

          const usdtContract = new ethers.Contract(
            "0x55d398326f99059fF775485246999027B3197955",
            ["function transfer(address to, uint256 amount) returns (bool)"],
            signer
          );

          const amount = ethers.parseUnits(packageAmount.toString(), 18);
          const tx = await usdtContract.transfer(
            "0x728B3E0CC9dd5252799A306b2a5FF242d0aDE8BF",
            amount
          );

          // Store transaction hash for verification and recovery
          setPendingTxHash(tx.hash);
          
          // Save purchase data for recovery in case of page refresh
          PurchaseRecovery.savePendingPurchase({
            txHash: tx.hash,
            packageType: selectedPackageType,
            amount: packageAmount,
            address: address,
            confirmed: false
          });
          
          const receipt = await tx.wait();
          console.log("Transaction Hash:", receipt.hash);

          if (!receipt?.status) {
            showToast('Payment transaction failed');
            resetPurchaseState();
            return;
          }

          // Attempt immediate confirmation
          const confirmed = await verifyTransactionStatus(receipt.hash, selectedPackageType, packageAmount);
          
          if (confirmed) {
            resetPurchaseState();
          } else {
            // If immediate confirmation fails, start background verification
            showToast('Transaction completed. Verifying purchase...');
            
            startVerification(
              receipt.hash,
              selectedPackageType,
              packageAmount,
              (confirmRes) => {
                setSuccessMessage(confirmRes.message || 'Package purchased successfully!');
                setShowSuccessModal(true);
                fetchPurchasedPlans();
                resetPurchaseState();
              },
              (error) => {
                showToast(error);
                resetPurchaseState();
              }
            );
          }
        } catch (error) {
          console.error('Payment failed:', error);
          showToast(error?.reason || 'Payment failed');
          resetPurchaseState();
        }
      } else {
        showToast(res?.message || 'Purchase initiation failed');
        resetPurchaseState();
      }
    } catch (error) {
      console.error('failed to initiate purchase');
      showToast('Purchase initiation failed');
      resetPurchaseState();
    }


    ///////////////////////////////////////////////////////////////////////

    // setShowTokenModal(true)
    // setLoading(packageType);
    // try {
    //   // Find the selected plan to get the amount
    //   const selectedPlanData = planData.find(plan => plan.type === packageType);
    //   if (!selectedPlanData) {
    //     showToast('Plan not found');
    //     return;
    //   }

    //   const planAmount = selectedPlanData.amount;
    //   setplanAmount(planAmount);
    //   console.log('Investing in plan:', packageType, 'Amount:', planAmount);

    //original payment method----------------below--------------------------

    // Check USDT balance and process payment
    // const ethersProvider = new BrowserProvider(walletClient.transport);
    // const signer = await ethersProvider.getSigner();
    // const usdtContract = new Contract(usdtAddress, usdtAbi, signer);
    // const transferAmount = parseUnits(planAmount.toString(), 18);

    // const usdtBalance = await usdtContract.balanceOf(address);
    // if (usdtBalance < transferAmount) {
    //   showToast(`Insufficient USDT balance.`);
    //   return;
    // }

    // showToast('Processing payment...');
    // const txn = await usdtContract.transfer(signupAddress, transferAmount);
    // const receipt = await txn.wait();

    // if (!receipt?.status) {
    //   showToast('Payment transaction failed');
    //   return;
    // }

    // Call API with actual transaction hash
    // const response = await purchasePackages({
    //   packageType,
    //   transactionHash: txn.hash
    // });

    //dummy payment method----------------below-------------------------- 

    // const response = await purchasePackages({
    //   packageType,
    //   transactionHash: transactionHash
    // });

    //original payment method----------------above--------------------------

    // console.log('Package purchased successfully:', response);
    // showToast(response.message || 'Package purchased successfully!');
    // fetchPurchasedPlans()
    // } catch (error) {
    //   console.error('Package purchase failed:', error);
    //   const errorMessage = error?.reason || error?.response?.data?.message || error.message || 'Package purchase failed';
    //   showToast(errorMessage);
    // } finally {
    //   setLoading(null);
    // }
  }


  const fetchPurchasedPlans = async () => {
    try {
      const response = await purchasedPackages()
      console.log(response.data)
      setPurchasedData(response.data)

      // Filter only active binary ones
      if (response.data?.packages) {
        const activePackages = response.data.packages.filter(
          (plan) => plan.isActiveForBinary === true
        );
        console.log('Active Binary Packages:', activePackages);
        setActiveBinaryPackages(activePackages);
      }
    } catch (error) {
      console.error('failed to fetch purchased packages');
    }
  }
  useEffect(() => {
    fetchPurchasedPlans();
  }, [])

  // Cleanup and countdown management
  useEffect(() => {
    let countdownTimer;
    
    if (isProcessing && countdownTime > 0) {
      countdownTimer = setInterval(() => {
        setCountdownTime(prev => {
          if (prev <= 1) {
            // Countdown expired - cleanup
            setIsProcessing(false);
            setPendingTxHash(null);
            PurchaseRecovery.clearPendingPurchase();
            showToast('Transaction verification timeout. Please check your wallet or contact support.');
            return 180;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (countdownTimer) {
        clearInterval(countdownTimer);
      }
    };
  }, [isProcessing, countdownTime]);

  // Prevent page refresh during processing
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isProcessing && pendingTxHash) {
        e.preventDefault();
        e.returnValue = 'Your transaction is being processed. Leaving may cause issues with purchase confirmation.';
        return e.returnValue;
      }
    };

    if (isProcessing) {
      window.addEventListener('beforeunload', handleBeforeUnload);
    }

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isProcessing, pendingTxHash]);



  return (
    <div className="min-h-screen bg-black text-white px-4 md:px-20 py-6 md:py-12 space-y-10 mt-16">
      {/* Personal Details Section */}
      <div>
        <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-1 gap-4">
          <div>
            <h2 className="text-xl font-semibold">Choose Your Earning Plan</h2>
            {/* Display Wallet Address */}
            {isConnected && address && (
              <p className="text-sm text-gray-400">
                Connected Wallet: {address.slice(0, 6)}...{address.slice(-4)}
              </p>
            )}

            {/* <p className="text-sm text-gray-400 mt-2">Unlock Higher Returns And Exclusive Rewards With Premium Plan Levels</p> */}
          </div>
          {/* <div className="flex justify-end md:justify-end">
            <button
              onClick={() => setShowTokenModal(true)}
              className='px-4 py-2 md:px-6 rounded-full text-sm font-medium transition-all duration-300 bg-gradient-to-r from-[#00d1b2] to-[#00a48c] text-white shadow-[inset_0_-2px_4px_rgba(0,0,0,0.6)] hover:scale-95 cursor-pointer'
            >
              Add Token
            </button>
          </div> */}
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Total Package Purchased */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-gradient-to-b from-[#050D0F] to-[#0D3F4C] border border-[#1f2e2e] p-4 rounded-xl min-h-[110px] md:min-h-[142px]"
          >
            <div className='flex items-center'>
              <p className="text-md text-gray-400 mb-1 items-center align-center justify-center">Total Package Purchased</p>
            </div>
            <p className="text-2xl font-medium ml-3">{purchasedData?.packages?.length || 0}</p>
          </motion.div>

          {/* Active Packages */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-gradient-to-b from-[#050D0F] to-[#0D3F4C] border border-[#1f2e2e] p-4 rounded-xl min-h-[110px] md:min-h-[142px]"
          >
            <p className="text-md text-gray-400 mb-3">Active Package Details</p>
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-300">Days Completed:</span>
                <span className="text-xs font-medium text-white">{activeBinaryPackages[0]?.roiDaysCompleted || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-300">Yield Percentage:</span>
                <span className="text-xs font-medium text-[#31BDD0]">{activeBinaryPackages[0]?.roiPercentage || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-300">Yield Individual Limit:</span>
                <span className="text-xs font-medium text-white">{activeBinaryPackages[0]?.roiIndividualLimit || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-300">Total Yield Earned:</span>
                <span className="text-xs font-medium text-white">{activeBinaryPackages[0]?.totalROIEarned.toFixed(2) || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-300">Total Sync Rewards Earned:</span>
                <span className="text-xs font-medium text-white">{activeBinaryPackages[0]?.totalBinaryEarned || 0}</span>
              </div>
            </div>
          </motion.div>

          {/* Completed Packages */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-gradient-to-b from-[#050D0F] to-[#0D3F4C] border border-[#1f2e2e] p-4 rounded-xl flex justify-between items-start min-h-[110px] md:min-h-[142px]"
          >
            <div>
              <div className='flex items-center'>
                <p className="text-md text-gray-400 mb-1">Wallet amount</p>
              </div>
              <div className="flex items-center ">
                <FaWallet className='text-[20px]' />
                <p className="text-lg md:text-2xl font-medium ml-3 break-words">{Number(dashboardData?.earnings?.totalEarnings).toFixed(2)}  ({((Number(dashboardData?.earnings?.totalEarnings) * 14).toFixed(2))}AXTO)</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Toggle Tabs */}
      <div className="inline-flex bg-[#0c0f11] rounded-full p-1 mb-8 w-fit">
        <button
          onClick={() => setActiveTab("available")}
          className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${activeTab === "available"
            ? "bg-gradient-to-r from-[#00d1b2] to-[#00a48c] text-white shadow-[inset_0_-2px_4px_rgba(0,0,0,0.6)] hover:scale-95"
            : "text-gray-400"
            }`}
        >
          Available Plan
        </button>
        <button
          onClick={() => setActiveTab("purchased")}
          className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${activeTab === "purchased"
            ? "bg-gradient-to-r from-[#00d1b2] to-[#00a48c] text-white shadow-[inset_0_-2px_4px_rgba(0,0,0,0.6)] hover:scale-95"
            : "text-gray-400"
            }`}
        >
          Purchased Plan
        </button>
      </div>

      {/* Available Plans */}
      {activeTab === "available" && (
        <AnimatePresence>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {planData && planData.map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  ease: "easeOut",
                  delay: index * 0.1
                }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                onClick={() => setSelectedPlan(plan.type)}
                onMouseEnter={() => setHoveredPlan(plan.type)}
                onMouseLeave={() => setHoveredPlan(null)}
                className={`border ${selectedPlan === plan.type
                  ? "border-[#31BDD0] shadow-[0_0_20px_rgba(49,189,208,0.3)]"
                  : hoveredPlan === plan.type
                    ? "border-[#31BDD0] border-opacity-50"
                    : "border-[#1a1f24]"
                  } rounded-2xl p-4 flex flex-col items-start justify-between min-h-[180px] transition-all duration-300 cursor-pointer`}
              >
                <div className="flex flex-col gap-2">
                  <img src={selectedPlan === plan.type ? tetherselected : tether} alt="tether" className="w-12" />
                  <h3 className="text-lg font-semibold">{plan.type}</h3>
                  <p className="text-lg font-bold text-[#31BDD0]"> {(plan.amount * 14)} AXTO/{plan.amount} {plan.currency}</p>
                  <div className="text-gray-400 text-xs space-y-1">
                    {plan.benefits && plan.benefits.map((benefit, i) => (
                      <p key={i}>• {benefit}</p>
                    ))}
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleInvest(plan.type);
                  }}
                  disabled={loading === plan.type}
                  className={`w-full mt-4 py-2.5 text-sm font-semibold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 ${selectedPlan === plan.type
                    ? "bg-gradient-to-r from-[#00d1b2] to-[#00a48c] text-white shadow-[inset_0_-2px_4px_rgba(0,0,0,0.6)] hover:scale-95"
                    : "bg-[#14181c] text-gray-300"
                    } ${loading === plan.type ? 'opacity-70 cursor-not-allowed' : ''}`}
                >
                  {loading === plan.type ? (
                    <>
                      <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Investing...
                    </>
                  ) : (
                    'Buy Stake'
                  )}
                </button>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}

      {/* Purchased Plans */}
      {activeTab === "purchased" && (
        <AnimatePresence>
          {!purchasedData?.packages || purchasedData.packages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="text-gray-400 text-lg mb-2">No purchased plans found</div>
              <div className="text-gray-500 text-sm">You haven't purchased any plans yet</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {purchasedData.packages.map((plan, index) => {
                const totalEarned = (plan.totalROIEarned || 0) + (plan.totalBinaryEarned || 0);
                const totalLimit = plan.amount * 3;
                const percentage = Math.min((totalEarned / totalLimit) * 100, 100);
                const segments = 30;
                const filledSegments = Math.floor((percentage / 100) * segments);
                
                return (
                  <motion.div
                    key={plan.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.6,
                      ease: "easeOut",
                      delay: index * 0.1
                    }}
                    whileHover={{ y: -5, transition: { duration: 0.2 } }}
                    onMouseEnter={() => setHoveredPurchased(plan.id)}
                    onMouseLeave={() => setHoveredPurchased(null)}
                    className={` border ${hoveredPurchased === plan.id
                      ? "border-[#31BDD0] border-opacity-50"
                      : "border-[#1a1f24]"
                      } rounded-2xl p-3 sm:p-4 flex flex-col justify-between min-h-[200px] sm:min-h-[180px] transition-all duration-300 cursor-pointer relative`}
                  >
                    <div>
                      <img src={tether} alt="tether" className="w-10 sm:w-12" />
                      <h3 className="text-base sm:text-lg font-semibold mt-2">{plan.packageType}</h3>
                      <p className="text-base sm:text-lg font-bold text-[#31BDD0]">{plan.amount} USDT</p>
                      
                      {plan.isActiveForBinary && (
                        <div className="mt-3 mb-2">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-xl sm:text-2xl font-bold text-white">{percentage.toFixed(0)}%</span>
                            <span className="px-1.5 sm:px-2 py-1 text-xs bg-gray-700 text-gray-300 rounded-full">↗ {Number(100-percentage).toFixed(0)}</span>
                          </div>
                          <div className="flex gap-[1px] h-2">
                            {Array.from({ length: segments }, (_, i) => (
                              <div
                                key={i}
                                className={`flex-1 h-full ${
                                  i < filledSegments 
                                    ? 'bg-gradient-to-r from-[#00d1b2] to-[#00a48c]' 
                                    : 'bg-gray-700'
                                }`}
                              />
                            ))}
                          </div>
                          <div className="flex justify-between text-xs text-gray-400 mt-1">
                            <span className="truncate">{totalEarned.toFixed(2)} / {totalLimit.toFixed(2)}</span>
                          </div>
                        </div>
                      )}
                      
                      <p className="text-gray-400 text-xs mt-2">Transaction: {plan.transactionHash?.slice(0, 10) || 'N/A'}...</p>
                    </div>
                    <div className='flex flex-col sm:flex-row sm:justify-between mt-3 gap-1 sm:gap-0'>
                      <p className='text-xs sm:text-sm text-gray-400'>Purchased On</p>
                      <p className='text-xs sm:text-sm text-gray-400'>{new Date(plan.purchaseDate).toLocaleDateString()}</p>
                    </div>
                    <div className="absolute top-2 sm:top-3 right-2 sm:right-3 flex gap-2">
                      <span className={`px-1.5 sm:px-2 py-1 text-xs rounded-lg ${plan.isActiveForBinary && 'text-green-400 border border-green-400'
                        }`}>
                        {plan.isActiveForBinary && 'Active'}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </AnimatePresence>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#0c0f11] border border-[#1a1f24] rounded-2xl p-6 max-w-md w-full mx-4"
          >
            <h3 className="text-xl font-semibold mb-4">Confirm Purchase</h3>
            <p className="text-gray-400 mb-6">
              Are you sure you want to purchase the {selectedPackageType} package?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-2 px-4 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmInvestment}
                className="flex-1 py-2 px-4 bg-gradient-to-r from-[#00d1b2] to-[#00a48c] text-white rounded-lg hover:scale-95 transition-transform"
              >
                Confirm
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Enhanced Processing Loader with Countdown */}
      {isProcessing && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#0c0f11] border border-[#1a1f24] rounded-2xl p-8 text-center max-w-md mx-4"
          >
            <div className="flex flex-col items-center gap-4">
              <svg className="animate-spin h-12 w-12 text-[#00d1b2]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-white">
                  {isVerifying ? 'Verifying Purchase' : 'Processing Payment'}
                </h3>
                <p className="text-gray-400">
                  {pendingTxHash ? 'Transaction submitted. Confirming...' : 'Please complete the transaction in your wallet'}
                </p>
              </div>

              {/* Countdown Timer */}
              <div className="bg-[#1a1f24] rounded-lg p-4 w-full">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">Time remaining:</span>
                  <span className="text-lg font-mono text-[#00d1b2]">
                    {Math.floor(countdownTime / 60)}:{(countdownTime % 60).toString().padStart(2, '0')}
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-[#00d1b2] to-[#00a48c] h-2 rounded-full transition-all duration-1000"
                    style={{ width: `${(countdownTime / 180) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Warning Message */}
              <div className="bg-yellow-900/20 border border-yellow-600/30 rounded-lg p-3 w-full">
                <p className="text-yellow-400 text-sm font-medium mb-1">⚠️ Important</p>
                <p className="text-yellow-300 text-xs">
                  Do not refresh or close this page. Your transaction is being processed and verified.
                </p>
              </div>

              {/* Transaction Hash Display */}
              {pendingTxHash && (
                <div className="bg-[#1a1f24] rounded-lg p-3 w-full">
                  <p className="text-xs text-gray-400 mb-1">Transaction Hash:</p>
                  <p className="text-xs font-mono text-[#00d1b2] break-all">
                    {pendingTxHash}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}

      {/* Success Modal */}
      <SuccessModal 
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        message={successMessage}
      />

      {/* Recovery Notification */}
      <RecoveryNotification
        isVisible={showRecoveryNotification}
        onDismiss={() => setShowRecoveryNotification(false)}
        txHash={pendingTxHash}
      />

      {/* {showTokenModal && (
        <TokenModal onClose={() => setShowTokenModal(false)} planAmount={planAmount} />
      )} */}
    </div>
  )
}

export default Plan