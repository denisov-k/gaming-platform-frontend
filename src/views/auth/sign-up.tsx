import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'

import { useAuth } from '@/hooks/use-auth'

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
    <div id="sign-in" className={`${appContentWidthClass} relative flex min-h-full flex-col items-center justify-center overflow-hidden px-4 py-8`}>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(223,230,240,0.98),rgba(205,214,228,0.96))]" />
      <div className="pointer-events-none absolute inset-x-10 top-8 h-28 rounded-full bg-[radial-gradient(circle,rgba(167,184,214,0.34),transparent_72%)] blur-3xl" />
      <div className="relative flex w-full flex-col gap-3 text-center">
        <div className="space-y-2">
          <p className={appAuthEyebrowClass}>New player</p>
          <h1 className={appAuthTitleClass}>Create account</h1>
          <p className={appAuthSubtitleClass}>
            Save progress and start playing.
          </p>
        </div>
      </div>
      <form className={`${appAuthCardClass} relative mt-5`} onSubmit={(e) => {
        e.preventDefault()
        handleSubmit(formData)
      }}>
        <div className="flex flex-col gap-1">
          <span className={appAuthSectionTitleClass}>Authentication</span>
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
              placeholder="Create a password"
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
              placeholder="Enter your name"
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
            {isSubmitting ? 'Creating...' : 'Create'}
          </button>
          <div className={`${appLinkRowClass} ${appAuthBodyTextClass}`}>
            <span className="text-[#55647d]">Already have an account?</span>
            <Link
              to="/signin"
              className={appAuthLinkClass}
            >
              Login
            </Link>
          </div>
        </div>
      </form>
    </div>
  )
}
