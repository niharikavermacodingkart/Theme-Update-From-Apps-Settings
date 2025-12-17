import type { LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

/**
 * API endpoint to fetch settings for theme extension
 * This allows the theme extension to get the latest settings from the app
 */
export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.public.appProxy(request);
  
  if (!session?.shop) {
    return new Response(
      JSON.stringify({ error: "Unauthorized" }), 
      { 
        status: 401,
        headers: { "Content-Type": "application/json" }
      }
    );
  }

  try {
    const settings = await prisma.appSettings.findUnique({
      where: { shop: session.shop },
    });

    if (!settings) {
      // Return default settings
      return new Response(
        JSON.stringify({
          headingType: "h2",
          headingColor: "#000000",
          headingFontFamily: "Arial, sans-serif",
          nameFontFamily: "Arial, sans-serif",
          nameFontColor: "#000000",
          nameFontSize: "14",
          emailFontFamily: "Arial, sans-serif",
          emailFontColor: "#000000",
          emailFontSize: "14",
          submitBgColor: "#000000",
          submitFontSize: "16",
          submitFontFamily: "Arial, sans-serif",
          submitFontColor: "#ffffff",
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    }

    return new Response(
      JSON.stringify({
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
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  } catch (error) {
    console.error("Error fetching settings:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};