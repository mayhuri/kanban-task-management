import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { Navbar } from "@/components/ui/Navbar";
import { ClientLayout } from "@/components/ClientLayout";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kanban - Task Management",
  description: "A modern task management application with boards and tasks",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#20212C] text-white`}
      >
        <AppProvider>
          <ClientLayout>
            <div className="min-h-screen flex flex-col">
              <Navbar />
              <div className="flex-1 flex">
                {children}
              </div>
            </div>
          </ClientLayout>
        </AppProvider>
      </body>
    </html>
  );
}
