/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['tw-animate-css'],
  outputFileTracingRootExternal: 'C:/Users/nihal/OneDrive/Desktop/Socrates',
  experimental: {
    turbopack: {
      root: 'C:/Users/nihal/OneDrive/Desktop/Socrates'
    }
  }
};

export default nextConfig;
