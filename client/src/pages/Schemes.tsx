import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

interface Scheme {
  id: string;
  name: string;
  shortName: string;
  description: string;
  ministry: string;
  category: string;
  color: string;
  icon: string;
}

const schemes: Scheme[] = [
  {
    id: 'pmkisan',
    name: 'Pradhan Mantri Kisan Samman Nidhi',
    shortName: 'PM-KISAN',
    description: 'Income support scheme providing ₹6,000 per year to small and marginal farmer families across India',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    category: 'Agriculture',
    color: 'from-green-500 to-emerald-600',
    icon: 'fas fa-seedling'
  },
  {
    id: 'jjm',
    name: 'Jal Jeevan Mission',
    shortName: 'JJM',
    description: 'Provides functional household tap connections with safe drinking water to every rural household',
    ministry: 'Ministry of Jal Shakti',
    category: 'Water & Sanitation',
    color: 'from-blue-500 to-cyan-600',
    icon: 'fas fa-tint'
  },
  {
    id: 'mgnrega',
    name: 'Mahatma Gandhi National Rural Employment Guarantee Act',
    shortName: 'MGNREGA',
    description: 'Guarantees 100 days of wage employment per year to every rural household whose adult members volunteer to do unskilled manual work',
    ministry: 'Ministry of Rural Development',
    category: 'Employment',
    color: 'from-orange-500 to-red-600',
    icon: 'fas fa-tools'
  },
  {
    id: 'dajgu',
    name: 'Department of Agriculture, Jal Shakti & Urban Affairs',
    shortName: 'DAJGU(A)',
    description: 'Coordinated schemes from Agriculture, Jal Shakti, and Rural Development ministries for integrated rural development',
    ministry: 'Multiple Ministries',
    category: 'Integrated Development',
    color: 'from-purple-500 to-indigo-600',
    icon: 'fas fa-network-wired'
  },
  {
    id: 'pmayg',
    name: 'Pradhan Mantri Awaas Yojana - Gramin',
    shortName: 'PMAY-G',
    description: 'Provides financial assistance for construction of pucca houses with basic amenities to rural poor',
    ministry: 'Ministry of Rural Development',
    category: 'Housing',
    color: 'from-amber-500 to-orange-600',
    icon: 'fas fa-home'
  },
  {
    id: 'nrlm',
    name: 'National Rural Livelihoods Mission',
    shortName: 'NRLM',
    description: 'Promotes self-employment and organization of rural poor women into Self Help Groups (SHGs)',
    ministry: 'Ministry of Rural Development',
    category: 'Livelihoods',
    color: 'from-pink-500 to-rose-600',
    icon: 'fas fa-users'
  },
  {
    id: 'dilrmp',
    name: 'Digital India Land Records Modernization Programme',
    shortName: 'DILRMP',
    description: 'Modernizing land records management through digitization and real-time updating of land records',
    ministry: 'Ministry of Electronics & IT',
    category: 'Digital Infrastructure',
    color: 'from-slate-500 to-gray-600',
    icon: 'fas fa-database'
  },
  {
    id: 'fra',
    name: 'Forest Rights Act Support Programs',
    shortName: 'FRA',
    description: 'State-specific implementations of Forest Rights Act recognizing forest dwellers\' traditional rights',
    ministry: 'Ministry of Tribal Affairs',
    category: 'Forest Rights',
    color: 'from-emerald-600 to-green-700',
    icon: 'fas fa-tree'
  },
  {
    id: 'pmgsy',
    name: 'Pradhan Mantri Gram Sadak Yojana',
    shortName: 'PMGSY',
    description: 'Provides connectivity to unconnected habitations in rural areas through construction of quality all-weather roads',
    ministry: 'Ministry of Rural Development',
    category: 'Infrastructure',
    color: 'from-yellow-500 to-amber-600',
    icon: 'fas fa-road'
  },
  {
    id: 'pmfby',
    name: 'Pradhan Mantri Fasal Bima Yojana',
    shortName: 'PMFBY',
    description: 'Crop insurance scheme providing financial support to farmers suffering crop loss due to unforeseen events',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    category: 'Agriculture',
    color: 'from-teal-500 to-green-600',
    icon: 'fas fa-shield-alt'
  }
];

const categories = ['All', 'Agriculture', 'Water & Sanitation', 'Employment', 'Housing', 'Livelihoods', 'Digital Infrastructure', 'Forest Rights', 'Infrastructure', 'Insurance', 'Integrated Development'];

export default function Schemes() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);

  const filteredSchemes = selectedCategory === 'All' 
    ? schemes 
    : schemes.filter(scheme => scheme.category === selectedCategory);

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

  const cardVariants = {
    hidden: { 
      opacity: 0, 
      y: 50,
      scale: 0.9
    },
    visible: { 
      opacity: 1, 
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 120,
        damping: 12
      }
    }
  };

  const floatingVariants = {
    animate: {
      y: [0, -10, 0],
      transition: {
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  const glowVariants = {
    animate: {
      boxShadow: [
        "0 0 0 0 rgba(34, 197, 94, 0)",
        "0 0 0 10px rgba(34, 197, 94, 0.1)",
        "0 0 0 20px rgba(34, 197, 94, 0)"
      ],
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <div className="p-6 animate-fade-in-up" data-testid="schemes-page">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-8"
      >
        <div className="flex items-center space-x-4 mb-4">
          <motion.div
            variants={floatingVariants}
            animate="animate"
            className="relative"
          >
            <motion.div
              variants={glowVariants}
              animate="animate"
              className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg"
            >
              <i className="fas fa-landmark text-xl" />
            </motion.div>
          </motion.div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Government Schemes
            </h1>
            <p className="text-muted-foreground">
              Explore central government welfare and development schemes
            </p>
          </div>
        </div>

        {/* Category Filter */}
        <motion.div 
          className="flex flex-wrap gap-2 mb-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          {categories.map((category, index) => (
            <motion.div
              key={category}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 * index }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className={`transition-all duration-200 ${
                  selectedCategory === category 
                    ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg' 
                    : 'hover:shadow-md'
                }`}
                data-testid={`filter-${category.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {category}
              </Button>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* Schemes Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <AnimatePresence mode="popLayout">
          {filteredSchemes.map((scheme, index) => (
            <motion.div
              key={scheme.id}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, scale: 0.8, y: -50 }}
              layout
              whileHover={{ 
                scale: 1.02,
                y: -5,
                transition: { type: "spring", stiffness: 300, damping: 20 }
              }}
              whileTap={{ scale: 0.98 }}
              className="cursor-pointer"
              onClick={() => setSelectedScheme(scheme)}
              data-testid={`scheme-card-${scheme.id}`}
            >
              <Card className="h-full bg-card hover:shadow-xl transition-all duration-300 border-2 hover:border-green-200 overflow-hidden relative">
                <div className={`absolute inset-0 bg-gradient-to-br ${scheme.color} opacity-5`} />
                <CardHeader className="relative">
                  <div className="flex items-start justify-between mb-2">
                    <motion.div
                      className={`p-3 rounded-lg bg-gradient-to-br ${scheme.color} text-white shadow-lg`}
                      whileHover={{ 
                        rotate: [0, -10, 10, 0],
                        transition: { duration: 0.5 }
                      }}
                    >
                      <i className={`${scheme.icon} text-xl`} />
                    </motion.div>
                    <Badge 
                      variant="secondary" 
                      className="bg-green-100 text-green-800 hover:bg-green-200"
                    >
                      {scheme.category}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg font-bold text-foreground">
                    {scheme.shortName}
                  </CardTitle>
                  <p className="text-sm font-medium text-muted-foreground">
                    {scheme.name}
                  </p>
                </CardHeader>
                <CardContent className="relative">
                  <CardDescription className="text-sm text-muted-foreground mb-4">
                    {scheme.description}
                  </CardDescription>
                  <div className="text-xs text-muted-foreground font-medium">
                    <i className="fas fa-building mr-2" />
                    {scheme.ministry}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Scheme Detail Modal */}
      <AnimatePresence>
        {selectedScheme && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setSelectedScheme(null)}
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0, y: 100 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.5, opacity: 0, y: 100 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="bg-card rounded-xl p-6 max-w-lg w-full shadow-2xl border"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <motion.div
                    className={`p-4 rounded-xl bg-gradient-to-br ${selectedScheme.color} text-white shadow-lg`}
                    initial={{ rotate: -180, scale: 0 }}
                    animate={{ rotate: 0, scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  >
                    <i className={`${selectedScheme.icon} text-2xl`} />
                  </motion.div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {selectedScheme.shortName}
                    </h2>
                    <Badge className="bg-green-100 text-green-800">
                      {selectedScheme.category}
                    </Badge>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedScheme(null)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <i className="fas fa-times" />
                </Button>
              </div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h3 className="font-semibold text-foreground mb-2">{selectedScheme.name}</h3>
                <p className="text-muted-foreground mb-4">{selectedScheme.description}</p>
                
                <div className="flex items-center text-sm text-muted-foreground">
                  <i className="fas fa-building mr-2 text-green-600" />
                  <span className="font-medium">{selectedScheme.ministry}</span>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}