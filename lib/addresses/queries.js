import { createClient } from "@/lib/supabase/server";
import {
  fromAddressRow,
  readAddressInput,
  toAddressRow,
  validateAddress,
} from "@/lib/addresses/validate";

const ADDRESS_COLUMNS =
  "id, customer_id, recipient_name, line1, line2, city, state_region, postal_code, country, is_default";

function validationFailure(errors) {
  return {
    ok: false,
    status: 400,
    code: "VALIDATION_ERROR",
    message: "Check the address fields and try again.",
    errors,
  };
}

function notFound() {
  return {
    ok: false,
    status: 404,
    code: "ADDRESS_NOT_FOUND",
    message: "This address is not available.",
  };
}

async function clearOtherDefaults(supabase, customerId, keepId) {
  let query = supabase
    .from("addresses")
    .update({ is_default: false })
    .eq("customer_id", customerId)
    .eq("is_default", true);

  if (keepId) {
    query = query.neq("id", keepId);
  }

  const { error } = await query;
  if (error) {
    throw error;
  }
}

export async function listCustomerAddresses(customerId) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("addresses")
    .select(ADDRESS_COLUMNS)
    .eq("customer_id", customerId)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return (data || []).map(fromAddressRow);
}

export async function getOwnedAddress(customerId, addressId) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("addresses")
    .select(ADDRESS_COLUMNS)
    .eq("id", addressId)
    .eq("customer_id", customerId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return fromAddressRow(data);
}

export async function createCustomerAddress(customerId, body) {
  const input = readAddressInput(body);
  const validation = validateAddress(input);
  if (!validation.ok) {
    return validationFailure(validation.errors);
  }

  const existing = await listCustomerAddresses(customerId);
  const makeDefault = input.isDefault || existing.length === 0;
  const supabase = await createClient();

  if (makeDefault) {
    await clearOtherDefaults(supabase, customerId);
  }

  const { data, error } = await supabase
    .from("addresses")
    .insert(toAddressRow(customerId, { ...input, isDefault: makeDefault }))
    .select(ADDRESS_COLUMNS)
    .single();

  if (error) {
    throw error;
  }

  return { ok: true, address: fromAddressRow(data) };
}

export async function updateCustomerAddress(customerId, addressId, body) {
  const current = await getOwnedAddress(customerId, addressId);
  if (!current) {
    return notFound();
  }

  const input = readAddressInput(body);
  const validation = validateAddress(input);
  if (!validation.ok) {
    return validationFailure(validation.errors);
  }

  const supabase = await createClient();
  const makeDefault = input.isDefault || current.isDefault;

  if (makeDefault) {
    await clearOtherDefaults(supabase, customerId, addressId);
  }

  const { data, error } = await supabase
    .from("addresses")
    .update(toAddressRow(customerId, { ...input, isDefault: makeDefault }))
    .eq("id", addressId)
    .eq("customer_id", customerId)
    .select(ADDRESS_COLUMNS)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    return notFound();
  }

  return { ok: true, address: fromAddressRow(data) };
}

export async function deleteCustomerAddress(customerId, addressId) {
  const current = await getOwnedAddress(customerId, addressId);
  if (!current) {
    return notFound();
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("addresses")
    .delete()
    .eq("id", addressId)
    .eq("customer_id", customerId);

  if (error) {
    throw error;
  }

  if (current.isDefault) {
    const remaining = await listCustomerAddresses(customerId);
    if (remaining[0]) {
      const { error: defaultError } = await supabase
        .from("addresses")
        .update({ is_default: true })
        .eq("id", remaining[0].id)
        .eq("customer_id", customerId);

      if (defaultError) {
        throw defaultError;
      }
    }
  }

  return { ok: true };
}

export async function chooseCustomerAddress(customerId, addressId) {
  const current = await getOwnedAddress(customerId, addressId);
  if (!current) {
    return notFound();
  }

  const supabase = await createClient();
  await clearOtherDefaults(supabase, customerId, addressId);

  const { data, error } = await supabase
    .from("addresses")
    .update({ is_default: true })
    .eq("id", addressId)
    .eq("customer_id", customerId)
    .select(ADDRESS_COLUMNS)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    return notFound();
  }

  return { ok: true, address: fromAddressRow(data) };
}
