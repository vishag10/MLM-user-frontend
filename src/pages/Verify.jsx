import React, { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { verifyOtp } from '../api/authApi'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'

function Verify() {
  const { code } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { login } = useAuth()

  useEffect(() => {
    const verifyEmail = async () => {
      let email = localStorage.getItem('registrationEmail')
      
      if (!code) {
        navigate('/signin')
        return
      }

    //   if (!email) {
    //     const userEmail = prompt('Please enter your email to verify:')
    //     if (!userEmail) {
    //       navigate('/signin')
    //       return
    //     }
    //     email = userEmail
    //   }

      try {
        const response = await verifyOtp(email, code)
        if (response.success) {
          sessionStorage.removeItem('registrationEmail')
          showToast(response?.message || 'Email verified successfully!', 'success')
          localStorage.setItem('accessToken', response?.data?.accessToken)
          localStorage.setItem('refreshToken', response?.data?.refreshToken)
          login()
        }
      } catch (error) {
        console.error('Verification failed:', error)
        showToast(error?.message || 'Verification failed. Please try again.', 'error')
      }
      
       navigate('/')
    }

    verifyEmail()
  }, [code, navigate])

  
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="w-16 h-16 border-4 border-[#00bcd4] border-t-transparent rounded-full animate-spin"></div>
    </div>
  )
}

export default Verify
