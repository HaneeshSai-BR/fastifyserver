// services/geminiService.js
import { GoogleGenAI } from "@google/genai";
import axios from "axios";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

/**
 * Generate prompt ideas using Gemini text model
 */
export async function generateAIPrompts(prompt) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt.trim(),
  });

  const text = response.text;

  // Clean code block wrappers
  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```/, "")
    .replace(/```$/, "")
    .trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    console.error("❌ Failed to parse AI output as JSON:", err);
    console.log("Raw text was:\n", text);
    throw new Error("Invalid JSON returned from model");
  }

  return parsed;
}

/**
 * Download image from URL and return as base64
 */
async function downloadImageAsBase64(url) {
  if (!url) return null;

  try {
    const response = await axios.get(url, { responseType: "arraybuffer" });
    const base64 = Buffer.from(response.data, "binary").toString("base64");
    return base64;
  } catch (error) {
    console.error("Error downloading image:", error);
    return null;
  }
}

/**
 * Generate final mockup image using Gemini Image model
 * @param {object} params
 * @param {string} params.scenePrompt - The scene description
 * @param {string} params.logoUrl - URL to logo image
 * @param {string} params.productImageUrl - URL to product image
 * @param {string} params.brandName
 * @param {string} params.productName
 * @returns {Promise<Buffer>} Image buffer
 */
export async function generateMockupImage({
  scenePrompt,
  logoUrl,
  productImageUrl,
  brandName,
  productName,
}) {
  // Download images from S3 URLs
  const logoBase64 = await downloadImageAsBase64(logoUrl);
  const productBase64 = await downloadImageAsBase64(productImageUrl);

  const parts = [
    {
      text: `Create a high-quality promotional mockup image for ${brandName}'s ${productName}.

Scene: ${scenePrompt}

Use the uploaded product photo as visual reference for accurate product representation.
${
  logoBase64
    ? "Incorporate the brand logo subtly and professionally in the composition."
    : ""
}
The final image should look like a premium commercial photography shot with professional lighting and composition.
Focus on making the product the hero of the image while maintaining the described scene atmosphere.`,
    },
  ];

  // Add product image
  if (productBase64) {
    parts.push({
      inlineData: {
        mimeType: "image/png",
        data: productBase64,
      },
    });
  }

  // Add logo image
  if (logoBase64) {
    parts.push({
      inlineData: {
        mimeType: "image/png",
        data: logoBase64,
      },
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: [
      {
        role: "user",
        parts,
      },
    ],
  });

  // Extract image from response
  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      const imageData = part.inlineData.data;
      return Buffer.from(imageData, "base64");
    }
  }

  throw new Error("No image generated in response");
}
