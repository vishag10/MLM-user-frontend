import { axiosConfig } from "../config/AxiosConfig";

export const userProfile = async () => {
    try {
        const response = await axiosConfig.get("users/profile")
        return response.data
    } catch (error) {
        return error?.response?.data || error.message
    }
}

export const ReferralLinks = async () => {
    try {
        const response = await axiosConfig.get("users/referral-links")
        return response.data
    } catch (error) {
        return error?.response?.data || error.message
    }
}

export const planPackages = async () => {
    try {
        const response = await axiosConfig.get("packages/info")
        return response.data
    } catch (error) {
        return error?.response?.data || error.message
    }
}

export const purchasePackages = async (data) => {
    try {
        const response = await axiosConfig.post("packages/purchase", {
            packageType: data.packageType,
            transactionHash: data.transactionHash
        })
        return response.data
    } catch (error) {
        return error?.response?.data || error.message
    }
}

export const purchasedPackages = async () => {
    try {
        const response = await axiosConfig.get("packages/my-packages")
        return response.data
    } catch (error) {
        return error?.response?.data || error.message
    }
}
export const userTree = async () => {
    try {
        const res = await axiosConfig.get(`tree/my-structure`);
        return res.data
    } catch (error) {
        return error?.response?.data || error.message
    }
}
export const userDashboard = async () => {
    try {
        const res = await axiosConfig.get(`users/dashboard`);
        return res.data
    } catch (error) {
        return error?.response?.data || error.message
    }
}

export const getbvlogData = async (page = 1, limit = 10) => {
    try {
        const res = await axiosConfig.get(`tree/bvlog?page=${page}&limit=${limit}`);
        return res.data
    } catch (error) {
        return error?.response?.data || error.message
    }
}

export const referralHistory = async (page = 1, limit = 10) => {
    try {
        const res = await axiosConfig.get(`earnings/referral-history?page=${page}&limit=${limit}`);
        return res.data
    } catch (error) {
        return error?.response?.data || error.message
    }
}

export const submitSupportTicket = async (formData) => {
    try {
        const res = await axiosConfig.post('tickets/create-ticket', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return res.data;
    } catch (error) {
        return error?.response?.data || { success: false, message: error.message };
    }
};


export const supportTicketHistory = async () => {
    try {
        const res = await axiosConfig.get(`tickets`);
        return res.data;
    } catch (error) {
        return error?.response?.data || error.message
    }
}

export const submitUpdateKYC = async (formData) => {
    try {
        const res = await axiosConfig.put('kyc/update-kyc', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return res.data;
    } catch (error) {
        return error?.response?.data || { success: false, message: error.message };
    }
};

export const updateuserProfile = async (data) => {
    try {
        const profile = {
            name: data.name,

            phone: data.phone,

        }
        const response = await axiosConfig.put("users/profile", profile)
        return response.data
    } catch (error) {
        return error?.response?.data || error.message
    }
}

export const binaryCommission = async () => {
    try {
        const res = await axiosConfig.get(`binary/commissions`);
        return res.data;
    } catch (error) {
        return error?.response?.data || error.message
    }
}

export const transactions = async (page = 1, limit = 10) => {
    try {
        const res = await axiosConfig.get(`earnings/all-transactions?page=${page}&limit=${limit}`);
        return res.data;
    } catch (error) {
        console.error('Transaction fetch error:', error);
        return error?.response?.data || { message: error.message };
    }
};

export const treeByUserid = async (id) => {
    try {
        const res = await axiosConfig.get(`tree/structure/${id}`);
        return res.data
    } catch (error) {
        return error?.response?.data || error.message
    }
}

export const stakingReward = async (page = 1, limit = 10) => {
    try {
        const res = await axiosConfig.get(`earnings/roi-history?page=${page}&limit=${limit}`);
        return res.data;
    } catch (error) {
        console.error('Transaction fetch error:', error);
        return error?.response?.data || { message: error.message };
    }
};

export const kycStatus = async () => {
    try {
        const res = await axiosConfig.get(`kyc/status`);
        return res.data;
    } catch (error) {
        return error?.response?.data || error.message
    }
}

export const initiatePurchase = async (packageType, address) => {
    try {
        const res = await axiosConfig.post(`packages/initiate-purchase`,
            {
                "packageType": packageType,
                "walletAddress": address
            }
        );
        return res.data;
    } catch (error) {
        console.error('Transaction fetch error:', error);
        return error?.response?.data || { message: error.message };
    }
}

export const confirmPurchase = async (transactionHash, packageType, packageAmount) => {
    try {
        const res = await axiosConfig.post(`packages/confirm-purchase`,
            {
                "transactionHash": transactionHash,
                "packageType": packageType,
                "packageAmount": packageAmount
            }
        );
        return res.data;
    } catch (error) {
        console.error('Transaction fetch error:', error);
        return error?.response?.data || { message: error.message };
    }
}


export const withdrawBalance = async (amount,address) => {
    try {
        const res = await axiosConfig.post(`transactions/withdrawal`,
            {
                "amount": amount,
                "walletAddress": address
            }
        );
        return res.data;
    } catch (error) {
        console.error('Transaction fetch error:', error);
        return error?.response?.data || { message: error.message };
    }
}


export const withdrawalHistory = async (page = 1, limit = 10) => {
    try {
        const res = await axiosConfig.get(`transactions/withdrawals?page=${page}&limit=${limit}`);
        return res.data;
    } catch (error) {
        return error?.response?.data || error.message
    }
}


export const buynowHistory = async (page = 1, limit = 10) => {
    try {
        const res = await axiosConfig.get(`transactions/purchases?page=${page}&limit=${limit}`);
        return res.data;
    } catch (error) {
        return error?.response?.data || error.message
    }
}

export const bvReward = async () => {
    try {
        const res = await axiosConfig.get(`users/bvrewards`);
        return res.data;
    } catch (error) {
        return error?.response?.data || error.message
    }
}
export const getwithdrawNetamount = async (amount) => {
    try {
        const res = await axiosConfig.post(`withdrawal/preview-fee`,
            {
                "amount": amount
            }
        );
        return res.data;
    } catch (error) {
        console.error('Transaction fetch error:', error);
        return error?.response?.data || { message: error.message };
    }
}