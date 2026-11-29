import { generateLicenseKey } from "./keygen.ts";

export class SafeLicenseError extends Error {
  public refId: string;
  constructor(message: string, refId: string) {
    super(message);
    this.name = "SafeLicenseError";
    this.refId = refId;
  }
}

export interface IssueLicenseParams {
  supabase: any;
  userId: string;
  productId: string;
  orderId?: string | null;
  licenseType?: "single" | "unlimited";
}

export interface IssueLicenseResult {
  success: boolean;
  licenseKey: string;
  isExisting: boolean;
  licenseId?: string;
  error?: string;
  refId?: string;
}

/**
 * Shared license issuance service.
 * Handles both single & unlimited licenses, free claims idempotency,
 * and sets both `license_type` and legacy `type` to maintain schema compatibility.
 */
export async function issueLicense({
  supabase,
  userId,
  productId,
  orderId = null,
  licenseType = "single",
}: IssueLicenseParams): Promise<IssueLicenseResult> {
  const normType = licenseType === "unlimited" ? "unlimited" : "single";
  const maxActivations = normType === "unlimited" ? 9999 : 1;

  // 1. For free claims (orderId is null), check if active license already exists
  if (!orderId) {
    const { data: existingLicense, error: findErr } = await supabase
      .from("licenses")
      .select("id, license_key")
      .eq("user_id", userId)
      .eq("product_id", productId)
      .eq("status", "active")
      .maybeSingle();

    if (!findErr && existingLicense) {
      return {
        success: true,
        licenseKey: existingLicense.license_key,
        licenseId: existingLicense.id,
        isExisting: true,
      };
    }
  }

  // 2. Generate a unique cryptographic license key
  const licenseKey = generateLicenseKey();

  // 3. Insert license record setting both license_type and type
  const { data: newLicense, error: licErr } = await supabase
    .from("licenses")
    .insert({
      license_key: licenseKey,
      user_id: userId,
      product_id: productId,
      order_id: orderId,
      license_type: normType,
      type: normType, // Backwards-compatible legacy column
      status: "active",
      max_activations: maxActivations,
      activated_domains: [],
    })
    .select("id, license_key")
    .single();

  if (licErr) {
    const refId = `REF-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    console.error(`[LicenseService] Failed to insert license (Ref: ${refId}):`, licErr);
    throw new SafeLicenseError(
      `Unable to issue license at this time. Please contact support with reference ${refId}`,
      refId
    );
  }

  // 4. Increment downloads counter safely
  try {
    await supabase.rpc("increment_product_downloads", { p_id: productId });
  } catch (rpcErr) {
    console.warn(`[LicenseService] Failed to increment downloads for product ${productId}:`, rpcErr);
  }

  return {
    success: true,
    licenseKey: newLicense?.license_key || licenseKey,
    licenseId: newLicense?.id,
    isExisting: false,
  };
}
