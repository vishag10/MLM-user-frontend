import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { bvReward } from '../api/serviceApi'
import tether from '../assets/withdraw/tether.png'

function ReferralCommissions() {
  const [bvData, setBvData] = useState(null)

  const handleGetHistory = async () => {
    try {
      const res = await bvReward()
      if (res?.success) {
        console.log('BV Data:', res.data) // Debug log
        setBvData(res.data)
      }
    } catch (error) {
      console.error('Error fetching BV rewards:', error)
    }
  }

  useEffect(() => {
    handleGetHistory()
  }, [])

  return (
    <div className='min-h-screen bg-black text-white px-4 md:px-20 py-6 md:py-12 space-y-10 mt-16'>
      <div>
        <h2 className="text-xl font-semibold">BV Rewards</h2>
        <p className="text-sm text-gray-400 mt-2">View Your BV Rewards and Team Statistics</p>
      </div>

      {bvData ? (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {/* Total Left BV */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-[#050D0F] border border-[#1f2e2e] p-4 rounded-xl min-h-[110px] md:min-h-[142px]"
          >
            <div className='flex items-center'>
              <p className="text-md text-gray-400 mb-1">Total Left BV</p>
            </div>
            <div className="flex items-center">
              <img src={tether} alt="tether" className="w-8 mr-2" />
              <p className="text-2xl font-medium">{bvData.totalLeftBV}</p>
            </div>
          </motion.div>

          {/* Total Right BV */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-[#050D0F] border border-[#1f2e2e] p-4 rounded-xl min-h-[110px] md:min-h-[142px]"
          >
            <div className='flex items-center'>
              <p className="text-md text-gray-400 mb-1">Total Right BV</p>
            </div>
            <div className="flex items-center">
              <img src={tether} alt="tether" className="w-8 mr-2" />
              <p className="text-2xl font-medium">{bvData.totalRightBV}</p>
            </div>
          </motion.div>

          {/* Total Paid Users Left */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-[#050D0F] border border-[#1f2e2e] p-4 rounded-xl min-h-[110px] md:min-h-[142px]"
          >
            <div className='flex items-center'>
              <p className="text-md text-gray-400 mb-1">Paid Users Left</p>
            </div>
            <p className="text-2xl font-medium ml-3">{bvData.totalPaidUsersLeft}</p>
          </motion.div>

          {/* Total Paid Users Right */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.4 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-[#050D0F] border border-[#1f2e2e] p-4 rounded-xl min-h-[110px] md:min-h-[142px]"
          >
            <div className='flex items-center'>
              <p className="text-md text-gray-400 mb-1">Paid Users Right</p>
            </div>
            <p className="text-2xl font-medium ml-3">{bvData.totalPaidUsersRight}</p>
          </motion.div>

          {/* Total Free Users Left */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.5 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-[#050D0F] border border-[#1f2e2e] p-4 rounded-xl min-h-[110px] md:min-h-[142px]"
          >
            <div className='flex items-center'>
              <p className="text-md text-gray-400 mb-1">Free Users Left</p>
            </div>
            <p className="text-2xl font-medium ml-3">{bvData.totalFreeUsersLeft}</p>
          </motion.div>

          {/* Total Free Users Right */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.6 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-[#050D0F] border border-[#1f2e2e] p-4 rounded-xl min-h-[110px] md:min-h-[142px]"
          >
            <div className='flex items-center'>
              <p className="text-md text-gray-400 mb-1">Free Users Right</p>
            </div>
            <p className="text-2xl font-medium ml-3">{bvData.totalFreeUsersRight}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.6 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-[#050D0F] border border-[#1f2e2e] p-4 rounded-xl min-h-[110px] md:min-h-[142px]"
          >
            <div className='flex items-center'>
              <p className="text-md text-gray-400 mb-1">Total Left Carry</p>
            </div>
            <p className="text-2xl font-medium ml-3">{bvData?.totalLeftCarry}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.6 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-[#050D0F] border border-[#1f2e2e] p-4 rounded-xl min-h-[110px] md:min-h-[142px]"
          >
            <div className='flex items-center'>
              <p className="text-md text-gray-400 mb-1">Total Right Carry</p>
            </div>
            <p className="text-2xl font-medium ml-3">{bvData?.totalRightCarry}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.6 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-[#050D0F] border border-[#1f2e2e] p-4 rounded-xl min-h-[110px] md:min-h-[142px]"
          >
            <div className='flex items-center'>
              <p className="text-md text-gray-400 mb-1">Daily Left BV</p>
            </div>
            <p className="text-2xl font-medium ml-3">{bvData?.dailyLeftBV}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.6 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-[#050D0F] border border-[#1f2e2e] p-4 rounded-xl min-h-[110px] md:min-h-[142px]"
          >
            <div className='flex items-center'>
              <p className="text-md text-gray-400 mb-1">Daily Right BV</p>
            </div>
            <p className="text-2xl font-medium ml-3">{bvData?.dailyRightBV}</p>
          </motion.div>
        </div>
      ) : (
        <div className="text-white text-center py-10">
          <p>Loading BV rewards data...</p>
        </div>
      )}
    </div>
  )
}

export default ReferralCommissions