import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getbvlogData } from '../api/serviceApi'
import tether from '../assets/withdraw/tether.png'

const Bvlog = () => {
  const [data,setData]=useState([])
  const [pagination, setPagination] = useState({})
  const [currentPage, setCurrentPage] = useState(1)

  const formatTime = (time) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  }

  const handleGetData=async (page = 1)=>{
    try {
      const res= await getbvlogData(page);
      setData(res.data.bvLog);
      setPagination(res.data.pagination);
    } catch (error) {
      console.error('Error fetching bvlog data:', error);
    }
  }

  const handlePageChange = (page) => {
    setCurrentPage(page)
    handleGetData(page)
  }

  useEffect(()=>{
    handleGetData()
  },[])
  
  return (
    <div className='md:p-8 space-y-10 mt-20 '>
       <div>
        <h3 className="text-white text-xl font-semibold mb-4 pl-2">Performance Log</h3>
      </div>
       <div className="overflow-x-auto border border-[#1f2e2e] rounded-lg">
              <div className="min-w-[600px]">
                {/* Table Header */}
                <div className="grid grid-cols-5 bg-[#050D0F] text-gray-300 text-sm font-medium py-3 px-5 border-b border-[#1f2e2e]">
                  <p>Date & Time</p>
                  <p>Name</p>  
                  <p>Detail</p>
                  <p>Position</p>
                  <p>BV</p>
                </div>
      
                {/* Table Rows */}
                <AnimatePresence>
                  {data.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      No data available
                    </div>
                  ) : (
                    data.map((item, index) => (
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
                      className="grid grid-cols-5 items-center bg-[#050D0F] text-sm text-gray-300 px-5 py-3 border-b border-[#1f2e2e] hover:bg-[#112828] transition"
                    >
                    <div>
                      <p>{item.date}</p>
                      <p className="text-xs text-gray-500">{formatTime(item.time)}</p>
                    </div>
                    <p>{item.name}</p>
                    <p>{item.details}</p>
                    <div style={{
                      display: 'inline-block',
                      padding: '5px 12px',
                      backgroundColor: '#0e1a0e',
                      color: '#0d9c44ff',
                      border: '1px solid #0d9c44ff',
                      borderRadius: '10px',
                      fontWeight: 500,
                      fontSize: '14px',
                      width: 'fit-content'
                    }}>
                      {item.position}
                    </div>
                    <div className='text-[#0d9c44ff]'>
                      {item.BV}
                    </div>
                    </motion.div>
                  ))
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-6">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={!pagination.hasPrev}
                  className="px-3 py-2 bg-[#1f2e2e] text-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#2a3f3f]"
                >
                  Previous
                </button>
                
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-2 rounded ${
                      currentPage === page
                        ? 'bg-[#0d9c44ff] text-white'
                        : 'bg-[#1f2e2e] text-gray-300 hover:bg-[#2a3f3f]'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={!pagination.hasNext}
                  className="px-3 py-2 bg-[#1f2e2e] text-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#2a3f3f]"
                >
                  Next
                </button>
              </div>
            )}
    </div>
  )
}

export default Bvlog
