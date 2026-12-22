import { useState } from 'react'
import { Mail } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

import AuthLayout from '../components/AuthLayout.jsx'
import Field from '../components/AuthField.jsx'
import { inputClassName } from '../components/authClassNames.js'
import Button from '../components/Button.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import useLanguage from '../context/useLanguage.js'

function ForgotPassword() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [error, setError] = useState(null)

  function handleSubmit(event) {
    event.preventDefault()
    setError(null)

    if (!email.trim()) {
      setError(t('auth.enterEmail'))
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t('auth.emailInvalid'))
      return
    }

    navigate('/reset-password', { state: { email: email.trim() } })
  }

  return (
    <AuthLayout
      eyebrow={t('auth.forgotEyebrow')}
      title={t('auth.forgotTitle')}
      subtitle={t('auth.forgotSubtitle')}
      footer={
        <>
          {t('auth.remembered')}{' '}
          <Link
            to="/login"
            className="font-semibold text-emerald-700 hover:text-emerald-800"
          >
            {t('auth.backToSignIn')}
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {error && <ErrorMessage message={error} onDismiss={() => setError(null)} />}

        <Field label={t('auth.email')} error={null}>
          {(id) => (
            <input
              id={id}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('auth.emailPlaceholder')}
              className={inputClassName}
              autoComplete="email"
            />
          )}
        </Field>

        <Button type="submit" size="lg" fullWidth icon={Mail}>
          {t('auth.continue')}
        </Button>
      </form>
    </AuthLayout>
  )
}

export default ForgotPassword