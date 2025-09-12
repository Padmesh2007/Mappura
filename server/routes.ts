import type { Express, Request } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDocumentSchema, insertClaimSchema, insertForumPostSchema, insertForumReplySchema, insertForumLikeSchema, insertConflictCategorySchema, insertConflictCaseSchema, insertConflictDocumentSchema, insertConflictMessageSchema, insertConflictResolutionSchema } from "@shared/schema";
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

  // Forum Categories routes
  app.get("/api/forum/categories", async (req, res) => {
    try {
      const categories = await storage.getForumCategories();
      res.json({ categories });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  // Forum Posts routes
  app.get("/api/forum/posts", async (req, res) => {
    try {
      const { categoryId, limit, offset } = req.query;
      const posts = await storage.getForumPosts(
        categoryId as string | undefined,
        limit ? parseInt(limit as string) : undefined,
        offset ? parseInt(offset as string) : undefined
      );
      res.json({ posts });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch posts" });
    }
  });

  app.get("/api/forum/posts/trending", async (req, res) => {
    try {
      const { limit } = req.query;
      const posts = await storage.getTrendingPosts(limit ? parseInt(limit as string) : undefined);
      res.json({ posts });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch trending posts" });
    }
  });

  app.get("/api/forum/posts/recent", async (req, res) => {
    try {
      const { limit } = req.query;
      const posts = await storage.getRecentPosts(limit ? parseInt(limit as string) : undefined);
      res.json({ posts });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recent posts" });
    }
  });

  app.get("/api/forum/posts/search", async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ error: "Search query required" });
      }
      const posts = await storage.searchForumPosts(q);
      res.json({ posts });
    } catch (error) {
      res.status(500).json({ error: "Search failed" });
    }
  });

  app.get("/api/forum/posts/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const post = await storage.getForumPost(id);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      
      // Increment view count
      await storage.incrementPostViews(id);
      
      res.json({ post });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch post" });
    }
  });

  app.post("/api/forum/posts", async (req, res) => {
    try {
      const result = insertForumPostSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid post data", details: result.error.flatten() });
      }

      const userId = "demo-user-id"; // In a real app, get from session/auth
      const postData = { ...result.data, userId };
      
      const post = await storage.createForumPost(postData);
      res.status(201).json({ post });
    } catch (error) {
      res.status(500).json({ error: "Failed to create post" });
    }
  });

  app.patch("/api/forum/posts/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      const post = await storage.updateForumPost(id, updates);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }

      res.json({ post });
    } catch (error) {
      res.status(500).json({ error: "Update failed" });
    }
  });

  // Forum Replies routes
  app.get("/api/forum/posts/:postId/replies", async (req, res) => {
    try {
      const { postId } = req.params;
      const replies = await storage.getPostReplies(postId);
      res.json({ replies });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch replies" });
    }
  });

  app.post("/api/forum/replies", async (req, res) => {
    try {
      const result = insertForumReplySchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid reply data", details: result.error.flatten() });
      }

      const userId = "demo-user-id"; // In a real app, get from session/auth
      const replyData = { ...result.data, userId };
      
      const reply = await storage.createForumReply(replyData);
      res.status(201).json({ reply });
    } catch (error) {
      res.status(500).json({ error: "Failed to create reply" });
    }
  });

  app.patch("/api/forum/replies/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      const reply = await storage.updateForumReply(id, updates);
      if (!reply) {
        return res.status(404).json({ error: "Reply not found" });
      }

      res.json({ reply });
    } catch (error) {
      res.status(500).json({ error: "Update failed" });
    }
  });

  // Forum Likes routes
  app.post("/api/forum/likes", async (req, res) => {
    try {
      const result = insertForumLikeSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid like data", details: result.error.flatten() });
      }

      const userId = "demo-user-id"; // In a real app, get from session/auth
      
      // Check if user already liked this item
      const existingLike = await storage.getForumLike(userId, result.data.postId, result.data.replyId);
      if (existingLike) {
        return res.status(400).json({ error: "Already liked" });
      }

      const likeData = { ...result.data, userId };
      const like = await storage.createForumLike(likeData);
      res.status(201).json({ like });
    } catch (error) {
      res.status(500).json({ error: "Failed to create like" });
    }
  });

  app.delete("/api/forum/likes/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteForumLike(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete like" });
    }
  });

  app.get("/api/forum/posts/:postId/likes", async (req, res) => {
    try {
      const { postId } = req.params;
      const likes = await storage.getPostLikes(postId);
      res.json({ likes });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch likes" });
    }
  });

  app.get("/api/forum/replies/:replyId/likes", async (req, res) => {
    try {
      const { replyId } = req.params;
      const likes = await storage.getReplyLikes(replyId);
      res.json({ likes });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch likes" });
    }
  });

  // Conflict Categories routes
  app.get("/api/conflicts/categories", async (req, res) => {
    try {
      const categories = await storage.getConflictCategories();
      res.json({ categories });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch conflict categories" });
    }
  });

  app.get("/api/conflicts/categories/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const category = await storage.getConflictCategory(id);
      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json({ category });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch conflict category" });
    }
  });

  app.post("/api/conflicts/categories", async (req, res) => {
    try {
      const result = insertConflictCategorySchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid category data", details: result.error.flatten() });
      }

      const category = await storage.createConflictCategory(result.data);
      res.status(201).json({ category });
    } catch (error) {
      res.status(500).json({ error: "Failed to create conflict category" });
    }
  });

  // Conflict Cases routes
  app.get("/api/conflicts/cases", async (req, res) => {
    try {
      const { status, limit, offset } = req.query;
      const cases = await storage.getConflictCases(
        status as string | undefined,
        limit ? parseInt(limit as string) : undefined,
        offset ? parseInt(offset as string) : undefined
      );
      res.json({ cases });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch conflict cases" });
    }
  });

  app.get("/api/conflicts/cases/search", async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ error: "Search query required" });
      }
      const cases = await storage.searchConflictCases(q);
      res.json({ cases });
    } catch (error) {
      res.status(500).json({ error: "Search failed" });
    }
  });

  app.get("/api/conflicts/cases/user/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const cases = await storage.getUserConflictCases(userId);
      res.json({ cases });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user conflict cases" });
    }
  });

  app.get("/api/conflicts/cases/assigned/:officerId", async (req, res) => {
    try {
      const { officerId } = req.params;
      const cases = await storage.getAssignedConflictCases(officerId);
      res.json({ cases });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch assigned conflict cases" });
    }
  });

  app.get("/api/conflicts/cases/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const case_ = await storage.getConflictCase(id);
      if (!case_) {
        return res.status(404).json({ error: "Case not found" });
      }
      res.json({ case: case_ });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch conflict case" });
    }
  });

  app.post("/api/conflicts/cases", async (req, res) => {
    try {
      const result = insertConflictCaseSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid case data", details: result.error.flatten() });
      }

      const userId = "demo-user-id"; // In a real app, get from session/auth
      const caseData = { ...result.data, reportedByUserId: userId };
      
      const case_ = await storage.createConflictCase(caseData);
      res.status(201).json({ case: case_ });
    } catch (error) {
      res.status(500).json({ error: "Failed to create conflict case" });
    }
  });

  app.patch("/api/conflicts/cases/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      const case_ = await storage.updateConflictCase(id, updates);
      if (!case_) {
        return res.status(404).json({ error: "Case not found" });
      }

      res.json({ case: case_ });
    } catch (error) {
      res.status(500).json({ error: "Update failed" });
    }
  });

  // Conflict Documents routes
  app.get("/api/conflicts/cases/:caseId/documents", async (req, res) => {
    try {
      const { caseId } = req.params;
      const documents = await storage.getCaseDocuments(caseId);
      res.json({ documents });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch case documents" });
    }
  });

  app.post("/api/conflicts/documents", upload.single("file"), async (req: Request & { file?: Express.Multer.File }, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const { caseId, description } = req.body;
      if (!caseId) {
        return res.status(400).json({ error: "Case ID required" });
      }

      const userId = "demo-user-id"; // In a real app, get from session/auth

      const document = await storage.createConflictDocument({
        caseId,
        fileName: req.file.originalname,
        filePath: `/uploads/${req.file.filename}`,
        fileType: req.file.mimetype,
        description: description || "",
        uploadedByUserId: userId,
      });

      res.status(201).json({ document });
    } catch (error) {
      res.status(500).json({ error: "Document upload failed" });
    }
  });

  app.delete("/api/conflicts/documents/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteConflictDocument(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete document" });
    }
  });

  // Conflict Messages routes
  app.get("/api/conflicts/cases/:caseId/messages", async (req, res) => {
    try {
      const { caseId } = req.params;
      const messages = await storage.getCaseMessages(caseId);
      res.json({ messages });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch case messages" });
    }
  });

  app.post("/api/conflicts/messages", async (req, res) => {
    try {
      const result = insertConflictMessageSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid message data", details: result.error.flatten() });
      }

      const userId = "demo-user-id"; // In a real app, get from session/auth
      const messageData = { ...result.data, userId };
      
      const message = await storage.createConflictMessage(messageData);
      res.status(201).json({ message });
    } catch (error) {
      res.status(500).json({ error: "Failed to create message" });
    }
  });

  app.patch("/api/conflicts/messages/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      const message = await storage.updateConflictMessage(id, updates);
      if (!message) {
        return res.status(404).json({ error: "Message not found" });
      }

      res.json({ message });
    } catch (error) {
      res.status(500).json({ error: "Update failed" });
    }
  });

  // Conflict Resolutions routes
  app.get("/api/conflicts/cases/:caseId/resolution", async (req, res) => {
    try {
      const { caseId } = req.params;
      const resolution = await storage.getCaseResolution(caseId);
      res.json({ resolution });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch case resolution" });
    }
  });

  app.post("/api/conflicts/resolutions", async (req, res) => {
    try {
      const result = insertConflictResolutionSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: "Invalid resolution data", details: result.error.flatten() });
      }

      const userId = "demo-user-id"; // In a real app, get from session/auth
      const resolutionData = { ...result.data, resolvedByUserId: userId };
      
      const resolution = await storage.createConflictResolution(resolutionData);
      res.status(201).json({ resolution });
    } catch (error) {
      res.status(500).json({ error: "Failed to create resolution" });
    }
  });

  app.patch("/api/conflicts/resolutions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      const resolution = await storage.updateConflictResolution(id, updates);
      if (!resolution) {
        return res.status(404).json({ error: "Resolution not found" });
      }

      res.json({ resolution });
    } catch (error) {
      res.status(500).json({ error: "Update failed" });
    }
  });

  // Serve uploaded files
  app.use("/uploads", express.static(UPLOAD_DIR));

  const httpServer = createServer(app);
  return httpServer;
}
