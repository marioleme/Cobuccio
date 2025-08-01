import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '💰 Minha Carteira - Sistema de Carteira Financeira',
  description: 'Sistema completo de carteira financeira com depósitos, transferências e histórico de transações',
  keywords: ['carteira', 'financeira', 'depósito', 'transferência', 'typescript', 'nextjs'],
  authors: [{ name: 'Sistema de Carteira Financeira' }],
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR"  suppressHydrationWarning={true}>
      <body className={inter.className}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}