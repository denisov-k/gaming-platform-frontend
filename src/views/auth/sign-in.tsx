import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'

import { useAuth } from '@/hooks/use-auth'
import { AppLoader } from '@/components/AppLoader'
import { z, ZodError } from 'zod'
import { isApiError } from '@/services/ApiError'
import { getTelegramWebApp } from '@/utils/telegram'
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

const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
})

export default function SignIn() {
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
        setErrors({ submit: 'Failed to sign in. Please try again.' })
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
      setErrors({ submit: 'Telegram session is not available.' });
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
        setErrors({ submit: 'Failed to sign in with Telegram. Please try again.' });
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
        setErrors({ submit: 'Failed to sign in with Telegram. Please try again.' });
      }
      setHasTelegramAutoAuthFailed(true);
    }).finally(() => {
      setIsTelegramSubmitting(false);
    });
  }, [isTelegramClient, telegramAuth, telegramWebApp]);

  if (isTelegramClient && !hasTelegramAutoAuthFailed) {
    return (
      <div id="sign-in" className={`${appContentWidthClass} relative flex min-h-full flex-col items-center justify-center overflow-hidden px-4 py-8`}>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(223,230,240,0.98),rgba(205,214,228,0.96))]" />
        <div className="pointer-events-none absolute inset-x-10 top-8 h-28 rounded-full bg-[radial-gradient(circle,rgba(167,184,214,0.34),transparent_72%)] blur-3xl" />
        <div className="relative">
          <AppLoader />
        </div>
      </div>
    )
  }

  return (
    <div id="sign-in" className={`${appContentWidthClass} relative flex min-h-full flex-col items-center justify-center overflow-hidden px-4 py-8`}>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(223,230,240,0.98),rgba(205,214,228,0.96))]" />
      <div className="pointer-events-none absolute inset-x-10 top-8 h-28 rounded-full bg-[radial-gradient(circle,rgba(167,184,214,0.34),transparent_72%)] blur-3xl" />
      <div className="relative flex w-full flex-col gap-3 text-center">
        <div className="space-y-2">
          <p className={appAuthEyebrowClass}>Welcome back</p>
          <h1 className={appAuthTitleClass}>Sign in</h1>
          <p className={appAuthSubtitleClass}>
            Continue playing and manage your account.
          </p>
        </div>
      </div>
      <form className={`${appAuthCardClass} relative mt-5`} onSubmit={(e) => {
        e.preventDefault()
        handleSubmit(formData)
      }}>
        <div className="flex flex-col gap-1">
          <span className={appAuthSectionTitleClass}>Authentication</span>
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
              placeholder="Enter your email"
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
              placeholder="Enter your password"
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
            {isSubmitting ? 'Entering...' : 'Enter'}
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
                {isTelegramSubmitting ? 'Connecting Telegram...' : 'Try Telegram login again'}
              </button>
              <p className={appAuthStatusInfoClass}>Telegram login uses the current Mini App session and signs you in without a password.</p>
            </>
          ) : null}
          <div className={`${appLinkRowClass} ${appAuthBodyTextClass}`}>
            <Link
              to="/signup"
              className={appAuthLinkClass}
            >
              Registration
            </Link>
		    <Link
			    to="/signup"
			    className={appAuthLinkClass}
			  >
			    Need an account?
			  </Link>
          </div>
        </div>
      </form>
    </div>
  )
}
