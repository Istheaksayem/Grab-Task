'use client';

import { useState } from 'react';
import { ArrowLeft, HelpCircle, Copy, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function RechargePage() {
  const router = useRouter();
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('ERC20');
  const [copied, setCopied] = useState(false);

  const balance = 455.78;

  const quickAmounts = [100, 300, 500, 1000, 2000, 3000, 5000, 10000];

  const handleQuickAmount = (value) => {
    setAmount(value.toString());
  };

  const handleRecharge = () => {
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    // Handle recharge logic here
    console.log('Recharge:', { amount, paymentMethod });
    alert(`Recharge request for $${amount} via ${paymentMethod} submitted!`);
  };

  const depositAddress = paymentMethod === 'ERC20' 
    ? '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb'
    : 'TYASr5UV6HEcXatwdFQfmLVUqQQQMUxHLS';

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(depositAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-purple-700 text-white sticky top-0 z-50 shadow-lg">
        <div className="flex items-center justify-between px-4 py-4">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-white/10 rounded-lg transition-all"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold tracking-wide">RECHARGE</h1>
          <button className="p-2 hover:bg-white/10 rounded-lg transition-all">
            <HelpCircle size={24} />
          </button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 pb-24">
        {/* Balance Card */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium mb-1">My Balance (USDT)</p>
              <p className="text-white text-3xl font-bold">${balance.toFixed(2)}</p>
            </div>
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <span className="text-3xl">💰</span>
            </div>
          </div>
        </div>

        {/* Amount Input Section */}
        <div className="bg-white rounded-2xl p-6 shadow-md">
          <label className="block text-gray-700 font-semibold mb-3 text-sm uppercase tracking-wide">
            Amount
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg font-semibold">
              $
            </span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              className="w-full pl-10 pr-4 py-4 text-lg font-semibold border-b-2 border-gray-300 focus:border-blue-500 outline-none transition-all"
            />
          </div>

          {/* Quick Amount Selection */}
          <div className="mt-6">
            <p className="text-gray-600 text-sm mb-3 font-medium">Quick Select</p>
            <div className="grid grid-cols-4 gap-3">
              {quickAmounts.map((value) => (
                <button
                  key={value}
                  onClick={() => handleQuickAmount(value)}
                  className={`py-3 rounded-xl font-semibold text-sm transition-all ${
                    amount === value.toString()
                      ? 'bg-blue-500 text-white shadow-lg scale-105'
                      : 'bg-blue-50 text-blue-600 hover:bg-blue-100 hover:scale-105'
                  }`}
                >
                  ${value}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="bg-white rounded-2xl p-6 shadow-md">
          <h3 className="text-gray-700 font-semibold mb-4 text-sm uppercase tracking-wide">
            Payment Method
          </h3>
          <div className="space-y-3">
            {/* ERC20 Option */}
            <button
              onClick={() => setPaymentMethod('ERC20')}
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

            {/* TRC20 Option */}
            <button
              onClick={() => setPaymentMethod('TRC20')}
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

        {/* Deposit Address */}
        <div className="bg-white rounded-2xl p-6 shadow-md">
          <h3 className="text-gray-700 font-semibold mb-3 text-sm uppercase tracking-wide">
            Deposit Address ({paymentMethod})
          </h3>
          <div className="bg-gray-50 rounded-xl p-4 border-2 border-dashed border-gray-300">
            <div className="flex items-center justify-between gap-3">
              <p className="text-gray-700 font-mono text-sm break-all flex-1">
                {depositAddress}
              </p>
              <button
                onClick={handleCopyAddress}
                className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all flex-shrink-0"
              >
                {copied ? <CheckCircle size={20} /> : <Copy size={20} />}
              </button>
            </div>
          </div>
          {copied && (
            <p className="text-green-600 text-sm mt-2 font-semibold animate-fade-in">
              ✓ Address copied to clipboard!
            </p>
          )}
        </div>

        {/* Important Notice */}
        <div className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-2xl p-5 border-l-4 border-orange-400 shadow-sm">
          <div className="flex gap-3">
            <span className="text-2xl flex-shrink-0">⚠️</span>
            <div>
              <h4 className="font-semibold text-orange-900 mb-2">Important Notice</h4>
              <ul className="text-sm text-orange-800 space-y-1">
                <li>• Deposit addresses are updated frequently for security</li>
                <li>• Minimum deposit: $100 USDT</li>
                <li>• Funds will be credited after 3 network confirmations</li>
                <li>• Only send {paymentMethod} tokens to this address</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Recharge Button */}
        <button
          onClick={handleRecharge}
          className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-4 rounded-xl font-bold text-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all"
        >
          RECHARGE NOW
        </button>

        {/* Help Section */}
        <div className="bg-white rounded-2xl p-5 shadow-md">
          <div className="flex items-start gap-3">
            <HelpCircle className="text-blue-500 flex-shrink-0" size={24} />
            <div>
              <h4 className="font-semibold text-gray-900 mb-1">Need Help?</h4>
              <p className="text-sm text-gray-600">
                Contact our 24/7 support team if you have any questions about the recharge process.
              </p>
              <button className="mt-3 text-blue-500 font-semibold text-sm hover:text-blue-600">
                Contact Support →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
