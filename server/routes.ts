import type { Express, Request } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDocumentSchema, insertClaimSchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";
import { nanoid } from "nanoid";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => cb(null, UPLOAD_DIR),
    filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => cb(null, `${Date.now()}-${nanoid()}-${file.originalname}`),
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password required" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user || user.password !== password) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // In a real app, use proper session management
      res.json({ 
        user: { 
          id: user.id, 
          name: user.name, 
          email: user.email 
        } 
      });
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Document routes
  app.post("/api/documents/upload", upload.single("file"), async (req: Request & { file?: Express.Multer.File }, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const userId = "demo-user-id"; // In a real app, get from session/auth

      const document = await storage.createDocument({
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: `/uploads/${req.file.filename}`,
        status: "uploaded",
        userId,
      });

      res.json({ document });
    } catch (error) {
      res.status(500).json({ error: "Upload failed" });
    }
  });

  app.get("/api/documents", async (req, res) => {
    try {
      const userId = "demo-user-id"; // In a real app, get from session/auth
      const documents = await storage.getUserDocuments(userId);
      res.json({ documents });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  app.patch("/api/documents/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      const document = await storage.updateDocument(id, updates);
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }

      res.json({ document });
    } catch (error) {
      res.status(500).json({ error: "Update failed" });
    }
  });

  app.post("/api/documents/:id/process-ocr", async (req, res) => {
    try {
      const { id } = req.params;
      const { ocrText, extracted } = req.body;

      const document = await storage.updateDocument(id, {
        ocrText,
        extracted,
        status: "processed",
      });

      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }

      // If coordinates are provided, create a claim
      if (extracted?.latitude && extracted?.longitude && extracted?.holderName) {
        const claim = await storage.createClaim({
          documentId: id,
          holderName: extracted.holderName,
          latitude: parseFloat(extracted.latitude),
          longitude: parseFloat(extracted.longitude),
          area: extracted.area || "",
          status: "pending",
          userId: "demo-user-id", // In a real app, get from session/auth
        });

        res.json({ document, claim });
      } else {
        res.json({ document });
      }
    } catch (error) {
      res.status(500).json({ error: "OCR processing failed" });
    }
  });

  // Claims routes
  app.post("/api/claims", async (req, res) => {
    try {
      // Dedicated API input schema (not derived from insertClaimSchema)
      const apiClaimInputSchema = z.object({
        holderName: z.string().min(1),
        latitude: z.coerce.number(),
        longitude: z.coerce.number(),
        area: z.string().optional(),
        status: z.enum(["pending", "verified", "rejected"]).optional().default("pending"),
      });
      
      const result = apiClaimInputSchema.safeParse(req.body);
      console.log("API validation result:", result.success, result.success ? "PASSED" : result.error.flatten());
      
      if (!result.success) {
        return res.status(400).json({ error: "Invalid claim data", details: result.error.flatten() });
      }

      const userId = "demo-user-id"; // In a real app, get from session/auth
      const fullClaimData = {
        ...result.data,
        userId,
        documentId: "demo-document-id", // For testing without real documents
        status: result.data.status || "pending",
      };

      console.log("Full claim data before storage:", fullClaimData);
      const claim = await storage.createClaim(fullClaimData);
      console.log("Created claim successfully:", claim);
      res.status(201).json({ claim });
    } catch (error) {
      console.error("Create claim error:", error);
      res.status(500).json({ error: "Failed to create claim" });
    }
  });

  app.get("/api/claims", async (req, res) => {
    try {
      const claims = await storage.getAllClaims();
      res.json({ claims });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch claims" });
    }
  });

  app.get("/api/claims/user", async (req, res) => {
    try {
      const userId = "demo-user-id"; // In a real app, get from session/auth
      const claims = await storage.getUserClaims(userId);
      res.json({ claims });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user claims" });
    }
  });

  app.patch("/api/claims/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      const claim = await storage.updateClaim(id, updates);
      if (!claim) {
        return res.status(404).json({ error: "Claim not found" });
      }

      res.json({ claim });
    } catch (error) {
      res.status(500).json({ error: "Update failed" });
    }
  });

  // Serve uploaded files
  app.use("/uploads", express.static(UPLOAD_DIR));

  const httpServer = createServer(app);
  return httpServer;
}
