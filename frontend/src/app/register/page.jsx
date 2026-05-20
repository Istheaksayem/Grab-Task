'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useState } from 'react'

// Validation schema for registration
const registerSchema = z
  .object({
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Please confirm your password'),
    invitationCode: z.string().min(1, 'Invitation code is required'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

export default function RegisterPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const [otpSent, setOtpSent] = useState(false)
  const [otpVerified, setOtpVerified] = useState(false)
  const [otp, setOtp] = useState('')
  const [otpMessage, setOtpMessage] = useState('')
  const [otpError, setOtpError] = useState('')
  const [sendingOtp, setSendingOtp] = useState(false)
  const [verifyingOtp, setVerifyingOtp] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
  })

  const emailValue = watch('email')
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

  const resetOtpState = () => {
    setOtpSent(false)
    setOtpVerified(false)
    setOtp('')
    setOtpMessage('')
    setOtpError('')
  }

  const handleSendOtp = async () => {
    setOtpError('')
    setOtpMessage('')

    const isEmailValid = await trigger('email')
    if (!isEmailValid) return

    try {
      setSendingOtp(true)
      setOtpVerified(false)
      setOtp('')
      setOtpMessage('')
      setOtpError('')

      const response = await fetch(`${apiUrl}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailValue }),
      })

      const result = await response.json()

      if (!response.ok) {
        setOtpError(result.message || 'Failed to send OTP')
        return
      }

      setOtpSent(true)
      setOtpMessage('OTP sent to your email. It expires in 5 minutes.')
    } catch (err) {
      console.error('Send OTP error:', err)
      setOtpError('Failed to send OTP. Please try again.')
    } finally {
      setSendingOtp(false)
    }
  }

  const handleVerifyOtp = async () => {
    setOtpError('')
    setOtpMessage('')

    if (!otp || otp.length !== 6) {
      setOtpError('Please enter the 6-digit OTP')
      return
    }

    try {
      setVerifyingOtp(true)

      const response = await fetch(`${apiUrl}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailValue, otp }),
      })

      const result = await response.json()

      if (!response.ok) {
        setOtpError(result.message || 'Invalid OTP')
        return
      }

      setOtpVerified(true)
      setOtpMessage('Email verified successfully. You can now register.')
    } catch (err) {
      console.error('Verify OTP error:', err)
      setOtpError('Failed to verify OTP. Please try again.')
    } finally {
      setVerifyingOtp(false)
    }
  }

  const onSubmit = async (data) => {
    if (!otpVerified) {
      setError('Please verify your email with OTP before registering')
      return
    }

    try {
      setError('')
      setSuccess(false)

      const response = await fetch(`${apiUrl}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          invitationCode: data.invitationCode,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.message || 'Registration failed')
        return
      }

      setSuccess(true)

      setTimeout(() => {
        router.push('/login')
      }, 2000)
    } catch (err) {
      console.error('Registration error:', err)
      setError('An error occurred during registration')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8" style={{ background: 'var(--bg-main)' }}>
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="inline-block bg-gradient-success rounded-2xl px-6 py-3 mb-4">
            <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--text-white)' }}>
              Register
            </h1>
          </div>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Create a new account to get started.
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div
                className="p-3 rounded-lg text-sm"
                style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  color: 'var(--color-danger)',
                  border: '1px solid var(--color-danger)',
                }}
              >
                {error}
              </div>
            )}

            {success && (
              <div
                className="p-3 rounded-lg text-sm"
                style={{
                  backgroundColor: 'rgba(22, 163, 74, 0.1)',
                  color: 'var(--color-success)',
                  border: '1px solid var(--color-success)',
                }}
              >
                Registration successful! Redirecting to login...
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium mb-2"
                style={{ color: 'var(--text-primary)' }}
              >
                Email Address
              </label>
              <div className="flex gap-2">
                <input
                  {...register('email', {
                    onChange: () => {
                      if (otpSent || otpVerified) resetOtpState()
                    },
                  })}
                  type="email"
                  id="email"
                  disabled={otpVerified}
                  className="flex-1 px-4 py-3 rounded-lg border transition-all focus:outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-light)',
                    color: 'var(--text-primary)',
                  }}
                  placeholder="you@example.com"
                  onFocus={(e) => {
                    e.target.style.borderColor = 'var(--color-success)'
                    e.target.style.boxShadow = '0 0 0 3px rgba(22, 163, 74, 0.1)'
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--border-light)'
                    e.target.style.boxShadow = 'none'
                  }}
                />
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={sendingOtp || otpVerified}
                  className="btn btn-gradient-success px-4 py-3 text-sm whitespace-nowrap shrink-0"
                >
                  {sendingOtp ? 'Sending...' : otpSent ? 'Resend OTP' : 'Send OTP'}
                </button>
              </div>
              {errors.email && (
                <p className="mt-2 text-sm" style={{ color: 'var(--color-danger)' }}>
                  {errors.email.message}
                </p>
              )}
            </div>

            {otpSent && !otpVerified && (
              <div>
                <label
                  htmlFor="otp"
                  className="block text-sm font-medium mb-2"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Verification Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    id="otp"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="flex-1 px-4 py-3 rounded-lg border transition-all focus:outline-none focus:ring-2 tracking-widest"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      borderColor: 'var(--border-light)',
                      color: 'var(--text-primary)',
                    }}
                    placeholder="000000"
                    onFocus={(e) => {
                      e.target.style.borderColor = 'var(--color-success)'
                      e.target.style.boxShadow = '0 0 0 3px rgba(22, 163, 74, 0.1)'
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = 'var(--border-light)'
                      e.target.style.boxShadow = 'none'
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={verifyingOtp || otp.length !== 6}
                    className="btn btn-gradient-success px-4 py-3 text-sm whitespace-nowrap shrink-0"
                  >
                    {verifyingOtp ? 'Verifying...' : 'Verify OTP'}
                  </button>
                </div>
              </div>
            )}

            {otpMessage && (
              <div
                className="p-3 rounded-lg text-sm"
                style={{
                  backgroundColor: 'rgba(22, 163, 74, 0.1)',
                  color: 'var(--color-success)',
                  border: '1px solid var(--color-success)',
                }}
              >
                {otpMessage}
              </div>
            )}

            {otpError && (
              <div
                className="p-3 rounded-lg text-sm"
                style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  color: 'var(--color-danger)',
                  border: '1px solid var(--color-danger)',
                }}
              >
                {otpError}
              </div>
            )}

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium mb-2"
                style={{ color: 'var(--text-primary)' }}
              >
                Password
              </label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  className="w-full px-4 py-3 pr-12 rounded-lg border transition-all focus:outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-light)',
                    color: 'var(--text-primary)',
                  }}
                  placeholder="••••••••"
                  onFocus={(e) => {
                    e.target.style.borderColor = 'var(--color-success)'
                    e.target.style.boxShadow = '0 0 0 3px rgba(22, 163, 74, 0.1)'
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--border-light)'
                    e.target.style.boxShadow = 'none'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-opacity-10 transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-2 text-sm" style={{ color: 'var(--color-danger)' }}>
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium mb-2"
                style={{ color: 'var(--text-primary)' }}
              >
                Confirm Password
              </label>
              <div className="relative">
                <input
                  {...register('confirmPassword')}
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  className="w-full px-4 py-3 pr-12 rounded-lg border transition-all focus:outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-light)',
                    color: 'var(--text-primary)',
                  }}
                  placeholder="••••••••"
                  onFocus={(e) => {
                    e.target.style.borderColor = 'var(--color-success)'
                    e.target.style.boxShadow = '0 0 0 3px rgba(22, 163, 74, 0.1)'
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--border-light)'
                    e.target.style.boxShadow = 'none'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-opacity-10 transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-2 text-sm" style={{ color: 'var(--color-danger)' }}>
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="invitationCode"
                className="block text-sm font-medium mb-2"
                style={{ color: 'var(--text-primary)' }}
              >
                Invitation Code
              </label>
              <input
                {...register('invitationCode')}
                type="text"
                id="invitationCode"
                className="w-full px-4 py-3 rounded-lg border transition-all focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-light)',
                  color: 'var(--text-primary)',
                }}
                placeholder="Enter your invitation code"
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--color-success)'
                  e.target.style.boxShadow = '0 0 0 3px rgba(22, 163, 74, 0.1)'
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'var(--border-light)'
                  e.target.style.boxShadow = 'none'
                }}
              />
              {errors.invitationCode && (
                <p className="mt-2 text-sm" style={{ color: 'var(--color-danger)' }}>
                  {errors.invitationCode.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !otpVerified}
              className="btn btn-gradient-success w-full py-3 text-base mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="spinner-sm"></div>
                  Registering...
                </span>
              ) : (
                'Register'
              )}
            </button>

            {!otpVerified && (
              <p className="text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
                Verify your email with OTP to enable registration
              </p>
            )}

            <div className="divider"></div>

            <p className="text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
              Already have an account?{' '}
              <Link
                href="/login"
                className="font-semibold hover:underline"
                style={{ color: 'var(--color-success)' }}
              >
                Login here
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
