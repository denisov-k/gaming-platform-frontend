import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {ReactSVG} from "react-svg";

import LogoIcon from '@/assets/images/logo-icon.svg';
import Logo from '@/assets/images/logo.svg';

import { useAuth } from '@/hooks/use-auth'
import { z, ZodError } from 'zod'
import { isApiError } from '@/services/ApiError'
import { getTelegramWebApp } from '@/utils/telegram'
import {
  appContentWidthClass,
  appErrorTextClass,
  appFormActionsClass,
  appFormFieldsClass,
  appFieldGroupClass,
  appFormCardClass,
  appInputClassName,
  appKickerClass,
  appLinkRowClass,
  appMutedPanelClass,
  appPrimaryButtonClassName,
  appStatusInfoClass,
  appSubtitleClass,
  appTitleClass,
} from '@/ui/app-styles'

const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
})

export default function SignIn() {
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
  const [searchParams] = useSearchParams();
  const navigate = useNavigate()
  const { user, signIn, telegramAuth } = useAuth()
  const telegramWebApp = getTelegramWebApp();
  const isTelegramClient = Boolean(telegramWebApp?.initData);
  const redirect = searchParams.get('redirect');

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
      return Promise.resolve();
    }

    setErrors({});
    setIsTelegramSubmitting(true);

    return telegramAuth(data).catch((error) => {
      if (isApiError(error)) {
        setErrors({ submit: error.message });
      } else {
        setErrors({ submit: 'Failed to sign in with Telegram. Please try again.' });
      }
    }).finally(() => {
      setIsTelegramSubmitting(false);
    });
  }

  useEffect(() => {
    const initData = telegramWebApp?.initData;

    if (!isTelegramClient || !initData) {
      return;
    }

    void telegramAuth(initData);
  }, [isTelegramClient, telegramAuth, telegramWebApp?.initData]);

  return (
    <div id="sign-in" className={`${appContentWidthClass} flex min-h-full flex-col items-center justify-center gap-5 px-4 py-8 text-white`}>
      <div className="flex w-full flex-col items-center gap-3 text-center">
        <div className="flex items-center gap-4">
          <ReactSVG src={Logo} className="h-10 w-auto"></ReactSVG>
          <ReactSVG src={LogoIcon} className="h-12 w-12"></ReactSVG>
        </div>
        <div className={appMutedPanelClass}>
          <p className={appKickerClass}>Welcome back</p>
          <p className={`${appSubtitleClass} mt-2`}>Sign in to continue playing, manage your balance and open Telegram-native payments.</p>
        </div>
      </div>
      <form className={appFormCardClass} onSubmit={(e) => {
        e.preventDefault()
        handleSubmit(formData)
      }}>
        <div className="flex flex-col gap-1">
          <span className={appKickerClass}>Authentication</span>
          <span className={appTitleClass}>Entry</span>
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
              className={appInputClassName(errors.email ? 'border-red-500' : '')}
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
              className={appInputClassName(errors.password ? 'border-red-500' : '')}
            />
            {errors.password && <p className={appErrorTextClass}>{errors.password}</p>}
          </div>
        </div>
        <div className={appFormActionsClass}>
          {errors.submit && <p className={`text-center ${appErrorTextClass}`}>{errors.submit}</p>}
          <button
            className={appPrimaryButtonClassName()}
            type="submit"
            disabled={isSubmitting || isTelegramSubmitting}
          >
            {isSubmitting ? 'Entering...' : 'Enter'}
          </button>
          {isTelegramClient ? (<div
              className={`${appPrimaryButtonClassName('bg-[linear-gradient(180deg,#43b6ee,#2499d0)] text-[#072031]')} flex cursor-pointer items-center justify-center text-center`}
              onClick={handleTelegramAuth}
            >
              {isTelegramSubmitting ? 'Connecting Telegram...' : 'Login via Telegram'}
            </div>) : null
            }
          {isTelegramClient ? <p className={`${appStatusInfoClass} text-center`}>Telegram login uses the current Mini App session and signs you in without a password.</p> : null}
          <div className={appLinkRowClass}>
            <Link
              to="/signup"
              className="transition hover:text-white"
            >
              Registration
            </Link>
		    <Link
			    to="/reset"
			    className="transition hover:text-white"
			  >
			    Forget password?
			  </Link>
          </div>
        </div>
      </form>
    </div>
  )
}
