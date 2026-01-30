import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Tripura Business Leads Generator',
  description: 'Generate comprehensive business leads database for Tripura, India',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
