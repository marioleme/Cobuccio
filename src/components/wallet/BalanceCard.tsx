'use client';

import React from 'react';
import { Account } from '@/types';
import Card from '@/components/ui/Card';

interface BalanceCardProps {
  account: Account | null;
}

const BalanceCard: React.FC<BalanceCardProps> = ({ account }) => {
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  const getBalanceColor = (): string => {
    if (!account) return 'text-gray-600';
    if (account.balance > 0) return 'text-green-600';
    if (account.balance < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getBalanceIcon = (): string => {
    if (!account) return '💰';
    if (account.balance > 0) return '💚';
    if (account.balance < 0) return '💸';
    return '💰';
  };

  return (
    <Card className="mb-8">
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-2xl">{getBalanceIcon()}</span>
          </div>
        </div>
        <div className="ml-5 w-0 flex-1">
          <dl>
            <dt className="text-sm font-medium text-gray-500 truncate">
              Saldo atual
            </dt>
            <dd className={`text-3xl font-bold ${getBalanceColor()}`}>
              {account ? formatCurrency(account.balance) : 'Carregando...'}
            </dd>
            {account && account.balance < 0 && (
              <dd className="text-sm text-red-500 mt-1">
                ⚠️ Saldo negativo
              </dd>
            )}
          </dl>
        </div>
      </div>
    </Card>
  );
};

export default BalanceCard;