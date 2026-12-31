import { Suspense } from "react";
import "./globals.css";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import SkipLink from "@/components/layout/SkipLink";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { getSessionProfile } from "@/lib/auth/session";
import { getCustomerCart } from "@/lib/cart/get-cart";

export const metadata = {
  title: "Vwon CTC E-commerce App",
  description: "Practice website for Vwon CTC Students",
};

async function AuthenticatedHeader() {
  const session = await getSessionProfile();
  let cartItemCount = 0;

  if (session) {
    const customerId = await getAuthenticatedCustomerId();
    if (customerId) {
      try {
        const cart = await getCustomerCart(customerId);
        cartItemCount = cart.itemCount;
      } catch {
        cartItemCount = 0;
      }
    }
  }

  return <SiteHeader session={session} cartItemCount={cartItemCount} />;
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
