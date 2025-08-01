import dataService from '../dataService'
import { User, Account, Transaction } from '@/types'

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage
})

describe('DataService - Testes Unitários', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockLocalStorage.clear()
  })

  describe('Criação de Usuário', () => {
    test('deve criar um novo usuário com sucesso', () => {
      mockLocalStorage.getItem.mockReturnValue('[]')
      
      const userData = {
        name: 'João Silva',
        email: 'joao@email.com',
        password: '123456'
      }

      const result = dataService.createUser(userData)

      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data?.name).toBe('João Silva')
      expect(result.data?.email).toBe('joao@email.com')
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('walletUsers', expect.any(String))
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('walletAccounts', expect.any(String))
    })

    test('deve encontrar usuário pelo email', () => {
      const users = [{
        id: '1',
        name: 'João Silva',
        email: 'joao@email.com',
        password: '123456',
        createdAt: '2023-01-01T00:00:00.000Z'
      }]
      
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(users))

      const user = dataService.findUserByEmail('joao@email.com')

      expect(user).toBeDefined()
      expect(user?.name).toBe('João Silva')
      expect(user?.email).toBe('joao@email.com')
    })

    test('deve retornar null para usuário não encontrado', () => {
      mockLocalStorage.getItem.mockReturnValue('[]')

      const user = dataService.findUserByEmail('inexistente@email.com')

      expect(user).toBeNull()
    })
  })

  describe('Operações de Conta', () => {
    test('deve criar conta para usuário', () => {
      mockLocalStorage.getItem.mockReturnValue('[]')

      const result = dataService.createAccount('user123')

      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data?.userId).toBe('user123')
      expect(result.data?.balance).toBe(0)
    })

    test('deve atualizar saldo da conta', () => {
      const accounts = [{
        id: 'account123',
        userId: 'user123',
        balance: 100,
        createdAt: '2023-01-01T00:00:00.000Z'
      }]
      
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(accounts))

      const result = dataService.updateAccountBalance('account123', 500)

      expect(result.success).toBe(true)
      expect(result.data?.balance).toBe(500)
    })

    test('deve falhar ao atualizar conta inexistente', () => {
      mockLocalStorage.getItem.mockReturnValue('[]')

      const result = dataService.updateAccountBalance('inexistente', 500)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Conta não encontrada')
    })
  })

  describe('Depósitos - Testes Unitários', () => {
    test('deve realizar depósito com sucesso', () => {
      const accounts = [{
        id: 'account123',
        userId: 'user123',
        balance: 100,
        createdAt: '2023-01-01T00:00:00.000Z'
      }]
      
      mockLocalStorage.getItem.mockImplementation((key) => {
        if (key === 'walletAccounts') return JSON.stringify(accounts)
        return '[]'
      })

      const result = dataService.deposit('user123', 200, 'Salário')

      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data?.type).toBe('deposit')
      expect(result.data?.amount).toBe(200)
      expect(result.data?.description).toBe('Salário')
    })

    test('deve tratar depósito com saldo negativo', () => {
      const accounts = [{
        id: 'account123',
        userId: 'user123',
        balance: -50,
        createdAt: '2023-01-01T00:00:00.000Z'
      }]
      
      mockLocalStorage.getItem.mockImplementation((key) => {
        if (key === 'walletAccounts') return JSON.stringify(accounts)
        return '[]'
      })

      const result = dataService.deposit('user123', 100, 'Depósito')

      expect(result.success).toBe(true)
      // Com saldo negativo de -50 e depósito de 100, saldo final deve ser 50
      expect(result.data?.balanceAfter).toBe(50)
    })

    test('deve falhar depósito para usuário sem conta', () => {
      mockLocalStorage.getItem.mockReturnValue('[]')

      const result = dataService.deposit('userInexistente', 100)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Conta não encontrada')
    })
  })

  describe('Transferências - Testes Unitários', () => {
    const mockAccounts = [
      {
        id: 'account1',
        userId: 'user1',
        balance: 500,
        createdAt: '2023-01-01T00:00:00.000Z'
      },
      {
        id: 'account2',
        userId: 'user2',
        balance: 200,
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    ]

    test('deve realizar transferência com saldo suficiente', () => {
      mockLocalStorage.getItem.mockImplementation((key) => {
        if (key === 'walletAccounts') return JSON.stringify(mockAccounts)
        return '[]'
      })

      const result = dataService.transfer('user1', 'user2', 100, 'Pagamento')

      expect(result.success).toBe(true)
      expect(result.transaction).toBeDefined()
      expect(result.transaction?.type).toBe('transfer')
      expect(result.transaction?.amount).toBe(100)
      expect(result.transaction?.fromUserId).toBe('user1')
      expect(result.transaction?.toUserId).toBe('user2')
    })

    test('deve falhar transferência com saldo insuficiente', () => {
      mockLocalStorage.getItem.mockImplementation((key) => {
        if (key === 'walletAccounts') return JSON.stringify(mockAccounts)
        return '[]'
      })

      const result = dataService.transfer('user1', 'user2', 1000, 'Pagamento')

      expect(result.success).toBe(false)
      expect(result.error).toBe('Saldo insuficiente')
    })

    test('deve falhar transferência para conta inexistente', () => {
      mockLocalStorage.getItem.mockImplementation((key) => {
        if (key === 'walletAccounts') return JSON.stringify([mockAccounts[0]])
        return '[]'
      })

      const result = dataService.transfer('user1', 'userInexistente', 100)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Conta não encontrada')
    })
  })

  describe('Reversão de Transações - Testes Unitários', () => {
    test('deve reverter transação de depósito', () => {
      const transactions = [{
        id: 'trans123',
        type: 'deposit' as const,
        amount: 100,
        fromUserId: 'user1',
        description: 'Depósito',
        createdAt: '2023-01-01T00:00:00.000Z',
        status: 'completed' as const,
        reversed: false
      }]

      const accounts = [{
        id: 'account1',
        userId: 'user1',
        balance: 500,
        createdAt: '2023-01-01T00:00:00.000Z'
      }]
      
      mockLocalStorage.getItem.mockImplementation((key) => {
        if (key === 'walletTransactions') return JSON.stringify(transactions)
        if (key === 'walletAccounts') return JSON.stringify(accounts)
        return '[]'
      })

      const result = dataService.reverseTransaction('trans123')

      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.data?.type).toBe('withdrawal')
    })

    test('deve falhar ao reverter transação já revertida', () => {
      const transactions = [{
        id: 'trans123',
        type: 'deposit' as const,
        amount: 100,
        fromUserId: 'user1',
        description: 'Depósito',
        createdAt: '2023-01-01T00:00:00.000Z',
        status: 'completed' as const,
        reversed: true,
        reversedAt: '2023-01-01T01:00:00.000Z'
      }]
      
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(transactions))

      const result = dataService.reverseTransaction('trans123')

      expect(result.success).toBe(false)
      expect(result.error).toBe('Transação já foi revertida')
    })

    test('deve falhar ao reverter transação inexistente', () => {
      mockLocalStorage.getItem.mockReturnValue('[]')

      const result = dataService.reverseTransaction('inexistente')

      expect(result.success).toBe(false)
      expect(result.error).toBe('Transação não encontrada')
    })
  })

  describe('Busca de Transações - Testes Unitários', () => {
    test('deve retornar transações do usuário', () => {
      const transactions = [
        {
          id: 'trans1',
          type: 'deposit' as const,
          amount: 100,
          fromUserId: 'user1',
          description: 'Depósito',
          createdAt: '2023-01-01T00:00:00.000Z',
          status: 'completed' as const,
          reversed: false
        },
        {
          id: 'trans2',
          type: 'transfer' as const,
          amount: 50,
          fromUserId: 'user2',
          toUserId: 'user1',
          description: 'Transferência',
          createdAt: '2023-01-01T01:00:00.000Z',
          status: 'completed' as const,
          reversed: false
        },
        {
          id: 'trans3',
          type: 'deposit' as const,
          amount: 200,
          fromUserId: 'user2',
          description: 'Outro depósito',
          createdAt: '2023-01-01T02:00:00.000Z',
          status: 'completed' as const,
          reversed: false
        }
      ]
      
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(transactions))

      const userTransactions = dataService.getTransactionsByUserId('user1')

      expect(userTransactions).toHaveLength(2)
      expect(userTransactions[0].id).toBe('trans1')
      expect(userTransactions[1].id).toBe('trans2')
    })

    test('deve retornar array vazio para usuário sem transações', () => {
      mockLocalStorage.getItem.mockReturnValue('[]')

      const userTransactions = dataService.getTransactionsByUserId('userSemTransacoes')

      expect(userTransactions).toHaveLength(0)
      expect(userTransactions).toEqual([])
    })
  })
})