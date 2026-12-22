import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import AuthLayout from '../components/AuthLayout.jsx'
import Field from '../components/AuthField.jsx'
import { inputClassName } from '../components/authClassNames.js'
import Button from '../components/Button.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import useAuth from '../context/useAuth.js'
import useLanguage from '../context/useLanguage.js'

function Signup() {
  const navigate = useNavigate()
  const location = useLocation()
  const { register } = useAuth()
  const { t } = useLanguage()

  const from = location.state?.from ?? '/'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    setFormError(null)

    const nextErrors = {}
    if (!name.trim()) nextErrors.name = t('auth.nameRequired')
    if (!email.trim()) nextErrors.email = t('auth.emailRequired')
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = t('auth.emailInvalid')
    }
    if (!password) nextErrors.password = t('auth.passwordRequired')
    else if (password.length < 6) {
      nextErrors.password = t('auth.passwordMin6')
    }
    if (confirm !== password) nextErrors.confirm = t('auth.passwordsMismatch')
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    const result = register({ name, email, password })
    setIsSubmitting(false)

    if (!result.ok) {
      setFormError(result.error)
      return
    }
    navigate(from, { replace: true })
  }

  return (
    <AuthLayout
      eyebrow={t('auth.signupEyebrow')}
      title={t('auth.signupTitle')}
      subtitle={t('auth.signupSubtitle')}
      footer={
        <>
          {t('auth.haveAccount')}{' '}
          <Link
            to="/login"
            className="font-semibold text-emerald-700 hover:text-emerald-800"
          >
            {t('nav.signIn')}
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && (
          <ErrorMessage
            message={formError}
            onDismiss={() => setFormError(null)}
          />
        )}

        <Field label={t('auth.fullName')} error={errors.name}>
          {(id) => (
            <input
              id={id}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('auth.namePlaceholder')}
              className={inputClassName}
              autoComplete="name"
            />
          )}
        </Field>

        <Field label={t('auth.email')} error={errors.email}>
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

        <Field
          label={t('auth.password')}
          error={errors.password}
          hint={t('auth.passwordHint')}
        >
          {(id) => (
            <input
              id={id}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={inputClassName}
              autoComplete="new-password"
            />
          )}
        </Field>

        <Field label={t('auth.confirmPassword')} error={errors.confirm}>
          {(id) => (
            <input
              id={id}
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              className={inputClassName}
              autoComplete="new-password"
            />
          )}
        </Field>

        <Button
          type="submit"
          size="lg"
          fullWidth
          icon={UserPlus}
          loading={isSubmitting}
        >
          {isSubmitting ? t('auth.creatingAccount') : t('nav.signUp')}
        </Button>
      </form>
    </AuthLayout>
  )
}

export default Signup