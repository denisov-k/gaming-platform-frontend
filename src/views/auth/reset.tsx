import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {ReactSVG} from "react-svg";

import LogoIcon from '@/assets/images/logo-icon.svg';
import Logo from '@/assets/images/logo.svg';

import { useAuth } from '@/hooks/use-auth'
import { z, ZodError } from 'zod'
import { isApiError } from '@/services/ApiError'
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
  appSuccessTextClass,
  appSubtitleClass,
  appTitleClass,
} from '@/ui/app-styles'

const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
})

export default function Reset() {
  const [formData, setFormData] = useState({
    email: '',
  })
  const [errors, setErrors] = useState<{
    email?: string;
    submit?: string;
  }>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const navigate = useNavigate()
  const { user, passwordReset } = useAuth()


  useEffect(() => {
    if (user) {
      navigate('/')
    }
  }, [navigate, user])

  const handleSubmit = async (data: typeof formData) => {
    try {
      setIsSubmitting(true)
      setErrors({})
      setSuccessMessage('')
      
      // Validate the form data
      const validatedData = signInSchema.parse(data)
      
      // Attempt sign in
      await passwordReset(validatedData.email)
      setSuccessMessage('If reset is available for this account, you will see the next steps from support.')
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
        setErrors({ submit: 'Failed to reset password. Please try again.' })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setSuccessMessage('')
    // Clear error when user starts typing
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }))
    }
  }

  return (
    <div id="sign-in" className={`${appContentWidthClass} flex min-h-full flex-col items-center justify-center gap-5 px-4 py-8 text-white`}>
      <div className="flex w-full flex-col items-center gap-3 text-center">
        <div className="flex items-center gap-4">
          <ReactSVG src={Logo} className="h-10 w-auto"></ReactSVG>
          <ReactSVG src={LogoIcon} className="h-12 w-12"></ReactSVG>
        </div>
        <div className={appMutedPanelClass}>
          <p className={appKickerClass}>Support flow</p>
          <p className={`${appSubtitleClass} mt-2`}>Enter your email and we will show the next recovery step available for this account.</p>
        </div>
      </div>
      <form className={appFormCardClass} onSubmit={(e) => {
        e.preventDefault()
        handleSubmit(formData)
      }}>
        <div className="flex flex-col gap-1">
          <span className={appKickerClass}>Authentication</span>
          <span className={appTitleClass}>Password reset</span>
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
        </div>
        <div className={appFormActionsClass}>
          {errors.submit && <p className={`text-center ${appErrorTextClass}`}>{errors.submit}</p>}
          {successMessage && <p className={`text-center ${appSuccessTextClass}`}>{successMessage}</p>}
          <button
            className={appPrimaryButtonClassName()}
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Reseting...' : 'Reset'}
          </button>
          <div className={appLinkRowClass}>
            <Link
              to="/signup"
              className="transition hover:text-white"
            >
              Registration
            </Link>
		    <Link
              to="/signin"
              className="transition hover:text-white"
            >
              Login
            </Link>
          </div>
        </div>
      </form>
    </div>
  )
}
