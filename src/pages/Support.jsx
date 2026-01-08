import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import tether from '../assets/withdraw/tether.png'
import { FaPlus } from 'react-icons/fa'
import close from '../assets/changepassword/close.png'
import upload from '../assets/changepassword/upload.png'
import { submitSupportTicket, supportTicketHistory } from '../api/serviceApi'
import { useToast } from '../context/ToastContext'

const Support = () => {
    const [showTicketModal, setShowTicketModal] = useState(false);
    const [selectedPriority, setSelectedPriority] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [subject, setSubject] = useState('');
    const [description, setDescription] = useState('');
    const [historyData, sethistoryData] = useState([]);
    const [status, setStatus] = useState();
    const { showToast } = useToast();

    const fileInputRef = useRef(null);


    const getTicketHistory=async()=>{
        try {
           const res= await supportTicketHistory();
           if(res.success){
            sethistoryData(res?.tickets)
            setStatus(res)
           }
        } catch (error) {
            
        }
    }
    useEffect(()=>{
        getTicketHistory()
    },[])
    // const historyData = [
    //     {
    //         date: "20 Jan 2024",
    //         time: "2:00 pm",
    //         subject: 'Wallet not syncing',
    //         ticketid: "Sophia Clark",
    //         lastupdated: "2 hour Ago",
    //         status: "Completed",
    //         priority: 'High'

    //     },
    //     {
    //         date: "20 Jan 2024",
    //         time: "2:00 pm",
    //         subject: 'Wallet not syncing',
    //         ticketid: "Sophia Clark",
    //         lastupdated: "2 hour Ago",
    //         status: "Completed",
    //         priority: 'High'

    //     },
    //     {
    //         date: "20 Jan 2024",
    //         time: "2:00 pm",
    //         subject: 'Wallet not syncing',
    //         ticketid: "Sophia Clark",
    //         lastupdated: "2 hour Ago",
    //         status: "Completed",
    //         priority: 'High'

    //     },
    //     {
    //         date: "20 Jan 2024",
    //         time: "2:00 pm",
    //         subject: 'Wallet not syncing',
    //         ticketid: "Sophia Clark",
    //         lastupdated: "2 hour Ago",
    //         status: "Completed",
    //         priority: 'High'
    //     },
    //     {
    //         date: "20 Jan 2024",
    //         time: "2:00 pm",
    //         subject: 'Wallet not syncing',
    //         ticketid: "Sophia Clark",
    //         lastupdated: "2 hour Ago",
    //         status: "Completed",
    //         priority: 'High'
    //     },
    //     {
    //         date: "20 Jan 2024",
    //         time: "2:00 pm",
    //         subject: 'Wallet not syncing',
    //         ticketid: "Sophia Clark",
    //         lastupdated: "2 hour Ago",
    //         status: "Completed",
    //         priority: 'High'
    //     }
    // ];

    const handleSubmitTicket = async () => {
  try {
    if (!subject || !description || !selectedPriority) {
      alert('Please fill all fields before submitting');
      return;
    }

    const formData = new FormData();
    formData.append('subject', subject);
    formData.append('description', description);
    formData.append('priority', selectedPriority);
    if (selectedFile) {
      formData.append('image', selectedFile);
    }

    const res = await submitSupportTicket(formData);

    if (res?.success) {
      showToast(res?.message || "Ticket created successfully");
      setShowTicketModal(false);
      setSubject('');
      setDescription('');
      setSelectedPriority('');
      setSelectedFile(null);
      getTicketHistory(); // Refresh the ticket list
    } else {
      alert(res?.message || 'Something went wrong!');
    }
  } catch (error) {
    console.error(error);
    alert('Failed to submit ticket');
  }
};


    return (
        <div className="min-h-screen bg-black text-white px-4 md:px-20 py-6 md:py-12 space-y-10 mt-16">
            {/* Personal Details Section */}
            <div>
                <div className="flex justify-between items-start mb-1">
                    <div>
                        <h2 className="text-xl font-semibold">Support Ticket</h2>
                        <p className="text-sm text-gray-400 mt-2">View And Manage Your Support Tickets</p>
                    </div>
                    {/* <button className="text-white font-semibold text-sm px-4.5 py-2.5 rounded-lg transition-all duration-300 hover:scale-95 whitespace-nowrap flex items-center gap-2 border border-[#4B5563]">
               <img src={edit} alt='edit' className='w-4' /> Edit
             </button> */}
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Total Tickets */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
                        whileHover={{ y: -5, transition: { duration: 0.2 } }}
                        className="bg-[#050D0F] border border-[#1f2e2e] p-4 rounded-xl min-h-[110px] md:min-h-[142px]"
                    >
                        <div className='flex items-center'>
                            {/* <img src={profile} alt='profile.png' className='w-13' /> */}
                            <p className="text-md text-gray-400 mb-1 items-center align-center justify-center">Total Tickets</p>
                        </div>
                        <p className="text-2xl font-medium ml-3">{status?.totalTickets}</p>
                    </motion.div>

                    {/* Open Tickets */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
                        whileHover={{ y: -5, transition: { duration: 0.2 } }}
                        className="bg-[#050D0F] border border-[#1f2e2e] p-4 rounded-xl min-h-[110px] md:min-h-[142px]"
                    >
                        <div className='flex items-center'>
                            {/* <img src={message} alt='profile.png' className='w-13' /> */}
                            <p className="text-md text-gray-400 mb-1">Open Tickets</p>
                        </div>
                        <p className="text-2xl font-medium ml-3">{status?.openTickets}</p>
                    </motion.div>

                    {/* Closed Tickets */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
                        whileHover={{ y: -5, transition: { duration: 0.2 } }}
                        className="bg-[#050D0F] border border-[#1f2e2e] p-4 rounded-xl flex justify-between items-start min-h-[110px] md:min-h-[142px]"
                    >
                        <div>
                            <div className='flex items-center'>
                                {/* <img src={phone} alt='profile.png' className='w-13' /> */}
                                <p className="text-md text-gray-400 mb-1">Closed Tickets</p>
                            </div>
                            <p className="text-2xl font-medium ml-3">{status?.closedTickets}</p>
                        </div>
                    </motion.div>
                </div>
            </div>
            {/* ========== Withdrawal History Heading ========== */}
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-white text-xl font-semibold">Ticket History Section</h3>
                <button onClick={() => setShowTicketModal(true)} className="bg-gradient-to-r from-[#00d1b2] to-[#00a48c] text-white font-semibold text-sm px-5 py-2.5 rounded-lg shadow-[inset_0_-2px_4px_rgba(0,0,0,0.6)] transition-all duration-300 hover:scale-95 whitespace-nowrap flex items-center gap-2">
                    <FaPlus className="w-4 h-4" /> Create Ticket
                </button>
            </div>

            {/* ========== Table Section ========== */}
            <div className="overflow-x-auto border border-[#1f2e2e] rounded-lg">
                <div className="min-w-[600px]">
                    {/* Table Header */}
                    <div className="grid grid-cols-6 bg-[#050D0F] text-gray-300 text-sm font-medium py-3 px-5 border-b border-[#1f2e2e]">
                        <p>Ticket ID</p>
                        <p>Date </p>
                        <p>Subject</p>
                        <p>Status</p>
                        <p>Priority</p>
                        <p>Last Updated</p>
                    </div>

                    {/* Table Rows */}
                    <AnimatePresence>
                        {historyData.length > 0 ? (
                            historyData.map((item, index) => (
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
                                       <p>TID : {item.ticketId?.slice(-6).toUpperCase()}</p>
                                    </div>
                                    <div>
                                         <p>{new Date(item.date).toLocaleDateString()}</p>
                                        <p className="text-xs text-gray-500">{new Date(item.date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}</p>
                                    </div>
                                    <div>
                                        <p>{item.subject}</p>
                                    </div>
                                    <div>
                                        <div style={{
                                            display: 'inline-block',
                                            padding: '4px 8px',
                                            ...(() => {
                                                switch (item.status?.toLowerCase()) {
                                                    case 'closed': return { backgroundColor: '#1a0e0e', color: '#d61317ff', border: '1px solid #d81a1dff' };
                                                    case 'resolved': return { backgroundColor: '#0e1a0e', color: '#0d9c44ff', border: '1px solid #0d9c44ff' };
                                                    default: return { backgroundColor: '#1a1a0e', color: '#d4a853', border: '1px solid #d4a853' };
                                                }
                                            })(),
                                            borderRadius: '8px',
                                            fontWeight: 500,
                                            fontSize: '12px',
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {item.status}
                                        </div>
                                    </div>
                                    <div>
                                        <div style={{
                                            display: 'inline-block',
                                            padding: '4px 8px',
                                            backgroundColor: '#1a0e0e',
                                            color: '#d61317ff',
                                            border: '1px solid #d81a1dff',
                                            borderRadius: '8px',
                                            fontWeight: 500,
                                            fontSize: '12px',
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {item.priority}
                                        </div>
                                    </div>
                                    <div>
                                         <p>{new Date(item.lastUpdated).toLocaleDateString()}</p>
                                        <p className="text-xs text-gray-500">{new Date(item.lastUpdated).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}</p>
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <div className="bg-[#050D0F] text-center py-12 px-5">
                                <div className="text-gray-400">
                                    <p className="text-lg mb-2">No Tickets Found</p>
                                </div>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Create Ticket Modal */}
            {showTicketModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className=" border border-[#1f2e2e] rounded-xl p-6 w-full max-w-md relative max-h-[90vh] overflow-y-auto">
                        <button onClick={() => setShowTicketModal(false)} className="absolute top-4 right-4">
                            <img src={close} alt="close" className="w-6 h-6" />
                        </button>

                        <h2 className="text-xl font-semibold mb-2">Create A New Support Ticket</h2>
                        <p className="text-sm text-gray-400 mb-5">Fill in The Required Details To Raise A New Support Ticket</p>

                        <div className="space-y-4">
                            {/* Subject */}
                            <div>
                                <label className="text-sm text-gray-300 mb-2 block">Subject</label>
                                <input
                                    type="text"
                                    placeholder="Enter ticket subject"
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    className="w-full bg-black border border-[#1f2e2e] rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#00bcd4]"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="text-sm text-gray-300 mb-2 block">Description</label>
                                <textarea
                                    placeholder="Describe your issue"
                                    rows="4"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full bg-black border border-[#1f2e2e] rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#00bcd4] resize-none"
                                />
                            </div>

                            {/* Priority */}
                            <div>
                                <label className="text-sm text-gray-300 mb-2 block">Priority</label>
                                <div className="grid grid-cols-3 gap-3">
                                    <button
                                        onClick={() => setSelectedPriority('High')}
                                        className={`py-2.5 rounded-lg font-semibold text-sm transition-all ${selectedPriority === 'High'
                                            ? 'bg-red-500 text-white border-2 border-red-500'
                                            : 'bg-transparent text-gray-300 border-2 border-[#1f2e2e] hover:border-red-500'
                                            }`}
                                    >
                                        High
                                    </button>
                                    <button
                                        onClick={() => setSelectedPriority('Medium')}
                                        className={`py-2.5 rounded-lg font-semibold text-sm transition-all ${selectedPriority === 'Medium'
                                            ? 'bg-yellow-500 text-white border-2 border-yellow-500'
                                            : 'bg-transparent text-gray-300 border-2 border-[#1f2e2e] hover:border-yellow-500'
                                            }`}
                                    >
                                        Medium
                                    </button>
                                    <button
                                        onClick={() => setSelectedPriority('Low')}
                                        className={`py-2.5 rounded-lg font-semibold text-sm transition-all ${selectedPriority === 'Low'
                                            ? 'bg-green-500 text-white border-2 border-green-500'
                                            : 'bg-transparent text-gray-300 border-2 border-[#1f2e2e] hover:border-green-500'
                                            }`}
                                    >
                                        Low
                                    </button>
                                </div>
                            </div>

                            {/* Attachment */}
                            <div>
                                <label className="text-sm text-gray-300 mb-2 block">Attachment</label>
                                <div
                                    onClick={() => fileInputRef.current?.click()}
                                    className="border-2 border-dashed border-[#1f2e2e] rounded-lg p-6 text-center cursor-pointer hover:border-[#00bcd4] transition-colors"
                                >
                                    <img src={upload} alt="upload" className="w-12 h-12 mx-auto mb-2" />
                                    <p className="text-sm text-gray-400">{selectedFile ? selectedFile.name : 'Click to upload'}</p>
                                    <p className="text-xs text-gray-500 mt-1">JPG, PNG, or PDF (Max 5MB each)</p>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        className="hidden"
                                        accept=".jpg,.jpeg,.png,.pdf"
                                        onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                                    />
                                </div>
                                {/* ✅ Preview Section */}
                                {selectedFile && selectedFile.type.startsWith('image/') && (
                                    <div className="mt-4 flex justify-center">
                                        <img
                                            src={URL.createObjectURL(selectedFile)}
                                            alt="Selected Preview"
                                            className="w-24 h-24 object-cover rounded-lg border border-[#1f2e2e]"
                                        />
                                    </div>
                                )}

                            </div>

                            {/* Buttons */}
                            <div className="flex gap-3 mt-6">
                                <button onClick={() => setShowTicketModal(false)} className="flex-1 bg-transparent border border-[#4B5563] text-white font-semibold text-sm px-5 py-2.5 rounded-lg transition-all duration-300 hover:scale-95">
                                    Cancel
                                </button>
                                <button onClick={() => handleSubmitTicket()} className="flex-1 bg-gradient-to-r from-[#00d1b2] to-[#00a48c] text-white font-semibold text-sm px-5 py-2.5 rounded-lg shadow-[inset_0_-2px_4px_rgba(0,0,0,0.6)] transition-all duration-300 hover:scale-95">
                                    Submit Ticket
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Support
