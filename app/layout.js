import { Suspense } from "react";
import "./globals.css";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import SkipLink from "@/components/layout/SkipLink";
import { getSessionProfile } from "@/lib/auth/session";

export const metadata = {
  title: "Vwon CTC E-commerce App",
  description: "Practice website for Vwon CTC Students",
};

async function AuthenticatedHeader() {
  const session = await getSessionProfile();
  return <SiteHeader session={session} />;
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SkipLink />
        <Suspense fallback={<SiteHeader session={null} />}>
          <AuthenticatedHeader />
        </Suspense>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
