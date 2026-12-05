import type { ReactNode } from 'react';
import './globals.css';

export const metadata = {
  title: 'Cáliber IA',
  description: 'Chat de análise de documentos e diagnóstico de gestão da Cáliber.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
