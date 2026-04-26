import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'

import { useAuth } from '@/hooks/use-auth'

import { z, ZodError } from 'zod'
import { isApiError } from '@/services/ApiError'
import {ReactSVG} from "react-svg";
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
  appSubtitleClass,
  appTitleClass,
} from '@/ui/app-styles'

import LogoIcon from '@/assets/images/logo-icon.svg';
import Logo from '@/assets/images/logo.svg';

const signUpSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  name: z.string().optional()
})


export default function SignUp() {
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
        setErrors({ submit: 'Failed to create account. Please try again.' })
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

  return (
    <div id="sign-in" className={`${appContentWidthClass} flex min-h-full flex-col items-center justify-center gap-5 px-4 py-8 text-white`}>
      <div className="flex w-full flex-col items-center gap-3 text-center">
        <div className="flex items-center gap-4">
          <ReactSVG src={Logo} className="h-10 w-auto"></ReactSVG>
          <ReactSVG src={LogoIcon} className="h-12 w-12"></ReactSVG>
        </div>
        <div className={appMutedPanelClass}>
          <p className={appKickerClass}>New player</p>
          <p className={`${appSubtitleClass} mt-2`}>Create an account to save progress, receive referral rewards and use balance top-ups inside the app.</p>
        </div>
      </div>
      <form className={appFormCardClass} onSubmit={(e) => {
        e.preventDefault()
        handleSubmit(formData)
      }}>
        <div className="flex flex-col gap-1">
          <span className={appKickerClass}>Authentication</span>
          <span className={appTitleClass}>Registration</span>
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
              placeholder="Create a password"
              className={appInputClassName(errors.password ? 'border-red-500' : '')}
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
              placeholder="Enter your name"
              className={appInputClassName(errors.name ? 'border-red-500' : '')}
            />
            {errors.name && <p className={appErrorTextClass}>{errors.name}</p>}
          </div>
        </div>
        <div className={appFormActionsClass}>
          {errors.submit && <p className={`text-center ${appErrorTextClass}`}>{errors.submit}</p>}
          <button
            className={appPrimaryButtonClassName()}
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating...' : 'Create'}
          </button>
          <div className={appLinkRowClass}>
            <span className="text-[var(--color-muted)]">Already have an account?</span>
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
