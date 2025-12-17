// C:\Niharika\update-theme-extension-from-app\app\routes\app.api.db-settings.ts
import type { LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

/**
 * API endpoint to fetch settings from database
 * Accessible from theme extension via AJAX
 */
export const loader = async ({ request }: LoaderFunctionArgs) => {
  // Admin authentication for API access
  const { session } = await authenticate.admin(request);
  
  if (!session?.shop) {
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: "Unauthorized: No shop found in session" 
      }),
      {
        status: 401,
        headers: { 
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      }
    );
  }

  const shopDomain = session.shop;

  try {
    // Fetch settings from AppSettings table
    const settings = await prisma.appSettings.findUnique({
      where: { shop: shopDomain },
    });

    // If no settings found, return defaults
    if (!settings) {
      return new Response(
        JSON.stringify({
          success: true,
          message: "Using default settings",
          settings: {
            headingType: "h2",
            headingColor: "#000000",
            headingFontFamily: "Arial",
            nameFontFamily: "Arial",
            nameFontColor: "#000000",
            nameFontSize: "14",
            emailFontFamily: "Arial",
            emailFontColor: "#000000",
            emailFontSize: "14",
            submitBgColor: "#000000",
            submitFontSize: "16",
            submitFontFamily: "Arial",
            submitFontColor: "#ffffff"
          },
          shop: shopDomain,
          timestamp: new Date().toISOString()
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "no-cache, no-store, must-revalidate"
          },
        }
      );
    }

    // Return actual settings from database
    return new Response(
      JSON.stringify({
        success: true,
        message: "Settings fetched successfully",
        settings: {
          id: settings.id,
          shop: settings.shop,
          headingType: settings.headingType,
          headingColor: settings.headingColor,
          headingFontFamily: settings.headingFontFamily,
          nameFontFamily: settings.nameFontFamily,
          nameFontColor: settings.nameFontColor,
          nameFontSize: settings.nameFontSize,
          emailFontFamily: settings.emailFontFamily,
          emailFontColor: settings.emailFontColor,
          emailFontSize: settings.emailFontSize,
          submitBgColor: settings.submitBgColor,
          submitFontSize: settings.submitFontSize,
          submitFontFamily: settings.submitFontFamily,
          submitFontColor: settings.submitFontColor,
          createdAt: settings.createdAt.toISOString(),
          updatedAt: settings.updatedAt.toISOString()
        },
        timestamp: new Date().toISOString()
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "no-cache, no-store, must-revalidate"
        },
      }
    );
  } catch (error) {
    console.error("Error fetching settings from database:", error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: "Failed to fetch settings from database",
        details: error instanceof Error ? error.message : "Unknown error",
        settings: null
      }),
      {
        status: 500,
        headers: { 
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        },
      }
    );
  }
};

/**
 * Optional: POST endpoint to update settings if needed
 */
export const action = async ({ request }: LoaderFunctionArgs) => {
  if (request.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405 }
    );
  }

  const { session } = await authenticate.admin(request);
  
  if (!session?.shop) {
    return new Response(
      JSON.stringify({ error: "Unauthorized" }),
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const shopDomain = session.shop;

    const updatedSettings = await prisma.appSettings.upsert({
      where: { shop: shopDomain },
      update: {
        headingType: body.headingType || "h2",
        headingColor: body.headingColor || "#000000",
        headingFontFamily: body.headingFontFamily || "Arial",
        nameFontFamily: body.nameFontFamily || "Arial",
        nameFontColor: body.nameFontColor || "#000000",
        nameFontSize: body.nameFontSize || "14",
        emailFontFamily: body.emailFontFamily || "Arial",
        emailFontColor: body.emailFontColor || "#000000",
        emailFontSize: body.emailFontSize || "14",
        submitBgColor: body.submitBgColor || "#000000",
        submitFontSize: body.submitFontSize || "16",
        submitFontFamily: body.submitFontFamily || "Arial",
        submitFontColor: body.submitFontColor || "#ffffff",
      },
      create: {
        shop: shopDomain,
        headingType: body.headingType || "h2",
        headingColor: body.headingColor || "#000000",
        headingFontFamily: body.headingFontFamily || "Arial",
        nameFontFamily: body.nameFontFamily || "Arial",
        nameFontColor: body.nameFontColor || "#000000",
        nameFontSize: body.nameFontSize || "14",
        emailFontFamily: body.emailFontFamily || "Arial",
        emailFontColor: body.emailFontColor || "#000000",
        emailFontSize: body.emailFontSize || "14",
        submitBgColor: body.submitBgColor || "#000000",
        submitFontSize: body.submitFontSize || "16",
        submitFontFamily: body.submitFontFamily || "Arial",
        submitFontColor: body.submitFontColor || "#ffffff",
      },
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: "Settings updated successfully",
        settings: updatedSettings
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }
    );
  } catch (error) {
    console.error("Error updating settings:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: "Failed to update settings" 
      }),
      { status: 500 }
    );
  }
};