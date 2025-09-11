import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface AnimatedLoginProps {
  onLogin: (user: { id: string; name: string; email: string }) => void;
}

export default function AnimatedLogin({ onLogin }: AnimatedLoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const container = {
    hidden: { opacity: 0, y: -20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.1,
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await apiRequest("POST", "/api/auth/login", {
        email: email || "demo@example.com", // Default demo credentials
        password: password || "demo123",
      });

      const { user } = await response.json();
      
      toast({
        title: "Login successful",
        description: `Welcome back, ${user.name}!`,
      });

      onLogin(user);
    } catch (error) {
      toast({
        title: "Login failed",
        description: "Please check your credentials and try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 p-6"
      data-testid="login-screen"
    >
      <div className="flex items-center gap-12 max-w-6xl mx-auto">
        
        {/* Login Form */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="visible"
          className="animate-fade-in-up stagger-1"
        >
          <Card className="w-full max-w-md glass border-white/20 shadow-xl backdrop-blur-sm">
            <CardHeader className="text-center">
              <motion.div
                variants={item}
                className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-full mb-4 mx-auto animate-bounce-soft"
              >
                <i className="fas fa-tree text-primary-foreground text-2xl" />
              </motion.div>
              
              <motion.div variants={item}>
                <CardTitle className="text-3xl font-bold text-foreground mb-2">
                  Welcome to FRA Atlas
                </CardTitle>
              </motion.div>
              
              <motion.div variants={item}>
                <CardDescription className="text-muted-foreground">
                  Sign in to scan documents & map forest claims
                </CardDescription>
              </motion.div>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <motion.div variants={item} className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email (demo@example.com)"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="transition-all duration-200 hover:border-primary/50 focus:ring-2 focus:ring-ring"
                    data-testid="input-email"
                  />
                </motion.div>

                <motion.div variants={item} className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password (demo123)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="transition-all duration-200 hover:border-primary/50 focus:ring-2 focus:ring-ring"
                    data-testid="input-password"
                  />
                </motion.div>

                <motion.div variants={item}>
                  <Button
                    type="submit"
                    className="w-full hover-lift ripple"
                    disabled={loading}
                    data-testid="button-login"
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin mr-2" />
                        Signing in...
                      </>
                    ) : (
                      "Sign In"
                    )}
                  </Button>
                </motion.div>

                <motion.div variants={item} className="text-center">
                  <p className="text-sm text-muted-foreground">
                    First time? Demo credentials work for testing
                  </p>
                </motion.div>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* Forest Animation */}
        <div className="hidden lg:block animate-fade-in-up stagger-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="w-96 h-96 bg-gradient-to-br from-emerald-100 to-green-200 rounded-full flex items-center justify-center shadow-2xl border-4 border-white/30"
            data-testid="forest-animation"
          >
            {/* Animated forest scene */}
            <div className="relative w-full h-full flex items-center justify-center">
              <div className="absolute inset-0 flex items-end justify-center space-x-4 pb-16">
                <motion.i 
                  className="fas fa-tree text-6xl text-emerald-700"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0 }}
                />
                <motion.i 
                  className="fas fa-tree text-7xl text-green-700"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.2 }}
                />
                <motion.i 
                  className="fas fa-tree text-5xl text-emerald-600"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.4 }}
                />
                <motion.i 
                  className="fas fa-tree text-6xl text-green-600"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.1 }}
                />
              </div>
              <div className="absolute top-8 right-8">
                <motion.i 
                  className="fas fa-sun text-yellow-400 text-4xl"
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                />
              </div>
              <div className="absolute bottom-8 left-8">
                <i className="fas fa-mountain text-stone-500 text-3xl" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
