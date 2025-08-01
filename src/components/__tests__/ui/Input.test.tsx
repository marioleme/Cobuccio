import { render, screen, fireEvent } from '@testing-library/react'
import Input from '@/components/ui/Input'

describe('Input Component - Testes Unitários', () => {
  test('deve renderizar input básico', () => {
    render(<Input placeholder="Digite aqui" />)
    
    const input = screen.getByPlaceholderText('Digite aqui')
    expect(input).toBeInTheDocument()
  })

  test('deve renderizar com label', () => {
    render(<Input label="Nome" />)
    
    const label = screen.getByText('Nome')
    const input = screen.getByRole('textbox')
    
    expect(label).toBeInTheDocument()
    expect(input).toBeInTheDocument()
  })

  test('deve mostrar mensagem de erro', () => {
    render(<Input label="Email" error="Email é obrigatório" />)
    
    const errorMessage = screen.getByText('Email é obrigatório')
    const input = screen.getByRole('textbox')
    
    expect(errorMessage).toBeInTheDocument()
    expect(input).toHaveClass('border-red-300')
  })

  test('deve mostrar texto de ajuda', () => {
    render(<Input label="Senha" helperText="Mínimo 6 caracteres" />)
    
    const helperText = screen.getByText('Mínimo 6 caracteres')
    expect(helperText).toBeInTheDocument()
  })

  test('não deve mostrar helper text quando há erro', () => {
    render(<Input error="Campo inválido" helperText="Texto de ajuda" />)
    
    expect(screen.getByText('Campo inválido')).toBeInTheDocument()
    expect(screen.queryByText('Texto de ajuda')).not.toBeInTheDocument()
  })

  test('deve executar onChange quando valor muda', () => {
    const handleChange = jest.fn()
    render(<Input onChange={handleChange} />)
    
    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'novo valor' } })
    
    expect(handleChange).toHaveBeenCalledTimes(1)
    expect(handleChange).toHaveBeenCalledWith(expect.objectContaining({
      target: expect.objectContaining({ value: 'novo valor' })
    }))
  })

  test('deve aplicar propriedades HTML corretamente', () => {
    render(<Input type="email" required disabled />)
    
    const input = screen.getByRole('textbox')
    
    expect(input).toHaveAttribute('type', 'email')
    expect(input).toHaveAttribute('required')
    expect(input).toBeDisabled()
  })

  test('deve aplicar className customizado', () => {
    render(<Input className="custom-input" />)
    
    const input = screen.getByRole('textbox')
    expect(input).toHaveClass('custom-input')
  })
})