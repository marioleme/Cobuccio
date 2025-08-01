'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { TransferData, User } from '@/types';
import dataService from '@/lib/dataService';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';

interface TransferFormProps {
  onSuccess: () => void;
}

const TransferForm: React.FC<TransferFormProps> = ({ onSuccess }) => {
  const { user, account, refreshAccount } = useAuth();
  const [formData, setFormData] = useState<TransferData>({
    recipientEmail: '',
    amount: 0,
    description: ''
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);

  useEffect(() => {
    if (user) {
      const users = dataService.getUsers().filter(u => u.id !== user.id);
      setAvailableUsers(users);
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'amount' ? parseFloat(value) || 0 : value
    }));
  };

  const validateTransfer = (): boolean => {
    if (!account) {
      setError('Conta não encontrada');
      return false;
    }

    if (isNaN(formData.amount) || formData.amount <= 0) {
      setError('Valor deve ser maior que zero');
      return false;
    }

    if (formData.amount > account.balance) {
      setError(`Saldo insuficiente. Seu saldo atual é ${formatCurrency(account.balance)}`);
      return false;
    }

    const recipient = dataService.findUserByEmail(formData.recipientEmail.trim());
    if (!recipient) {
      setError('Destinatário não encontrado. Verifique o email informado');
      return false;
    }

    if (recipient.id === user?.id) {
      setError('Não é possível transferir para si mesmo');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !account) return;

    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      if (!validateTransfer()) {
        return;
      }

      const recipient = dataService.findUserByEmail(formData.recipientEmail.trim())!;
      const description = formData.description.trim() || `Transferência para ${recipient.name}`;
      
      const result = dataService.transfer(user.id, recipient.id, formData.amount, description);

      if (result.success) {
        setSuccess(true);
        refreshAccount();
        setFormData({ recipientEmail: '', amount: 0, description: '' });
        
        setTimeout(() => {
          onSuccess();
        }, 2000);
      } else {
        throw new Error(result.error || 'Erro ao processar transferência');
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

  const getRecipientName = (): string => {
    if (formData.recipientEmail) {
      const recipient = dataService.findUserByEmail(formData.recipientEmail.trim());
      return recipient ? recipient.name : '';
    }
    return '';
  };

  return (
    <div className="max-w-md mx-auto">
      <Card title="💸 Fazer Transferência" subtitle="Transfira dinheiro para outro usuário">
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
          <p className="text-sm text-blue-800">
            <strong>Saldo disponível:</strong> {account ? formatCurrency(account.balance) : 'Carregando...'}
          </p>
        </div>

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
                  ✅ Transferência realizada com sucesso!
                </p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Input
              label="Email do Destinatário"
              id="recipientEmail"
              name="recipientEmail"
              type="email"
              required
              value={formData.recipientEmail}
              onChange={handleChange}
              placeholder="exemplo@email.com"
              list="users-list"
              helperText="Digite o email do usuário que receberá a transferência"
            />
            <datalist id="users-list">
              {availableUsers.map(user => (
                <option key={user.id} value={user.email}>
                  {user.name} - {user.email}
                </option>
              ))}
            </datalist>
            {getRecipientName() && (
              <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded text-sm text-green-700">
                ✅ Destinatário: <strong>{getRecipientName()}</strong>
              </div>
            )}
          </div>

          <Input
            label="Valor (R$)"
            id="amount"
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            max={account?.balance || 0}
            required
            value={formData.amount || ''}
            onChange={handleChange}
            placeholder="0,00"
            helperText={`Máximo: ${account ? formatCurrency(account.balance) : 'R$ 0,00'}`}
          />

          <Input
            label="Descrição (opcional)"
            id="description"
            name="description"
            type="text"
            value={formData.description}
            onChange={handleChange}
            placeholder="Ex: Pagamento, Presente, etc."
            helperText="Descrição opcional para identificar a transferência"
          />

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              <div className="flex">
                <div className="flex-shrink-0">
                  <span className="text-red-400 text-lg">⚠️</span>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            loading={loading}
            disabled={!account || account.balance <= 0 || formData.amount > (account?.balance || 0)}
          >
            Confirmar Transferência
          </Button>

          {account && account.balance <= 0 && (
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-md">
              <div className="flex">
                <div className="flex-shrink-0">
                  <span className="text-yellow-400 text-lg">⚠️</span>
                </div>
                <div className="ml-3">
                  <p className="text-sm">
                    Você não tem saldo suficiente para fazer uma transferência.
                    Faça um depósito primeiro.
                  </p>
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Lista de usuários disponíveis */}
        {availableUsers.length > 0 && (
          <div className="mt-8">
            <h4 className="text-sm font-medium text-gray-700 mb-3">
              👥 Usuários Disponíveis para Transferência:
            </h4>
            <div className="bg-gray-50 rounded-md p-4 max-h-40 overflow-y-auto">
              <div className="space-y-2">
                {availableUsers.map(user => (
                  <div 
                    key={user.id} 
                    className="text-sm text-gray-600 p-2 bg-white rounded border cursor-pointer hover:bg-blue-50 transition-colors"
                    onClick={() => setFormData(prev => ({ ...prev, recipientEmail: user.email }))}
                  >
                    <div className="font-medium text-gray-900">{user.name}</div>
                    <div className="text-xs text-gray-500">{user.email}</div>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              💡 Clique em um usuário para selecioná-lo automaticamente
            </p>
          </div>
        )}

        {availableUsers.length === 0 && (
          <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <span className="text-yellow-400 text-lg">⚠️</span>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-800">
                  <strong>Nenhum usuário disponível para transferência.</strong><br />
                  Cadastre mais usuários para poder fazer transferências.
                </p>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default TransferForm;