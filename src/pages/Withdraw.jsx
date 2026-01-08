import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock, ArrowDownToLine, Wallet, Gem, Target } from "lucide-react";
import time from '../assets/withdraw/time.png'
import usdt from '../assets/withdraw/usdt.png'
import withdraw from '../assets/withdraw/withdraw.png'
import tether from '../assets/withdraw/tether.png'
import { getwithdrawNetamount, kycStatus, userDashboard, withdrawalHistory, withdrawBalance } from '../api/serviceApi';
import { useToast } from '../context/ToastContext';
import { useAccount, useWalletClient } from 'wagmi'


const Withdraw = () => {
  const [dashboardData, setdashboardData] = useState('')
  const [amount, setamount] = useState()
  const [date, setlastwithdrawdate] = useState()
  const { showToast } = useToast();
  const { isConnected, address } = useAccount();
  const { data: walletClient } = useWalletClient();
  const [historyData, sethistoryData] = useState([])
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalRecords: 0 })
  const [currentPage, setCurrentPage] = useState(1)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [netAmountData, setNetAmountData] = useState(null)

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  const handleWithdrawClick = async () => {
    if (!isConnected) {
      showToast('Please connect your wallet first');
      return;
    }

    if (!amount || amount < 10) {
      showToast('Please enter a valid amount (minimum 10 USDT)');
      return;
    }

    try {
      const res = await kycStatus();
      if (res?.data?.status !== 'verified') {
        showToast('Please complete KYC to proceed with withdrawal');
        return;
      }
    } catch (error) {
      showToast('Unable to verify KYC status');
      return;
    }

    try {
      const netAmountRes = await getwithdrawNetamount(amount);
      if (netAmountRes?.success) {
        setNetAmountData(netAmountRes.data);
        setShowConfirmModal(true);
      } else {
        showToast('Failed to calculate withdrawal amount');
      }
    } catch (error) {
      showToast('Error calculating withdrawal: ' + error.message);
    }
  }

  const confirmWithdrawal = async () => {
    try {
      const response = await withdrawBalance(amount, address);
      if (response?.success) {
        getdashboardData();
        getHistory(currentPage);
        setamount('');
        setShowConfirmModal(false);
        setNetAmountData(null);
        showToast(response.message || 'Withdrawal successful');
      } else {
        showToast(response.message || 'Withdrawal failed');
      }
    } catch (error) {
      showToast('Withdrawal failed: ' + error.message);
    }
  }

  const getHistory = async (page = 1) => {
    try {
      const res = await withdrawalHistory(page, 5);
      if (res?.success) {
        sethistoryData(res?.data?.withdrawals);
        // Only store last withdrawal date on first page
        if (page === 1 && res?.data?.withdrawals?.length > 0) {
          setlastwithdrawdate(res?.data?.withdrawals[0]?.createdAt);
        }
        setPagination(res?.data?.pagination);
      }
    } catch (error) {
      console.error('Failed to fetch withdrawal history');
    }
  }

  const handlePageChange = (page) => {
    setCurrentPage(page)
    getHistory(page)
  }

  const getdashboardData = async () => {
    try {
      const response = await userDashboard()
      console.log(response)
      setdashboardData(response.data)
    } catch (error) {
      console.error('failed to fetch profile');
    }
  }



  useEffect(() => {
    getdashboardData()
    getHistory()
  }, [])


  // Calculate countdown based on last withdrawal date
  useEffect(() => {
    if (!date) return;

    const calculateTimeLeft = () => {
      const lastWithdrawDate = new Date(date);
      const nextWithdrawDate = new Date(lastWithdrawDate.getTime() + (11 * 24 * 60 * 60 * 1000)); // Add 11 days
      const currentDate = new Date();
      const timeDiff = nextWithdrawDate.getTime() - currentDate.getTime();

      if (timeDiff <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      }

      const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);

      return { days, hours, minutes, seconds };
    };

    // Initial calculation
    setTimeLeft(calculateTimeLeft());

    // Update every second
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [date]);

  return (
    <div className="md:p-8 p-2 space-y-10 mt-20 ml-2">
      {/* ========== Withdraw Funds Box ========== */}
      <div className="md:bg-gradient-to-b md:from-[#0b2b2b] md:to-[#000000] md:rounded-2xl md:p-12 md:shadow-lg md:border md:border-[#1f2e2e]">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-white text-2xl font-semibold mb-2">Withdraw Funds</h2>
          <p className="text-gray-400 text-sm">
            View Your USDT Balance And Manage Secure Crypto Transactions.
          </p>
        </div>

        {/* Info Boxes */}
        <div className="grid md:grid-cols-3 gap-6">
          {/* Left Section: 2 columns wide */}
          <div className="md:col-span-2 space-y-4">
            {/* Row 1: Current Balance + Withdrawal Limit */}
            <div className="grid grid-cols-2 gap-4">
              {/* Current Balance */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                className="bg-[#050D0F] rounded-xl border border-[#1a2c2c] p-4 shadow-inner"
              >
                <div className="flex items-center gap-3 mb-2">
                  <img src={usdt} alt='usdt.png' className='w-13' />
                  <p className="text-gray-400 text-sm font-medium">Current Balance</p>
                </div>
                <p className="text-white text-lg font-semibold">{Number(dashboardData?.earnings?.availableBalance*14).toFixed(2)} AXTO/{Number(dashboardData?.earnings?.availableBalance).toFixed(2)} USDT</p>
              </motion.div>

              {/* Withdrawal Limit */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                className="bg-[#050D0F] rounded-xl border border-[#1a2c2c] p-4 shadow-inner"
              >
                <div className="flex items-center gap-3 mb-2">
                  <img src={withdraw} alt='usdt.png' className='w-13' />
                  <p className="text-gray-400 text-sm font-medium">Withdrawal limit</p>
                </div>
                <p className="text-gray-200 text-sm">
                  Min: <span className="text-white font-semibold">10 USDT</span>
                </p>
                {/* <p className="text-gray-200 text-sm">
                  Max: <span className="text-white font-semibold">100 USDT</span>
                </p> */}
              </motion.div>
            </div>

            {/* Row 2: Amount Input */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
            >
              <label className="text-gray-300 text-sm block mb-2">Amount</label>
              <div className="flex items-center border border-[#1a2c2c] rounded-lg px-3 py-2 focus-within:border-[#00d1b2] focus-within:shadow-[0_0_0_1px_#00d1b2] transition-all duration-200">
                <input
                  type="number"
                  placeholder="0.00"
                  value={amount || ''}
                  className="bg-transparent text-white flex-1 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  onChange={(e) => { setamount(e.target.value) }}
                />
                <span className="text-gray-400 text-sm">USDT</span>
              </div>
            </motion.div>

            {/* Row 3: Request Withdrawal Button */}
            <motion.button
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.4 }}
              whileHover={timeLeft.days === 0 && timeLeft.hours === 0 && timeLeft.minutes === 0 && timeLeft.seconds === 0 ? { scale: 1.02 } : {}}
              whileTap={{ scale: 0.98 }}
              onClick={handleWithdrawClick}
              disabled={!(timeLeft.days === 0 && timeLeft.hours === 0 && timeLeft.minutes === 0 && timeLeft.seconds === 0)}
              className={`w-full py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                timeLeft.days === 0 && timeLeft.hours === 0 && timeLeft.minutes === 0 && timeLeft.seconds === 0
                  ? 'bg-gradient-to-r from-[#00d1b2] to-[#00a693] text-white hover:shadow-lg'
                  : 'bg-gray-600 text-gray-400 cursor-not-allowed'
              }`}
            >
              <ArrowDownToLine size={18} />
              Request Withdrawal
            </motion.button>
          </div>

          {/* Right Section: Countdown Timer */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.5 }}
            className="bg-[#050D0F] rounded-xl border border-[#1a2c2c] p-6 shadow-inner"
          >
            <div className="flex items-center gap-3 mb-4">
              <img src={time} alt='time.png' className='w-8' />
              <p className="text-gray-400 text-sm font-medium">Next Withdrawal Available</p>
            </div>
            
            {timeLeft.days === 0 && timeLeft.hours === 0 && timeLeft.minutes === 0 && timeLeft.seconds === 0 ? (
              <div className="text-center">
                <p className="text-green-400 text-lg font-semibold mb-2">Available Now!</p>
                <p className="text-gray-400 text-sm">You can make a withdrawal</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center bg-[#0a1a1a] rounded-lg p-3">
                  <p className="text-white text-xl font-bold">{timeLeft.days}</p>
                  <p className="text-gray-400 text-xs">Days</p>
                </div>
                <div className="text-center bg-[#0a1a1a] rounded-lg p-3">
                  <p className="text-white text-xl font-bold">{timeLeft.hours}</p>
                  <p className="text-gray-400 text-xs">Hours</p>
                </div>
                <div className="text-center bg-[#0a1a1a] rounded-lg p-3">
                  <p className="text-white text-xl font-bold">{timeLeft.minutes}</p>
                  <p className="text-gray-400 text-xs">Minutes</p>
                </div>
                <div className="text-center bg-[#0a1a1a] rounded-lg p-3">
                  <p className="text-white text-xl font-bold">{timeLeft.seconds}</p>
                  <p className="text-gray-400 text-xs">Seconds</p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && netAmountData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gradient-to-b from-[#0b2b2b] to-[#000000] rounded-2xl p-6 max-w-md w-full border border-[#1f2e2e]"
            >
              <h3 className="text-white text-xl font-semibold mb-4">Confirm Withdrawal</h3>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-400">Requested Amount:</span>
                  <span className="text-white">{netAmountData.requestedAmount} USDT</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Fee ({netAmountData.feePercentage}%):</span>
                  <span className="text-white">{netAmountData.feeAmount} USDT</span>
                </div>
                <div className="flex justify-between border-t border-[#1a2c2c] pt-3">
                  <span className="text-gray-400">Net Amount:</span>
                  <span className="text-green-400 font-semibold">{netAmountData.netAmount} USDT</span>
                </div>
                <div className="text-sm text-gray-500">
                  {netAmountData.feeDescription}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowConfirmModal(false);
                    setNetAmountData(null);
                  }}
                  className="flex-1 py-2 px-4 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmWithdrawal}
                  className="flex-1 py-2 px-4 bg-gradient-to-r from-[#00d1b2] to-[#00a693] text-white rounded-lg hover:shadow-lg transition-all"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>


      {/* ========== Withdrawal History Heading ========== */}
      <div>
        <h3 className="text-white text-xl font-semibold mb-4">Withdrawal History</h3>
      </div>

      {/* ========== Table Section ========== */}
      <div className="overflow-x-auto border border-[#1f2e2e] rounded-lg">
        <div className="min-w-[900px]">
          {/* Table Header */}
          <div className="grid grid-cols-6 bg-[#050D0F] text-gray-300 text-sm font-medium py-3 px-5 border-b border-[#1f2e2e]">
            <p>Date & Time</p>
            <p>Amount</p>
            <p>Wallet Address</p>
            <p>Transaction Hash</p>
            <p>Block Number</p>
            <p>Status</p>
          </div>

          {/* Table Rows */}
          <AnimatePresence>
            {historyData.length === 0 ? (
              <div className="flex items-center justify-center py-12 text-gray-400">
                <p>No records available</p>
              </div>
            ) : (
              historyData.map((item, index) => {
                const copyToClipboard = (text) => {
                  navigator.clipboard.writeText(text)
                }

                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.6,
                      ease: "easeOut",
                      delay: index * 0.1
                    }}
                    whileHover={{ y: -2, transition: { duration: 0.2 } }}
                    className="grid grid-cols-6 items-center bg-[#050D0F] text-sm text-gray-300 px-5 py-3 border-b border-[#1f2e2e] hover:bg-[#112828] transition"
                  >
                    <div>
                      <p>{new Date(item.createdAt).toLocaleDateString()}</p>
                      <p className="text-xs text-gray-500">{new Date(item.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}</p>
                    </div>
                    <div className="flex items-center gap-2 text-[#00c896] font-semibold">
                      <img src={tether} alt='tether' className='w-4' />
                      {item.amount}
                    </div>

                    <div
                      className="cursor-pointer hover:text-[#00d1b2] transition-colors"
                      onClick={() => copyToClipboard(item.calculationDetails?.walletAddress)}
                      title="Click to copy"
                    >
                      {item.calculationDetails?.walletAddress ?
                        `${item.calculationDetails.walletAddress.slice(0, 6)}...${item.calculationDetails.walletAddress.slice(-4)}`
                        : 'N/A'
                      }
                    </div>
                    <div
                      className="cursor-pointer hover:text-[#00d1b2] transition-colors"
                      onClick={() => copyToClipboard(item.calculationDetails?.transactionHash)}
                      title="Click to copy"
                    >
                      {item.calculationDetails?.transactionHash ?
                        `${item.calculationDetails.transactionHash.slice(0, 6)}...${item.calculationDetails.transactionHash.slice(-4)}`
                        : 'N/A'
                      }
                    </div>
                    <div
                      className="cursor-pointer hover:text-[#00d1b2] transition-colors"
                      onClick={() => copyToClipboard(item.calculationDetails?.blockNumber?.toString())}
                      title="Click to copy"
                    >
                      {item.calculationDetails?.blockNumber || 'N/A'}
                    </div>
                    <div>
                      <div style={{
                        display: 'inline-block',
                        padding: '5px 12px',
                        backgroundColor: item.status === 'FAILED' ? '#1a0e0e' : '#0e1a0e',
                        color: item.status === 'FAILED' ? '#dc2626' : '#0d9c44ff',
                        border: item.status === 'FAILED' ? '1px solid #dc2626' : '1px solid #0d9c44ff',
                        borderRadius: '10px',
                        fontWeight: 500,
                        fontSize: '14px',
                        width: 'fit-content'
                      }}>
                        {item.status}
                      </div>
                    </div>
                  </motion.div>
                )
              })
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-4 p-4">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-1 bg-[#1a2c2c] text-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#2a3c3c]"
          >
            Previous
          </button>

          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              onClick={() => handlePageChange(page)}
              className={`px-3 py-1 rounded ${currentPage === page
                  ? 'bg-[#00d1b2] text-white'
                  : 'bg-[#1a2c2c] text-gray-300 hover:bg-[#2a3c3c]'
                }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === pagination.totalPages}
            className="px-3 py-1 bg-[#1a2c2c] text-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#2a3c3c]"
          >
            Next
          </button>
        </div>
      )}


    </div>
  )
}

export default Withdraw
