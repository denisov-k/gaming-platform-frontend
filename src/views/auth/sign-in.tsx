import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'

import { useAuth } from '@/hooks/use-auth'
import { AppLoader } from '@/components/AppLoader'
import { useTranslation } from 'react-i18next'
import { z, ZodError } from 'zod'
import { isApiError } from '@/services/ApiError'
import { getTelegramWebApp } from '@/utils/telegram'
import Config, { isEmailSignUpOpen } from '@/services/Config'
import {
  appAuthBodyTextClass,
  appAuthCardClass,
  appAuthEyebrowClass,
  appAuthInputClassName,
  appAuthLinkClass,
  appAuthPrimaryButtonClassName,
  appAuthSectionTitleClass,
  appAuthStatusInfoClass,
  appAuthSubtitleClass,
  appAuthTelegramButtonClass,
  appAuthTitleClass,
  appContentWidthClass,
  appErrorTextClass,
  appFormActionsClass,
  appFormFieldsClass,
  appFieldGroupClass,
  appLinkRowClass,
} from '@/ui/app-styles'

export default function SignIn() {
  const { t } = useTranslation();
  const telegramWebApp = getTelegramWebApp();
  const isTelegramClient = Boolean(telegramWebApp?.initData);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    submit?: string;
  }>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isTelegramSubmitting, setIsTelegramSubmitting] = useState(false)
  const [hasTelegramAutoAuthFailed, setHasTelegramAutoAuthFailed] = useState(false)
  const [searchParams] = useSearchParams();
  const navigate = useNavigate()
  const { user, signIn, telegramAuth } = useAuth()
  const redirect = searchParams.get('redirect');
  const telegramAutoAuthStartedRef = useRef(false)
  // Players can only get an account through Telegram (email sign-up closed):
  // a visitor in a browser is sent there. The password form for staff
  // accounts opens only at /signin?staff, which is linked from nowhere.
  const isStaffSignIn = searchParams.has('staff')
  const isTelegramOnly = !isEmailSignUpOpen() && !isTelegramClient && !isStaffSignIn
  const telegramAppUrl = Config.data?.api.telegram.twaURL || ''

  const signInSchema = z.object({
    email: z.string().email(t('auth.validation.email_invalid')),
    password: z.string().min(1, t('auth.validation.password_required'))
  })

  useEffect(() => {
    if (user) {
      if (redirect)
        window.location.replace(redirect)
      else
        navigate('/')
    }
  }, [navigate, redirect, user])

  const handleSubmit = async (data: typeof formData) => {
    try {
      setIsSubmitting(true)
      setErrors({})
      
      // Validate the form data
      const validatedData = signInSchema.parse(data)
      
      // Attempt sign in
      await signIn(validatedData.email, validatedData.password)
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
        setErrors({ submit: t('auth.sign_in.errors.generic') })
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

  const handleTelegramAuth = () => {
    const data = telegramWebApp?.initData;

    if (!data) {
      setErrors({ submit: t('auth.sign_in.errors.telegram_unavailable') });
      setHasTelegramAutoAuthFailed(true);
      return Promise.resolve();
    }

    setErrors({});
    setHasTelegramAutoAuthFailed(false);
    setIsTelegramSubmitting(true);

    return telegramAuth(data).catch((error) => {
      if (isApiError(error)) {
        setErrors({ submit: error.message });
      } else {
        setErrors({ submit: t('auth.sign_in.errors.telegram_failed') });
      }
      setHasTelegramAutoAuthFailed(true);
    }).finally(() => {
      setIsTelegramSubmitting(false);
    });
  }

  useEffect(() => {
    const initData = telegramWebApp?.initData;

    if (!isTelegramClient || !initData || telegramAutoAuthStartedRef.current) {
      return;
    }

    telegramAutoAuthStartedRef.current = true;
    setErrors({});
    setHasTelegramAutoAuthFailed(false);
    setIsTelegramSubmitting(true);

    void telegramAuth(initData).catch((error) => {
      if (isApiError(error)) {
        setErrors({ submit: error.message });
      } else {
        setErrors({ submit: t('auth.sign_in.errors.telegram_failed') });
      }
      setHasTelegramAutoAuthFailed(true);
    }).finally(() => {
      setIsTelegramSubmitting(false);
    });
  }, [isTelegramClient, t, telegramAuth, telegramWebApp]);

  if (isTelegramClient && !hasTelegramAutoAuthFailed) {
    return (
      <div id="sign-in" className={`${appContentWidthClass} relative flex min-h-full flex-col items-center justify-center overflow-hidden px-4 py-8`}>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(17,20,24,0.98),rgba(24,26,30,1))]" />
        <div className="pointer-events-none absolute inset-x-8 top-8 h-28 rounded-full bg-[radial-gradient(circle,rgba(59,146,187,0.18),transparent_72%)] blur-3xl" />
        <div className="relative">
          <AppLoader />
        </div>
      </div>
    )
  }

  const background = (
    <>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(17,20,24,0.98),rgba(24,26,30,1))]" />
      <div className="pointer-events-none absolute inset-x-8 top-8 h-28 rounded-full bg-[radial-gradient(circle,rgba(59,146,187,0.18),transparent_72%)] blur-3xl" />
      <div className="pointer-events-none absolute inset-x-12 bottom-8 h-24 rounded-full bg-[radial-gradient(circle,rgba(59,146,187,0.1),transparent_70%)] blur-3xl" />
    </>
  )

  if (isTelegramOnly) {
    return (
      <div id="sign-in" className={`${appContentWidthClass} relative flex min-h-full flex-col items-center justify-center overflow-hidden px-4 py-8`}>
        {background}
        <div className="relative flex w-full flex-col gap-3 text-center">
          <div className="space-y-2">
            <p className={appAuthEyebrowClass}>{t('auth.sign_in.telegram_only.eyebrow')}</p>
            <h1 className={appAuthTitleClass}>{t('auth.sign_in.telegram_only.title')}</h1>
            <p className={appAuthSubtitleClass}>{t('auth.sign_in.telegram_only.subtitle')}</p>
          </div>
        </div>
        {telegramAppUrl ? (
          <a
            href={telegramAppUrl}
            className={`${appAuthPrimaryButtonClassName(appAuthTelegramButtonClass)} relative mt-6 flex w-full items-center justify-center`}
          >
            {t('auth.sign_in.telegram_only.open')}
          </a>
        ) : null}
      </div>
    )
  }

  return (
    <div id="sign-in" className={`${appContentWidthClass} relative flex min-h-full flex-col items-center justify-center overflow-hidden px-4 py-8`}>
      {background}
      <div className="relative flex w-full flex-col gap-3 text-center">
        <div className="space-y-2">
          <p className={appAuthEyebrowClass}>{t('auth.sign_in.eyebrow')}</p>
          <h1 className={appAuthTitleClass}>{t('auth.sign_in.title')}</h1>
          <p className={appAuthSubtitleClass}>
            {t('auth.sign_in.subtitle')}
          </p>
        </div>
      </div>
      <form className={`${appAuthCardClass} relative mt-5`} onSubmit={(e) => {
        e.preventDefault()
        handleSubmit(formData)
      }}>
        <div className="flex flex-col gap-1">
          <span className={appAuthSectionTitleClass}>{t('auth.shared.section_title')}</span>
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
              placeholder={t('auth.shared.password_placeholder')}
              className={appAuthInputClassName(errors.password ? 'border-red-500' : '')}
            />
            {errors.password && <p className={appErrorTextClass}>{errors.password}</p>}
          </div>
        </div>
        <div className={appFormActionsClass}>
          {errors.submit && <p className={`text-center ${appErrorTextClass}`}>{errors.submit}</p>}
          <button
            className={appAuthPrimaryButtonClassName()}
            type="submit"
            disabled={isSubmitting || isTelegramSubmitting}
          >
            {isSubmitting ? t('auth.sign_in.actions.submitting') : t('auth.sign_in.actions.submit')}
          </button>
          {isTelegramClient ? (
            <>
              <button
                className={appAuthPrimaryButtonClassName(appAuthTelegramButtonClass)}
                type="button"
                disabled={isTelegramSubmitting}
                onClick={() => {
                  void handleTelegramAuth();
                }}
              >
                {isTelegramSubmitting ? t('auth.sign_in.actions.telegram_submitting') : t('auth.sign_in.actions.telegram_retry')}
              </button>
              <p className={appAuthStatusInfoClass}>{t('auth.sign_in.telegram_info')}</p>
            </>
          ) : null}
          {isEmailSignUpOpen() ? (
            <div className={`${appLinkRowClass} ${appAuthBodyTextClass}`}>
              <span>{t('auth.sign_in.links.need_account')}</span>
              <Link to="/signup" className={appAuthLinkClass}>
                {t('auth.sign_in.links.registration')}
              </Link>
            </div>
          ) : null}
        </div>
      </form>
    </div>
  )
}
