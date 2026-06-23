/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  transpilePackages: ['intl-tel-input'],
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8069',
      },
      {
        protocol: 'http',
        hostname: 'web',
        port: '8069',
      },
    ],
  },
  async rewrites() {
    const apiUrl = process.env.ODOO_API_URL || 'http://localhost:4300';
    return [
      {
        source: '/api/v1/:path*',
        destination: `${apiUrl}/api/v1/:path*`,
      },
    ];
  },
}

module.exports = nextConfig
