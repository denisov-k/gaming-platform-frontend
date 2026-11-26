import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'

import { useAuth } from '@/hooks/use-auth'
import { isEmailSignUpOpen } from '@/services/Config'

import { useTranslation } from 'react-i18next'
import { z, ZodError } from 'zod'
import { isApiError } from '@/services/ApiError'
import {
  appAuthBodyTextClass,
  appAuthCardClass,
  appAuthEyebrowClass,
  appAuthInputClassName,
  appAuthLinkClass,
  appAuthPrimaryButtonClassName,
  appAuthSectionTitleClass,
  appAuthSubtitleClass,
  appAuthTitleClass,
  appContentWidthClass,
  appErrorTextClass,
  appFormActionsClass,
  appFormFieldsClass,
  appFieldGroupClass,
  appLinkRowClass,
  appTitleClass,
} from '@/ui/app-styles'

export default function SignUp() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  })
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    name?: string;
    submit?: string;
  }>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [searchParams] = useSearchParams();
  const navigate = useNavigate()
  const { signUp } = useAuth()

  const signUpSchema = z.object({
    email: z.string().email(t('auth.validation.email_invalid')),
    password: z
      .string()
      .min(8, t('auth.validation.password_min'))
      .regex(/[A-Z]/, t('auth.validation.password_uppercase'))
      .regex(/[a-z]/, t('auth.validation.password_lowercase'))
      .regex(/[0-9]/, t('auth.validation.password_number')),
    name: z.string().optional()
  })

  const handleSubmit = async (data: typeof formData) => {
    try {
      setIsSubmitting(true)
      setErrors({})
      
      // Validate the form data
      const validatedData = signUpSchema.parse(data);

      const referrerId = searchParams.get('referrerId') as string;
      const referrerLinkId = searchParams.get('referrerLinkId') as string;

      // Attempt sign up
      await signUp(validatedData.email, validatedData.password, validatedData.name, referrerId, referrerLinkId)
      navigate('/')
    } catch (error) {
      if (error instanceof ZodError) {
        const formattedErrors: Record<string, string> = {}
        error.errors.forEach((err) => {
          if (err.path) {
            formattedErrors[err.path[0]] = err.message
          }
        })
        setErrors(formattedErrors)
      } else if (isApiError(error)) {
        setErrors({ submit: error.message })
      } else {
        setErrors({ submit: t('auth.sign_up.errors.generic') })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    // Clear error when user starts typing
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }))
    }
  }

  // Closed in production: players come through Telegram.
  if (!isEmailSignUpOpen()) {
    return <Navigate to="/signin" replace />
  }

  return (
    <div id="sign-in" className={`${appContentWidthClass} relative flex min-h-full flex-col items-center justify-center overflow-hidden px-4 py-8`}>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(17,20,24,0.98),rgba(24,26,30,1))]" />
      <div className="pointer-events-none absolute inset-x-8 top-8 h-28 rounded-full bg-[radial-gradient(circle,rgba(59,146,187,0.18),transparent_72%)] blur-3xl" />
      <div className="pointer-events-none absolute inset-x-12 bottom-8 h-24 rounded-full bg-[radial-gradient(circle,rgba(59,146,187,0.1),transparent_70%)] blur-3xl" />
      <div className="relative flex w-full flex-col gap-3 text-center">
        <div className="space-y-2">
          <p className={appAuthEyebrowClass}>{t('auth.sign_up.eyebrow')}</p>
          <h1 className={appAuthTitleClass}>{t('auth.sign_up.title')}</h1>
          <p className={appAuthSubtitleClass}>
            {t('auth.sign_up.subtitle')}
          </p>
        </div>
      </div>
      <form className={`${appAuthCardClass} relative mt-5`} onSubmit={(e) => {
        e.preventDefault()
        handleSubmit(formData)
      }}>
        <div className="flex flex-col gap-1">
          <span className={appAuthSectionTitleClass}>{t('auth.shared.section_title')}</span>
          <span className={appTitleClass}>{t('auth.sign_up.section_title')}</span>
        </div>
        <div className={appFormFieldsClass}>
          <div className={appFieldGroupClass}>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder={t('auth.shared.email_placeholder')}
              className={appAuthInputClassName(errors.email ? 'border-red-500' : '')}
            />
            {errors.email && <p className={appErrorTextClass}>{errors.email}</p>}
          </div>
          <div className={appFieldGroupClass}>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder={t('auth.sign_up.password_placeholder')}
              className={appAuthInputClassName(errors.password ? 'border-red-500' : '')}
            />
            {errors.password && <p className={appErrorTextClass}>{errors.password}</p>}
          </div>
          <div className={appFieldGroupClass}>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder={t('auth.sign_up.name_placeholder')}
              className={appAuthInputClassName(errors.name ? 'border-red-500' : '')}
            />
            {errors.name && <p className={appErrorTextClass}>{errors.name}</p>}
          </div>
        </div>
        <div className={appFormActionsClass}>
          {errors.submit && <p className={`text-center ${appErrorTextClass}`}>{errors.submit}</p>}
          <button
            className={appAuthPrimaryButtonClassName()}
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? t('auth.sign_up.actions.submitting') : t('auth.sign_up.actions.submit')}
          </button>
          <div className={`${appLinkRowClass} ${appAuthBodyTextClass}`}>
            <span>{t('auth.sign_up.links.have_account')}</span>
            <Link
              to="/signin"
              className={appAuthLinkClass}
            >
              {t('auth.sign_up.links.login')}
            </Link>
          </div>
        </div>
      </form>
    </div>
  )
}
