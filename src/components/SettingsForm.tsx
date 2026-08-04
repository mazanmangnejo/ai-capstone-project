import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const settingsSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .regex(/\d/, 'Password must contain at least one number'),
})

export type SettingsFormData = z.infer<typeof settingsSchema>

type SettingsFormProps = {
  onSave: (data: SettingsFormData) => Promise<void> | void
}

export default function SettingsForm({ onSave }: SettingsFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    mode: 'onBlur',
  })

  const emailErrorId = 'settings-email-error'
  const passwordErrorId = 'settings-password-error'

  const onSubmit = async (data: SettingsFormData) => {
    await onSave(data)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2>Settings</h2>

      <div>
        <label htmlFor="settings-email">Email</label>
        <input
          id="settings-email"
          type="email"
          autoComplete="email"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? emailErrorId : undefined}
          {...register('email')}
        />
        {errors.email && (
          <p id={emailErrorId} role="alert">
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="settings-password">Password</label>
        <input
          id="settings-password"
          type="password"
          autoComplete="new-password"
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={errors.password ? passwordErrorId : undefined}
          {...register('password')}
        />
        {errors.password && (
          <p id={passwordErrorId} role="alert">
            {errors.password.message}
          </p>
        )}
      </div>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving…' : 'Save'}
      </button>
    </form>
  )
}
