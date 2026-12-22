import { Loader2 } from 'lucide-react'

import useLanguage from '../context/useLanguage.js'

const sizeClasses = {
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-8',
}

function LoadingSpinner({ size = 'md', label, className = '' }) {
  const { t } = useLanguage()
  return (
    <div role="status" className={`flex items-center justify-center gap-2 ${className}`}>
      <Loader2 aria-hidden className={`${sizeClasses[size]} animate-spin text-emerald-600`} />
      {label && <span className="text-sm font-medium text-slate-600">{label}</span>}
      <span className="sr-only">{t('common.loading')}</span>
    </div>
  )
}

export default LoadingSpinner