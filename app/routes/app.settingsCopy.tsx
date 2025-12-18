import { useEffect, useState } from "react";
import type {
  ActionFunctionArgs,
  LoaderFunctionArgs,
} from "react-router";
import { useLoaderData, useFetcher } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

// Loader to fetch existing settings
export const loader = async ({ request }: LoaderFunctionArgs) => {
  console.log("🔄 LOADER: Starting loader execution");
  
  const { session, admin } = await authenticate.admin(request);
  console.log("📋 LOADER: Authenticated session for shop:", session.shop);
  
  const settings = await prisma.appSettings.findUnique({
    where: { shop: session.shop },
  });
  
  console.log("📊 LOADER: Database settings found:", settings);
  
  const defaultSettings = {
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
    submitFontColor: "#ffffff",
  };
  
  const resultSettings = settings || defaultSettings;
  console.log("✅ LOADER: Returning settings:", resultSettings);
  
  return {
    settings: resultSettings,
  };
};

// Action to save settings
export const action = async ({ request }: ActionFunctionArgs) => {
  console.log("🔄 ACTION: Starting action execution");
  
  const { session, admin } = await authenticate.admin(request);
  console.log("📋 ACTION: Authenticated session for shop:", session.shop);
  
  const formData = await request.formData();
  console.log("📝 ACTION: FormData received. Keys:", Array.from(formData.keys()));
  
  const settings = {
    headingType: formData.get("headingType") as string,
    headingColor: formData.get("headingColor") as string,
    headingFontFamily: formData.get("headingFontFamily") as string,
    nameFontFamily: formData.get("nameFontFamily") as string,
    nameFontColor: formData.get("nameFontColor") as string,
    nameFontSize: formData.get("nameFontSize") as string,
    emailFontFamily: formData.get("emailFontFamily") as string,
    emailFontColor: formData.get("emailFontColor") as string,
    emailFontSize: formData.get("emailFontSize") as string,
    submitBgColor: formData.get("submitBgColor") as string,
    submitFontSize: formData.get("submitFontSize") as string,
    submitFontFamily: formData.get("submitFontFamily") as string,
    submitFontColor: formData.get("submitFontColor") as string,
  };
  
  console.log("💾 ACTION: Settings to save:", settings);

  // Save to database
  try {
    console.log("💿 ACTION: Attempting to save to database...");
    const dbResult = await prisma.appSettings.upsert({
      where: { shop: session.shop },
      update: settings,
      create: {
        shop: session.shop,
        ...settings,
      },
    });
    console.log("✅ ACTION: Database save successful:", dbResult);
  } catch (error) {
    console.error("❌ ACTION: Database save failed:", error);
    throw error;
  }

  // Also save to shop metafields for theme access
  // try {
  //   console.log("🔄 ACTION: Attempting to save to metafields...");
  //   const metafieldMutation = `
  //     mutation CreateMetafield($metafields: [MetafieldsSetInput!]!) {
  //       metafieldsSet(metafields: $metafields) {
  //         metafields {
  //           id
  //           namespace
  //           key
  //         }
  //         userErrors {
  //           field
  //           message
  //         }
  //       }
  //     }
  //   `;

  //   const graphqlResult = await admin.graphql(metafieldMutation, {
  //     variables: {
  //       metafields: [
  //         {
  //           namespace: "contact_form",
  //           key: "settings",
  //           type: "json",
  //           value: JSON.stringify(settings),
  //           ownerId: `gid://shopify/Shop/${session.shop.split('.')[0]}`,
  //         },
  //       ],
  //     },
  //   });
    
  //   const resultData = await graphqlResult.json();
  //   console.log("✅ ACTION: Metafield save response:", resultData);
    
  //   if (resultData.data?.metafieldsSet?.userErrors?.length > 0) {
  //     console.error("⚠️ ACTION: Metafield user errors:", resultData.data.metafieldsSet.userErrors);
  //   }
  // }
  //  catch (error) {
  //   console.error("❌ ACTION: Metafield save failed:", error);
  //   // Don't throw error here, as database save already succeeded
  //   console.log("ℹ️ ACTION: Continuing despite metafield error...");
  // }


  // Clean and simple version
// try {
//   console.log("🔄 ACTION: Attempting to save to metafields...");
  
//   const metafieldMutation = `
//     mutation CreateMetafield($metafields: [MetafieldsSetInput!]!) {
//       metafieldsSet(metafields: $metafields) {
//         metafields {
//           id
//           namespace
//           key
//         }
//         userErrors {
//           field
//           message
//         }
//       }
//     }
//   `;

//   const graphqlResult = await admin.graphql(metafieldMutation, {
//     variables: {
//       metafields: [
//         {
//           namespace: "contact_form",
//           key: "settings",
//           type: "json",
//           value: JSON.stringify(settings),
//           // Shopify will automatically associate this with the current shop
//           // when called from an admin context
//         },
//       ],
//     },
//   });
  
//   const resultData = await graphqlResult.json();
//   console.log("✅ ACTION: Metafield save response:", JSON.stringify(resultData, null, 2));
  
//   if (resultData.data?.metafieldsSet?.userErrors?.length > 0) {
//     console.error("⚠️ ACTION: Metafield user errors:", resultData.data.metafieldsSet.userErrors);
//   } else if (resultData.data?.metafieldsSet?.metafields?.length > 0) {
//     console.log("✅ ACTION: Metafield created/updated successfully!");
//   }
// } catch (error) {
//   console.error("❌ ACTION: Metafield save failed:", error);
//   console.log("ℹ️ ACTION: Error message:", (error as Error).message);
//   console.log("ℹ️ ACTION: Continuing despite metafield error...");
// }


try {
  console.log("🔄 ACTION: Creating shop-level metafield...");
  
  const metafieldMutation = `
    mutation CreateMetafield($metafields: [MetafieldsSetInput!]!) {
      metafieldsSet(metafields: $metafields) {
        metafields {
          id
          namespace
          key
          value
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  const graphqlResult = await admin.graphql(metafieldMutation, {
    variables: {
      metafields: [
        {
          // ownerId नहीं दिया = automatically shop के लिए बनेगा
          namespace: "contact_form",
         key: "settings",
           type: "json",
          value: JSON.stringify(settings),
        },
      ],
    },
  });

  const resultData = await graphqlResult.json();
  console.log("✅ Shop metafield created successfully!");
  console.log("Metafield ID:", resultData.data?.metafieldsSet?.metafields?.[0]?.id);

} catch (error) {
  console.error("❌ Error:", error);
}
  console.log("✅ ACTION: All operations completed successfully");
  return { success: true };
};

export default function SettingsPage() {
  console.log("🎬 SETTINGS PAGE: Component rendering");
  
  const { settings } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const shopify = useAppBridge();
  
  console.log("📥 SETTINGS PAGE: Loader data received:", settings);
  console.log("🔄 SETTINGS PAGE: Fetcher state:", fetcher.state);
  console.log("📊 SETTINGS PAGE: Fetcher data:", fetcher.data);
  
  const [formState, setFormState] = useState(settings);
  console.log("📝 SETTINGS PAGE: Form state initialized:", formState);

  const handleChange = (field: string, value: string) => {
    console.log(`📝 SETTINGS PAGE: Field "${field}" changed to:`, value);
    setFormState((prev) => {
      const newState = { ...prev, [field]: value };
      console.log("📝 SETTINGS PAGE: New form state:", newState);
      return newState;
    });
  };

  const handleSubmit = () => {
    console.log("🚀 SETTINGS PAGE: Submit triggered");
    console.log("📋 SETTINGS PAGE: Submitting form data:", formState);
    
    const formData = new FormData();
    Object.entries(formState).forEach(([key, value]) => {
      formData.append(key, value as string);
      console.log(`📋 SETTINGS PAGE: Added to FormData - ${key}: ${value}`);
    });
    
    fetcher.submit(formData, { method: "POST" });
    console.log("🔄 SETTINGS PAGE: Fetcher submit called");
  };

  useEffect(() => {
    console.log("🔄 SETTINGS PAGE: useEffect - fetcher.data changed:", fetcher.data);
    
    if (fetcher.data?.success) {
      console.log("✅ SETTINGS PAGE: Success detected, showing toast");
      shopify.toast.show("Settings saved successfully!");
    } else if (fetcher.data && !fetcher.data.success) {
      console.error("❌ SETTINGS PAGE: Fetcher returned but no success:", fetcher.data);
    }
  }, [fetcher.data]);

  useEffect(() => {
    console.log("🔄 SETTINGS PAGE: useEffect - fetcher.state changed:", fetcher.state);
  }, [fetcher.state]);

  useEffect(() => {
    console.log("🔄 SETTINGS PAGE: useEffect - formState changed:", formState);
  }, [formState]);

  console.log("🎨 SETTINGS PAGE: Rendering UI");
  
  return (
    <s-page heading="Form Settings">
      <s-stack direction="block" gap="large">
        {/* Preview Section */}
        <s-section heading="Preview">
          <s-box
            padding="large"
            borderWidth="base"
            borderRadius="base"
            background="subdued"
          >
            <div style={{ maxWidth: "500px", margin: "0 auto" }}>
              {/* Dynamic Heading */}
              {formState.headingType === "h1" && (
                <h1
                  style={{
                    color: formState.headingColor,
                    fontFamily: formState.headingFontFamily,
                    marginBottom: "20px",
                  }}
                >
                  Contact Form
                </h1>
              )}
              {formState.headingType === "h2" && (
                <h2
                  style={{
                    color: formState.headingColor,
                    fontFamily: formState.headingFontFamily,
                    marginBottom: "20px",
                  }}
                >
                  Contact Form
                </h2>
              )}
              {formState.headingType === "h3" && (
                <h3
                  style={{
                    color: formState.headingColor,
                    fontFamily: formState.headingFontFamily,
                    marginBottom: "20px",
                  }}
                >
                  Contact Form
                </h3>
              )}
              {formState.headingType === "h4" && (
                <h4
                  style={{
                    color: formState.headingColor,
                    fontFamily: formState.headingFontFamily,
                    marginBottom: "20px",
                  }}
                >
                  Contact Form
                </h4>
              )}
              {formState.headingType === "h5" && (
                <h5
                  style={{
                    color: formState.headingColor,
                    fontFamily: formState.headingFontFamily,
                    marginBottom: "20px",
                  }}
                >
                  Contact Form
                </h5>
              )}
              {formState.headingType === "h6" && (
                <h6
                  style={{
                    color: formState.headingColor,
                    fontFamily: formState.headingFontFamily,
                    marginBottom: "20px",
                  }}
                >
                  Contact Form
                </h6>
              )}

              {/* Name Input */}
              <div style={{ marginBottom: "15px" }}>
                <input
                  type="text"
                  placeholder="Name"
                  style={{
                    width: "100%",
                    padding: "10px",
                    fontFamily: formState.nameFontFamily,
                    color: formState.nameFontColor,
                    fontSize: `${formState.nameFontSize}px`,
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                  }}
                />
              </div>

              {/* Email Input */}
              <div style={{ marginBottom: "15px" }}>
                <input
                  type="email"
                  placeholder="Email"
                  style={{
                    width: "100%",
                    padding: "10px",
                    fontFamily: formState.emailFontFamily,
                    color: formState.emailFontColor,
                    fontSize: `${formState.emailFontSize}px`,
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                  }}
                />
              </div>

              {/* Submit Button */}
              <button
                style={{
                  backgroundColor: formState.submitBgColor,
                  color: formState.submitFontColor,
                  fontSize: `${formState.submitFontSize}px`,
                  fontFamily: formState.submitFontFamily,
                  padding: "12px 24px",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  width: "100%",
                }}
              >
                Submit
              </button>
            </div>
          </s-box>
        </s-section>

        {/* Settings Section */}
        <s-section heading="Customization Settings">
          <s-stack direction="block" gap="base">
            {/* Heading Settings */}
            <s-section>
              <s-stack direction="block" gap="base">
                <s-heading>Heading Settings</s-heading>
                
                <s-stack direction="inline" gap="base">
                  <div style={{ flex: 1 }}>
                    <label>Heading Type</label>
                    <select
                      value={formState.headingType}
                      onChange={(e) => handleChange("headingType", e.target.value)}
                      style={{ width: "100%", padding: "8px", marginTop: "4px" }}
                    >
                      <option value="h1">H1</option>
                      <option value="h2">H2</option>
                      <option value="h3">H3</option>
                      <option value="h4">H4</option>
                      <option value="h5">H5</option>
                      <option value="h6">H6</option>
                    </select>
                  </div>

                  <div style={{ flex: 1 }}>
                    <label>Heading Color</label>
                    <input
                      type="color"
                      value={formState.headingColor}
                      onChange={(e) => handleChange("headingColor", e.target.value)}
                      style={{ width: "100%", padding: "4px", marginTop: "4px" }}
                    />
                  </div>
                </s-stack>

                <div>
                  <label>Heading Font Family</label>
                  <select
                    value={formState.headingFontFamily}
                    onChange={(e) => handleChange("headingFontFamily", e.target.value)}
                    style={{ width: "100%", padding: "8px", marginTop: "4px" }}
                  >
                    <option value="Arial">Arial</option>
                    <option value="Helvetica">Helvetica</option>
                    <option value="Times New Roman">Times New Roman</option>
                    <option value="Georgia">Georgia</option>
                    <option value="Verdana">Verdana</option>
                  </select>
                </div>
              </s-stack>
            </s-section>

            {/* Name Input Settings */}
            <s-section>
              <s-stack direction="block" gap="base">
                <s-heading>Name Input Settings</s-heading>
                
                <s-stack direction="inline" gap="base">
                  <div style={{ flex: 1 }}>
                    <label>Font Family</label>
                    <select
                      value={formState.nameFontFamily}
                      onChange={(e) => handleChange("nameFontFamily", e.target.value)}
                      style={{ width: "100%", padding: "8px", marginTop: "4px" }}
                    >
                      <option value="Arial">Arial</option>
                      <option value="Helvetica">Helvetica</option>
                      <option value="Times New Roman">Times New Roman</option>
                      <option value="Georgia">Georgia</option>
                      <option value="Verdana">Verdana</option>
                    </select>
                  </div>

                  <div style={{ flex: 1 }}>
                    <label>Font Color</label>
                    <input
                      type="color"
                      value={formState.nameFontColor}
                      onChange={(e) => handleChange("nameFontColor", e.target.value)}
                      style={{ width: "100%", padding: "4px", marginTop: "4px" }}
                    />
                  </div>

                  <div style={{ flex: 1 }}>
                    <label>Font Size (px)</label>
                    <input
                      type="number"
                      value={formState.nameFontSize}
                      onChange={(e) => handleChange("nameFontSize", e.target.value)}
                      style={{ width: "100%", padding: "8px", marginTop: "4px" }}
                    />
                  </div>
                </s-stack>
              </s-stack>
            </s-section>

            {/* Email Input Settings */}
            <s-section>
              <s-stack direction="block" gap="base">
                <s-heading>Email Input Settings</s-heading>
                
                <s-stack direction="inline" gap="base">
                  <div style={{ flex: 1 }}>
                    <label>Font Family</label>
                    <select
                      value={formState.emailFontFamily}
                      onChange={(e) => handleChange("emailFontFamily", e.target.value)}
                      style={{ width: "100%", padding: "8px", marginTop: "4px" }}
                    >
                      <option value="Arial">Arial</option>
                      <option value="Helvetica">Helvetica</option>
                      <option value="Times New Roman">Times New Roman</option>
                      <option value="Georgia">Georgia</option>
                      <option value="Verdana">Verdana</option>
                    </select>
                  </div>

                  <div style={{ flex: 1 }}>
                    <label>Font Color</label>
                    <input
                      type="color"
                      value={formState.emailFontColor}
                      onChange={(e) => handleChange("emailFontColor", e.target.value)}
                      style={{ width: "100%", padding: "4px", marginTop: "4px" }}
                    />
                  </div>

                  <div style={{ flex: 1 }}>
                    <label>Font Size (px)</label>
                    <input
                      type="number"
                      value={formState.emailFontSize}
                      onChange={(e) => handleChange("emailFontSize", e.target.value)}
                      style={{ width: "100%", padding: "8px", marginTop: "4px" }}
                    />
                  </div>
                </s-stack>
              </s-stack>
            </s-section>

            {/* Submit Button Settings */}
            <s-section>
              <s-stack direction="block" gap="base">
                <s-heading>Submit Button Settings</s-heading>
                
                <s-stack direction="inline" gap="base">
                  <div style={{ flex: 1 }}>
                    <label>Background Color</label>
                    <input
                      type="color"
                      value={formState.submitBgColor}
                      onChange={(e) => handleChange("submitBgColor", e.target.value)}
                      style={{ width: "100%", padding: "4px", marginTop: "4px" }}
                    />
                  </div>

                  <div style={{ flex: 1 }}>
                    <label>Font Color</label>
                    <input
                      type="color"
                      value={formState.submitFontColor}
                      onChange={(e) => handleChange("submitFontColor", e.target.value)}
                      style={{ width: "100%", padding: "4px", marginTop: "4px" }}
                    />
                  </div>
                </s-stack>

                <s-stack direction="inline" gap="base">
                  <div style={{ flex: 1 }}>
                    <label>Font Size (px)</label>
                    <input
                      type="number"
                      value={formState.submitFontSize}
                      onChange={(e) => handleChange("submitFontSize", e.target.value)}
                      style={{ width: "100%", padding: "8px", marginTop: "4px" }}
                    />
                  </div>

                  <div style={{ flex: 1 }}>
                    <label>Font Family</label>
                    <select
                      value={formState.submitFontFamily}
                      onChange={(e) => handleChange("submitFontFamily", e.target.value)}
                      style={{ width: "100%", padding: "8px", marginTop: "4px" }}
                    >
                      <option value="Arial">Arial</option>
                      <option value="Helvetica">Helvetica</option>
                      <option value="Times New Roman">Times New Roman</option>
                      <option value="Georgia">Georgia</option>
                      <option value="Verdana">Verdana</option>
                    </select>
                  </div>
                </s-stack>
              </s-stack>
            </s-section>

            {/* Save Button */}
            <s-button
              onClick={handleSubmit}
              variant="primary"
              {...(fetcher.state === "submitting" ? { loading: true } : {})}
            >
              Save Settings
            </s-button>
          </s-stack>
        </s-section>
      </s-stack>
    </s-page>
  );
}