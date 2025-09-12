import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./LanguageSwitcher";

interface AnimatedSidebarProps {
  user: { id: string; name: string; email: string } | null;
  activeSection: string;
  onSectionChange: (section: string) => void;
  onLogout: () => void;
}

export default function AnimatedSidebar({ 
  user, 
  activeSection, 
  onSectionChange, 
  onLogout 
}: AnimatedSidebarProps) {
  const sidebarVariants = {
    hidden: { x: -300, opacity: 0 },
    visible: { 
      x: 0, 
      opacity: 1,
      transition: { 
        duration: 0.5,
        type: "spring",
        stiffness: 100,
        damping: 15
      }
    }
  };

  const menuItemVariants = {
    hidden: { x: -50, opacity: 0 },
    visible: { 
      x: 0, 
      opacity: 1,
      transition: { duration: 0.3 }
    }
  };

  const { t } = useTranslation();
  
  const menuItems = [
    { id: 'scanner', icon: 'fas fa-camera', label: t('nav.documentScanner') },
    { id: 'map', icon: 'fas fa-map', label: t('nav.forestMap') },
    { id: 'documents', icon: 'fas fa-folder', label: t('nav.documents') },
    { id: 'claims', icon: 'fas fa-gavel', label: t('nav.claims') },
    { id: 'schemes', icon: 'fas fa-landmark', label: t('nav.schemes') },
    { id: 'dashboard', icon: 'fas fa-tachometer-alt', label: t('nav.dashboard') },
    { id: 'forum', icon: 'fas fa-comments', label: t('nav.forum') },
    { id: 'conflicts', icon: 'fas fa-balance-scale', label: t('nav.conflicts') },
  ];

  return (
    <motion.div
      variants={sidebarVariants}
      initial="hidden"
      animate="visible"
      className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col shadow-lg"
      data-testid="animated-sidebar"
    >
      {/* Sidebar Header */}
      <div className="p-6 border-b border-sidebar-border">
        <motion.div 
          className="flex items-center space-x-3"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="w-10 h-10 bg-sidebar-primary rounded-lg flex items-center justify-center">
            <i className="fas fa-tree text-sidebar-primary-foreground" />
          </div>
          <div>
            <h2 className="font-semibold text-sidebar-foreground">FRA Atlas</h2>
            <p className="text-xs text-sidebar-foreground/70">Forest Registry</p>
          </div>
        </motion.div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item, index) => (
          <motion.div
            key={item.id}
            variants={menuItemVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.1 * (index + 1) }}
          >
            <Button
              variant={activeSection === item.id ? "default" : "ghost"}
              className={`w-full justify-start text-left hover-lift transition-all duration-200 ${
                activeSection === item.id 
                  ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              }`}
              onClick={() => onSectionChange(item.id)}
              data-testid={`nav-${item.id}`}
            >
              <i className={`${item.icon} w-5 h-5 mr-3`} />
              {item.label}
            </Button>
          </motion.div>
        ))}
      </nav>

      {/* Language Switcher */}
      <motion.div 
        className="px-4 py-2 border-t border-sidebar-border"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <LanguageSwitcher />
      </motion.div>

      {/* User Profile */}
      <motion.div 
        className="p-4 border-t border-sidebar-border"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <div className="flex items-center space-x-3">
          <Avatar className="w-8 h-8">
            <AvatarFallback className="bg-gradient-to-br from-sidebar-primary to-sidebar-accent text-sidebar-primary-foreground text-sm font-medium">
              {user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">
              {user?.name || 'User'}
            </p>
            <p className="text-xs text-sidebar-foreground/70 truncate">
              {user?.email || 'user@example.com'}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors"
            onClick={onLogout}
            data-testid="button-logout"
          >
            <i className="fas fa-sign-out-alt" />
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
