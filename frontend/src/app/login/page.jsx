'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useState } from 'react'
import { signIn } from 'next-auth/react'

// Validation schema
const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export default function LoginPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data) => {
    setError('')

    const res = await signIn('credentials', {
      email: data.email,
      password: data.password,
      redirect: false,
    })

    if (res?.error) {
      setError('Invalid email or password')
    } else {
      // Get session to check user role
      const response = await fetch('/api/auth/session')
      const session = await response.json()
      
      // Redirect based on role
      if (session?.user?.role === 'admin') {
        router.push('/admin') // Admin dashboard
      } else {
        router.push('/home') // User dashboard
      }
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4" style={{ background: 'var(--bg-main)' }}>
      <div className="w-full max-w-md space-y-8">

        {/* Header */}
        <div className="text-center">
          <div className="inline-block bg-gradient-primary rounded-2xl px-6 py-3 mb-4">
            <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--text-white)' }}>
              Login
            </h1>
          </div>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Welcome back! Please login to your account.
          </p>
        </div>

        {/* Card */}
        <div className="card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-2">Email Address</label>
              <input
                {...register('email')}
                type="email"
                className="w-full px-4 py-3 rounded-lg border"
                placeholder="you@example.com"
              />
              {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  className="w-full px-4 py-3 pr-12 rounded-lg border"
                  placeholder="••••••••"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>

              {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
            </div>

            {/* 🔥 Login Error */}
            {error && (
              <p className="text-red-500 text-sm text-center">{error}</p>
            )}

            {/* Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-gradient-primary w-full py-3"
            >
              {isSubmitting ? 'Logging in...' : 'Login'}
            </button>

            <div className="divider"></div>

            {/* Register */}
            <p className="text-center text-sm">
              Don't have an account?{' '}
              <Link href="/register" className="text-purple-500 font-semibold">
                Register here
              </Link>
            </p>

          </form>
        </div>
      </div>
    </div>
  )
}