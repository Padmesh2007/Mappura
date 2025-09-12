import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { formatDistance } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ForumCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  createdAt: string;
}

interface ForumPost {
  id: string;
  title: string;
  content: string;
  categoryId: string;
  userId: string;
  likes: number;
  replies: number;
  views: number;
  isPinned: string;
  isClosed: string;
  lastActivity: string;
  createdAt: string;
}

interface ForumReply {
  id: string;
  content: string;
  postId: string;
  userId: string;
  likes: number;
  parentReplyId: string | null;
  createdAt: string;
}

const postFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title too long"),
  content: z.string().min(1, "Content is required"),
  categoryId: z.string().min(1, "Category is required"),
});

const replyFormSchema = z.object({
  content: z.string().min(1, "Reply content is required"),
});

type PostFormData = z.infer<typeof postFormSchema>;
type ReplyFormData = z.infer<typeof replyFormSchema>;

export default function CommunityForum() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedPost, setSelectedPost] = useState<ForumPost | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("recent");
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [showReplies, setShowReplies] = useState(false);

  // Form setup
  const postForm = useForm<PostFormData>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      title: "",
      content: "",
      categoryId: "",
    },
  });

  const replyForm = useForm<ReplyFormData>({
    resolver: zodResolver(replyFormSchema),
    defaultValues: {
      content: "",
    },
  });

  // Data fetching
  const { data: categoriesData } = useQuery({
    queryKey: ["/api/forum/categories"],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: postsData, isLoading: postsLoading } = useQuery({
    queryKey: ["/api/forum/posts", selectedCategory === "all" ? undefined : selectedCategory],
    staleTime: 60 * 1000, // 1 minute
  });

  const { data: trendingData } = useQuery({
    queryKey: ["/api/forum/posts/trending"],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: recentData } = useQuery({
    queryKey: ["/api/forum/posts/recent"],
    staleTime: 60 * 1000, // 1 minute
  });

  const { data: repliesData } = useQuery({
    queryKey: ["/api/forum/posts", selectedPost?.id, "replies"],
    enabled: !!selectedPost,
    staleTime: 30 * 1000, // 30 seconds
  });

  // Search query
  const { data: searchResults } = useQuery({
    queryKey: ["/api/forum/posts/search", searchQuery],
    enabled: searchQuery.length > 2,
    staleTime: 30 * 1000, // 30 seconds
  });

  // Mutations
  const createPostMutation = useMutation({
    mutationFn: (data: PostFormData) => apiRequest("/api/forum/posts", {
      method: "POST",
      body: JSON.stringify(data),
    }),
    onSuccess: () => {
      toast({ title: t("forum.postCreated") || "Post created successfully!" });
      setIsCreatePostOpen(false);
      postForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/forum/posts"] });
    },
    onError: () => {
      toast({ title: t("common.error"), description: t("forum.postCreateFailed") || "Failed to create post", variant: "destructive" });
    },
  });

  const createReplyMutation = useMutation({
    mutationFn: (data: { content: string; postId: string }) => apiRequest("/api/forum/replies", {
      method: "POST",
      body: JSON.stringify(data),
    }),
    onSuccess: () => {
      toast({ title: t("forum.replyCreated") || "Reply posted successfully!" });
      replyForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/forum/posts", selectedPost?.id, "replies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/forum/posts"] });
    },
    onError: () => {
      toast({ title: t("common.error"), description: t("forum.replyCreateFailed") || "Failed to post reply", variant: "destructive" });
    },
  });

  const likeMutation = useMutation({
    mutationFn: (data: { postId?: string; replyId?: string }) => apiRequest("/api/forum/likes", {
      method: "POST",
      body: JSON.stringify(data),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forum/posts"] });
      if (selectedPost) {
        queryClient.invalidateQueries({ queryKey: ["/api/forum/posts", selectedPost.id, "replies"] });
      }
    },
  });

  const categories = categoriesData?.categories || [];
  const posts = searchQuery.length > 2 ? searchResults?.posts || [] : postsData?.posts || [];
  const trendingPosts = trendingData?.posts || [];
  const recentPosts = recentData?.posts || [];
  const replies = repliesData?.replies || [];

  const filteredPosts = activeTab === "trending" ? trendingPosts : 
                       activeTab === "recent" ? recentPosts : posts;

  const onSubmitPost = (data: PostFormData) => {
    createPostMutation.mutate(data);
  };

  const onSubmitReply = (data: ReplyFormData) => {
    if (!selectedPost) return;
    createReplyMutation.mutate({
      content: data.content,
      postId: selectedPost.id,
    });
  };

  const handleLike = (postId?: string, replyId?: string) => {
    likeMutation.mutate({ postId, replyId });
  };

  const handlePostClick = (post: ForumPost) => {
    setSelectedPost(post);
    setShowReplies(true);
  };

  const getCategoryById = (id: string) => {
    return categories.find((cat: ForumCategory) => cat.id === id);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring", stiffness: 120, damping: 12 }
    }
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in-up" data-testid="community-forum">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div className="flex items-center space-x-4">
          <motion.div
            animate={{
              rotate: [0, 10, -10, 0],
              transition: { duration: 2, repeat: Infinity, ease: "easeInOut" }
            }}
            className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center text-white shadow-lg"
          >
            <i className="fas fa-comments text-xl" />
          </motion.div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {t("forum.title")}
            </h1>
            <p className="text-muted-foreground">
              {t("forum.subtitle")}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Input
              placeholder={t("forum.searchForum")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-full sm:w-80"
              data-testid="input-search-forum"
            />
            <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
          </div>
          
          <Dialog open={isCreatePostOpen} onOpenChange={setIsCreatePostOpen}>
            <DialogTrigger asChild>
              <Button 
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                data-testid="button-new-post"
              >
                <i className="fas fa-plus mr-2" />
                {t("forum.newPost")}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>{t("forum.createNewPost")}</DialogTitle>
                <DialogDescription>
                  {t("forum.createPostDescription")}
                </DialogDescription>
              </DialogHeader>
              <Form {...postForm}>
                <form onSubmit={postForm.handleSubmit(onSubmitPost)} className="space-y-4">
                  <FormField
                    control={postForm.control}
                    name="categoryId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("forum.category")}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-category">
                              <SelectValue placeholder={t("forum.selectCategory")} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map((category: ForumCategory) => (
                              <SelectItem key={category.id} value={category.id}>
                                <div className="flex items-center space-x-2">
                                  <i className={category.icon} />
                                  <span>{category.name}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={postForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("forum.postTitle")}</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={t("forum.enterTitle")} 
                            {...field} 
                            data-testid="input-post-title"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={postForm.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("forum.postContent")}</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder={t("forum.enterContent")} 
                            rows={4}
                            {...field}
                            data-testid="textarea-post-content"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end space-x-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsCreatePostOpen(false)}
                      data-testid="button-cancel-post"
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createPostMutation.isPending}
                      data-testid="button-submit-post"
                    >
                      {createPostMutation.isPending ? t("common.saving") : t("common.submit")}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Categories Sidebar */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-1"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <i className="fas fa-folder text-blue-600" />
                <span>{t("forum.categories")}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <motion.div variants={itemVariants}>
                <Button
                  variant={selectedCategory === "all" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setSelectedCategory("all")}
                  data-testid="category-all"
                >
                  <i className="fas fa-comments mr-2" />
                  {t("forum.allPosts")}
                </Button>
              </motion.div>
              {categories.map((category: ForumCategory) => (
                <motion.div key={category.id} variants={itemVariants}>
                  <Button
                    variant={selectedCategory === category.id ? "default" : "ghost"}
                    className="w-full justify-start"
                    onClick={() => setSelectedCategory(category.id)}
                    data-testid={`category-${category.id}`}
                  >
                    <i className={`${category.icon} mr-2`} />
                    {category.name}
                  </Button>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="recent" data-testid="tab-recent">
                {t("forum.recent")}
              </TabsTrigger>
              <TabsTrigger value="trending" data-testid="tab-trending">
                {t("forum.trending")}
              </TabsTrigger>
              <TabsTrigger value="all" data-testid="tab-all">
                All Posts
              </TabsTrigger>
            </TabsList>

            <TabsContent value="recent" className="space-y-4">
              <PostsList 
                posts={recentPosts} 
                categories={categories}
                onPostClick={handlePostClick}
                onLike={handleLike}
                isLoading={postsLoading}
              />
            </TabsContent>

            <TabsContent value="trending" className="space-y-4">
              <PostsList 
                posts={trendingPosts} 
                categories={categories}
                onPostClick={handlePostClick}
                onLike={handleLike}
                isLoading={postsLoading}
              />
            </TabsContent>

            <TabsContent value="all" className="space-y-4">
              <PostsList 
                posts={filteredPosts} 
                categories={categories}
                onPostClick={handlePostClick}
                onLike={handleLike}
                isLoading={postsLoading}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Post Detail Modal */}
      <Dialog open={showReplies} onOpenChange={setShowReplies}>
        <DialogContent className="sm:max-w-4xl max-h-[80vh] overflow-y-auto">
          {selectedPost && (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <DialogTitle className="text-xl font-bold text-left">
                      {selectedPost.title}
                    </DialogTitle>
                    <div className="flex items-center space-x-4 mt-2">
                      <Badge variant="secondary">
                        {getCategoryById(selectedPost.categoryId)?.name}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {formatDistance(new Date(selectedPost.createdAt), new Date(), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  {selectedPost.isPinned === "true" && (
                    <Badge variant="default" className="bg-yellow-100 text-yellow-800">
                      <i className="fas fa-thumbtack mr-1" />
                      Pinned
                    </Badge>
                  )}
                </div>
              </DialogHeader>
              
              <div className="space-y-6">
                {/* Original Post */}
                <div className="p-4 bg-card rounded-lg border">
                  <div className="flex items-start space-x-3">
                    <Avatar>
                      <AvatarFallback>
                        <i className="fas fa-user" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Demo User</span>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span><i className="fas fa-eye mr-1" />{selectedPost.views}</span>
                          <span><i className="fas fa-reply mr-1" />{selectedPost.replies}</span>
                          <button
                            onClick={() => handleLike(selectedPost.id)}
                            className="flex items-center space-x-1 hover:text-red-500 transition-colors"
                            data-testid="button-like-post"
                          >
                            <i className="fas fa-heart" />
                            <span>{selectedPost.likes}</span>
                          </button>
                        </div>
                      </div>
                      <p className="mt-2 text-foreground whitespace-pre-wrap">
                        {selectedPost.content}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Replies */}
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center">
                    <i className="fas fa-reply mr-2" />
                    Replies ({replies.length})
                  </h3>
                  
                  {replies.map((reply: ForumReply) => (
                    <div key={reply.id} className="p-4 bg-muted/50 rounded-lg">
                      <div className="flex items-start space-x-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="text-xs">
                            <i className="fas fa-user" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-sm">Demo User</span>
                            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                              <span>{formatDistance(new Date(reply.createdAt), new Date(), { addSuffix: true })}</span>
                              <button
                                onClick={() => handleLike(undefined, reply.id)}
                                className="flex items-center space-x-1 hover:text-red-500 transition-colors"
                                data-testid={`button-like-reply-${reply.id}`}
                              >
                                <i className="fas fa-heart" />
                                <span>{reply.likes}</span>
                              </button>
                            </div>
                          </div>
                          <p className="mt-1 text-sm whitespace-pre-wrap">
                            {reply.content}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Reply Form */}
                <div className="border-t pt-4">
                  <Form {...replyForm}>
                    <form onSubmit={replyForm.handleSubmit(onSubmitReply)} className="space-y-4">
                      <FormField
                        control={replyForm.control}
                        name="content"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Add a Reply</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Share your thoughts..."
                                rows={3}
                                {...field}
                                data-testid="textarea-reply-content"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex justify-end">
                        <Button 
                          type="submit"
                          disabled={createReplyMutation.isPending}
                          data-testid="button-submit-reply"
                        >
                          {createReplyMutation.isPending ? "Posting..." : "Post Reply"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Posts List Component
interface PostsListProps {
  posts: ForumPost[];
  categories: ForumCategory[];
  onPostClick: (post: ForumPost) => void;
  onLike: (postId: string) => void;
  isLoading: boolean;
}

function PostsList({ posts, categories, onPostClick, onLike, isLoading }: PostsListProps) {
  const { t } = useTranslation();
  
  const getCategoryById = (id: string) => {
    return categories.find((cat) => cat.id === id);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring", stiffness: 120, damping: 12 }
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
                <div className="h-3 bg-muted rounded w-5/6"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <i className="fas fa-comments text-4xl text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No posts found</h3>
          <p className="text-muted-foreground">Be the first to start a discussion!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4"
    >
      <AnimatePresence mode="popLayout">
        {posts.map((post) => {
          const category = getCategoryById(post.categoryId);
          return (
            <motion.div
              key={post.id}
              variants={itemVariants}
              layout
              whileHover={{ 
                scale: 1.01,
                transition: { type: "spring", stiffness: 300, damping: 20 }
              }}
              className="cursor-pointer"
              onClick={() => onPostClick(post)}
              data-testid={`post-${post.id}`}
            >
              <Card className="hover:shadow-lg transition-all duration-300 border-2 hover:border-green-200">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between space-x-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        {category && (
                          <Badge 
                            variant="secondary" 
                            className={`bg-gradient-to-r ${category.color} text-white`}
                          >
                            <i className={`${category.icon} mr-1`} />
                            {category.name}
                          </Badge>
                        )}
                        {post.isPinned === "true" && (
                          <Badge variant="default" className="bg-yellow-100 text-yellow-800">
                            <i className="fas fa-thumbtack mr-1" />
                            Pinned
                          </Badge>
                        )}
                        {post.isClosed === "true" && (
                          <Badge variant="secondary" className="bg-gray-100 text-gray-800">
                            <i className="fas fa-lock mr-1" />
                            Closed
                          </Badge>
                        )}
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-2 line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-muted-foreground mb-3 line-clamp-2">
                        {post.content}
                      </p>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <div className="flex items-center space-x-4">
                          <span className="flex items-center">
                            <i className="fas fa-eye mr-1" />
                            {post.views}
                          </span>
                          <span className="flex items-center">
                            <i className="fas fa-reply mr-1" />
                            {post.replies}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onLike(post.id);
                            }}
                            className="flex items-center space-x-1 hover:text-red-500 transition-colors"
                            data-testid={`button-like-post-${post.id}`}
                          >
                            <i className="fas fa-heart" />
                            <span>{post.likes}</span>
                          </button>
                        </div>
                        <span>
                          {formatDistance(new Date(post.lastActivity), new Date(), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </motion.div>
  );
}