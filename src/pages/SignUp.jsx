import React, { useState, useEffect } from 'react'
import { signUp } from '../api/authApi'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import eyeopen from '../assets/changepassword/eyeopen.png'
import eyeclose from '../assets/changepassword/eyeclose.png'
import { useToast } from '../context/ToastContext';
const SignUp = ({ onSwitchToSignIn }) => {
  const navigate = useNavigate()
  const { showToast } = useToast();
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    referralCode: ''
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)

  const validateForm = () => {
    const newErrors = {}
    
    if (formData.name.length < 3) {
      newErrors.name = 'Name must be at least 3 characters'
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email'
    }
    
    const phoneRegex = /^[0-9]{10}$/
    if (!phoneRegex.test(formData.phone)) {
      newErrors.phone = 'Phone must be 10 digits'
    }
    
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/
    if (formData.password.length < 8 || !passwordRegex.test(formData.password)) {
      newErrors.password = 'Password must be 8+ chars with uppercase, lowercase and number'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search)
    const ref = searchParams.get('ref')
    if (ref) {
      setFormData(prev => ({ ...prev, referralCode: ref }))
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return
    
    setLoading(true)
    try {
      const submitData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password
      }
      if (formData.referralCode) {
        submitData.referralCode = formData.referralCode
      }
      const response = await signUp(submitData)
      if(response.success ) {
        localStorage.setItem('registrationEmail', formData.email)
        setShowModal(true)
      }else{
        showToast(response.message, 'error')
      }
    } catch (error) {
      showToast(error.response?.data?.message || 'Registration failed', 'error')
      console.error('Signup failed:', error)
    } finally {
      setLoading(false)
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
        <h2 className="text-2xl font-semibold mb-2">Create Account</h2>
        <p className="text-sm text-gray-400 mb-6">Sign up to get started</p>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-gray-300 mb-2 block">Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className={`w-full bg-black border rounded-lg px-4 py-2.5 text-white focus:outline-none ${errors.name ? 'border-red-500' : 'border-[#1f2e2e] focus:border-[#00bcd4]'}`}
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="text-sm text-gray-300 mb-2 block">Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={(e) => {
                const value = e.target.value
                if (/^[a-zA-Z0-9@._-]*$/.test(value)) {
                  setFormData({...formData, email: value})
                }
              }}
              className={`w-full bg-black border rounded-lg px-4 py-2.5 text-white focus:outline-none ${errors.email ? 'border-red-500' : 'border-[#1f2e2e] focus:border-[#00bcd4]'}`}
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="text-sm text-gray-300 mb-2 block">Phone</label>
            <input
              type="tel"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={(e) => {
                const value = e.target.value
                if (/^[0-9]*$/.test(value) && value.length <= 10) {
                  setFormData({...formData, phone: value})
                }
              }}
              className={`w-full bg-black border rounded-lg px-4 py-2.5 text-white focus:outline-none ${errors.phone ? 'border-red-500' : 'border-[#1f2e2e] focus:border-[#00bcd4]'}`}
              maxLength={10}
            />
            {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
          </div>

          <div>
            <label className="text-sm text-gray-300 mb-2 block">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className={`w-full bg-black border rounded-lg px-4 py-2.5 text-white focus:outline-none ${errors.password ? 'border-red-500' : 'border-[#1f2e2e] focus:border-[#00bcd4]'}`}
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <img src={showPassword ? eyeopen : eyeclose} alt="toggle" className="w-5 h-5" />
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
          </div>

          <div>
            <label className="text-sm text-gray-300 mb-2 block">Referral Code</label>
            <input
              type="text"
              placeholder="Enter referral code (optional)"
              value={formData.referralCode}
              onChange={(e) => setFormData({...formData, referralCode: e.target.value})}
              className="w-full bg-black border border-[#1f2e2e] rounded-lg px-4 py-2.5 text-[#00bcd4] focus:outline-none focus:border-[#00bcd4]"
            />
          </div>



          <button 
            onClick={handleSubmit} 
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#00d1b2] to-[#00a48c] text-white font-semibold text-sm px-5 py-2.5 rounded-lg shadow-[inset_0_-2px_4px_rgba(0,0,0,0.6)] transition-all duration-300 hover:scale-95 mt-6 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              'Sign Up'
            )}
          </button>

          <p className="text-center text-sm text-gray-400 mt-4">
            Already have an account?{' '}
            <button onClick={() => navigate('/signin')} className="text-[#00bcd4] hover:underline">
              Sign In
            </button>
          </p>
        </div>
      </motion.div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-black border border-[#1f2e2e] rounded-xl p-6 max-w-sm mx-4 text-center">
            <h3 className="text-lg font-semibold mb-3">Check Your Email</h3>
            <p className="text-gray-400 mb-4">Please check your email and verify your account to complete registration.</p>
            <button 
              onClick={() => window.open('mailto:', '_blank')}
              className="bg-gradient-to-r from-[#00d1b2] to-[#00a48c] text-white font-semibold text-sm px-6 py-2.5 rounded-lg"
            >
              Go to Email
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default SignUp
