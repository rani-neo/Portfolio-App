import { Toaster } from "@/components/ui/sonner";
import "./globals.css";
import AuthSessionProvider from "@/components/auth-session-provider";

export const metadata = { title: "PortfolioApp", description: "Build and share your professional portfolio." };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthSessionProvider>{children}<Toaster /></AuthSessionProvider>
      </body>
    </html>
  );
}