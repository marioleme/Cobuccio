/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configurações do Next.js para a aplicação de carteira financeira
  experimental: {
    // Server Actions estão habilitadas por padrão no Next.js 14+
  },
  
  // Configurações de TypeScript
  typescript: {
    // Não falhar build por erros de TypeScript em desenvolvimento
    ignoreBuildErrors: false,
  },
  
  // Configurações de ESLint
  eslint: {
    // Não falhar build por erros de ESLint em desenvolvimento
    ignoreDuringBuilds: false,
  },
  
  // Configurações de imagens (caso necessário no futuro)
  images: {
    domains: [],
  },
  
  // Configurações de headers de segurança
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ];
  },
  
  // Configurações de redirecionamentos
  async redirects() {
    return [
      {
        source: '/login',
        destination: '/auth',
        permanent: true,
      },
      {
        source: '/register',
        destination: '/auth',
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;