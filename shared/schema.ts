import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, real, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  path: text("path").notNull(),
  ocrText: text("ocr_text").default(""),
  extracted: jsonb("extracted"),
  status: text("status").notNull().default("uploaded"), // uploaded, processing, processed, failed
  userId: varchar("user_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const claims = pgTable("claims", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  documentId: varchar("document_id").references(() => documents.id).notNull(),
  holderName: text("holder_name").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  area: text("area"),
  status: text("status").notNull().default("pending"), // pending, verified, rejected
  userId: varchar("user_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const forumCategories = pgTable("forum_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const forumPosts = pgTable("forum_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  categoryId: varchar("category_id").references(() => forumCategories.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  likes: integer("likes").default(0).notNull(),
  replies: integer("replies").default(0).notNull(),
  views: integer("views").default(0).notNull(),
  isPinned: text("is_pinned").default("false").notNull(), // "true" or "false"
  isClosed: text("is_closed").default("false").notNull(), // "true" or "false"
  lastActivity: timestamp("last_activity").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const forumReplies = pgTable("forum_replies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  content: text("content").notNull(),
  postId: varchar("post_id").references(() => forumPosts.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  likes: integer("likes").default(0).notNull(),
  parentReplyId: varchar("parent_reply_id").references(() => forumReplies.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const forumLikes = pgTable("forum_likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  postId: varchar("post_id").references(() => forumPosts.id),
  replyId: varchar("reply_id").references(() => forumReplies.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const conflictCategories = pgTable("conflict_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const conflictCases = pgTable("conflict_cases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  categoryId: varchar("category_id").references(() => conflictCategories.id).notNull(),
  status: text("status").notNull().default("active"), // active, under_review, mediation, resolved, escalated
  priority: text("priority").notNull().default("medium"), // low, medium, high, urgent
  involvedParties: text("involved_parties").array().notNull(),
  location: text("location"),
  coordinates: jsonb("coordinates"), // {latitude: number, longitude: number}
  assignedOfficerId: varchar("assigned_officer_id").references(() => users.id),
  reportedByUserId: varchar("reported_by_user_id").references(() => users.id).notNull(),
  lastActivity: timestamp("last_activity").defaultNow().notNull(),
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const conflictDocuments = pgTable("conflict_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseId: varchar("case_id").references(() => conflictCases.id).notNull(),
  documentId: varchar("document_id").references(() => documents.id),
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(),
  fileType: text("file_type").notNull(),
  description: text("description"),
  uploadedByUserId: varchar("uploaded_by_user_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const conflictMessages = pgTable("conflict_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseId: varchar("case_id").references(() => conflictCases.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  messageType: text("message_type").notNull(), // update, comment, status_change, document_added
  title: text("title").notNull(),
  content: text("content").notNull(),
  metadata: jsonb("metadata"), // For storing additional context like old/new status values
  isInternal: text("is_internal").default("false").notNull(), // "true" or "false"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const conflictResolutions = pgTable("conflict_resolutions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseId: varchar("case_id").references(() => conflictCases.id).notNull(),
  resolutionType: text("resolution_type").notNull(), // mediation, arbitration, legal, administrative
  outcome: text("outcome").notNull(),
  resolutionDetails: text("resolution_details").notNull(),
  agreedParties: text("agreed_parties").array(),
  implementationSteps: text("implementation_steps").array(),
  followUpRequired: text("follow_up_required").default("false").notNull(), // "true" or "false"
  resolvedByUserId: varchar("resolved_by_user_id").references(() => users.id).notNull(),
  resolutionDate: timestamp("resolution_date").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
});

export const insertClaimSchema = createInsertSchema(claims).omit({
  id: true,
  createdAt: true,
});

export const insertForumCategorySchema = createInsertSchema(forumCategories).omit({
  id: true,
  createdAt: true,
});

export const insertForumPostSchema = createInsertSchema(forumPosts).omit({
  id: true,
  createdAt: true,
  lastActivity: true,
  likes: true,
  replies: true,
  views: true,
});

export const insertForumReplySchema = createInsertSchema(forumReplies).omit({
  id: true,
  createdAt: true,
  likes: true,
});

export const insertForumLikeSchema = createInsertSchema(forumLikes).omit({
  id: true,
  createdAt: true,
});

export const insertConflictCategorySchema = createInsertSchema(conflictCategories).omit({
  id: true,
  createdAt: true,
});

export const insertConflictCaseSchema = createInsertSchema(conflictCases).omit({
  id: true,
  createdAt: true,
  lastActivity: true,
});

export const insertConflictDocumentSchema = createInsertSchema(conflictDocuments).omit({
  id: true,
  createdAt: true,
});

export const insertConflictMessageSchema = createInsertSchema(conflictMessages).omit({
  id: true,
  createdAt: true,
});

export const insertConflictResolutionSchema = createInsertSchema(conflictResolutions).omit({
  id: true,
  createdAt: true,
  resolutionDate: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;

export type InsertClaim = z.infer<typeof insertClaimSchema>;
export type Claim = typeof claims.$inferSelect;

export type InsertForumCategory = z.infer<typeof insertForumCategorySchema>;
export type ForumCategory = typeof forumCategories.$inferSelect;

export type InsertForumPost = z.infer<typeof insertForumPostSchema>;
export type ForumPost = typeof forumPosts.$inferSelect;

export type InsertForumReply = z.infer<typeof insertForumReplySchema>;
export type ForumReply = typeof forumReplies.$inferSelect;

export type InsertForumLike = z.infer<typeof insertForumLikeSchema>;
export type ForumLike = typeof forumLikes.$inferSelect;

export type InsertConflictCategory = z.infer<typeof insertConflictCategorySchema>;
export type ConflictCategory = typeof conflictCategories.$inferSelect;

export type InsertConflictCase = z.infer<typeof insertConflictCaseSchema>;
export type ConflictCase = typeof conflictCases.$inferSelect;

export type InsertConflictDocument = z.infer<typeof insertConflictDocumentSchema>;
export type ConflictDocument = typeof conflictDocuments.$inferSelect;

export type InsertConflictMessage = z.infer<typeof insertConflictMessageSchema>;
export type ConflictMessage = typeof conflictMessages.$inferSelect;

export type InsertConflictResolution = z.infer<typeof insertConflictResolutionSchema>;
export type ConflictResolution = typeof conflictResolutions.$inferSelect;
