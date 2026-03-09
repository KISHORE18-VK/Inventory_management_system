import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import UserLoginCard from '../src/context/UserLoginCard'
import { AuthProvider } from '../src/context/AuthContext'

function Wrapper({ children }) { return <AuthProvider>{children}</AuthProvider> }

describe('UserLoginCard', () => {
  it('renders and validates empty fields', async () => {
    render(<UserLoginCard />, { wrapper: Wrapper })
    const btn = screen.getByRole('button', { name: /login/i })
    fireEvent.click(btn)
    expect(screen.getByText(/email and password are required/i)).toBeInTheDocument()
  })
})
