import { Suspense } from "react";
import { redirect } from "next/navigation";
import BackNavigationGuard from "@/components/auth/BackNavigationGuard";
import AddressBook from "@/components/addresses/AddressBook";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { listCustomerAddresses } from "@/lib/addresses/queries";

export const metadata = {
  title: "Addresses | Vwon CTC E-commerce App",
};

async function AddressesContent() {
  const customerId = await getAuthenticatedCustomerId();
  if (!customerId) {
    redirect("/login");
  }

  let addresses = [];
  let loadError = "";

  try {
    addresses = await listCustomerAddresses(customerId);
  } catch {
    loadError = "Addresses could not be loaded.";
  }

  return (
    <>
      <BackNavigationGuard />
      <h1>Addresses</h1>
      {loadError ? (
        <p className="product-feedback is-error" role="alert">
          {loadError}
        </p>
      ) : (
        <AddressBook initialAddresses={addresses} />
      )}
    </>
  );
}

export default function AddressesPage() {
  return (
    <main id="main-content" className="page-main">
      <Suspense fallback={<p>Loading addresses...</p>}>
        <AddressesContent />
      </Suspense>
    </main>
  );
}
