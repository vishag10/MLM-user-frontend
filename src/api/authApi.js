import { axiosConfig } from "../config/AxiosConfig";

export const signUp = async(formData) =>{
    try {
        const response = await axiosConfig.post("/auth/register",{
            name:formData.name,
            email:formData.email,
            phone:formData.phone,
            password:formData.password,
            referralCode:formData.referralCode,
        })
        return response.data
    } catch (error) {
        console.error('signup failed', error?.response?.data || error.message);
         throw error
    }
}

export const signIn = async(formData) =>{
    try {
        const response = await axiosConfig.post("/auth/login",{
            ownReferalId: formData.ownReferalId,
            password: formData.password
        })
         if (response.data.data.accessToken) {
            localStorage.setItem('accessToken', response.data.data.accessToken);
        }
        if (response.data.data.refreshToken) {
            localStorage.setItem('refreshToken', response.data.data.refreshToken);
        }
         return response.data
    } catch (error) {
        console.error('signin failed', error?.response?.data || error.message);
         throw error
    }
}

export const changePassword = async(passwordData)=>{
    try {
        const response = await axiosConfig.post('auth/change-password',{
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword
        })
        return response.data
    } catch (error) {
        return error?.response?.data || error.message  
    }
}

export const verifyOtp = async (email,code) => {
    try {
        const res = await axiosConfig.post(`auth/verify-email`,
            {
                "email": email,
                "verificationCode": code
            }
        );
        return res.data;
    } catch (error) {
        console.error('Transaction fetch error:', error);
        return error?.response?.data || { message: error.message };
    }
}

export const resendOtp = async (email) => {
    try {
        const res = await axiosConfig.post(`auth/resend-verification`,
            {
                "email": email
            }
        );
        return res.data;
    } catch (error) {
        console.error('Transaction fetch error:', error);
        return error?.response?.data || { message: error.message };
    }
}

export const forgotPassword = async (ownReferalId) => {
    try {
        const res = await axiosConfig.post(`auth/forgot-password`,
            {
                "ownReferalId": ownReferalId
            }
        );
        return res.data;
    } catch (error) {
        console.error('Transaction fetch error:', error);
        return error?.response?.data || { message: error.message };
    }
}

export const resetPassword = async (ownReferalId,code,newPassword) => {
    try {
        const res = await axiosConfig.post(`auth/reset-password`,
            {
                "ownReferalId": ownReferalId,
                "resetCode": code,
                "newPassword": newPassword
            }
        );
        return res.data;
    } catch (error) {
        console.error('Transaction fetch error:', error);
        return error?.response?.data || { message: error.message };
    }
}