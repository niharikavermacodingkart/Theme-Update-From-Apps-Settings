import type { LoaderFunctionArgs } from "react-router";
import prisma from "../db.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const shop = url.searchParams.get("shop");

  if (!shop) {
    // Return Response object directly
    return new Response(
      JSON.stringify({ error: "Shop parameter is required" }),
      {
        status: 400,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }

  try {
    const settings = await prisma.appSettings.findUnique({
      where: { shop },
    });

    const settingsData = !settings
      ? {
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
        }
      : {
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
          submitFontColor: settings.submitBgColor,
        };

    // Return as Response object
    return new Response(JSON.stringify(settingsData), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Error fetching settings:", error);
    return new Response(
      JSON.stringify({ error: "Failed to fetch settings" }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }
};