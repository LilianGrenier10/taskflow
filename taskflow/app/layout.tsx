import type { Metadata } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })

export const metadata: Metadata = {
  title: 'TaskFlow · Assistant de gestion de tâches',
  description: 'Gérez vos projets et tâches d\'équipe par conversation naturelle. Interface IA-first.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${jetbrains.variable}`}>
      <body className="font-sans bg-[#0a0a0a] text-white antialiased">
        {children}
      </body>
    </html>
  )
}
