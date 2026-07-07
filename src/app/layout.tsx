import { Providers } from "@/components/Providers";
import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Mugme Sheet - Personal Life Management",
  description: "Securely manage personal info, money, and schedules.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full bg-slate-50 text-slate-900 antialiased" suppressHydrationWarning>
      <body className={`${inter.className} h-full flex flex-col`}>
        <Providers>{children}</Providers>
        <Toaster 
          position="top-right" 
          toastOptions={{ 
            duration: 4000, 
            style: { 
              background: 'rgba(15, 23, 42, 0.85)',
              color: '#fff', 
              borderRadius: '12px',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderLeft: '4px solid #10b981',
              boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.3)',
              padding: '12px 24px',
              fontSize: '14px',
              fontWeight: '500',
              letterSpacing: '0.3px'
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#ffffff',
              },
            },
            error: {
              style: {
                borderLeft: '4px solid #ef4444',
              },
              iconTheme: {
                primary: '#ef4444',
                secondary: '#ffffff',
              },
            }
          }} 
        />
      </body>
    </html>
  );
}
