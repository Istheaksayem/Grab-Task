'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, HelpCircle, Wallet, AlertCircle, CheckCircle, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useUserBalance, usePendingWithdrawals } from '@/hooks/useUserBalance';
import toast from 'react-hot-toast';

export default function WithdrawPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { balance, refresh } = useUserBalance();
  const { pendingCount } = usePendingWithdrawals();
  
  const [amount, setAmount] = useState('');
  const [withdrawalMethod, setWithdrawalMethod] = useState('Bank Transfer');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [bankName, setBankName] = useState('');
  const [loading, setLoading] = useState(false);
  const [withdrawalHistory, setWithdrawalHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const quickAmounts = [100, 300, 500, 1000, 2000, 3000, 5000, 10000];

  // Fetch withdrawal history
  useEffect(() => {
    if (session?.user?.id) {
      fetchWithdrawalHistory();
    }
  }, [session]);

  const fetchWithdrawalHistory = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/withdrawal/history/${session.user.id}`);
      const result = await response.json();
      if (result.success) {
        setWithdrawalHistory(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch withdrawal history:', error);
    }
  };

  const handleQuickAmount = (value) => {
    setAmount(value.toString());
  };

  const handleWithdrawAll = () => {
    setAmount(balance.toString());
    toast.success('Maximum amount selected', {
      icon: '💰',
    });
  };

  const handleWithdraw = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    const withdrawAmount = parseFloat(amount);
    
    if (withdrawAmount > balance) {
      toast.error(`Insufficient balance. Available: $${balance.toFixed(2)}`, {
        duration: 4000,
      });
      return;
    }

    if (withdrawAmount < 100) {
      toast.error('Minimum withdrawal amount is $100');
      return;
    }

    if (!accountNumber || !accountName) {
      toast.error('Please fill in all account details');
      return;
    }

    if (withdrawalMethod === 'Bank Transfer' && !bankName) {
      toast.error('Please enter bank name');
      return;
    }

    const loadingToast = toast.loading('Submitting withdrawal request...');
    
    try {
      setLoading(true);
      
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/withdrawal/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: session?.user?.id,
          email: session?.user?.email,
          amount: withdrawAmount,
          withdrawalMethod,
          accountDetails: {
            accountNumber,
            accountName,
            bankName: withdrawalMethod === 'Bank Transfer' ? bankName : null,
          }
        }),
      });

      const result = await response.json();
      toast.dismiss(loadingToast);

      if (result.success) {
        toast.success(
          `Withdrawal request submitted!\nAmount: $${withdrawAmount.toFixed(2)}\nStatus: Pending approval`,
          {
            duration: 5000,
            icon: '✅',
            style: {
              whiteSpace: 'pre-line',
            },
          }
        );
        setAmount('');
        setAccountNumber('');
        setAccountName('');
        setBankName('');
        refresh();
        fetchWithdrawalHistory(); // Refresh history
      } else {
        toast.error(result.message || 'Failed to submit withdrawal request');
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      console.error('Withdrawal error:', error);
      toast.error('Failed to submit withdrawal request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="text-yellow-500" size={20} />;
      case 'approved': return <CheckCircle2 className="text-green-500" size={20} />;
      case 'rejected': return <XCircle className="text-red-500" size={20} />;
      default: return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-main)' }}>
      {/* Header */}
      <header className="sticky top-0 z-50 shadow-lg" style={{ background: 'var(--color-primary)' }}>
        <div className="flex items-center justify-between px-4 py-4" style={{ color: 'var(--text-white)' }}>
          <button
            onClick={() => router.back()}
            className="p-2 rounded-lg transition-all hover:bg-white/10"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold tracking-wide">WITHDRAW</h1>
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="p-2 rounded-lg transition-all hover:bg-white/10"
          >
            <HelpCircle size={24} />
          </button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 pb-24">
        {/* Hero Balance Card */}
        <div className="rounded-2xl p-6 shadow-xl bg-gradient-primary">
          <div className="text-center" style={{ color: 'var(--text-white)' }}>
            <p className="text-sm opacity-90 mb-2">Available Balance</p>
            <h2 className="text-4xl font-bold mb-4">USDT {balance.toFixed(2)}</h2>
            <div className="flex items-center justify-center gap-4 text-sm">
              <span className="opacity-90">Amount that can be withdrawn</span>
              <button
                onClick={handleWithdrawAll}
                className="px-4 py-1 bg-white/20 rounded-full font-semibold hover:bg-white/30 transition-all backdrop-blur-sm"
              >
                Withdrawal in full
              </button>
            </div>
            {pendingCount > 0 && (
              <div className="mt-3 px-4 py-2 bg-yellow-500/20 rounded-full inline-block">
                <span className="text-yellow-300 text-sm font-semibold">
                  {pendingCount} Pending Withdrawal{pendingCount > 1 ? 's' : ''}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Withdrawal History */}
        {showHistory && withdrawalHistory.length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <h3 className="text-gray-700 font-semibold mb-4 text-sm uppercase tracking-wide">
              Withdrawal History
            </h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {withdrawalHistory.map((withdrawal) => (
                <div key={withdrawal._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(withdrawal.status)}
                      <span className="font-semibold text-gray-900">
                        ${withdrawal.amount.toFixed(2)}
                      </span>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(withdrawal.status)}`}>
                      {withdrawal.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>Method: {withdrawal.withdrawalMethod}</p>
                    <p>Account: {withdrawal.accountDetails?.accountName}</p>
                    <p>Number: {withdrawal.accountDetails?.accountNumber}</p>
                    {withdrawal.accountDetails?.bankName && (
                      <p>Bank: {withdrawal.accountDetails.bankName}</p>
                    )}
                    <p>Requested: {new Date(withdrawal.requestedAt).toLocaleString()}</p>
                    {withdrawal.status === 'approved' && withdrawal.approvedAt && (
                      <p className="text-green-600 font-medium">
                        Approved: {new Date(withdrawal.approvedAt).toLocaleString()}
                      </p>
                    )}
                    {withdrawal.status === 'rejected' && withdrawal.rejectionReason && (
                      <p className="text-red-600 font-medium">
                        Reason: {withdrawal.rejectionReason}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Withdrawal Method Selection */}
        <div className="card">
          <label className="block font-semibold mb-3 text-sm uppercase tracking-wide" style={{ color: 'var(--text-primary)' }}>
            Withdrawal Method
          </label>
          <div className="space-y-3">
            <button
              onClick={() => setWithdrawalMethod('Bank Transfer')}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                withdrawalMethod === 'Bank Transfer' ? 'border-purple-600' : 'border-gray-200'
              }`}
              style={{ background: 'var(--bg-hover)' }}
            >
              <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'var(--gradient-primary)' }}>
                <Wallet size={24} style={{ color: 'var(--text-white)' }} />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Bank Transfer
                </h3>
                <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                  Direct to your bank account
                </p>
              </div>
              {withdrawalMethod === 'Bank Transfer' && (
                <CheckCircle size={24} style={{ color: 'var(--color-primary)' }} />
              )}
            </button>

            <button
              onClick={() => setWithdrawalMethod('Mobile Money')}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                withdrawalMethod === 'Mobile Money' ? 'border-purple-600' : 'border-gray-200'
              }`}
              style={{ background: 'var(--bg-hover)' }}
            >
              <div className="w-12 h-12 rounded-full flex items-center justify-center bg-green-600">
                <span className="text-2xl">📱</span>
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Mobile Money
                </h3>
                <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                  bKash, Nagad, Rocket
                </p>
              </div>
              {withdrawalMethod === 'Mobile Money' && (
                <CheckCircle size={24} style={{ color: 'var(--color-primary)' }} />
              )}
            </button>
          </div>
        </div>

        {/* Account Details */}
        <div className="card">
          <label className="block font-semibold mb-3 text-sm uppercase tracking-wide" style={{ color: 'var(--text-primary)' }}>
            Account Details
          </label>
          <div className="space-y-4">
            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                Account Name
              </label>
              <input
                type="text"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="Enter account holder name"
                className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-all"
                style={{ 
                  borderColor: accountName ? 'var(--color-primary)' : 'var(--border-light)',
                  color: 'var(--text-primary)'
                }}
              />
            </div>

            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                Account Number
              </label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder={withdrawalMethod === 'Bank Transfer' ? 'Enter bank account number' : 'Enter mobile number'}
                className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-all"
                style={{ 
                  borderColor: accountNumber ? 'var(--color-primary)' : 'var(--border-light)',
                  color: 'var(--text-primary)'
                }}
              />
            </div>

            {withdrawalMethod === 'Bank Transfer' && (
              <div>
                <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                  Bank Name
                </label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="Enter bank name"
                  className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-all"
                  style={{ 
                    borderColor: bankName ? 'var(--color-primary)' : 'var(--border-light)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Amount Input Section */}
        <div className="card">
          <label className="block font-semibold mb-3 text-sm uppercase tracking-wide" style={{ color: 'var(--text-primary)' }}>
            Withdrawal Amount
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-semibold" style={{ color: 'var(--text-secondary)' }}>
              $
            </span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Please enter the withdrawal amount"
              className="w-full pl-10 pr-4 py-4 text-lg font-semibold border-b-2 outline-none transition-all"
              style={{ 
                borderColor: amount ? 'var(--color-primary)' : 'var(--border-light)',
                color: 'var(--text-primary)'
              }}
            />
          </div>

          {/* Quick Amount Selection */}
          <div className="mt-6">
            <p className="text-sm mb-3 font-medium" style={{ color: 'var(--text-secondary)' }}>
              Quick Select
            </p>
            <div className="grid grid-cols-4 gap-3">
              {quickAmounts.map((value) => (
                <button
                  key={value}
                  onClick={() => handleQuickAmount(value)}
                  disabled={value > balance}
                  className={`py-3 rounded-xl font-semibold text-sm transition-all ${
                    amount === value.toString()
                      ? 'shadow-lg scale-105'
                      : 'hover:scale-105'
                  } ${value > balance ? 'opacity-50 cursor-not-allowed' : ''}`}
                  style={{
                    background: amount === value.toString() 
                      ? 'var(--color-primary)' 
                      : 'var(--bg-hover)',
                    color: amount === value.toString() 
                      ? 'var(--text-white)' 
                      : 'var(--color-primary)'
                  }}
                >
                  ${value}
                </button>
              ))}
            </div>
          </div>

          {/* Amount Summary */}
          {amount && parseFloat(amount) > 0 && (
            <div className="mt-4 p-4 rounded-xl animate-fade-in" style={{ background: 'var(--bg-hover)' }}>
              <div className="flex justify-between text-sm mb-2">
                <span style={{ color: 'var(--text-secondary)' }}>Withdrawal Amount:</span>
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  ${parseFloat(amount).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  You will receive:
                </span>
                <span className="font-bold text-lg" style={{ color: 'var(--color-success)' }}>
                  ${parseFloat(amount).toFixed(2)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Withdraw Button */}
        <button
          onClick={handleWithdraw}
          disabled={loading}
          className="w-full py-4 rounded-xl font-bold text-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ 
            background: 'var(--gradient-primary)',
            color: 'var(--text-white)'
          }}
        >
          {loading ? 'PROCESSING...' : 'SUBMIT WITHDRAWAL REQUEST'}
        </button>

        {/* Important Tips */}
        <div className="card" style={{ borderColor: 'var(--color-warning)' }}>
          <div className="flex gap-3">
            <AlertCircle className="flex-shrink-0" size={24} style={{ color: 'var(--color-warning)' }} />
            <div>
              <h4 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                Withdrawal Tips
              </h4>
              <ul className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                <li className="flex items-start gap-2">
                  <span style={{ color: 'var(--color-primary)' }}>•</span>
                  <span>
                    <strong>Admin Approval:</strong> Withdrawals require admin approval before processing
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span style={{ color: 'var(--color-primary)' }}>•</span>
                  <span>
                    <strong>Processing Time:</strong> Approved withdrawals are processed within 1-24 hours
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span style={{ color: 'var(--color-primary)' }}>•</span>
                  <span>
                    <strong>Minimum Withdrawal:</strong> $100 USDT
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span style={{ color: 'var(--color-primary)' }}>•</span>
                  <span>
                    <strong>Balance Deduction:</strong> Amount will be deducted from your balance after admin approval
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
