'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Transaction } from '@/types';
import dataService from '@/lib/dataService';
import BalanceCard from './BalanceCard';
import DepositForm from './DepositForm';
import TransferForm from './TransferForm';
import TransactionHistory from './TransactionHistory';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';

type TabType = 'overview' | 'deposit' | 'transfer' | 'history';

const Dashboard: React.FC = () => {
  const { user, account, logout, refreshAccount } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    if (user) {
      const transactions = dataService.getTransactionsByUserId(user.id);
      setRecentTransactions(
        transactions
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5)
      );
    }
  }, [user, activeTab]);

  const handleTabChange = (tab: TabType): void => {
    setActiveTab(tab);
    refreshAccount();
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const tabs = [
    { id: 'overview', label: 'Visão Geral', icon: '🏠' },
    { id: 'deposit', label: 'Depósito', icon: '💰' },
    { id: 'transfer', label: 'Transferência', icon: '💸' },
    { id: 'history', label: 'Histórico', icon: '📋' }
  ] as const;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-3xl font-bold text-gray-900">
                💰 Minha Carteira
              </h1>
              <span className="ml-3 text-sm text-gray-500">
                Sistema de Carteira Financeira
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-500">Bem-vindo,</p>
                <p className="text-lg font-semibold text-gray-900">{user?.name}</p>
              </div>
              <Button
                onClick={logout}
                variant="danger"
                size="sm"
              >
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Saldo Card */}
        <BalanceCard account={account} />

        {/* Navigation Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors duration-200 flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Transactions */}
              <Card title="📊 Transações Recentes">
                {recentTransactions.length > 0 ? (
                  <div className="space-y-3">
                    {recentTransactions.map((transaction) => {
                      const isPositive = transaction.type === 'deposit' || 
                                       (transaction.type === 'transfer' && transaction.toUserId === user?.id);
                      const amount = `${isPositive ? '+' : '-'}${formatCurrency(transaction.amount)}`;
                      const color = isPositive ? 'text-green-600' : 'text-red-600';
                      
                      return (
                        <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                          <div className="flex items-center space-x-3">
                            <span className="text-lg">{transaction.type === 'deposit' ? '💰' : '💸'}</span>
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {transaction.description}
                              </p>
                              <p className="text-xs text-gray-500">
                                {formatDate(transaction.createdAt)}
                              </p>
                              {transaction.reversed && (
                                <p className="text-xs text-red-500">❌ Revertida</p>
                              )}
                            </div>
                          </div>
                          <div className={`text-sm font-medium ${transaction.reversed ? 'text-gray-500 line-through' : color}`}>
                            {amount}
                          </div>
                        </div>
                      );
                    })}
                    <div className="text-center pt-3">
                      <button
                        onClick={() => setActiveTab('history')}
                        className="text-sm text-blue-600 hover:text-blue-500 transition-colors"
                      >
                        Ver todo o histórico →
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-2">📊</div>
                    <p className="text-gray-500">
                      Nenhuma transação encontrada
                    </p>
                    <p className="text-sm text-gray-400 mt-1">
                      Faça seu primeiro depósito para começar!
                    </p>
                  </div>
                )}
              </Card>

              {/* Quick Actions */}
              <Card title="🚀 Ações Rápidas">
                <div className="space-y-3">
                  <Button
                    onClick={() => setActiveTab('deposit')}
                    variant="success"
                    className="w-full flex items-center justify-center"
                    size="lg"
                  >
                    <span className="mr-2">💰</span>
                    Fazer Depósito
                  </Button>
                  
                  <Button
                    onClick={() => setActiveTab('transfer')}
                    variant="primary"
                    className="w-full flex items-center justify-center"
                    size="lg"
                    disabled={!account || account.balance <= 0}
                  >
                    <span className="mr-2">💸</span>
                    Fazer Transferência
                  </Button>
                  
                  <Button
                    onClick={() => setActiveTab('history')}
                    variant="secondary"
                    className="w-full flex items-center justify-center"
                    size="lg"
                  >
                    <span className="mr-2">📋</span>
                    Ver Histórico
                  </Button>
                  
                  {account && account.balance <= 0 && (
                    <div className="text-xs text-gray-500 text-center mt-2">
                      💡 Faça um depósito para habilitar transferências
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'deposit' && (
            <DepositForm onSuccess={() => handleTabChange('overview')} />
          )}

          {activeTab === 'transfer' && (
            <TransferForm onSuccess={() => handleTabChange('overview')} />
          )}

          {activeTab === 'history' && (
            <TransactionHistory />
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;