'use client';

import { useState } from 'react';
import { ArrowLeft, HelpCircle, Wallet, AlertCircle, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function WithdrawPage() {
  const router = useRouter();
  const [amount, setAmount] = useState('');
  const [fundPassword, setFundPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const balance = 455.78;
  const walletAddress = 'TQb2Ms3****9v7YlXtD4ha';
  const fullWalletAddress = 'TQb2Ms3Kx8Hv2Jq9v7YlXtD4ha';

  const quickAmounts = [100, 300, 500, 1000, 2000, 3000, 5000, 10000];

  const handleQuickAmount = (value) => {
    setAmount(value.toString());
  };

  const handleWithdrawAll = () => {
    setAmount(balance.toString());
  };

  const handleWithdraw = () => {
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    if (!fundPassword) {
      alert('Please enter your fund password');
      return;
    }
    
    const withdrawAmount = parseFloat(amount);
    const fee = withdrawAmount * 0.05;
    const finalAmount = withdrawAmount - fee;

    console.log('Withdraw:', { amount: withdrawAmount, fee, finalAmount, fundPassword });
    alert(`Withdrawal request for $${withdrawAmount} submitted!\nFee: $${fee.toFixed(2)}\nYou will receive: $${finalAmount.toFixed(2)}`);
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
          <button className="p-2 rounded-lg transition-all hover:bg-white/10">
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
          </div>
        </div>

        {/* Wallet Selection Card */}
        <div className="card">
          <div className="flex items-center gap-4 p-4 rounded-xl border-2 transition-all" style={{ borderColor: 'var(--color-primary)', background: 'var(--bg-hover)' }}>
            <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'var(--gradient-primary)' }}>
              <Wallet size={24} style={{ color: 'var(--text-white)' }} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                Withdraw cash to USDT
              </h3>
              <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                USDT-TRC20: {walletAddress}
              </p>
            </div>
            <CheckCircle size={24} style={{ color: 'var(--color-primary)' }} />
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
                  className={`py-3 rounded-xl font-semibold text-sm transition-all ${
                    amount === value.toString()
                      ? 'shadow-lg scale-105'
                      : 'hover:scale-105'
                  }`}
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

          {/* Fee Calculation */}
          {amount && parseFloat(amount) > 0 && (
            <div className="mt-4 p-4 rounded-xl animate-fade-in" style={{ background: 'var(--bg-hover)' }}>
              <div className="flex justify-between text-sm mb-2">
                <span style={{ color: 'var(--text-secondary)' }}>Withdrawal Amount:</span>
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  ${parseFloat(amount).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span style={{ color: 'var(--text-secondary)' }}>Transaction Fee (5%):</span>
                <span className="font-semibold" style={{ color: 'var(--color-danger)' }}>
                  -${(parseFloat(amount) * 0.05).toFixed(2)}
                </span>
              </div>
              <div className="divider"></div>
              <div className="flex justify-between text-sm">
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  You will receive:
                </span>
                <span className="font-bold text-lg" style={{ color: 'var(--color-success)' }}>
                  ${(parseFloat(amount) * 0.95).toFixed(2)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Fund Password */}
        <div className="card">
          <label className="block font-semibold mb-3 text-sm uppercase tracking-wide" style={{ color: 'var(--text-primary)' }}>
            Fund Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={fundPassword}
              onChange={(e) => setFundPassword(e.target.value)}
              placeholder="Please enter the fund password"
              className="w-full px-4 py-4 pr-12 rounded-xl border-2 outline-none transition-all"
              style={{ 
                borderColor: fundPassword ? 'var(--color-primary)' : 'var(--border-light)',
                color: 'var(--text-primary)'
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xl"
            >
              {showPassword ? '🙈' : '👁️'}
            </button>
          </div>
          <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
            Enter your 6-digit fund password for security verification
          </p>
        </div>

        {/* Withdraw Button */}
        <button
          onClick={handleWithdraw}
          className="w-full py-4 rounded-xl font-bold text-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all"
          style={{ 
            background: 'var(--gradient-primary)',
            color: 'var(--text-white)'
          }}
        >
          WITHDRAWAL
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
                    <strong>Processing Time:</strong> Withdrawals are processed within 1-10 minutes
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span style={{ color: 'var(--color-primary)' }}>•</span>
                  <span>
                    <strong>Transaction Fee:</strong> A 5% transaction fee will be deducted from your withdrawal amount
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
                    <strong>Daily Limit:</strong> Maximum $50,000 USDT per day
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Customer Service */}
        <div className="card">
          <div className="flex items-start gap-3">
            <HelpCircle className="flex-shrink-0" size={24} style={{ color: 'var(--color-primary)' }} />
            <div>
              <h4 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                Need Help?
              </h4>
              <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>
                If you have any questions or issues with your withdrawal, our customer service team is available 24/7.
              </p>
              <button 
                className="font-semibold text-sm hover:underline"
                style={{ color: 'var(--color-primary)' }}
              >
                Contact Online Customer Service →
              </button>
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="rounded-xl p-4" style={{ background: 'var(--bg-hover)' }}>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">🔒</span>
            <h4 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
              Security Notice
            </h4>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            For your security, please ensure you are withdrawing to your own wallet address. 
            Never share your fund password with anyone. Our team will never ask for your password.
          </p>
        </div>
      </div>
    </div>
  );
}
