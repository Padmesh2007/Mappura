import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Claim } from "@shared/schema";
import { useState } from "react";

interface ClaimsListProps {
  onNavigateToMap: () => void;
}

export default function ClaimsList({ onNavigateToMap }: ClaimsListProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: claimsData, isLoading } = useQuery<{ claims: Claim[] }>({
    queryKey: ['/api/claims/user'],
  });

  const claims = claimsData?.claims || [];

  const filteredClaims = claims.filter(claim =>
    claim.holderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    claim.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'verified': return 'status-verified';
      case 'pending': return 'status-pending';
      case 'rejected': return 'status-failed';
      default: return 'status-pending';
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 animate-fade-in-up" data-testid="claims-loading">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <i className="fas fa-spinner fa-spin text-3xl text-primary mb-4" />
            <p className="text-muted-foreground">Loading claims...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 animate-fade-in-up" data-testid="claims-section">
      <div className="space-y-6">
        
        {/* Claims Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h2 className="text-2xl font-bold text-foreground">Forest Claims</h2>
            <p className="text-muted-foreground">Track and manage forest land claims</p>
          </div>
          <Button
            onClick={onNavigateToMap}
            className="hover-lift ripple"
            data-testid="button-view-map"
          >
            <i className="fas fa-map mr-2" />
            View Map
          </Button>
        </motion.div>

        {/* Claims Table */}
        {claims.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div className="text-center">
              <i className="fas fa-gavel text-6xl text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No claims yet</h3>
              <p className="text-muted-foreground mb-4">Claims will appear here after processing documents with location data</p>
              <Button onClick={onNavigateToMap} data-testid="button-explore-map">
                <i className="fas fa-map mr-2" />
                Explore Map
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="shadow-sm border-border overflow-hidden">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Active Claims ({filteredClaims.length})</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Input
                      type="text"
                      placeholder="Search claims..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-64"
                      data-testid="input-search-claims"
                    />
                    <Button variant="outline" size="sm">
                      <i className="fas fa-filter" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="font-medium">Claim ID</TableHead>
                        <TableHead className="font-medium">Holder</TableHead>
                        <TableHead className="font-medium">Location</TableHead>
                        <TableHead className="font-medium">Area</TableHead>
                        <TableHead className="font-medium">Status</TableHead>
                        <TableHead className="font-medium">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredClaims.map((claim, index) => (
                        <motion.tr
                          key={claim.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="hover:bg-muted/30 transition-colors"
                          data-testid={`claim-row-${claim.id}`}
                        >
                          <TableCell className="font-mono text-sm">
                            #{claim.id.slice(-6).toUpperCase()}
                          </TableCell>
                          <TableCell className="font-medium">
                            {claim.holderName}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {claim.latitude.toFixed(4)}°N, {claim.longitude.toFixed(4)}°E
                          </TableCell>
                          <TableCell>
                            {claim.area || 'Not specified'}
                          </TableCell>
                          <TableCell>
                            <Badge 
                              className={getStatusColor(claim.status)}
                              variant="secondary"
                            >
                              {claim.status.charAt(0).toUpperCase() + claim.status.slice(1)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-primary hover:text-primary/80"
                                onClick={() => {
                                  // TODO: Open claim details modal
                                }}
                                data-testid={`button-view-claim-${claim.id}`}
                              >
                                <i className="fas fa-eye" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-accent hover:text-accent/80"
                                onClick={() => {
                                  // TODO: Open claim edit modal
                                }}
                                data-testid={`button-edit-claim-${claim.id}`}
                              >
                                <i className="fas fa-edit" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-muted-foreground hover:text-foreground"
                                onClick={() => {
                                  onNavigateToMap();
                                  // TODO: Focus on this claim in map
                                }}
                                data-testid={`button-locate-claim-${claim.id}`}
                              >
                                <i className="fas fa-map-marker-alt" />
                              </Button>
                            </div>
                          </TableCell>
                        </motion.tr>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Claims Statistics */}
        {claims.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">
                  {claims.filter(c => c.status === 'verified').length}
                </div>
                <div className="text-sm text-muted-foreground">Verified Claims</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {claims.filter(c => c.status === 'pending').length}
                </div>
                <div className="text-sm text-muted-foreground">Pending Review</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-primary">
                  {claims.reduce((total, claim) => {
                    const area = parseFloat(claim.area || '0');
                    return total + (isNaN(area) ? 0 : area);
                  }, 0).toFixed(1)}
                </div>
                <div className="text-sm text-muted-foreground">Total Hectares</div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
