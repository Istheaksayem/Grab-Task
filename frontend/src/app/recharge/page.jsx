'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, HelpCircle, Copy, CheckCircle, Clock, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';

export default function RechargePage() {
  const router = useRouter();
  const { data: session, status, update } = useSession();
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('ERC20');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rechargeHistory, setRechargeHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const balance = session?.user?.balance || 0;
  const quickAmounts = [100, 300, 500, 1000, 2000, 3000, 5000, 10000];

  useEffect(() => {
    if (session?.user?.id) {
      fetchRechargeHistory();
    }
  }, [session]);

  // Auto-refresh balance every 10 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      await refreshBalance();
    }, 10000); // 10 seconds

    return () => clearInterval(interval);
  }, []);

  const refreshBalance = async () => {
    try {
      setRefreshing(true);
      
      // Fetch updated user data
      const response = await fetch('/api/auth/update-session', {
        method: 'POST',
      });
      
      const result = await response.json();
      
      if (result.success) {
        // Update session with new data
        await update({
          ...session,
          user: {
            ...session?.user,
            ...result.user
          }
        });
      }
    } catch (error) {
      console.error('Failed to refresh balance:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const fetchRechargeHistory = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/recharge/history/${session.user.id}`);
      const result = await response.json();
      if (result.success) setRechargeHistory(result.data);
    } catch (error) {
      console.error('Failed to fetch recharge history:', error);
    }
  };

  const handleRecharge = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    if (parseFloat(amount) < 100) {
      toast.error('Minimum recharge amount is $100');
      return;
    }
    if (!session?.user) {
      toast.error('Please login to continue');
      router.push('/login');
      return;
    }

    setLoading(true);
    const loadingToast = toast.loading('Submitting recharge request...');
    
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/recharge/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: session.user.id,
          email: session.user.email,
          amount: parseFloat(amount),
          paymentMethod: paymentMethod,
        }),
      });

      const result = await response.json();
      toast.dismiss(loadingToast);
      
      if (result.success) {
        toast.success('Recharge request submitted successfully!', {
          duration: 4000,
          icon: '✅',
        });
        setAmount('');
        await fetchRechargeHistory();
        await refreshBalance();
      } else {
        toast.error(result.message || 'Failed to submit recharge request');
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const depositAddress = paymentMethod === 'ERC20' 
    ? '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb'
    : 'TYASr5UV6HEcXatwdFQfmLVUqQQQMUxHLS';

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(depositAddress);
    setCopied(true);
    toast.success('Address copied to clipboard!', {
      icon: '📋',
    });
    setTimeout(() => setCopied(false), 2000);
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

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-700 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    router.push('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-purple-700 text-white sticky top-0 z-50 shadow-lg">
        <div className="flex items-center justify-between px-4 py-4">
          <button onClick={() => router.back()} className="p-2 hover:bg-white/10 rounded-lg transition-all">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold tracking-wide">RECHARGE</h1>
          <button onClick={() => setShowHistory(!showHistory)} className="p-2 hover:bg-white/10 rounded-lg transition-all">
            <HelpCircle size={24} />
          </button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 pb-24">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <p className="text-blue-100 text-sm font-medium">My Balance (USDT)</p>
                <button
                  onClick={refreshBalance}
                  disabled={refreshing}
                  className="p-1 hover:bg-white/10 rounded-lg transition-all"
                  title="Refresh balance"
                >
                  <RefreshCw size={14} className={`text-blue-100 ${refreshing ? 'animate-spin' : ''}`} />
                </button>
              </div>
              <p className="text-white text-3xl font-bold">${balance.toFixed(2)}</p>
              <p className="text-blue-100 text-xs mt-1">{session?.user?.email}</p>
            </div>
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <span className="text-3xl">💰</span>
            </div>
          </div>
        </div>

        {showHistory && rechargeHistory.length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <h3 className="text-gray-700 font-semibold mb-4 text-sm uppercase tracking-wide">Recent Requests</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {rechargeHistory.map((recharge) => (
                <div key={recharge._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(recharge.status)}
                      <span className="font-semibold text-gray-900">${recharge.amount.toFixed(2)}</span>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(recharge.status)}`}>
                      {recharge.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600">
                    <p>Method: {recharge.paymentMethod}</p>
                    <p>Requested: {new Date(recharge.requestedAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl p-6 shadow-md">
          <label className="block text-gray-700 font-semibold mb-3 text-sm uppercase tracking-wide">Amount</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg font-semibold">$</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount (min $100)"
              className="w-full pl-10 pr-4 py-4 text-lg font-semibold border-b-2 border-gray-300 focus:border-blue-500 outline-none transition-all"
              disabled={loading}
            />
          </div>
          <div className="mt-6">
            <p className="text-gray-600 text-sm mb-3 font-medium">Quick Select</p>
            <div className="grid grid-cols-4 gap-3">
              {quickAmounts.map((value) => (
                <button
                  key={value}
                  onClick={() => setAmount(value.toString())}
                  disabled={loading}
                  className={`py-3 rounded-xl font-semibold text-sm transition-all ${
                    amount === value.toString()
                      ? 'bg-blue-500 text-white shadow-lg scale-105'
                      : 'bg-blue-50 text-blue-600 hover:bg-blue-100 hover:scale-105'
                  } disabled:opacity-50`}
                >
                  ${value}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-md">
          <h3 className="text-gray-700 font-semibold mb-4 text-sm uppercase tracking-wide">Payment Method</h3>
          <div className="space-y-3">
            <button
              onClick={() => setPaymentMethod('ERC20')}
              disabled={loading}
              className={`w-full p-4 rounded-xl font-semibold transition-all ${
                paymentMethod === 'ERC20'
                  ? 'bg-blue-500 text-white shadow-lg'
                  : 'bg-transparent border-2 border-gray-300 text-gray-700 hover:border-blue-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span>ERC20 (ETH/USDT/USDC)</span>
                {paymentMethod === 'ERC20' && <CheckCircle size={20} />}
              </div>
            </button>
            <button
              onClick={() => setPaymentMethod('TRC20')}
              disabled={loading}
              className={`w-full p-4 rounded-xl font-semibold transition-all ${
                paymentMethod === 'TRC20'
                  ? 'bg-blue-500 text-white shadow-lg'
                  : 'bg-transparent border-2 border-gray-300 text-gray-700 hover:border-blue-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span>TRC20 (USDT/USDC/TRX)</span>
                {paymentMethod === 'TRC20' && <CheckCircle size={20} />}
              </div>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-md">
          <h3 className="text-gray-700 font-semibold mb-3 text-sm uppercase tracking-wide">Deposit Address ({paymentMethod})</h3>
          <div className="bg-gray-50 rounded-xl p-4 border-2 border-dashed border-gray-300">
            <div className="flex items-center justify-between gap-3">
              <p className="text-gray-700 font-mono text-sm break-all flex-1">{depositAddress}</p>
              <button onClick={handleCopyAddress} className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all flex-shrink-0">
                {copied ? <CheckCircle size={20} /> : <Copy size={20} />}
              </button>
            </div>
          </div>
          {copied && <p className="text-green-600 text-sm mt-2 font-semibold">✓ Address copied!</p>}
        </div>

        <button
          onClick={handleRecharge}
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-4 rounded-xl font-bold text-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all disabled:opacity-50"
        >
          {loading ? 'SUBMITTING...' : 'SUBMIT RECHARGE REQUEST'}
        </button>
      </div>
    </div>
  );
}
