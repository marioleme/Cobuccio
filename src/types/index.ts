// Tipos e interfaces para a aplicação de carteira financeira

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  createdAt: string;
}

export interface Account {
  id: string;
  userId: string;
  balance: number;
  createdAt: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  fromUserId: string;
  toUserId?: string;
  description: string;
  createdAt: string;
  status: TransactionStatus;
  reversed: boolean;
  reversedAt?: string;
  originalTransactionId?: string;
  balanceAfter?: number;
}

export type TransactionType = 
  | 'deposit' 
  | 'transfer' 
  | 'withdrawal' 
  | 'reverse_transfer' 
  | 'reverse_deposit';

export type TransactionStatus = 'completed' | 'pending' | 'failed';

export interface UserCreateData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface DepositData {
  amount: number;
  description: string;
}

export interface TransferData {
  recipientEmail: string;
  amount: number;
  description: string;
}

export interface AuthContextType {
  user: User | null;
  account: Account | null;
  loading: boolean;
  login: (data: LoginData) => Promise<{ success: boolean; error?: string }>;
  register: (data: UserCreateData) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  refreshAccount: () => void;
}

export interface DataServiceResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface TransferResult {
  success: boolean;
  transaction?: Transaction;
  error?: string;
}