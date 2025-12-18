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
  const { session, admin } = await authenticate.admin(request);
  
  const settings = await prisma.appSettings.findUnique({
    where: { shop: session.shop },
  });

  return {
    settings: settings || {
      // Default values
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
    },
  };
};

// Action to save settings
export const action = async ({ request }: ActionFunctionArgs) => {
  const { session, admin } = await authenticate.admin(request);
  const formData = await request.formData();
  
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

  // Save to database
  await prisma.appSettings.upsert({
    where: { shop: session.shop },
    update: settings,
    create: {
      shop: session.shop,
      ...settings,
    },
  });

  return { success: true };
};

export default function SettingsPage() {
  const { settings } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const shopify = useAppBridge();
  
  const [formState, setFormState] = useState(settings);

  const handleChange = (field: string, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    const formData = new FormData();
    Object.entries(formState).forEach(([key, value]) => {
      formData.append(key, value as string);
    });
    fetcher.submit(formData, { method: "POST" });
  };

  useEffect(() => {
    if (fetcher.data?.success) {
      shopify.toast.show("Settings saved successfully!");
    }
  }, [fetcher.data]);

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