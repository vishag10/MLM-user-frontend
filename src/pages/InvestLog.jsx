import React, { useEffect, useState } from 'react'
import { buynowHistory } from '../api/serviceApi'
import { motion, AnimatePresence } from 'framer-motion'
import tether from '../assets/withdraw/tether.png'

function InvestLog() {
   const [historyData, setData] = useState([])
    const [pagination, setPagination] = useState(null)
    const [currentPage, setCurrentPage] = useState(1)
  
    const handlegetHistory = async (page = 1) => {
      try {
        const res = await buynowHistory(page);
        if (res?.success) {
          setData(res?.data?.purchases)
          setPagination(res?.data?.pagination)
          console.log(res.data);
        }
      } catch (error) {
        console.log(error);
      }
    }
  
    const truncateDescription = (text, maxLength = 50) => {
      return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
    }
  
    const truncateDescriptionMobile = (text, maxLength = 30) => {
      return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
    }
  
    useEffect(() => {
      handlegetHistory(currentPage);
    }, [currentPage])
  return (
    <div className='p-4 md:p-8 space-y-6 md:space-y-10 mt-16 md:mt-20 md:ml-2'>
      <div>
        <h3 className="text-white text-lg md:text-xl font-semibold mb-4">Investment Summary</h3>
      </div>
      
      {historyData.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 border border-[#1f2e2e] rounded-lg bg-[#050D0F]">
          <div className="text-gray-400 text-center">
            <p className="text-lg mb-2">No Investment History</p>
            <p className="text-sm">You haven't made any Investment yet.</p>
          </div>
        </div>
      ) : (
        <>
      {/* Desktop Table Layout */}
      <div className="hidden md:block overflow-x-auto border border-[#1f2e2e] rounded-lg">
        <div className="min-w-[600px]">
          {/* Table Header */}
          <div className="grid grid-cols-6 bg-[#050D0F] text-gray-300 text-sm font-medium py-3 px-5 border-b border-[#1f2e2e]">
            <p>Date & Time</p>
            <p>packageType</p> 
            <p>Block Number</p> 
            <p>Type</p>
            <p>Amount</p>
            <p>Status</p>
          </div>

          {/* Table Rows */}
          <AnimatePresence>
            {historyData.map((item, index) => (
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
                <p>{item.calculationDetails?.packageType || '-'}</p>
                <p>{item.calculationDetails?.blockNumber || '-'}</p>
                <p>{item.type}</p>
                <div className='flex items-center gap-2 text-[#0d9c44ff] font-semibold'>
                  <img src={tether} alt='tether' className='w-4' />{item.amount}
                </div>
                <div className="inline-block px-3 py-1 bg-[#0e1a0e] text-[#0d9c44ff] border border-[#0d9c44ff] rounded-lg font-medium text-sm w-fit">
                  {item.status}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
      
      {/* Mobile Table Layout */}
      <div className="md:hidden overflow-x-auto border border-[#1f2e2e] rounded-lg">
        <div className="min-w-[800px]">
          {/* Table Header */}
          <div className="grid grid-cols-6 bg-[#050D0F] text-gray-300 text-xs font-medium py-3 px-2 border-b border-[#1f2e2e]">
            <p className="truncate">Date & Time</p>
            <p className="truncate">Package</p> 
            <p className="truncate">Block</p> 
            <p className="truncate">Type</p>
            <p className="truncate">Amount</p>
            <p className="truncate">Status</p>
          </div>

          {/* Table Rows */}
          <AnimatePresence>
            {historyData.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ 
                  duration: 0.4, 
                  ease: "easeOut",
                  delay: index * 0.05 
                }}
                className="grid grid-cols-6 items-center bg-[#050D0F] text-xs text-gray-300 px-2 py-3 border-b border-[#1f2e2e]"
              >
                <div className="truncate">
                  <p className="truncate">{new Date(item.createdAt).toLocaleDateString()}</p>
                  <p className="text-xs text-gray-500 truncate">{new Date(item.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}</p>
                </div>
                <p className="truncate">{item.calculationDetails?.packageType || '-'}</p>
                <p className="truncate">{item.calculationDetails?.blockNumber || '-'}</p>
                <p className="truncate">{truncateDescriptionMobile(item.type, 15)}</p>
                <div className='flex items-center gap-1 text-[#0d9c44ff] font-semibold'>
                  <img src={tether} alt='tether' className='w-3' />{item.amount}
                </div>
                <div className="inline-block px-1 py-1 bg-[#0e1a0e] text-[#0d9c44ff] border border-[#0d9c44ff] rounded text-xs w-fit">
                  {item.status}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
        </>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex flex-col md:flex-row justify-center items-center space-y-3 md:space-y-0 md:space-x-4 mt-6">
          <span className="text-gray-400 text-sm order-2 md:order-none">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <div className="flex space-x-3 w-full md:w-auto order-1 md:order-none">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={!pagination.hasPrev}
              className="flex-1 md:flex-none md:px-4 py-3 md:py-2 bg-[#1f2e2e] text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#2a3f3f] transition text-sm font-medium"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, pagination.totalPages))}
              disabled={!pagination.hasNext}
              className="flex-1 md:flex-none md:px-4 py-3 md:py-2 bg-[#1f2e2e] text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#2a3f3f] transition text-sm font-medium"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default InvestLog