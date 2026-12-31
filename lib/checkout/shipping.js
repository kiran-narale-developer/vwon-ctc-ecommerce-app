import { createClient } from "@/lib/supabase/server";
import { getOwnedAddress } from "@/lib/addresses/queries";
import {
  fromAddressRow,
  readAddressInput,
  validateAddress,
} from "@/lib/addresses/validate";

function fromShippingRow(row) {
  if (!row) {
    return null;
  }

  return {
    addressId: row.address_id,
    ...fromAddressRow({
      id: row.address_id,
      recipient_name: row.recipient_name,
      line1: row.line1,
      line2: row.line2,
      city: row.city,
      state_region: row.state_region,
      postal_code: row.postal_code,
      country: row.country,
      is_default: false,
    }),
  };
}

export async function getCheckoutShipping(customerId) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("checkout_shipping")
    .select(
      "customer_id, address_id, recipient_name, line1, line2, city, state_region, postal_code, country",
    )
    .eq("customer_id", customerId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return fromShippingRow(data);
}

export async function saveCheckoutShipping(customerId, body) {
  let addressId = typeof body?.addressId === "string" ? body.addressId : "";
  let input;

  if (addressId) {
    const owned = await getOwnedAddress(customerId, addressId);
    if (!owned) {
      return {
        ok: false,
        status: 404,
        code: "ADDRESS_NOT_FOUND",
        message: "This address is not available.",
      };
    }

    input = {
      recipientName: owned.recipientName,
      line1: owned.line1,
      line2: owned.line2,
      city: owned.city,
      stateRegion: owned.stateRegion,
      postalCode: owned.postalCode,
      country: owned.country,
    };
  } else {
    addressId = null;
    input = readAddressInput(body);
    const validation = validateAddress(input);
    if (!validation.ok) {
      return {
        ok: false,
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Check the shipping fields and try again.",
        errors: validation.errors,
      };
    }
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("checkout_shipping")
    .upsert(
      {
        customer_id: customerId,
        address_id: addressId,
        recipient_name: input.recipientName,
        line1: input.line1,
        line2: input.line2 || null,
        city: input.city,
        state_region: input.stateRegion,
        postal_code: input.postalCode,
        country: input.country,
      },
      { onConflict: "customer_id" },
    )
    .select(
      "customer_id, address_id, recipient_name, line1, line2, city, state_region, postal_code, country",
    )
    .single();

  if (error) {
    throw error;
  }

  return { ok: true, shipping: fromShippingRow(data) };
}
