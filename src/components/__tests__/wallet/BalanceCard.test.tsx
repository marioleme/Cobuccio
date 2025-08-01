import { render, screen } from '@testing-library/react'
import BalanceCard from '@/components/wallet/BalanceCard'
import { Account } from '@/types'

// Mock do Intl.NumberFormat
const mockFormat = jest.fn()
jest.mock('react', () => ({
  ...jest.requireActual('react'),
}))

Object.defineProperty(global, 'Intl', {
  value: {
    NumberFormat: jest.fn(() => ({
      format: mockFormat
    }))
  }
})

describe('BalanceCard Component - Testes Unitários', () => {
  beforeEach(() => {
    mockFormat.mockClear()
  })

  test('deve renderizar "Carregando..." quando account é null', () => {
    render(<BalanceCard account={null} />)
    
    expect(screen.getByText('Carregando...')).toBeInTheDocument()
    expect(screen.getByText('Saldo atual')).toBeInTheDocument()
  })

  test('deve renderizar saldo positivo com cor verde', () => {
    mockFormat.mockReturnValue('R$ 500,00')
    
    const account: Account = {
      id: '1',
      userId: 'user1',
      balance: 500,
      createdAt: '2023-01-01T00:00:00.000Z'
    }

    render(<BalanceCard account={account} />)
    
    expect(mockFormat).toHaveBeenCalledWith(500)
    expect(screen.getByText('R$ 500,00')).toBeInTheDocument()
    expect(screen.getByText('R$ 500,00')).toHaveClass('text-green-600')
  })

  test('deve renderizar saldo negativo com cor vermelha e aviso', () => {
    mockFormat.mockReturnValue('R$ -100,00')
    
    const account: Account = {
      id: '1',
      userId: 'user1',
      balance: -100,
      createdAt: '2023-01-01T00:00:00.000Z'
    }

    render(<BalanceCard account={account} />)
    
    expect(mockFormat).toHaveBeenCalledWith(-100)
    expect(screen.getByText('R$ -100,00')).toBeInTheDocument()
    expect(screen.getByText('R$ -100,00')).toHaveClass('text-red-600')
    expect(screen.getByText('⚠️ Saldo negativo')).toBeInTheDocument()
  })

  test('deve renderizar saldo zero com cor cinza', () => {
    mockFormat.mockReturnValue('R$ 0,00')
    
    const account: Account = {
      id: '1',
      userId: 'user1',
      balance: 0,
      createdAt: '2023-01-01T00:00:00.000Z'
    }

    render(<BalanceCard account={account} />)
    
    expect(mockFormat).toHaveBeenCalledWith(0)
    expect(screen.getByText('R$ 0,00')).toBeInTheDocument()
    expect(screen.getByText('R$ 0,00')).toHaveClass('text-gray-600')
  })

  test('deve usar ícone correto baseado no saldo', () => {
    const positiveAccount: Account = {
      id: '1',
      userId: 'user1',
      balance: 100,
      createdAt: '2023-01-01T00:00:00.000Z'
    }

    const { rerender } = render(<BalanceCard account={positiveAccount} />)
    expect(screen.getByText('💚')).toBeInTheDocument()

    const negativeAccount: Account = {
      ...positiveAccount,
      balance: -100
    }

    rerender(<BalanceCard account={negativeAccount} />)
    expect(screen.getByText('💸')).toBeInTheDocument()

    const zeroAccount: Account = {
      ...positiveAccount,
      balance: 0
    }

    rerender(<BalanceCard account={zeroAccount} />)
    expect(screen.getByText('💰')).toBeInTheDocument()
  })

  test('deve ter estrutura correta do card', () => {
    const account: Account = {
      id: '1',
      userId: 'user1',
      balance: 250.50,
      createdAt: '2023-01-01T00:00:00.000Z'
    }

    render(<BalanceCard account={account} />)
    
    expect(screen.getByText('Saldo atual')).toBeInTheDocument()
    expect(screen.getByRole('generic')).toHaveClass('mb-8')
  })
})