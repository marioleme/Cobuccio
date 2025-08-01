import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthProvider } from '@/contexts/AuthContext'
import Dashboard from '@/components/wallet/Dashboard'
import DepositForm from '@/components/wallet/DepositForm'
import TransferForm from '@/components/wallet/TransferForm'

// Mock do roteador Next.js
const mockPush = jest.fn()
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    pathname: '/dashboard',
    query: {},
    asPath: '/dashboard',
  }),
}))

// Mock do Intl.NumberFormat
const mockFormat = jest.fn()
Object.defineProperty(global, 'Intl', {
  value: {
    NumberFormat: jest.fn(() => ({
      format: mockFormat
    }))
  }
})

describe('Carteira Financeira - Testes de Integração', () => {
  const user = userEvent.setup()
  
  beforeEach(() => {
    jest.clearAllMocks()
    localStorage.clear()
    mockFormat.mockImplementation((value) => `R$ ${value.toFixed(2).replace('.', ',')}`)
  })

  const setupUserWithAccount = (balance = 500) => {
    const userData = {
      id: 'user1',
      name: 'João Silva',
      email: 'joao@teste.com',
      password: '123456',
      createdAt: '2023-01-01T00:00:00.000Z'
    }

    const accountData = {
      id: 'account1',
      userId: 'user1',
      balance,
      createdAt: '2023-01-01T00:00:00.000Z'
    }

    localStorage.setItem('currentUser', JSON.stringify(userData))
    localStorage.setItem('walletUsers', JSON.stringify([userData]))
    localStorage.setItem('walletAccounts', JSON.stringify([accountData]))
    localStorage.setItem('walletTransactions', JSON.stringify([]))

    return { userData, accountData }
  }

  describe('Fluxo de Depósito Completo', () => {
    test('deve realizar depósito com sucesso', async () => {
      setupUserWithAccount(100)
      const mockOnSuccess = jest.fn()
      
      render(
        <AuthProvider>
          <DepositForm onSuccess={mockOnSuccess} />
        </AuthProvider>
      )

      // Aguardar componente carregar
      await waitFor(() => {
        expect(screen.getByText('💰 Fazer Depósito')).toBeInTheDocument()
      })

      // Preencher formulário
      await user.type(screen.getByPlaceholderText('0,00'), '200')
      await user.type(screen.getByPlaceholderText('Ex: Salário, Freelance, etc.'), 'Salário')

      // Submeter
      const submitButton = screen.getByRole('button', { name: /confirmar depósito/i })
      await user.click(submitButton)

      // Verificar sucesso
      await waitFor(() => {
        expect(screen.getByText('✅ Depósito realizado com sucesso!')).toBeInTheDocument()
      })

      // Verificar que a função de sucesso foi chamada
      await waitFor(() => {
        expect(mockOnSuccess).toHaveBeenCalled()
      }, { timeout: 3000 })
    })

    test('deve tratar depósito com saldo negativo', async () => {
      setupUserWithAccount(-50)
      const mockOnSuccess = jest.fn()
      
      render(
        <AuthProvider>
          <DepositForm onSuccess={mockOnSuccess} />
        </AuthProvider>
      )

      // Aguardar aviso de saldo negativo aparecer
      await waitFor(() => {
        expect(screen.getByText(/Seu saldo está negativo/)).toBeInTheDocument()
      })

      await user.type(screen.getByPlaceholderText('0,00'), '100')
      
      const submitButton = screen.getByRole('button', { name: /confirmar depósito/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('✅ Depósito realizado com sucesso!')).toBeInTheDocument()
      })
    })

    test('deve validar valor mínimo', async () => {
      setupUserWithAccount(100)
      const mockOnSuccess = jest.fn()
      
      render(
        <AuthProvider>
          <DepositForm onSuccess={mockOnSuccess} />
        </AuthProvider>
      )

      await user.type(screen.getByPlaceholderText('0,00'), '0')
      
      const submitButton = screen.getByRole('button', { name: /confirmar depósito/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('Valor deve ser maior que zero')).toBeInTheDocument()
      })

      expect(mockOnSuccess).not.toHaveBeenCalled()
    })
  })

  describe('Fluxo de Transferência Completo', () => {
    test('deve realizar transferência com saldo suficiente', async () => {
      const { userData } = setupUserWithAccount(500)
      
      // Adicionar segundo usuário
      const user2 = {
        id: 'user2',
        name: 'Maria Silva',
        email: 'maria@teste.com',
        password: '123456',
        createdAt: '2023-01-01T00:00:00.000Z'
      }

      const account2 = {
        id: 'account2',
        userId: 'user2',
        balance: 200,
        createdAt: '2023-01-01T00:00:00.000Z'
      }

      localStorage.setItem('walletUsers', JSON.stringify([userData, user2]))
      localStorage.setItem('walletAccounts', JSON.stringify([
        JSON.parse(localStorage.getItem('walletAccounts')!)[0],
        account2
      ]))

      const mockOnSuccess = jest.fn()
      
      render(
        <AuthProvider>
          <TransferForm onSuccess={mockOnSuccess} />
        </AuthProvider>
      )

      await waitFor(() => {
        expect(screen.getByText('💸 Fazer Transferência')).toBeInTheDocument()
      })

      // Preencher formulário
      await user.type(screen.getByPlaceholderText('exemplo@email.com'), 'maria@teste.com')
      await user.type(screen.getByPlaceholderText('0,00'), '100')
      await user.type(screen.getByPlaceholderText('Ex: Pagamento, Presente, etc.'), 'Pagamento')

      // Verificar se destinatário foi encontrado
      await waitFor(() => {
        expect(screen.getByText('✅ Destinatário: Maria Silva')).toBeInTheDocument()
      })

      const submitButton = screen.getByRole('button', { name: /confirmar transferência/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('✅ Transferência realizada com sucesso!')).toBeInTheDocument()
      })

      await waitFor(() => {
        expect(mockOnSuccess).toHaveBeenCalled()
      }, { timeout: 3000 })
    })

    test('deve validar saldo insuficiente', async () => {
      const { userData } = setupUserWithAccount(50) // Saldo baixo
      
      const user2 = {
        id: 'user2',
        name: 'Maria Silva',
        email: 'maria@teste.com',
        password: '123456',
        createdAt: '2023-01-01T00:00:00.000Z'
      }

      localStorage.setItem('walletUsers', JSON.stringify([userData, user2]))

      const mockOnSuccess = jest.fn()
      
      render(
        <AuthProvider>
          <TransferForm onSuccess={mockOnSuccess} />
        </AuthProvider>
      )

      await user.type(screen.getByPlaceholderText('exemplo@email.com'), 'maria@teste.com')
      await user.type(screen.getByPlaceholderText('0,00'), '100') // Valor maior que saldo

      const submitButton = screen.getByRole('button', { name: /confirmar transferência/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/Saldo insuficiente/)).toBeInTheDocument()
      })

      expect(mockOnSuccess).not.toHaveBeenCalled()
    })

    test('deve validar destinatário inexistente', async () => {
      setupUserWithAccount(500)
      const mockOnSuccess = jest.fn()
      
      render(
        <AuthProvider>
          <TransferForm onSuccess={mockOnSuccess} />
        </AuthProvider>
      )

      await user.type(screen.getByPlaceholderText('exemplo@email.com'), 'inexistente@teste.com')
      await user.type(screen.getByPlaceholderText('0,00'), '100')

      const submitButton = screen.getByRole('button', { name: /confirmar transferência/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/Destinatário não encontrado/)).toBeInTheDocument()
      })

      expect(mockOnSuccess).not.toHaveBeenCalled()
    })

    test('deve impedir auto-transferência', async () => {
      const { userData } = setupUserWithAccount(500)
      const mockOnSuccess = jest.fn()
      
      render(
        <AuthProvider>
          <TransferForm onSuccess={mockOnSuccess} />
        </AuthProvider>
      )

      await user.type(screen.getByPlaceholderText('exemplo@email.com'), userData.email)
      await user.type(screen.getByPlaceholderText('0,00'), '100')

      const submitButton = screen.getByRole('button', { name: /confirmar transferência/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('Não é possível transferir para si mesmo')).toBeInTheDocument()
      })

      expect(mockOnSuccess).not.toHaveBeenCalled()
    })
  })

  describe('Fluxo Completo: Depósito → Transferência → Histórico', () => {
    test('deve executar fluxo completo de operações', async () => {
      const { userData } = setupUserWithAccount(0) // Começar com saldo zero
      
      // Adicionar segundo usuário
      const user2 = {
        id: 'user2',
        name: 'Maria Silva',
        email: 'maria@teste.com',
        password: '123456',
        createdAt: '2023-01-01T00:00:00.000Z'
      }

      const account2 = {
        id: 'account2',
        userId: 'user2',
        balance: 0,
        createdAt: '2023-01-01T00:00:00.000Z'
      }

      localStorage.setItem('walletUsers', JSON.stringify([userData, user2]))
      localStorage.setItem('walletAccounts', JSON.stringify([
        JSON.parse(localStorage.getItem('walletAccounts')!)[0],
        account2
      ]))

      // 1. Primeiro fazer depósito
      const { rerender } = render(
        <AuthProvider>
          <DepositForm onSuccess={jest.fn()} />
        </AuthProvider>
      )

      await user.type(screen.getByPlaceholderText('0,00'), '500')
      await user.click(screen.getByRole('button', { name: /confirmar depósito/i }))

      await waitFor(() => {
        expect(screen.getByText('✅ Depósito realizado com sucesso!')).toBeInTheDocument()
      })

      // 2. Depois fazer transferência
      rerender(
        <AuthProvider>
          <TransferForm onSuccess={jest.fn()} />
        </AuthProvider>
      )

      await user.type(screen.getByPlaceholderText('exemplo@email.com'), 'maria@teste.com')
      await user.type(screen.getByPlaceholderText('0,00'), '200')
      
      await user.click(screen.getByRole('button', { name: /confirmar transferência/i }))

      await waitFor(() => {
        expect(screen.getByText('✅ Transferência realizada com sucesso!')).toBeInTheDocument()
      })

      // Verificar se as transações foram salvas
      const transactions = JSON.parse(localStorage.getItem('walletTransactions') || '[]')
      expect(transactions).toHaveLength(2)
      expect(transactions[0].type).toBe('deposit')
      expect(transactions[1].type).toBe('transfer')
    })
  })
})