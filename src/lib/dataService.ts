// Serviço para gerenciar dados no localStorage com TypeScript
import { User, Account, Transaction, UserCreateData, TransactionType, DataServiceResult, TransferResult } from '@/types';

class DataService {
  constructor() {
    this.initializeData();
  }

  // Inicializa dados padrão se não existirem
  private initializeData(): void {
    if (typeof window === 'undefined') return; // Check for SSR
    
    if (!localStorage.getItem('walletUsers')) {
      localStorage.setItem('walletUsers', JSON.stringify([]));
    }
    if (!localStorage.getItem('walletTransactions')) {
      localStorage.setItem('walletTransactions', JSON.stringify([]));
    }
    if (!localStorage.getItem('walletAccounts')) {
      localStorage.setItem('walletAccounts', JSON.stringify([]));
    }
  }

  // Usuários
  getUsers(): User[] {
    if (typeof window === 'undefined') return [];
    return JSON.parse(localStorage.getItem('walletUsers') || '[]');
  }

  private saveUsers(users: User[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('walletUsers', JSON.stringify(users));
  }

  createUser(userData: UserCreateData): DataServiceResult<User> {
    try {
      const users = this.getUsers();
      const newUser: User = {
        id: Date.now().toString(),
        email: userData.email,
        password: userData.password,
        name: userData.name,
        createdAt: new Date().toISOString()
      };
      
      users.push(newUser);
      this.saveUsers(users);
      
      // Criar conta associada
      this.createAccount(newUser.id);
      
      return { success: true, data: newUser };
    } catch (error) {
      return { success: false, error: 'Erro ao criar usuário' };
    }
  }

  findUserByEmail(email: string): User | null {
    const users = this.getUsers();
    return users.find(user => user.email === email) || null;
  }

  // Contas
  getAccounts(): Account[] {
    if (typeof window === 'undefined') return [];
    return JSON.parse(localStorage.getItem('walletAccounts') || '[]');
  }

  private saveAccounts(accounts: Account[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('walletAccounts', JSON.stringify(accounts));
  }

  createAccount(userId: string): DataServiceResult<Account> {
    try {
      const accounts = this.getAccounts();
      const newAccount: Account = {
        id: Date.now().toString(),
        userId,
        balance: 0,
        createdAt: new Date().toISOString()
      };
      
      accounts.push(newAccount);
      this.saveAccounts(accounts);
      return { success: true, data: newAccount };
    } catch (error) {
      return { success: false, error: 'Erro ao criar conta' };
    }
  }

  getAccountByUserId(userId: string): Account | null {
    const accounts = this.getAccounts();
    return accounts.find(account => account.userId === userId) || null;
  }

  updateAccountBalance(accountId: string, newBalance: number): DataServiceResult<Account> {
    try {
      const accounts = this.getAccounts();
      const accountIndex = accounts.findIndex(account => account.id === accountId);
      
      if (accountIndex !== -1) {
        accounts[accountIndex].balance = newBalance;
        this.saveAccounts(accounts);
        return { success: true, data: accounts[accountIndex] };
      }
      
      return { success: false, error: 'Conta não encontrada' };
    } catch (error) {
      return { success: false, error: 'Erro ao atualizar saldo' };
    }
  }

  // Transações
  getTransactions(): Transaction[] {
    if (typeof window === 'undefined') return [];
    return JSON.parse(localStorage.getItem('walletTransactions') || '[]');
  }

  private saveTransactions(transactions: Transaction[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('walletTransactions', JSON.stringify(transactions));
  }

  createTransaction(transactionData: Omit<Transaction, 'id' | 'createdAt' | 'status' | 'reversed'>): DataServiceResult<Transaction> {
    try {
      const transactions = this.getTransactions();
      const newTransaction: Transaction = {
        id: Date.now().toString(),
        ...transactionData,
        createdAt: new Date().toISOString(),
        status: 'completed',
        reversed: false
      };
      
      transactions.push(newTransaction);
      this.saveTransactions(transactions);
      return { success: true, data: newTransaction };
    } catch (error) {
      return { success: false, error: 'Erro ao criar transação' };
    }
  }

  getTransactionsByUserId(userId: string): Transaction[] {
    const transactions = this.getTransactions();
    return transactions.filter(transaction => 
      transaction.fromUserId === userId || transaction.toUserId === userId
    );
  }

  reverseTransaction(transactionId: string): DataServiceResult<Transaction> {
    try {
      const transactions = this.getTransactions();
      const transactionIndex = transactions.findIndex(t => t.id === transactionId);
      
      if (transactionIndex === -1) {
        return { success: false, error: 'Transação não encontrada' };
      }
      
      const transaction = transactions[transactionIndex];
      if (transaction.reversed) {
        return { success: false, error: 'Transação já foi revertida' };
      }

      // Marcar como revertida
      transactions[transactionIndex].reversed = true;
      transactions[transactionIndex].reversedAt = new Date().toISOString();

      // Criar transação reversa
      const reverseType: TransactionType = transaction.type === 'deposit' ? 'withdrawal' : 
                                          transaction.type === 'transfer' ? 'reverse_transfer' : 'reverse_deposit';

      const reverseTransaction: Transaction = {
        id: Date.now().toString(),
        type: reverseType,
        amount: transaction.amount,
        fromUserId: transaction.toUserId || transaction.fromUserId,
        toUserId: transaction.fromUserId,
        description: `Reversão de ${transaction.description}`,
        originalTransactionId: transactionId,
        createdAt: new Date().toISOString(),
        status: 'completed',
        reversed: false
      };

      transactions.push(reverseTransaction);
      this.saveTransactions(transactions);

      // Atualizar saldos
      if (transaction.type === 'deposit') {
        const account = this.getAccountByUserId(transaction.fromUserId);
        if (account) {
          this.updateAccountBalance(account.id, account.balance - transaction.amount);
        }
      } else if (transaction.type === 'transfer') {
        const fromAccount = this.getAccountByUserId(transaction.fromUserId);
        const toAccount = this.getAccountByUserId(transaction.toUserId!);
        
        if (fromAccount) {
          this.updateAccountBalance(fromAccount.id, fromAccount.balance + transaction.amount);
        }
        if (toAccount) {
          this.updateAccountBalance(toAccount.id, toAccount.balance - transaction.amount);
        }
      }

      return { success: true, data: reverseTransaction };
    } catch (error) {
      return { success: false, error: 'Erro ao reverter transação' };
    }
  }

  // Operações financeiras
  deposit(userId: string, amount: number, description = 'Depósito'): DataServiceResult<Transaction> {
    try {
      const account = this.getAccountByUserId(userId);
      if (!account) {
        return { success: false, error: 'Conta não encontrada' };
      }

      // Se o saldo for negativo, adicionar ao valor depositado
      const currentBalance = account.balance;
      const newBalance = Math.max(0, currentBalance + amount);
      
      const updateResult = this.updateAccountBalance(account.id, newBalance);
      if (!updateResult.success) {
        return { success: false, error: updateResult.error };
      }

      return this.createTransaction({
        type: 'deposit',
        amount,
        fromUserId: userId,
        description,
        balanceAfter: newBalance
      });
    } catch (error) {
      return { success: false, error: 'Erro ao processar depósito' };
    }
  }

  transfer(fromUserId: string, toUserId: string, amount: number, description = 'Transferência'): TransferResult {
    try {
      const fromAccount = this.getAccountByUserId(fromUserId);
      const toAccount = this.getAccountByUserId(toUserId);

      if (!fromAccount || !toAccount) {
        return { success: false, error: 'Conta não encontrada' };
      }
      
      if (fromAccount.balance < amount) {
        return { success: false, error: 'Saldo insuficiente' };
      }

      // Atualizar saldos
      const fromUpdateResult = this.updateAccountBalance(fromAccount.id, fromAccount.balance - amount);
      const toUpdateResult = this.updateAccountBalance(toAccount.id, toAccount.balance + amount);

      if (!fromUpdateResult.success || !toUpdateResult.success) {
        return { success: false, error: 'Erro ao atualizar saldos' };
      }

      const transactionResult = this.createTransaction({
        type: 'transfer',
        amount,
        fromUserId,
        toUserId,
        description,
        balanceAfter: fromAccount.balance - amount
      });

      if (transactionResult.success) {
        return { success: true, transaction: transactionResult.data };
      }

      return { success: false, error: transactionResult.error };
    } catch (error) {
      return { success: false, error: 'Erro ao processar transferência' };
    }
  }
}

export default new DataService();