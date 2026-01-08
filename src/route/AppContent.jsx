import React, { Suspense } from 'react'
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from '../context/AuthContext';
import MainLayout from "../layout/MainLayout";
import Loader from "../layout/Loader";
import Overview from '../pages/Overview';
import Plan from '../pages/Plan';
import Profile from '../pages/Profile';
import Withdraw from '../pages/Withdraw';
import Support from '../pages/Support';
import Referral from '../pages/Referral';
import TreeStructure from '../pages/TreeStructure';
import Tree from '../pages/Tree';
import Bvlog from '../pages/Bvlog';
import MLMPageNotFound from '../pages/404';
import SignIn from '../pages/SignIn';
import SignUp from '../pages/SignUp';
import TransactionLog from '../pages/TransactionLog';
import DepositLog from '../pages/DepositLog';
import WithdrawLog from '../pages/WithdrawLog';
import InvestLog from '../pages/InvestLog';
import ReferralCommissions from '../pages/ReferralCommissions';
import BinaryCommissions from '../pages/BinaryCommissions';
import StakingReward from '../pages/StakingReward';
import ForgotPassword from '../pages/ForgotPassword';
import Verify from '../pages/Verify';

const AppContent = () => {
    const { isAuthenticated } = useAuth();

    return (
        <Suspense fallback={<Loader />}>
            <Routes>
                <Route path="/signin" element={!isAuthenticated ? <SignIn/> : <Navigate to="/dashboard" replace />} />
                <Route path="/register/:referral?" element={!isAuthenticated ? <SignUp/> : <Navigate to="/dashboard" replace />} />
                <Route path="/forgot-password" element={!isAuthenticated ? <ForgotPassword/> : <Navigate to="/dashboard" replace />} />
                <Route path="/" element={isAuthenticated ? <MainLayout /> : <Navigate to="/signin" replace />}>
                      <Route index element={<Overview />} />
                      <Route path="dashboard" element={<Overview />} />
                      <Route path="plan" element={<Plan/>} />
                      <Route path="profile" element={<Profile/>} />
                      <Route path="withdraw" element={<Withdraw/>} />
                      <Route path="support" element={<Support/>} />
                      <Route path="referral" element={<Referral/>} />

                      <Route path="treeStructure" element={<TreeStructure/>} />
                      <Route path="tree" element={<Tree/>} />
                      <Route path="bvlog" element={<Bvlog/>} />
                      <Route path="reports/transaction-log" element={<TransactionLog/>} />
                      <Route path="reports/deposit-log" element={<DepositLog/>} />
                      <Route path="reports/withdraw-log" element={<WithdrawLog/>} />
                      <Route path="reports/invest-log" element={<InvestLog/>} />
                      <Route path="reports/referral-commissions" element={<ReferralCommissions/>} />
                      <Route path="reports/binary-commissions" element={<BinaryCommissions/>} />
                      <Route path="reports/staking-reward" element={<StakingReward/>} />
                </Route>
            <Route path="/verify/:code?" element={<Verify/>} />
            <Route path="*" element={<MLMPageNotFound/>} />  
            </Routes>
        </Suspense>
    )
}

export default AppContent

