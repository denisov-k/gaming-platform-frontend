import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {ReactSVG} from "react-svg";

import LogoIcon from '@/assets/images/logo-icon.svg';
import Logo from '@/assets/images/logo.svg';

import { useAuth } from '@/hooks/use-auth'
import { z, ZodError } from 'zod'
import { isApiError } from '@/services/ApiError'
import { getTelegramWebApp } from '@/utils/telegram'
import './index.css';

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
    <div id="sign-in">
      <div className="logo">
        <ReactSVG src={Logo} className="title"></ReactSVG>
        <ReactSVG src={LogoIcon}></ReactSVG>
      </div>
      <form onSubmit={(e) => {
        e.preventDefault()
        handleSubmit(formData)
      }}>
        <span>Entry</span>
        <div>
          <input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder="Enter your email"
            className={errors.email ? 'border-red-500' : ''}
          />
          {errors.email && (
            <p className="text-sm text-red-500">{errors.email}</p>
          )}
        </div>
        <div>
          <input
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            required
            placeholder="Enter your password"
            className={errors.password ? 'border-red-500' : ''}
          />
          {errors.password && (
            <p className="text-sm text-red-500">{errors.password}</p>
          )}
        </div>
        {errors.submit && (
          <p className="text-sm text-red-500 text-center">{errors.submit}</p>
        )}
        <button
          type="submit"
          disabled={isSubmitting || isTelegramSubmitting}
        >
          {isSubmitting ? 'Entering...' : 'Enter'}
        </button>
		{isTelegramClient ? (<div
            className="telegram-entry-button"
            onClick={handleTelegramAuth}
          >
            {isTelegramSubmitting ? 'Connecting Telegram...' : 'Login via Telegram'}
          </div>) : null
          }
        <div className="form-footer">
          <Link
            to="/signup"
            className="link"
          >
            Registration
          </Link>
		  <Link
			  to="/reset"
			  className="link"
			>
			  Forget password?
			</Link>
        </div>
      </form>
    </div>
  )
}
