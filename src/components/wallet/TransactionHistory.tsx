'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Transaction, User } from '@/types';
import dataService from '@/lib/dataService';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';

const TransactionHistory: React.FC = () => {
  const { user, refreshAccount } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<Record<string, User>>({});
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    loadTransactions();
    loadUsers();
  }, [user]);

  const loadTransactions = (): void => {
    if (user) {
      const userTransactions = dataService.getTransactionsByUserId(user.id);
      setTransactions(
        userTransactions.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
      );
    }
  };

  const loadUsers = (): void => {
    const allUsers = dataService.getUsers();
    const userMap: Record<string, User> = {};
    allUsers.forEach(u => {
      userMap[u.id] = u;
    });
    setUsers(userMap);
  };

  const handleReverseTransaction = async (transactionId: string): Promise<void> => {
    if (!window.confirm('Tem certeza que deseja reverter esta transação?')) {
      return;
    }

    setLoading(true);
    try {
      const result = dataService.reverseTransaction(transactionId);
      if (result.success) {
        loadTransactions();
        refreshAccount();
        alert('✅ Transação revertida com sucesso!');
      } else {
        alert(`❌ ${result.error || 'Erro ao reverter transação'}`);
      }
    } catch (error) {
      alert('❌ Erro ao reverter transação');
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

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  const getTransactionTypeIcon = (type: string): string => {
    const icons: Record<string, string> = {
      deposit: '💰',
      transfer: '💸',
      withdrawal: '💳',
      reverse_transfer: '🔄',
      reverse_deposit: '🔄'
    };
    return icons[type] || '📝';
  };

  const getTransactionTypeText = (transaction: Transaction): string => {
    if (transaction.reversed) {
      return '❌ REVERTIDA';
    }
    
    const types: Record<string, string> = {
      deposit: 'Depósito',
      transfer: transaction.fromUserId === user?.id ? 'Transferência enviada' : 'Transferência recebida',
      withdrawal: 'Saque',
      reverse_transfer: 'Reversão de transferência',
      reverse_deposit: 'Reversão de depósito'
    };
    
    return types[transaction.type] || transaction.type;
  };

  const getAmountColor = (transaction: Transaction): string => {
    if (transaction.reversed) {
      return 'text-gray-500 line-through';
    }
    
    if (transaction.type === 'deposit' || 
        (transaction.type === 'transfer' && transaction.toUserId === user?.id) ||
        (transaction.type === 'reverse_transfer' && transaction.toUserId === user?.id)) {
      return 'text-green-600';
    }
    return 'text-red-600';
  };

  const getAmountPrefix = (transaction: Transaction): string => {
    if (transaction.type === 'deposit' || 
        (transaction.type === 'transfer' && transaction.toUserId === user?.id) ||
        (transaction.type === 'reverse_transfer' && transaction.toUserId === user?.id)) {
      return '+';
    }
    return '-';
  };

  const canReverse = (transaction: Transaction): boolean => {
    return !transaction.reversed && 
           !transaction.originalTransactionId && 
           (transaction.type === 'deposit' || transaction.type === 'transfer') &&
           (Date.now() - new Date(transaction.createdAt).getTime()) < 24 * 60 * 60 * 1000; // 24 horas
  };

  const getOtherUserName = (transaction: Transaction): string => {
    const otherUserId = transaction.fromUserId === user?.id ? transaction.toUserId : transaction.fromUserId;
    return otherUserId && users[otherUserId]?.name || 'Usuário desconhecido';
  };

  const filteredTransactions = transactions.filter(transaction => {
    if (filter === 'all') return true;
    if (filter === 'deposits') return transaction.type === 'deposit';
    if (filter === 'transfers') return transaction.type === 'transfer';
    if (filter === 'reversed') return transaction.reversed;
    return true;
  });

  return (
    <Card title="📋 Histórico de Transações" subtitle="Visualize e gerencie suas transações">
      <div className="flex items-center justify-between mb-6">
        <div className="flex space-x-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">Todas</option>
            <option value="deposits">Depósitos</option>
            <option value="transfers">Transferências</option>
            <option value="reversed">Revertidas</option>
          </select>
        </div>
        <Button
          onClick={loadTransactions}
          variant="secondary"
          size="sm"
        >
          🔄 Atualizar
        </Button>
      </div>

      {filteredTransactions.length > 0 ? (
        <div className="space-y-4">
          {filteredTransactions.map((transaction) => (
            <div
              key={transaction.id}
              className={`p-4 border rounded-lg transition-all ${
                transaction.reversed ? 'bg-gray-50 border-gray-300' : 'bg-white border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">
                    {getTransactionTypeIcon(transaction.type)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {getTransactionTypeText(transaction)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {transaction.description}
                    </p>
                    {transaction.type === 'transfer' && user && (
                      <p className="text-xs text-gray-500">
                        {transaction.fromUserId === user.id 
                          ? `Para: ${getOtherUserName(transaction)}`
                          : `De: ${getOtherUserName(transaction)}`
                        }
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      📅 {formatDate(transaction.createdAt)}
                    </p>
                    {transaction.reversed && transaction.reversedAt && (
                      <p className="text-xs text-red-500">
                        🔄 Revertida em: {formatDate(transaction.reversedAt)}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className={`text-lg font-semibold ${getAmountColor(transaction)}`}>
                    {getAmountPrefix(transaction)}{formatCurrency(transaction.amount)}
                  </div>
                  
                  {canReverse(transaction) && (
                    <Button
                      onClick={() => handleReverseTransaction(transaction.id)}
                      disabled={loading}
                      variant="danger"
                      size="sm"
                      title="Reverter transação (disponível por 24h)"
                    >
                      🔄 Reverter
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {filter === 'all' 
              ? 'Nenhuma transação encontrada' 
              : `Nenhuma transação do tipo "${filter === 'deposits' ? 'Depósitos' : filter === 'transfers' ? 'Transferências' : 'Revertidas'}" encontrada`
            }
          </h3>
          <p className="text-gray-500">
            {filter === 'all' && 'Faça seu primeiro depósito ou transferência para ver o histórico aqui.'}
          </p>
        </div>
      )}

      {/* Informações sobre reversão */}
      {filteredTransactions.some(t => canReverse(t)) && (
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-blue-400 text-lg">💡</span>
            </div>
            <div className="ml-3">
              <p className="text-sm text-blue-800">
                <strong>Reversão de Transações:</strong><br />
                Você pode reverter depósitos e transferências em até 24 horas após sua realização.
              </p>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

export default TransactionHistory;