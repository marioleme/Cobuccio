import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthProvider } from '@/contexts/AuthContext'
import LoginForm from '@/components/auth/LoginForm'
import RegisterForm from '@/components/auth/RegisterForm'

// Mock do roteador Next.js
const mockPush = jest.fn()
const mockRouter = {
  push: mockPush,
  pathname: '/auth',
  query: {},
  asPath: '/auth',
}

jest.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
}))

describe('Autenticação - Testes de Integração', () => {
  const user = userEvent.setup()
  
  beforeEach(() => {
    jest.clearAllMocks()
    localStorage.clear()
  })

  describe('Fluxo de Cadastro Completo', () => {
    test('deve cadastrar novo usuário e fazer login automático', async () => {
      const mockToggle = jest.fn()
      
      render(
        <AuthProvider>
          <RegisterForm onToggleMode={mockToggle} />
        </AuthProvider>
      )

      // Preencher formulário de cadastro
      await user.type(screen.getByPlaceholderText('Digite seu nome completo'), 'João Silva')
      await user.type(screen.getByPlaceholderText('Digite seu email'), 'joao@teste.com')
      await user.type(screen.getByPlaceholderText('Digite sua senha'), '123456')
      await user.type(screen.getByPlaceholderText('Confirme sua senha'), '123456')

      // Submeter formulário
      const submitButton = screen.getByRole('button', { name: /criar conta/i })
      await user.click(submitButton)

      // Verificar se dados foram salvos no localStorage
      await waitFor(() => {
        expect(localStorage.setItem).toHaveBeenCalledWith('walletUsers', expect.any(String))
        expect(localStorage.setItem).toHaveBeenCalledWith('walletAccounts', expect.any(String))
        expect(localStorage.setItem).toHaveBeenCalledWith('currentUser', expect.any(String))
      })
    })

    test('deve mostrar erro para email duplicado', async () => {
      // Simular usuário já existente
      const existingUser = [{
        id: '1',
        name: 'João Existente',
        email: 'joao@teste.com',
        password: '123456',
        createdAt: '2023-01-01T00:00:00.000Z'
      }]
      
      localStorage.setItem('walletUsers', JSON.stringify(existingUser))
      
      const mockToggle = jest.fn()
      
      render(
        <AuthProvider>
          <RegisterForm onToggleMode={mockToggle} />
        </AuthProvider>
      )

      await user.type(screen.getByPlaceholderText('Digite seu nome completo'), 'Novo Usuario')
      await user.type(screen.getByPlaceholderText('Digite seu email'), 'joao@teste.com')
      await user.type(screen.getByPlaceholderText('Digite sua senha'), '123456')
      await user.type(screen.getByPlaceholderText('Confirme sua senha'), '123456')

      const submitButton = screen.getByRole('button', { name: /criar conta/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('Email já cadastrado')).toBeInTheDocument()
      })
    })

    test('deve validar senhas diferentes', async () => {
      const mockToggle = jest.fn()
      
      render(
        <AuthProvider>
          <RegisterForm onToggleMode={mockToggle} />
        </AuthProvider>
      )

      await user.type(screen.getByPlaceholderText('Digite seu nome completo'), 'João Silva')
      await user.type(screen.getByPlaceholderText('Digite seu email'), 'joao@teste.com')
      await user.type(screen.getByPlaceholderText('Digite sua senha'), '123456')
      await user.type(screen.getByPlaceholderText('Confirme sua senha'), '654321')

      const submitButton = screen.getByRole('button', { name: /criar conta/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('As senhas não coincidem')).toBeInTheDocument()
      })
    })
  })

  describe('Fluxo de Login Completo', () => {
    test('deve fazer login com credenciais corretas', async () => {
      // Simular usuário existente
      const existingUser = [{
        id: '1',
        name: 'João Silva',
        email: 'joao@teste.com',
        password: '123456',
        createdAt: '2023-01-01T00:00:00.000Z'
      }]
      
      const existingAccount = [{
        id: 'account1',
        userId: '1',
        balance: 100,
        createdAt: '2023-01-01T00:00:00.000Z'
      }]

      localStorage.setItem('walletUsers', JSON.stringify(existingUser))
      localStorage.setItem('walletAccounts', JSON.stringify(existingAccount))
      
      const mockToggle = jest.fn()
      
      render(
        <AuthProvider>
          <LoginForm onToggleMode={mockToggle} />
        </AuthProvider>
      )

      await user.type(screen.getByPlaceholderText('Digite seu email'), 'joao@teste.com')
      await user.type(screen.getByPlaceholderText('Digite sua senha'), '123456')

      const submitButton = screen.getByRole('button', { name: /entrar/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(localStorage.setItem).toHaveBeenCalledWith('currentUser', expect.any(String))
      })
    })

    test('deve mostrar erro para credenciais incorretas', async () => {
      // Simular usuário existente
      const existingUser = [{
        id: '1',
        name: 'João Silva',
        email: 'joao@teste.com',
        password: '123456',
        createdAt: '2023-01-01T00:00:00.000Z'
      }]

      localStorage.setItem('walletUsers', JSON.stringify(existingUser))
      
      const mockToggle = jest.fn()
      
      render(
        <AuthProvider>
          <LoginForm onToggleMode={mockToggle} />
        </AuthProvider>
      )

      await user.type(screen.getByPlaceholderText('Digite seu email'), 'joao@teste.com')
      await user.type(screen.getByPlaceholderText('Digite sua senha'), 'senhaerrada')

      const submitButton = screen.getByRole('button', { name: /entrar/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('Senha incorreta')).toBeInTheDocument()
      })
    })

    test('deve mostrar erro para usuário não encontrado', async () => {
      localStorage.setItem('walletUsers', JSON.stringify([]))
      
      const mockToggle = jest.fn()
      
      render(
        <AuthProvider>
          <LoginForm onToggleMode={mockToggle} />
        </AuthProvider>
      )

      await user.type(screen.getByPlaceholderText('Digite seu email'), 'inexistente@teste.com')
      await user.type(screen.getByPlaceholderText('Digite sua senha'), '123456')

      const submitButton = screen.getByRole('button', { name: /entrar/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('Usuário não encontrado')).toBeInTheDocument()
      })
    })
  })

  describe('Integração Login e Cadastro', () => {
    test('deve alternar entre formulários de login e cadastro', async () => {
      const mockToggle = jest.fn()
      
      const { rerender } = render(
        <AuthProvider>
          <LoginForm onToggleMode={mockToggle} />
        </AuthProvider>
      )

      const toggleLink = screen.getByText('Não tem uma conta? Cadastre-se')
      await user.click(toggleLink)

      expect(mockToggle).toHaveBeenCalledTimes(1)

      // Simular troca para formulário de cadastro
      rerender(
        <AuthProvider>
          <RegisterForm onToggleMode={mockToggle} />
        </AuthProvider>
      )

      expect(screen.getByText('Crie sua conta')).toBeInTheDocument()
      expect(screen.getByText('Já tem uma conta? Faça login')).toBeInTheDocument()

      const backToLogin = screen.getByText('Já tem uma conta? Faça login')
      await user.click(backToLogin)

      expect(mockToggle).toHaveBeenCalledTimes(2)
    })
  })
})