import { type User, type InsertUser, type Document, type InsertDocument, type Claim, type InsertClaim, type ForumCategory, type InsertForumCategory, type ForumPost, type InsertForumPost, type ForumReply, type InsertForumReply, type ForumLike, type InsertForumLike, type ConflictCategory, type InsertConflictCategory, type ConflictCase, type InsertConflictCase, type ConflictDocument, type InsertConflictDocument, type ConflictMessage, type InsertConflictMessage, type ConflictResolution, type InsertConflictResolution } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getDocument(id: string): Promise<Document | undefined>;
  getUserDocuments(userId: string): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  updateDocument(id: string, updates: Partial<Document>): Promise<Document | undefined>;

  getClaim(id: string): Promise<Claim | undefined>;
  getUserClaims(userId: string): Promise<Claim[]>;
  getAllClaims(): Promise<Claim[]>;
  createClaim(claim: InsertClaim): Promise<Claim>;
  updateClaim(id: string, updates: Partial<Claim>): Promise<Claim | undefined>;

  // Forum Categories
  getForumCategories(): Promise<ForumCategory[]>;
  getForumCategory(id: string): Promise<ForumCategory | undefined>;
  createForumCategory(category: InsertForumCategory): Promise<ForumCategory>;

  // Forum Posts
  getForumPost(id: string): Promise<ForumPost | undefined>;
  getForumPosts(categoryId?: string, limit?: number, offset?: number): Promise<ForumPost[]>;
  searchForumPosts(query: string): Promise<ForumPost[]>;
  getTrendingPosts(limit?: number): Promise<ForumPost[]>;
  getRecentPosts(limit?: number): Promise<ForumPost[]>;
  createForumPost(post: InsertForumPost): Promise<ForumPost>;
  updateForumPost(id: string, updates: Partial<ForumPost>): Promise<ForumPost | undefined>;
  incrementPostViews(id: string): Promise<void>;

  // Forum Replies
  getForumReply(id: string): Promise<ForumReply | undefined>;
  getPostReplies(postId: string): Promise<ForumReply[]>;
  createForumReply(reply: InsertForumReply): Promise<ForumReply>;
  updateForumReply(id: string, updates: Partial<ForumReply>): Promise<ForumReply | undefined>;

  // Forum Likes
  getForumLike(userId: string, postId?: string, replyId?: string): Promise<ForumLike | undefined>;
  createForumLike(like: InsertForumLike): Promise<ForumLike>;
  deleteForumLike(id: string): Promise<void>;
  getPostLikes(postId: string): Promise<ForumLike[]>;
  getReplyLikes(replyId: string): Promise<ForumLike[]>;

  // Conflict Categories
  getConflictCategories(): Promise<ConflictCategory[]>;
  getConflictCategory(id: string): Promise<ConflictCategory | undefined>;
  createConflictCategory(category: InsertConflictCategory): Promise<ConflictCategory>;

  // Conflict Cases
  getConflictCase(id: string): Promise<ConflictCase | undefined>;
  getConflictCases(status?: string, limit?: number, offset?: number): Promise<ConflictCase[]>;
  searchConflictCases(query: string): Promise<ConflictCase[]>;
  getUserConflictCases(userId: string): Promise<ConflictCase[]>;
  getAssignedConflictCases(officerId: string): Promise<ConflictCase[]>;
  createConflictCase(case_: InsertConflictCase): Promise<ConflictCase>;
  updateConflictCase(id: string, updates: Partial<ConflictCase>): Promise<ConflictCase | undefined>;

  // Conflict Documents
  getConflictDocument(id: string): Promise<ConflictDocument | undefined>;
  getCaseDocuments(caseId: string): Promise<ConflictDocument[]>;
  createConflictDocument(document: InsertConflictDocument): Promise<ConflictDocument>;
  deleteConflictDocument(id: string): Promise<void>;

  // Conflict Messages
  getConflictMessage(id: string): Promise<ConflictMessage | undefined>;
  getCaseMessages(caseId: string): Promise<ConflictMessage[]>;
  createConflictMessage(message: InsertConflictMessage): Promise<ConflictMessage>;
  updateConflictMessage(id: string, updates: Partial<ConflictMessage>): Promise<ConflictMessage | undefined>;

  // Conflict Resolutions
  getConflictResolution(id: string): Promise<ConflictResolution | undefined>;
  getCaseResolution(caseId: string): Promise<ConflictResolution | undefined>;
  createConflictResolution(resolution: InsertConflictResolution): Promise<ConflictResolution>;
  updateConflictResolution(id: string, updates: Partial<ConflictResolution>): Promise<ConflictResolution | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private documents: Map<string, Document>;
  private claims: Map<string, Claim>;
  private forumCategories: Map<string, ForumCategory>;
  private forumPosts: Map<string, ForumPost>;
  private forumReplies: Map<string, ForumReply>;
  private forumLikes: Map<string, ForumLike>;
  private conflictCategories: Map<string, ConflictCategory>;
  private conflictCases: Map<string, ConflictCase>;
  private conflictDocuments: Map<string, ConflictDocument>;
  private conflictMessages: Map<string, ConflictMessage>;
  private conflictResolutions: Map<string, ConflictResolution>;

  constructor() {
    this.users = new Map();
    this.documents = new Map();
    this.claims = new Map();
    this.forumCategories = new Map();
    this.forumPosts = new Map();
    this.forumReplies = new Map();
    this.forumLikes = new Map();
    this.conflictCategories = new Map();
    this.conflictCases = new Map();
    this.conflictDocuments = new Map();
    this.conflictMessages = new Map();
    this.conflictResolutions = new Map();
    
    // Add demo user
    const demoUser: User = {
      id: "demo-user-id",
      username: "demo",
      email: "demo@example.com",
      name: "Demo User",
      password: "demo123",
      createdAt: new Date(),
    };
    this.users.set(demoUser.id, demoUser);

    // Add demo forum categories
    const categories: ForumCategory[] = [
      {
        id: "general",
        name: "General Discussion",
        description: "General community discussions and introductions",
        icon: "fas fa-comments",
        color: "from-blue-500 to-cyan-600",
        createdAt: new Date(),
      },
      {
        id: "document-help",
        name: "Document Help",
        description: "Help with document scanning and processing",
        icon: "fas fa-file-alt",
        color: "from-green-500 to-emerald-600",
        createdAt: new Date(),
      },
      {
        id: "claims-support",
        name: "Claims Support",
        description: "Support with forest rights claims and verification",
        icon: "fas fa-map-marker-alt",
        color: "from-orange-500 to-red-600",
        createdAt: new Date(),
      },
      {
        id: "government-schemes",
        name: "Government Schemes",
        description: "Information about government welfare schemes",
        icon: "fas fa-landmark",
        color: "from-purple-500 to-indigo-600",
        createdAt: new Date(),
      },
      {
        id: "technical-issues",
        name: "Technical Issues",
        description: "Technical support and troubleshooting",
        icon: "fas fa-tools",
        color: "from-gray-500 to-slate-600",
        createdAt: new Date(),
      }
    ];

    categories.forEach(category => {
      this.forumCategories.set(category.id, category);
    });

    // Add demo forum posts
    const now = new Date();
    const demoPosts: ForumPost[] = [
      {
        id: "post-1",
        title: "How to scan documents properly for best OCR results?",
        content: "I'm having trouble getting good text extraction from my scanned documents. Any tips for better scanning?",
        categoryId: "document-help",
        userId: "demo-user-id",
        likes: 5,
        replies: 3,
        views: 25,
        isPinned: "false",
        isClosed: "false",
        lastActivity: now,
        createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000), // 1 day ago
      },
      {
        id: "post-2",
        title: "Welcome to the FRA Atlas Community!",
        content: "Welcome everyone! This is our community forum where we can help each other with forest rights documentation and claims. Please introduce yourself!",
        categoryId: "general",
        userId: "demo-user-id",
        likes: 12,
        replies: 8,
        views: 45,
        isPinned: "true",
        isClosed: "false",
        lastActivity: now,
        createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      },
      {
        id: "post-3",
        title: "GPS coordinates not showing correctly",
        content: "My GPS coordinates seem off when I create a new claim. The location shows in the wrong area on the map. How can I fix this?",
        categoryId: "technical-issues",
        userId: "demo-user-id",
        likes: 2,
        replies: 1,
        views: 15,
        isPinned: "false",
        isClosed: "false",
        lastActivity: new Date(now.getTime() - 2 * 60 * 60 * 1000), // 2 hours ago
        createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      }
    ];

    demoPosts.forEach(post => {
      this.forumPosts.set(post.id, post);
    });

    // Add demo conflict categories
    const conflictCategories: ConflictCategory[] = [
      {
        id: "land-boundary",
        name: "Land Boundary Disputes",
        description: "Conflicts related to forest land boundaries and territorial disputes",
        icon: "fas fa-border-all",
        color: "from-red-500 to-orange-600",
        createdAt: new Date(),
      },
      {
        id: "documentation-issues",
        name: "Documentation Issues",
        description: "Problems with forest rights documentation and certificate validity",
        icon: "fas fa-file-medical",
        color: "from-blue-500 to-indigo-600",
        createdAt: new Date(),
      },
      {
        id: "rights-verification",
        name: "Rights Verification",
        description: "Disputes regarding verification of forest rights claims",
        icon: "fas fa-shield-check",
        color: "from-green-500 to-teal-600",
        createdAt: new Date(),
      },
      {
        id: "authority-disputes",
        name: "Authority Disputes",
        description: "Conflicts with government authorities and administrative decisions",
        icon: "fas fa-gavel",
        color: "from-purple-500 to-pink-600",
        createdAt: new Date(),
      },
      {
        id: "community-conflicts",
        name: "Community Conflicts",
        description: "Inter-community disputes over forest resources and access",
        icon: "fas fa-users",
        color: "from-amber-500 to-yellow-600",
        createdAt: new Date(),
      }
    ];

    conflictCategories.forEach(category => {
      this.conflictCategories.set(category.id, category);
    });

    // Add demo conflict cases
    const demoConflictCases: ConflictCase[] = [
      {
        id: "case-1",
        title: "Boundary Dispute - Village Mahunag Forest Area",
        description: "Dispute over forest land boundaries between two villages regarding community forest rights",
        categoryId: "land-boundary",
        status: "active",
        priority: "high",
        involvedParties: ["Mahunag Village", "Kharsia Village", "Forest Department"],
        location: "Mahunag Forest Area, Chhattisgarh",
        coordinates: { latitude: 21.9, longitude: 82.6 },
        assignedOfficerId: "demo-user-id",
        reportedByUserId: "demo-user-id",
        lastActivity: new Date(),
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      },
      {
        id: "case-2", 
        title: "Forest Rights Certificate Authentication",
        description: "Verification dispute for forest rights certificate issued in 2019",
        categoryId: "rights-verification",
        status: "under_review",
        priority: "medium",
        involvedParties: ["Ram Singh", "District Collector Office"],
        location: "Bastar District, Chhattisgarh",
        coordinates: { latitude: 19.8, longitude: 81.9 },
        assignedOfficerId: "demo-user-id",
        reportedByUserId: "demo-user-id",
        lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
        createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000), // 12 days ago
      }
    ];

    demoConflictCases.forEach(case_ => {
      this.conflictCases.set(case_.id, case_);
    });

    // Add demo conflict messages for case timeline
    const demoConflictMessages: ConflictMessage[] = [
      {
        id: "msg-1",
        caseId: "case-1",
        userId: "demo-user-id",
        messageType: "status_change",
        title: "Case Status Updated",
        content: "Case status changed from 'pending' to 'active'. Site inspection scheduled.",
        metadata: { oldStatus: "pending", newStatus: "active" },
        isInternal: "false",
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      },
      {
        id: "msg-2",
        caseId: "case-1",
        userId: "demo-user-id",
        messageType: "comment",
        title: "Site Inspection Report",
        content: "Site inspection completed. Clear evidence of boundary overlap found. Recommending mediation between parties.",
        metadata: null,
        isInternal: "false",
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      }
    ];

    demoConflictMessages.forEach(message => {
      this.conflictMessages.set(message.id, message);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, createdAt: new Date() };
    this.users.set(id, user);
    return user;
  }

  async getDocument(id: string): Promise<Document | undefined> {
    return this.documents.get(id);
  }

  async getUserDocuments(userId: string): Promise<Document[]> {
    return Array.from(this.documents.values()).filter(
      (doc) => doc.userId === userId,
    );
  }

  async createDocument(document: InsertDocument): Promise<Document> {
    const id = randomUUID();
    const newDocument: Document = { 
      ...document, 
      id, 
      createdAt: new Date(),
      status: document.status || "uploaded",
      ocrText: document.ocrText || "",
      extracted: document.extracted || null
    };
    this.documents.set(id, newDocument);
    return newDocument;
  }

  async updateDocument(id: string, updates: Partial<Document>): Promise<Document | undefined> {
    const document = this.documents.get(id);
    if (!document) return undefined;

    const updatedDocument = { ...document, ...updates };
    this.documents.set(id, updatedDocument);
    return updatedDocument;
  }

  async getClaim(id: string): Promise<Claim | undefined> {
    return this.claims.get(id);
  }

  async getUserClaims(userId: string): Promise<Claim[]> {
    return Array.from(this.claims.values()).filter(
      (claim) => claim.userId === userId,
    );
  }

  async getAllClaims(): Promise<Claim[]> {
    return Array.from(this.claims.values());
  }

  async createClaim(claim: InsertClaim): Promise<Claim> {
    const id = randomUUID();
    const newClaim: Claim = { 
      ...claim, 
      id, 
      createdAt: new Date(),
      status: claim.status || "pending",
      area: claim.area || null
    };
    this.claims.set(id, newClaim);
    return newClaim;
  }

  async updateClaim(id: string, updates: Partial<Claim>): Promise<Claim | undefined> {
    const claim = this.claims.get(id);
    if (!claim) return undefined;

    const updatedClaim = { ...claim, ...updates };
    this.claims.set(id, updatedClaim);
    return updatedClaim;
  }

  // Forum Categories
  async getForumCategories(): Promise<ForumCategory[]> {
    return Array.from(this.forumCategories.values());
  }

  async getForumCategory(id: string): Promise<ForumCategory | undefined> {
    return this.forumCategories.get(id);
  }

  async createForumCategory(category: InsertForumCategory): Promise<ForumCategory> {
    const id = randomUUID();
    const newCategory: ForumCategory = { 
      ...category, 
      id, 
      createdAt: new Date() 
    };
    this.forumCategories.set(id, newCategory);
    return newCategory;
  }

  // Forum Posts
  async getForumPost(id: string): Promise<ForumPost | undefined> {
    return this.forumPosts.get(id);
  }

  async getForumPosts(categoryId?: string, limit?: number, offset?: number): Promise<ForumPost[]> {
    let posts = Array.from(this.forumPosts.values());
    
    if (categoryId) {
      posts = posts.filter(post => post.categoryId === categoryId);
    }
    
    // Sort by lastActivity (most recent first)
    posts.sort((a, b) => b.lastActivity.getTime() - a.lastActivity.getTime());
    
    // Apply pagination
    const start = offset || 0;
    const end = limit ? start + limit : undefined;
    return posts.slice(start, end);
  }

  async searchForumPosts(query: string): Promise<ForumPost[]> {
    const searchTerms = query.toLowerCase().split(' ');
    return Array.from(this.forumPosts.values()).filter(post => {
      const searchText = `${post.title} ${post.content}`.toLowerCase();
      return searchTerms.some(term => searchText.includes(term));
    });
  }

  async getTrendingPosts(limit = 10): Promise<ForumPost[]> {
    return Array.from(this.forumPosts.values())
      .sort((a, b) => (b.likes + b.replies + b.views) - (a.likes + a.replies + a.views))
      .slice(0, limit);
  }

  async getRecentPosts(limit = 10): Promise<ForumPost[]> {
    return Array.from(this.forumPosts.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async createForumPost(post: InsertForumPost): Promise<ForumPost> {
    const id = randomUUID();
    const now = new Date();
    const newPost: ForumPost = { 
      ...post, 
      id, 
      createdAt: now,
      lastActivity: now,
      likes: 0,
      replies: 0,
      views: 0,
      isPinned: post.isPinned || "false",
      isClosed: post.isClosed || "false"
    };
    this.forumPosts.set(id, newPost);
    return newPost;
  }

  async updateForumPost(id: string, updates: Partial<ForumPost>): Promise<ForumPost | undefined> {
    const post = this.forumPosts.get(id);
    if (!post) return undefined;

    const updatedPost = { ...post, ...updates, lastActivity: new Date() };
    this.forumPosts.set(id, updatedPost);
    return updatedPost;
  }

  async incrementPostViews(id: string): Promise<void> {
    const post = this.forumPosts.get(id);
    if (post) {
      post.views += 1;
      this.forumPosts.set(id, post);
    }
  }

  // Forum Replies
  async getForumReply(id: string): Promise<ForumReply | undefined> {
    return this.forumReplies.get(id);
  }

  async getPostReplies(postId: string): Promise<ForumReply[]> {
    return Array.from(this.forumReplies.values())
      .filter(reply => reply.postId === postId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createForumReply(reply: InsertForumReply): Promise<ForumReply> {
    const id = randomUUID();
    const newReply: ForumReply = { 
      ...reply, 
      id, 
      createdAt: new Date(),
      likes: 0,
      parentReplyId: reply.parentReplyId || null
    };
    this.forumReplies.set(id, newReply);

    // Increment reply count on post
    const post = this.forumPosts.get(reply.postId);
    if (post) {
      post.replies += 1;
      post.lastActivity = new Date();
      this.forumPosts.set(reply.postId, post);
    }

    return newReply;
  }

  async updateForumReply(id: string, updates: Partial<ForumReply>): Promise<ForumReply | undefined> {
    const reply = this.forumReplies.get(id);
    if (!reply) return undefined;

    const updatedReply = { ...reply, ...updates };
    this.forumReplies.set(id, updatedReply);
    return updatedReply;
  }

  // Forum Likes
  async getForumLike(userId: string, postId?: string, replyId?: string): Promise<ForumLike | undefined> {
    return Array.from(this.forumLikes.values()).find(like => 
      like.userId === userId && 
      like.postId === postId && 
      like.replyId === replyId
    );
  }

  async createForumLike(like: InsertForumLike): Promise<ForumLike> {
    const id = randomUUID();
    const newLike: ForumLike = { 
      ...like, 
      id, 
      createdAt: new Date(),
      postId: like.postId || null,
      replyId: like.replyId || null
    };
    this.forumLikes.set(id, newLike);

    // Increment like count
    if (like.postId) {
      const post = this.forumPosts.get(like.postId);
      if (post) {
        post.likes += 1;
        this.forumPosts.set(like.postId, post);
      }
    } else if (like.replyId) {
      const reply = this.forumReplies.get(like.replyId);
      if (reply) {
        reply.likes += 1;
        this.forumReplies.set(like.replyId, reply);
      }
    }

    return newLike;
  }

  async deleteForumLike(id: string): Promise<void> {
    const like = this.forumLikes.get(id);
    if (!like) return;

    // Decrement like count
    if (like.postId) {
      const post = this.forumPosts.get(like.postId);
      if (post) {
        post.likes = Math.max(0, post.likes - 1);
        this.forumPosts.set(like.postId, post);
      }
    } else if (like.replyId) {
      const reply = this.forumReplies.get(like.replyId);
      if (reply) {
        reply.likes = Math.max(0, reply.likes - 1);
        this.forumReplies.set(like.replyId, reply);
      }
    }

    this.forumLikes.delete(id);
  }

  async getPostLikes(postId: string): Promise<ForumLike[]> {
    return Array.from(this.forumLikes.values()).filter(like => like.postId === postId);
  }

  async getReplyLikes(replyId: string): Promise<ForumLike[]> {
    return Array.from(this.forumLikes.values()).filter(like => like.replyId === replyId);
  }

  // Conflict Categories
  async getConflictCategories(): Promise<ConflictCategory[]> {
    return Array.from(this.conflictCategories.values())
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  async getConflictCategory(id: string): Promise<ConflictCategory | undefined> {
    return this.conflictCategories.get(id);
  }

  async createConflictCategory(category: InsertConflictCategory): Promise<ConflictCategory> {
    const id = randomUUID();
    const newCategory: ConflictCategory = { 
      ...category, 
      id, 
      createdAt: new Date()
    };
    this.conflictCategories.set(id, newCategory);
    return newCategory;
  }

  // Conflict Cases
  async getConflictCase(id: string): Promise<ConflictCase | undefined> {
    return this.conflictCases.get(id);
  }

  async getConflictCases(status?: string, limit = 50, offset = 0): Promise<ConflictCase[]> {
    let cases = Array.from(this.conflictCases.values());
    
    if (status) {
      cases = cases.filter(case_ => case_.status === status);
    }
    
    return cases
      .sort((a, b) => b.lastActivity.getTime() - a.lastActivity.getTime())
      .slice(offset, offset + limit);
  }

  async searchConflictCases(query: string): Promise<ConflictCase[]> {
    const searchTerms = query.toLowerCase().split(' ').filter(term => term.length > 0);
    
    return Array.from(this.conflictCases.values()).filter(case_ => {
      const searchText = `${case_.title} ${case_.description} ${case_.location || ''} ${case_.involvedParties.join(' ')}`.toLowerCase();
      return searchTerms.some(term => searchText.includes(term));
    });
  }

  async getUserConflictCases(userId: string): Promise<ConflictCase[]> {
    return Array.from(this.conflictCases.values())
      .filter(case_ => case_.reportedByUserId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getAssignedConflictCases(officerId: string): Promise<ConflictCase[]> {
    return Array.from(this.conflictCases.values())
      .filter(case_ => case_.assignedOfficerId === officerId)
      .sort((a, b) => b.lastActivity.getTime() - a.lastActivity.getTime());
  }

  async createConflictCase(case_: InsertConflictCase): Promise<ConflictCase> {
    const id = randomUUID();
    const now = new Date();
    const newCase: ConflictCase = { 
      ...case_, 
      id, 
      createdAt: now,
      lastActivity: now,
      status: case_.status || "active",
      priority: case_.priority || "medium"
    };
    this.conflictCases.set(id, newCase);
    return newCase;
  }

  async updateConflictCase(id: string, updates: Partial<ConflictCase>): Promise<ConflictCase | undefined> {
    const case_ = this.conflictCases.get(id);
    if (!case_) return undefined;

    const updatedCase = { ...case_, ...updates, lastActivity: new Date() };
    this.conflictCases.set(id, updatedCase);
    return updatedCase;
  }

  // Conflict Documents
  async getConflictDocument(id: string): Promise<ConflictDocument | undefined> {
    return this.conflictDocuments.get(id);
  }

  async getCaseDocuments(caseId: string): Promise<ConflictDocument[]> {
    return Array.from(this.conflictDocuments.values())
      .filter(doc => doc.caseId === caseId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createConflictDocument(document: InsertConflictDocument): Promise<ConflictDocument> {
    const id = randomUUID();
    const newDocument: ConflictDocument = { 
      ...document, 
      id, 
      createdAt: new Date()
    };
    this.conflictDocuments.set(id, newDocument);
    return newDocument;
  }

  async deleteConflictDocument(id: string): Promise<void> {
    this.conflictDocuments.delete(id);
  }

  // Conflict Messages
  async getConflictMessage(id: string): Promise<ConflictMessage | undefined> {
    return this.conflictMessages.get(id);
  }

  async getCaseMessages(caseId: string): Promise<ConflictMessage[]> {
    return Array.from(this.conflictMessages.values())
      .filter(message => message.caseId === caseId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createConflictMessage(message: InsertConflictMessage): Promise<ConflictMessage> {
    const id = randomUUID();
    const newMessage: ConflictMessage = { 
      ...message, 
      id, 
      createdAt: new Date(),
      isInternal: message.isInternal || "false"
    };
    this.conflictMessages.set(id, newMessage);

    // Update case last activity
    const case_ = this.conflictCases.get(message.caseId);
    if (case_) {
      case_.lastActivity = new Date();
      this.conflictCases.set(message.caseId, case_);
    }

    return newMessage;
  }

  async updateConflictMessage(id: string, updates: Partial<ConflictMessage>): Promise<ConflictMessage | undefined> {
    const message = this.conflictMessages.get(id);
    if (!message) return undefined;

    const updatedMessage = { ...message, ...updates };
    this.conflictMessages.set(id, updatedMessage);
    return updatedMessage;
  }

  // Conflict Resolutions
  async getConflictResolution(id: string): Promise<ConflictResolution | undefined> {
    return this.conflictResolutions.get(id);
  }

  async getCaseResolution(caseId: string): Promise<ConflictResolution | undefined> {
    return Array.from(this.conflictResolutions.values()).find(resolution => resolution.caseId === caseId);
  }

  async createConflictResolution(resolution: InsertConflictResolution): Promise<ConflictResolution> {
    const id = randomUUID();
    const now = new Date();
    const newResolution: ConflictResolution = { 
      ...resolution, 
      id, 
      createdAt: now,
      resolutionDate: now,
      followUpRequired: resolution.followUpRequired || "false"
    };
    this.conflictResolutions.set(id, newResolution);

    // Update case status to resolved
    const case_ = this.conflictCases.get(resolution.caseId);
    if (case_) {
      case_.status = "resolved";
      case_.lastActivity = now;
      this.conflictCases.set(resolution.caseId, case_);
    }

    return newResolution;
  }

  async updateConflictResolution(id: string, updates: Partial<ConflictResolution>): Promise<ConflictResolution | undefined> {
    const resolution = this.conflictResolutions.get(id);
    if (!resolution) return undefined;

    const updatedResolution = { ...resolution, ...updates };
    this.conflictResolutions.set(id, updatedResolution);
    return updatedResolution;
  }
}

export const storage = new MemStorage();
