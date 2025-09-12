import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AnimatedSidebar from "../components/AnimatedSidebar";
import Scanner from "../components/Scanner";
import MapGoogle from "../components/MapGoogle";
import DocumentsList from "../components/DocumentsList";
import ClaimsList from "../components/ClaimsList";
import Schemes from "./Schemes";
import OfficialsDashboard from "./OfficialsDashboard";
import { Button } from "@/components/ui/button";

interface DashboardProps {
  user: { id: string; name: string; email: string } | null;
  onLogout: () => void;
}

export default function Dashboard({ user, onLogout }: DashboardProps) {
  const [activeSection, setActiveSection] = useState('scanner');

  const sectionTitles: Record<string, string> = {
    scanner: 'Document Scanner',
    map: 'Forest Map',
    documents: 'Documents',
    claims: 'Claims',
    schemes: 'Government Schemes',
    dashboard: 'Real-time Dashboard',
    analytics: 'Analytics',
    forum: 'Community Forum',
    conflicts: 'Conflict Resolution',
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'scanner':
        return <Scanner onNavigateToMap={() => setActiveSection('map')} />;
      case 'map':
        return <MapGoogle />;
      case 'documents':
        return <DocumentsList onNavigateToScanner={() => setActiveSection('scanner')} />;
      case 'claims':
        return <ClaimsList onNavigateToMap={() => setActiveSection('map')} />;
      case 'schemes':
        return <Schemes />;
      case 'dashboard':
        return <OfficialsDashboard onNavigateToSection={setActiveSection} />;
      case 'analytics':
        return <div className="p-6"><h2 className="text-2xl font-bold">Analytics - Coming Soon</h2></div>;
      case 'forum':
        return <div className="p-6"><h2 className="text-2xl font-bold">Community Forum - Coming Soon</h2></div>;
      case 'conflicts':
        return <div className="p-6"><h2 className="text-2xl font-bold">Conflict Resolution - Coming Soon</h2></div>;
      default:
        return <Scanner onNavigateToMap={() => setActiveSection('map')} />;
    }
  };

  return (
    <div className="h-screen flex bg-background" data-testid="dashboard">
      
      {/* Animated Sidebar */}
      <AnimatedSidebar
        user={user}
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        onLogout={onLogout}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Top Bar */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border-b border-border px-6 py-4 flex items-center justify-between shadow-sm"
          data-testid="dashboard-header"
        >
          <div className="flex items-center space-x-4">
            <motion.h1 
              key={activeSection}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xl font-semibold text-foreground"
            >
              {sectionTitles[activeSection]}
            </motion.h1>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <i className="fas fa-home" />
              <i className="fas fa-chevron-right text-xs" />
              <motion.span
                key={activeSection}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {sectionTitles[activeSection]}
              </motion.span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground transition-colors hover-lift"
              data-testid="button-notifications"
            >
              <i className="fas fa-bell" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground transition-colors hover-lift"
              data-testid="button-settings"
            >
              <i className="fas fa-cog" />
            </Button>
          </div>
        </motion.header>

        {/* Content Sections */}
        <main className="flex-1 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="h-full"
            >
              {renderActiveSection()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
