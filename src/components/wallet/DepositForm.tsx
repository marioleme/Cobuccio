'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { DepositData } from '@/types';
import dataService from '@/lib/dataService';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';

interface DepositFormProps {
  onSuccess: () => void;
}

const DepositForm: React.FC<DepositFormProps> = ({ onSuccess }) => {
  const { user, account, refreshAccount } = useAuth();
  const [formData, setFormData] = useState<DepositData>({
    amount: 0,
    description: ''
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'amount' ? parseFloat(value) || 0 : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      if (isNaN(formData.amount) || formData.amount <= 0) {
        throw new Error('Valor deve ser maior que zero');
      }

      const description = formData.description.trim() || 'Depósito';
      const result = dataService.deposit(user.id, formData.amount, description);

      if (result.success) {
        setSuccess(true);
        refreshAccount();
        setFormData({ amount: 0, description: '' });
        
        setTimeout(() => {
          onSuccess();
        }, 2000);
      } else {
        throw new Error(result.error || 'Erro ao processar depósito');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  return (
    <div className="max-w-md mx-auto">
      <Card title="💰 Fazer Depósito" subtitle="Adicione saldo à sua carteira">
        {account && account.balance < 0 && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <span className="text-yellow-400 text-lg">⚠️</span>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-800">
                  <strong>Atenção:</strong> Seu saldo está negativo ({formatCurrency(account.balance)}). 
                  O depósito será ajustado automaticamente conforme a regra de negócio.
                </p>
              </div>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-green-800">
                  ✅ Depósito realizado com sucesso!
                </p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Valor (R$)"
            id="amount"
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            required
            value={formData.amount || ''}
            onChange={handleChange}
            placeholder="0,00"
            error={error && error.includes('valor') ? error : undefined}
          />

          <Input
            label="Descrição (opcional)"
            id="description"
            name="description"
            type="text"
            value={formData.description}
            onChange={handleChange}
            placeholder="Ex: Salário, Freelance, etc."
            helperText="Descrição opcional para identificar o depósito"
          />

          {error && !error.includes('valor') && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="success"
            className="w-full"
            loading={loading}
          >
            Confirmar Depósito
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default DepositForm;