import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createAdminClient, getAuthenticatedUser } from "../_shared/supabase.ts";
import { issueLicense, SafeLicenseError } from "../_shared/license-service.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return new Response(
        JSON.stringify({ error: "Authentication required to claim free items" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { product_id } = await req.json();
    if (!product_id) {
      return new Response(
        JSON.stringify({ error: "Product ID is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createAdminClient();

    // Verify product is published and free
    const { data: product, error: prodErr } = await supabase
      .from("products")
      .select("id, title, is_free, status")
      .eq("id", product_id)
      .single();

    if (prodErr || !product || product.status !== "published") {
      return new Response(
        JSON.stringify({ error: "Product not found or unavailable" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!product.is_free) {
      return new Response(
        JSON.stringify({ error: "This product is not free. Please checkout normally." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Issue free license via shared service (handles idempotency & legacy schema)
    const result = await issueLicense({
      supabase,
      userId: user.id,
      productId: product.id,
      orderId: null,
      licenseType: "single",
    });

    if (result.isExisting) {
      return new Response(
        JSON.stringify({
          success: true,
          message: "You already claimed this product! License key is in your dashboard.",
          license_key: result.licenseKey,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Free license claimed successfully!",
        license_key: result.licenseKey,
        product_id: product.id,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: any) {
    console.error("claim-free error:", error);
    const refId = error?.refId || `ERR-${Date.now().toString(36).toUpperCase()}`;
    const userMessage =
      error?.name === "SafeLicenseError"
        ? error.message
        : `Unable to claim license. Please try again or quote reference ${refId}`;

    return new Response(
      JSON.stringify({ error: userMessage, reference_id: refId }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
