import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import SettingsForm from './SettingsForm'

describe('SettingsForm', () => {
  it('shows an inline error when email is invalid on blur', async () => {
    const user = userEvent.setup()
    render(<SettingsForm onSave={vi.fn()} />)

    const emailInput = screen.getByLabelText(/email/i)
    await user.type(emailInput, 'not-an-email')
    await user.tab()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Enter a valid email address',
    )
    expect(emailInput).toHaveAttribute('aria-invalid', 'true')
  })

  it('shows an inline error when password is invalid on blur', async () => {
    const user = userEvent.setup()
    render(<SettingsForm onSave={vi.fn()} />)

    const passwordInput = screen.getByLabelText(/password/i)
    await user.type(passwordInput, 'short')
    await user.tab()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Password must be at least 8 characters',
    )
    expect(passwordInput).toHaveAttribute('aria-invalid', 'true')
  })

  it('calls onSave with validated data on successful submit', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn().mockResolvedValue(undefined)
    render(<SettingsForm onSave={onSave} />)

    await user.type(screen.getByLabelText(/email/i), 'user@example.com')
    await user.type(screen.getByLabelText(/password/i), 'password1')
    await user.click(screen.getByRole('button', { name: /^save$/i }))

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'password1',
      })
    })
  })

  it('disables submit while onSave is in progress', async () => {
    const user = userEvent.setup()
    let resolveSave: () => void = () => {}
    const onSave = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveSave = resolve
        }),
    )

    render(<SettingsForm onSave={onSave} />)

    await user.type(screen.getByLabelText(/email/i), 'user@example.com')
    await user.type(screen.getByLabelText(/password/i), 'password1')

    const submitButton = screen.getByRole('button', { name: /^save$/i })
    await user.click(submitButton)

    expect(submitButton).toBeDisabled()
    expect(submitButton).toHaveTextContent('Saving…')

    resolveSave()

    await waitFor(() => {
      expect(submitButton).not.toBeDisabled()
    })
  })
})
