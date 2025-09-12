import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { Calendar, MapPin, FileText, Users, TrendingUp, TrendingDown, Activity, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";

// Demo data for the dashboard
const generateDemoData = () => {
  const monthlyData = [
    { month: "Jan", total: 120, verified: 85, pending: 25, rejected: 10 },
    { month: "Feb", total: 150, verified: 110, pending: 30, rejected: 10 },
    { month: "Mar", total: 180, verified: 135, pending: 35, rejected: 10 },
    { month: "Apr", total: 145, verified: 100, pending: 35, rejected: 10 },
    { month: "May", total: 200, verified: 160, pending: 30, rejected: 10 },
    { month: "Jun", total: 220, verified: 180, pending: 30, rejected: 10 },
  ];

  const statusData = [
    { name: 'Verified', value: 750, color: '#22c55e' },
    { name: 'Pending', value: 185, color: '#f59e0b' },
    { name: 'Rejected', value: 60, color: '#ef4444' },
    { name: 'Under Review', value: 95, color: '#3b82f6' }
  ];

  const recentActivities = [
    {
      id: "1",
      type: "document",
      action: "uploaded",
      user: "Rajesh Kumar",
      document: "Forest Rights Certificate",
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      status: "processing"
    },
    {
      id: "2",
      type: "claim",
      action: "verified",
      user: "Priya Sharma", 
      document: "Land Ownership Document",
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      status: "verified"
    },
    {
      id: "3",
      type: "document",
      action: "uploaded",
      user: "Mohammed Ali",
      document: "Forest Permit",
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      status: "processing"
    },
    {
      id: "4",
      type: "claim",
      action: "rejected",
      user: "Anita Devi",
      document: "Community Forest Rights",
      timestamp: new Date(Date.now() - 1000 * 60 * 45),
      status: "rejected"
    },
    {
      id: "5",
      type: "document",
      action: "verified",
      user: "Suresh Patel",
      document: "Individual Forest Rights",
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
      status: "verified"
    }
  ];

  const performanceData = [
    { metric: "Document Processing Speed", current: 85, target: 90, trend: 5 },
    { metric: "Verification Accuracy", current: 92, target: 95, trend: 2 },
    { metric: "User Satisfaction", current: 88, target: 90, trend: -1 },
    { metric: "System Uptime", current: 99.5, target: 99.9, trend: 0.2 }
  ];

  return { monthlyData, statusData, recentActivities, performanceData };
};

interface OfficialsDashboardProps {
  onNavigateToSection?: (section: string) => void;
}

export default function OfficialsDashboard({ onNavigateToSection }: OfficialsDashboardProps) {
  const { t } = useTranslation();
  const [dateRange, setDateRange] = useState("30d");
  const [statusFilter, setStatusFilter] = useState("all");
  const [refreshKey, setRefreshKey] = useState(0);
  const [liveData, setLiveData] = useState(generateDemoData());

  // Simulate real-time data updates
  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshKey(prev => prev + 1);
      setLiveData(generateDemoData());
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  // Fetch real data from API
  const { data: claims } = useQuery({
    queryKey: ['/api/claims'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: documents } = useQuery({
    queryKey: ['/api/documents'],
    refetchInterval: 30000,
  });

  // Calculate KPIs from real data or use demo data
  const totalClaims = (claims as any)?.claims?.length || 1090;
  const verifiedClaims = (claims as any)?.claims?.filter((c: any) => c.status === 'verified').length || 750;
  const pendingClaims = (claims as any)?.claims?.filter((c: any) => c.status === 'pending').length || 185;
  const rejectedClaims = (claims as any)?.claims?.filter((c: any) => c.status === 'rejected').length || 60;

  const totalDocuments = (documents as any)?.documents?.length || 892;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5, ease: "easeOut" }
    }
  };

  const formatTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'rejected': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'processing': return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      default: return <Clock className="w-4 h-4 text-blue-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      verified: "default",
      rejected: "destructive", 
      processing: "secondary",
      pending: "outline"
    } as const;
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || "outline"} className="text-xs">
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="p-6 space-y-6 bg-background min-h-full"
      data-testid="officials-dashboard"
    >
      {/* Header Section */}
      <motion.div variants={cardVariants} className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="dashboard-title">
            {t('dashboard.title')}
          </h1>
          <p className="text-muted-foreground mt-1" data-testid="dashboard-subtitle">
            {t('dashboard.subtitle')}
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <Select value={dateRange} onValueChange={setDateRange} data-testid="select-date-range">
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="Date Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={statusFilter} onValueChange={setStatusFilter} data-testid="select-status-filter">
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="Status Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="verified">Verified</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>

          <Button 
            onClick={() => {
              setRefreshKey(prev => prev + 1);
              setLiveData(generateDemoData());
            }}
            className="flex items-center gap-2"
            data-testid="button-refresh"
          >
            <Activity className="w-4 h-4" />
            Refresh
          </Button>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <motion.div variants={cardVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover:shadow-lg transition-shadow duration-300" data-testid="card-total-claims">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('dashboard.totalClaims')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold text-foreground">{totalClaims.toLocaleString()}</div>
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-full">
                <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-sm text-green-500">+12%</span>
              <span className="text-sm text-muted-foreground">from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-300" data-testid="card-verified-claims">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('dashboard.verifiedClaims')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold text-foreground">{verifiedClaims.toLocaleString()}</div>
              <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-full">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-sm text-green-500">+8%</span>
              <span className="text-sm text-muted-foreground">from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-300" data-testid="card-pending-claims">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('dashboard.pendingClaims')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold text-foreground">{pendingClaims.toLocaleString()}</div>
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded-full">
                <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2">
              <TrendingDown className="w-4 h-4 text-red-500" />
              <span className="text-sm text-red-500">-3%</span>
              <span className="text-sm text-muted-foreground">from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-300" data-testid="card-rejected-claims">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('dashboard.rejectedClaims')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold text-foreground">{rejectedClaims.toLocaleString()}</div>
              <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-full">
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-2">
              <TrendingDown className="w-4 h-4 text-green-500" />
              <span className="text-sm text-green-500">-15%</span>
              <span className="text-sm text-muted-foreground">from last month</span>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Statistics Chart */}
        <motion.div variants={cardVariants} className="lg:col-span-2">
          <Card data-testid="card-monthly-stats">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                {t('dashboard.monthlyStats')}
              </CardTitle>
              <CardDescription>
                Trend analysis of claims processing over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={liveData.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Area type="monotone" dataKey="total" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} name="Total" />
                  <Area type="monotone" dataKey="verified" stackId="2" stroke="#22c55e" fill="#22c55e" fillOpacity={0.6} name="Verified" />
                  <Area type="monotone" dataKey="pending" stackId="3" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} name="Pending" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Status Distribution Pie Chart */}
        <motion.div variants={cardVariants}>
          <Card data-testid="card-status-distribution">
            <CardHeader>
              <CardTitle>Status Distribution</CardTitle>
              <CardDescription>
                Current breakdown of claim statuses
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={liveData.statusData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {liveData.statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Performance Metrics and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Metrics */}
        <motion.div variants={cardVariants}>
          <Card data-testid="card-performance-metrics">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                {t('dashboard.performanceMetrics')}
              </CardTitle>
              <CardDescription>
                Key performance indicators and targets
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {liveData.performanceData.map((metric, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{metric.metric}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">
                          {metric.current}% / {metric.target}%
                        </span>
                        <div className="flex items-center">
                          {metric.trend > 0 ? (
                            <TrendingUp className="w-3 h-3 text-green-500" />
                          ) : metric.trend < 0 ? (
                            <TrendingDown className="w-3 h-3 text-red-500" />
                          ) : null}
                          <span className={`text-xs ml-1 ${
                            metric.trend > 0 ? 'text-green-500' : 
                            metric.trend < 0 ? 'text-red-500' : 'text-muted-foreground'
                          }`}>
                            {metric.trend > 0 ? '+' : ''}{metric.trend}%
                          </span>
                        </div>
                      </div>
                    </div>
                    <Progress value={metric.current} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity Feed */}
        <motion.div variants={cardVariants}>
          <Card data-testid="card-recent-activity">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                {t('dashboard.recentActivity')}
              </CardTitle>
              <CardDescription>
                Live feed of document submissions and claim updates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px]">
                <div className="space-y-3">
                  <AnimatePresence>
                    {liveData.recentActivities.map((activity, index) => (
                      <motion.div
                        key={activity.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                        data-testid={`activity-${activity.id}`}
                      >
                        <div className="mt-1">
                          {getStatusIcon(activity.status)}
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2 justify-between">
                            <p className="text-sm font-medium">
                              {activity.user} {activity.action} {activity.document}
                            </p>
                            {getStatusBadge(activity.status)}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {formatTimeAgo(activity.timestamp)}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div variants={cardVariants}>
        <Card data-testid="card-quick-actions">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common administrative tasks and shortcuts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button
                variant="outline"
                className="h-auto p-4 flex flex-col items-center gap-2"
                onClick={() => onNavigateToSection?.('claims')}
                data-testid="button-review-claims"
              >
                <FileText className="w-6 h-6" />
                <span className="text-sm">Review Claims</span>
              </Button>
              
              <Button
                variant="outline"
                className="h-auto p-4 flex flex-col items-center gap-2"
                onClick={() => onNavigateToSection?.('documents')}
                data-testid="button-manage-documents"
              >
                <Users className="w-6 h-6" />
                <span className="text-sm">Manage Documents</span>
              </Button>
              
              <Button
                variant="outline"
                className="h-auto p-4 flex flex-col items-center gap-2"
                onClick={() => onNavigateToSection?.('map')}
                data-testid="button-view-map"
              >
                <MapPin className="w-6 h-6" />
                <span className="text-sm">View Map</span>
              </Button>
              
              <Button
                variant="outline"
                className="h-auto p-4 flex flex-col items-center gap-2"
                data-testid="button-generate-report"
              >
                <TrendingUp className="w-6 h-6" />
                <span className="text-sm">Generate Report</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}