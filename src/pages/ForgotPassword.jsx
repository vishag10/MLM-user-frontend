import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../context/ToastContext'
import { forgotPassword, resetPassword,  } from '../api/authApi'

const ForgotPassword = () => {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [ownReferalId, setOwnReferalId] = useState('')
  const [step, setStep] = useState('email') // 'email' or 'reset'
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const validatePassword = (password) => {
    const minLength = password.length >= 8
    const hasNumber = /\d/.test(password)
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password)
    return minLength && hasNumber && hasSpecial
  }

  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, '')
    setOtp(value)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (step === 'email') {
        const res = await forgotPassword(ownReferalId)
        if(res.success){
          showToast('otp send successfully to your email')
          setStep('reset')
        }else{
          showToast(res.message)
        }
      } else {
        if (!validatePassword(newPassword)) {
          showToast('Password must be at least 8 characters with 1 number and 1 special character')
          return
        }
        const res = await resetPassword(ownReferalId, otp, newPassword)
        if(res.success){
          showToast('Password reset successfully')
          navigate('/')
        }else{
          showToast(res.message)
        }
      }
    } catch (error) {
      showToast('Something went wrong')
    }
  }

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="border border-[#1f2e2e] rounded-xl p-8 w-full max-w-md"
      >
        <h2 className="text-2xl font-semibold mb-2">Forgot Password</h2>
        <p className="text-sm text-gray-400 mb-6">Enter your referral ID to reset password</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {step === 'email' ? (
            <div>
              <label className="text-sm text-gray-300 mb-2 block">Your ID</label>
              <input
                type="text"
                placeholder="Enter your referral ID"
                value={ownReferalId}
                onChange={(e) => setOwnReferalId(e.target.value)}
                className="w-full bg-black border border-[#1f2e2e] rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#00bcd4]"
                required
              />
            </div>
          ) : (
            <>
              <div>
                <label className="text-sm text-gray-300 mb-2 block">OTP</label>
                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={handleOtpChange}
                  maxLength="6"
                  className="w-full bg-black border border-[#1f2e2e] rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#00bcd4]"
                  required
                />
              </div>
              <div>
                <label className="text-sm text-gray-300 mb-2 block">New Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-black border border-[#1f2e2e] rounded-lg px-4 py-2.5 pr-12 text-white focus:outline-none focus:border-[#00bcd4]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    {showPassword ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </>
          )}

          <button 
            type="submit"
            className="w-full bg-gradient-to-r from-[#00d1b2] to-[#00a48c] text-white font-semibold text-sm px-5 py-2.5 rounded-lg shadow-[inset_0_-2px_4px_rgba(0,0,0,0.6)] transition-all duration-300 hover:scale-95 mt-6"
          >
            {step === 'email' ? 'Send Reset Link' : 'Reset Password'}
          </button>

          <p className="text-center text-sm text-gray-400 mt-4">
            Remember your password?{' '}
            <button onClick={() => navigate('/')} className="text-[#00bcd4] hover:underline">
              Back to Sign In
            </button>
          </p>
        </form>
      </motion.div>
    </div>
  )
}

export default ForgotPassword