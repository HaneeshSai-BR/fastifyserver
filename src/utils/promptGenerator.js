const HEX = /^#?[0-9a-fA-F]{6}$/;

function normalizePalette(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return ["#cccccc"];
  return arr
    .filter(Boolean)
    .map((c) => (c.startsWith("#") ? c : `#${c}`))
    .filter((c) => HEX.test(c.toLowerCase()))
    .slice(0, 8);
}

/**
 * Builds a complete, neatly formatted creative prompt for generating mockup ideas.
 */
export function generatePrompt(input) {
  const palette = normalizePalette(input.colorScheme);
  const paletteText = palette.join(", ");

  const brand = input.brandName?.trim() || "Unknown Brand";
  const tagline = input.brandTagline?.trim() || "";
  const product = input.productName?.trim() || "Unnamed Product";
  const info = input.productInfo?.trim() || "(not provided)";

  const style = input.style || "photorealistic";
  const aspectRatio = input.ar || "4:5";
  const background = input.background || "soft gradient studio";
  const angle = input.angle || "three_quarter";
  const lighting = input.lighting || "soft studio light";
  const camera = input.camera || "50mm lens";
  const dof = input.dof || "shallow";
  const surface = input.surface || "flat";

  return `
You are a senior creative director generating high-quality product mockup prompt ideas for a commercial AI image tool.

Brand & Product Context:
- Brand: ${brand}${tagline ? ` — Tagline: ${tagline}` : ""}
- Brand Palette: ${paletteText}
- Product: ${product}
- Product Info: ${info}

Creative & Technical Details:
- Style: ${style}
- Aspect Ratio: ${aspectRatio}
- Background: ${background}
- Camera Angle: ${angle}
- Lighting: ${lighting}
- Camera Lens: ${camera}
- Depth of Field: ${dof}
- Surface: ${surface}

Instructions:
- Generate exactly 5 distinct mockup ideas.
- Each idea should have:
  • Title: A short, catchy scene name (≤6 words)
  • Scene Prompt: 180–300 characters, single descriptive line.
  • Subject: A short, simple sentence (8–20 words) clearly describing what the final image visually shows or represents.
  • Seed: Optional integer (0–99999).
- Prompts must reflect the product and brand identity.
- Incorporate brand colors subtly in accents, props, lighting gels, or surfaces.
- Keep tone commercial, professional, and visually descriptive.
- Output should be in strict JSON format matching this schema:
  {
    "ideas": [
      {
        "title": "string",
        "scene_prompt": "string",
        "subject": "string (short simple description of the image concept)",
        "seed": "integer (optional)"
      }
    ]
  }
  `.trim();
}

// const prompt = generatePrompt({
//   brandName: "Lumos Coffee",
//   brandTagline: "Brighten Your Mornings",
//   colorScheme: ["#6B4E16", "#F3D9B1", "#C08261"],
//   productName: "Signature Roast",
//   productInfo: "Premium blend sourced from Colombian beans.",
//   style: "cinematic product photography",
//   background: "warm daylight studio",
//   angle: "flat lay",
//   lighting: "soft diffused light",
//   surface: "wooden table",
// });

// console.log(prompt);
