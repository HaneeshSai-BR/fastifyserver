import { verifyJWT } from "../../plugins/jwtmiddleware.js";
import { prisma } from "../../plugins/prisma.js";
import {
  generateAIPrompts,
  generateMockupImage,
} from "../utils/geminiServices.js";
import { generatePrompt } from "../utils/promptGenerator.js";
import { uploadToS3 } from "../utils/uploadImage.js";

export default async function userRoutes(fastify, opts) {
  fastify.addHook("preHandler", verifyJWT);

  fastify.post("/generate-prompts", async (req, res) => {
    try {
      console.log("\n🚀 ========== NEW REQUEST ==========");

      const userId = req.user?.userId;

      if (!userId) {
        return res.code(401).send({
          success: false,
          message: "User not authenticated. Please log in.",
        });
      }

      console.log("✅ User authenticated. userId:", userId);

      // Parse multipart form data manually
      console.log("🔍 Starting multipart parsing...");
      console.log("🔍 Content-Type:", req.headers["content-type"]);

      const parts = req.parts();
      const fields = {};
      let brandLogoFile = null;
      let productPhotoFile = null;

      let partCount = 0;
      for await (const part of parts) {
        partCount++;
        console.log(`\n📦 Part #${partCount}:`);
        console.log("  - fieldname:", part.fieldname);
        console.log("  - type:", part.type);
        console.log("  - filename:", part.filename);
        console.log("  - mimetype:", part.mimetype);

        if (part.type === "file") {
          console.log("  ✅ Processing as FILE");

          if (part.fieldname === "brandLogo") {
            brandLogoFile = {
              buffer: await part.toBuffer(),
              mimetype: part.mimetype,
              filename: part.filename,
            };
            console.log(
              "  ✅ Brand logo saved, size:",
              brandLogoFile.buffer.length
            );
          } else if (part.fieldname === "productPhoto") {
            productPhotoFile = {
              buffer: await part.toBuffer(),
              mimetype: part.mimetype,
              filename: part.filename,
            };
            console.log(
              "  ✅ Product photo saved, size:",
              productPhotoFile.buffer.length
            );
          }
        } else {
          console.log("  ✅ Processing as FIELD");
          fields[part.fieldname] = part.value;
          console.log("  ✅ Value:", part.value);
        }
      }

      console.log("\n📊 PARSING COMPLETE");
      console.log("Total parts received:", partCount);
      console.log("Fields:", Object.keys(fields));
      console.log("Brand Logo:", brandLogoFile ? "YES" : "NO");
      console.log("Product Photo:", productPhotoFile ? "YES" : "NO");
      console.log("\n📋 All field values:");
      console.log(JSON.stringify(fields, null, 2));
      console.log("\n");

      let logoUrl = null;
      let ProductUrl = null;

      // Upload brand logo if provided
      if (brandLogoFile) {
        console.log("⬆️  Uploading brand logo to S3...");
        logoUrl = await uploadToS3(
          brandLogoFile.buffer,
          brandLogoFile.mimetype,
          "logos"
        );
        console.log("✅ Brand logo uploaded:", logoUrl);
      } else {
        console.log("⚠️  No brand logo to upload");
      }

      // Upload product photo if provided
      if (productPhotoFile) {
        console.log("⬆️  Uploading product photo to S3...");
        ProductUrl = await uploadToS3(
          productPhotoFile.buffer,
          productPhotoFile.mimetype,
          "products"
        );
        console.log("✅ Product photo uploaded:", ProductUrl);
      } else {
        console.log("⚠️  No product photo to upload");
      }

      // Parse colorScheme
      let colorScheme = ["#cccccc"];
      if (fields.colorScheme) {
        try {
          colorScheme = JSON.parse(fields.colorScheme);
          console.log("✅ Color scheme parsed:", colorScheme);
        } catch (e) {
          console.log("⚠️  Failed to parse colorScheme:", e.message);
          colorScheme = ["#cccccc"];
        }
      }

      // Extract field values with defaults
      const brandName = fields.brandName || "";
      const brandTagline = fields.brandTagline || "";
      const productName = fields.productName || "";
      const productInfo = fields.productInfo || "";
      const style = fields.style || "photorealistic";
      const ar = fields.ar || "4:5";
      const background = fields.background || "soft gradient studio";
      const angle = fields.angle || "three_quarter";
      const lighting = fields.lighting || "soft studio light";
      const camera = fields.camera || "50mm lens";
      const dof = fields.dof || "shallow";
      const surface = fields.surface || "flat";

      console.log("\n💾 SAVING TO DATABASE:");
      console.log("  brandName:", brandName);
      console.log("  brandTagline:", brandTagline);
      console.log("  productName:", productName);
      console.log("  productInfo:", productInfo.substring(0, 50) + "...");
      console.log("  style:", style);
      console.log("  colorScheme:", colorScheme);
      console.log("  logoUrl:", logoUrl);
      console.log("  ProductUrl:", ProductUrl);

      // Create prompt request in database
      const promptRequest = await prisma.promptRequest.create({
        data: {
          userId,
          brandName,
          tagline: brandTagline || null,
          productName,
          productDescription: productInfo,
          style,
          aspectRatio: ar,
          background,
          angle,
          lighting,
          camera,
          dof,
          surface,
          colors: JSON.stringify(colorScheme),
          logoUrl,
          productImageUrl: ProductUrl,
        },
      });

      console.log("✅ Prompt request saved with ID:", promptRequest.id);

      // Generate AI prompt
      console.log("\n🤖 Generating AI prompts...");
      const prompt = generatePrompt({
        brandName,
        brandTagline,
        colorScheme,
        productName,
        productInfo,
        style,
        ar,
        background,
        angle,
        lighting,
        camera,
        dof,
        surface,
      });

      // Get AI response
      const aiResponse = await generateAIPrompts(prompt);
      console.log("✅ AI generated", aiResponse.ideas.length, "ideas");

      // Save generated prompts to database
      const generatedPrompts = await Promise.all(
        aiResponse.ideas.map((idea) =>
          prisma.promptGenerated.create({
            data: {
              promptRequestId: promptRequest.id,
              title: idea.title,
              scenePrompt: idea.scene_prompt,
              subject: idea.subject,
              seed: idea.seed?.toString() || null,
            },
          })
        )
      );

      console.log("✅ Saved", generatedPrompts.length, "prompts to database");
      console.log("🎉 REQUEST COMPLETE\n");

      return res.send({
        success: true,
        promptRequestId: promptRequest.id,
        prompts: generatedPrompts,
        assets: {
          logoUrl,
          ProductUrl,
        },
      });
    } catch (error) {
      console.error("\n❌ ERROR in generate-prompts:", error);
      console.error("Stack:", error.stack);
      return res.code(500).send({
        success: false,
        message: error.message || "Internal server error",
      });
    }
  });

  fastify.post("/generate-image", async (req, res) => {
    try {
      const { promptGeneratedId } = req.body;

      if (!promptGeneratedId) {
        return res.code(400).send({
          success: false,
          message: "promptGeneratedId is required",
        });
      }

      // Fetch the prompt and related data
      const promptGenerated = await prisma.promptGenerated.findUnique({
        where: { id: promptGeneratedId },
        include: {
          promptRequest: true,
        },
      });

      if (!promptGenerated) {
        return res.code(404).send({
          success: false,
          message: "Prompt not found",
        });
      }

      // Create image generation record
      const imageRecord = await prisma.imageGenerated.create({
        data: {
          promptGeneratedId,
          imageUrl: "",
          status: "processing",
        },
      });

      // Generate image using Gemini (async process)
      try {
        const imageBuffer = await generateMockupImage({
          scenePrompt: promptGenerated.scenePrompt,
          logoUrl: promptGenerated.promptRequest.logoUrl,
          productImageUrl: promptGenerated.promptRequest.productImageUrl,
          brandName: promptGenerated.promptRequest.brandName,
          productName: promptGenerated.promptRequest.productName,
        });

        // Upload generated image to S3
        const imageUrl = await uploadToS3(
          imageBuffer,
          "image/png",
          "generated"
        );

        // Update record with success
        await prisma.imageGenerated.update({
          where: { id: imageRecord.id },
          data: {
            imageUrl,
            status: "completed",
          },
        });

        return res.send({
          success: true,
          imageId: imageRecord.id,
          imageUrl,
          status: "completed",
        });
      } catch (genError) {
        // Update record with error
        await prisma.imageGenerated.update({
          where: { id: imageRecord.id },
          data: {
            status: "failed",
            errorMessage: genError.message,
          },
        });

        throw genError;
      }
    } catch (error) {
      console.error("Error in generate-image:", error);
      return res.code(500).send({
        success: false,
        message: error.message || "Internal server error",
      });
    }
  });

  fastify.get("/previous-mockups", async (req, res) => {
    try {
      const userId = req.user?.userId;

      const previousMockups = await prisma.promptRequest.findMany({
        where: {
          userId,
        },
        select: {
          id: true,
          productName: true,
          productDescription: true,
          productImageUrl: true,
        },
      });

      return res.send({
        success: true,
        previousMockups,
      });
    } catch (error) {
      console.error("\n❌ ERROR in generate-prompts:", error);
      console.error("Stack:", error.stack);
      return res.code(500).send({
        success: false,
        message: error.message || "Internal server error",
      });
    }
  });

  fastify.get("/get-prev-mockup/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const prompt = await prisma.promptRequest.findFirst({
        where: {
          id: Number(id),
        },
        include: {
          promptGenerated: {
            include: {
              imagesGenerated: true,
            },
          },
        },
      });

      return res.send({
        success: true,
        prompt,
      });
    } catch (error) {
      console.error("\n❌ ERROR in generate-prompts:", error);
      console.error("Stack:", error.stack);
      return res.code(500).send({
        success: false,
        message: error.message || "Internal server error",
      });
    }
  });
}
