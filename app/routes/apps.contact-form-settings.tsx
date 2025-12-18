import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

// CORS headers for development
const corsHeaders = {
  "Access-Control-Allow-Origin": "*", // Allow all origins in development
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

// Handle OPTIONS request for CORS preflight
export const loader = async ({ request }: LoaderFunctionArgs) => {
  // Handle OPTIONS request for CORS preflight
  if (request.method === "OPTIONS") {
    return new Response(null, {
      headers: corsHeaders,
    });
  }

  try {
    const url = new URL(request.url);
    const shop = url.searchParams.get("shop");

    if (!shop) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Shop parameter is required",
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            ...corsHeaders,
          },
        }
      );
    }

    // For development/testing, allow any shop
    // In production, you should validate the shop domain
    const settings = await prisma.appSettings.findUnique({
      where: { shop },
    });

    // Return default settings if none exist
    const defaultSettings = {
      headingText: "Contact Us",
      headingType: "h2",
      headingColor: "#000000",
      headingFontFamily: "Arial",
      nameFontFamily: "Arial",
      nameFontColor: "#333333",
      nameFontSize: "16",
      emailFontFamily: "Arial",
      emailFontColor: "#333333",
      emailFontSize: "16",
      submitText: "Send Message",
      submitBgColor: "#007bff",
      submitFontSize: "16",
      submitFontFamily: "Arial",
      submitFontColor: "#ffffff",
      showMessage: true,
      formMaxWidth: "500",
      formPadding: "20px",
      formMargin: "0 auto",
    };

    return new Response(
      JSON.stringify({
        success: true,
        data: settings || defaultSettings,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error) {
    console.error("Error loading settings:", error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: "Failed to load settings",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  }
};

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method === "OPTIONS") {
    return new Response(null, {
      headers: corsHeaders,
    });
  }

  try {
    const formData = await request.formData();
    const shop = formData.get("shop") as string;
    
    if (!shop) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Shop parameter is required",
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            ...corsHeaders,
          },
        }
      );
    }

    const settings = {
      headingText: formData.get("headingText") as string || "Contact Us",
      headingType: formData.get("headingType") as string || "h2",
      headingColor: formData.get("headingColor") as string || "#000000",
      headingFontFamily: formData.get("headingFontFamily") as string || "Arial",
      nameFontFamily: formData.get("nameFontFamily") as string || "Arial",
      nameFontColor: formData.get("nameFontColor") as string || "#333333",
      nameFontSize: formData.get("nameFontSize") as string || "16",
      emailFontFamily: formData.get("emailFontFamily") as string || "Arial",
      emailFontColor: formData.get("emailFontColor") as string || "#333333",
      emailFontSize: formData.get("emailFontSize") as string || "16",
      submitText: formData.get("submitText") as string || "Send Message",
      submitBgColor: formData.get("submitBgColor") as string || "#007bff",
      submitFontSize: formData.get("submitFontSize") as string || "16",
      submitFontFamily: formData.get("submitFontFamily") as string || "Arial",
      submitFontColor: formData.get("submitFontColor") as string || "#ffffff",
      showMessage: formData.get("showMessage") === "true",
      formMaxWidth: formData.get("formMaxWidth") as string || "500",
      formPadding: formData.get("formPadding") as string || "20px",
      formMargin: formData.get("formMargin") as string || "0 auto",
    };

    await prisma.appSettings.upsert({
      where: { shop },
      update: settings,
      create: {
        shop,
        ...settings,
      },
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: "Settings saved successfully",
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error) {
    console.error("Error saving settings:", error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: "Failed to save settings",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  }
};