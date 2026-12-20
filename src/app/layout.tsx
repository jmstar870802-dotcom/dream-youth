import { Outfit } from 'next/font/google';
import './globals.css';
import "flatpickr/dist/flatpickr.css";
import { SidebarProvider } from '@/context/SidebarContext';
import { ThemeProvider } from '@/context/ThemeContext';
import AuthContext from '@/context/AuthContext';

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

const outfit = Outfit({
  subsets: ["latin"],
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {


  return (
    <html lang="en">
      
        <body className={`${outfit.className} dark:bg-gray-900` }>
          <AuthContext>
            <ThemeProvider>
              <SidebarProvider>{children}</SidebarProvider>
            </ThemeProvider>
            </AuthContext>
        </body>
    
    </html>
  );
}
