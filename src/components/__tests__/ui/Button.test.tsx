import { render, screen, fireEvent } from '@testing-library/react'
import Button from '@/components/ui/Button'

describe('Button Component - Testes Unitários', () => {
  test('deve renderizar botão com texto', () => {
    render(<Button>Clique Aqui</Button>)
    
    const button = screen.getByRole('button', { name: 'Clique Aqui' })
    expect(button).toBeInTheDocument()
  })

  test('deve aplicar variante primary por padrão', () => {
    render(<Button>Botão Primary</Button>)
    
    const button = screen.getByRole('button')
    expect(button).toHaveClass('bg-blue-600')
  })

  test('deve aplicar variante success', () => {
    render(<Button variant="success">Botão Sucesso</Button>)
    
    const button = screen.getByRole('button')
    expect(button).toHaveClass('bg-green-600')
  })

  test('deve aplicar variante danger', () => {
    render(<Button variant="danger">Botão Perigo</Button>)
    
    const button = screen.getByRole('button')
    expect(button).toHaveClass('bg-red-600')
  })

  test('deve aplicar tamanho medium por padrão', () => {
    render(<Button>Botão Médio</Button>)
    
    const button = screen.getByRole('button')
    expect(button).toHaveClass('px-4', 'py-2')
  })

  test('deve aplicar tamanho large', () => {
    render(<Button size="lg">Botão Grande</Button>)
    
    const button = screen.getByRole('button')
    expect(button).toHaveClass('px-6', 'py-3')
  })

  test('deve estar desabilitado quando disabled', () => {
    render(<Button disabled>Botão Desabilitado</Button>)
    
    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
    expect(button).toHaveClass('opacity-50')
  })

  test('deve mostrar loading quando loading é true', () => {
    render(<Button loading>Carregando</Button>)
    
    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
    expect(screen.getByText('Carregando...')).toBeInTheDocument()
  })

  test('deve executar onClick quando clicado', () => {
    const handleClick = jest.fn()
    render(<Button onClick={handleClick}>Clique</Button>)
    
    const button = screen.getByRole('button')
    fireEvent.click(button)
    
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  test('não deve executar onClick quando desabilitado', () => {
    const handleClick = jest.fn()
    render(<Button onClick={handleClick} disabled>Desabilitado</Button>)
    
    const button = screen.getByRole('button')
    fireEvent.click(button)
    
    expect(handleClick).not.toHaveBeenCalled()
  })

  test('não deve executar onClick quando loading', () => {
    const handleClick = jest.fn()
    render(<Button onClick={handleClick} loading>Carregando</Button>)
    
    const button = screen.getByRole('button')
    fireEvent.click(button)
    
    expect(handleClick).not.toHaveBeenCalled()
  })

  test('deve aplicar className customizado', () => {
    render(<Button className="custom-class">Botão Custom</Button>)
    
    const button = screen.getByRole('button')
    expect(button).toHaveClass('custom-class')
  })
})