import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/core/auth/useAuth'
import { Button, Input } from '@/shared/ui'

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await resetPassword(email)
      setSent(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-[var(--color-dark-bg)] px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary">Stairtup</h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Reset your password
          </p>
        </div>

        <div className="bg-white dark:bg-[var(--color-dark-card)] rounded-2xl shadow-card p-8">
          {sent ? (
            <div className="text-center space-y-4">
              <div className="text-4xl">📧</div>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Check your email for a password reset link.
              </p>
              <Link
                to="/login"
                className="inline-block text-sm text-primary font-medium hover:text-primary-dark"
              >
                Back to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Enter your email and we&apos;ll send you a reset link.
              </p>
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
              <Button type="submit" className="w-full" loading={submitting}>
                Send Reset Link
              </Button>
            </form>
          )}
        </div>

        {!sent && (
          <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            Remember your password?{' '}
            <Link to="/login" className="text-primary font-medium hover:text-primary-dark">
              Sign in
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}
