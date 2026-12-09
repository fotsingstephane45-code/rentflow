import { Analytics } from '@vercel/analytics/next'
import { RentFlowProvider } from '@/components/rentflow-mobile/state'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'RentFlow — Gestion des loyers',
  description: 'Suivez vos loyers, logements, paiements à confirmer et quittances sur téléphone, tablette ou ordinateur.',
  generator: 'RentFlow',
  icons: {
    icon: [
      {
        url: '/rentflow-icon-32.png',
        sizes: '32x32',
        type: 'image/png',
      },
      {
        url: '/rentflow-icon.svg',
        type: 'image/svg+xml',
        sizes: 'any',
      },
    ],
    apple: '/rentflow-apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f5f2eb',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr">
      <body className="antialiased">
        <RentFlowProvider>{children}</RentFlowProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
