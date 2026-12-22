import { Link } from 'react-router-dom'

import useLanguage from '../context/useLanguage.js'

export default function NotFound() {
  const { t } = useLanguage()
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <h1 className="text-6xl font-bold text-slate-900">{t('common.notFoundTitle')}</h1>
      <p className="mt-4 text-slate-600">{t('common.notFoundDesc')}</p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
      >
        {t('common.backToHome')}
      </Link>
    </div>
  )
}