import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Document } from "@shared/schema";

interface DocumentsListProps {
  onNavigateToScanner: () => void;
}

interface ExtractedInfoProps {
  extracted: unknown;
}

function ExtractedInfo({ extracted }: ExtractedInfoProps) {
  if (!extracted) return null;
  
  const data = extracted as Record<string, any>;
  const holderName = data?.holderName || 'N/A';
  const latitude = data?.latitude;
  const longitude = data?.longitude;
  
  return (
    <div className="text-xs text-muted-foreground border-t pt-2">
      <div>Holder: {holderName}</div>
      {latitude && longitude && (
        <div>
          Location: {parseFloat(String(latitude)).toFixed(4)}°N, {parseFloat(String(longitude)).toFixed(4)}°E
        </div>
      )}
    </div>
  );
}

export default function DocumentsList({ onNavigateToScanner }: DocumentsListProps) {
  const { data: documentsData, isLoading } = useQuery<{ documents: Document[] }>({
    queryKey: ['/api/documents'],
  });

  const documents = documentsData?.documents || [];

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'processed': return 'status-verified';
      case 'processing': return 'status-processing';
      case 'uploaded': return 'status-pending';
      case 'failed': return 'status-failed';
      default: return 'status-pending';
    }
  };

  const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf': return 'fas fa-file-pdf text-red-500';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif': return 'fas fa-image text-blue-500';
      default: return 'fas fa-file-alt text-gray-500';
    }
  };

  const handleDownload = (document: Document) => {
    window.open(document.path, '_blank');
  };

  if (isLoading) {
    return (
      <div className="p-6 animate-fade-in-up" data-testid="documents-loading">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <i className="fas fa-spinner fa-spin text-3xl text-primary mb-4" />
            <p className="text-muted-foreground">Loading documents...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 animate-fade-in-up" data-testid="documents-section">
      <div className="space-y-6">
        
        {/* Documents Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h2 className="text-2xl font-bold text-foreground">Document Library</h2>
            <p className="text-muted-foreground">Manage your forest documents and certificates</p>
          </div>
          <Button
            onClick={onNavigateToScanner}
            className="hover-lift ripple"
            data-testid="button-add-document"
          >
            <i className="fas fa-plus mr-2" />
            Add Document
          </Button>
        </motion.div>

        {/* Documents Grid */}
        {documents.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div className="text-center">
              <i className="fas fa-folder-open text-6xl text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No documents yet</h3>
              <p className="text-muted-foreground mb-4">Start by uploading your first forest document</p>
              <Button onClick={onNavigateToScanner} data-testid="button-upload-first">
                <i className="fas fa-upload mr-2" />
                Upload Document
              </Button>
            </div>
          </motion.div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {documents.map((document, index) => (
              <motion.div
                key={document.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <Card className="hover-lift transition-all duration-200 shadow-sm border-border">
                  <CardHeader className="pb-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <i className={getFileIcon(document.filename)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base truncate" title={document.originalName}>
                          {document.originalName}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {new Date(document.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Status:</span>
                        <Badge className={getStatusColor(document.status)} variant="secondary">
                          {document.status.charAt(0).toUpperCase() + document.status.slice(1)}
                        </Badge>
                      </div>
                      
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">OCR:</span>
                        <span className="text-foreground">
                          {document.ocrText ? 'Complete' : 'Pending'}
                        </span>
                      </div>
                      
                      {document.extracted && (
                        <ExtractedInfo extracted={document.extracted} />
                      )}
                      
                      <div className="flex space-x-2 pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 hover-lift text-xs"
                          onClick={() => window.open(document.path, '_blank')}
                          data-testid={`button-view-${document.id}`}
                        >
                          <i className="fas fa-eye mr-1" />
                          View
                        </Button>
                        <Button
                          size="sm"
                          className="flex-1 hover-lift text-xs"
                          onClick={() => handleDownload(document)}
                          data-testid={`button-download-${document.id}`}
                        >
                          <i className="fas fa-download mr-1" />
                          Download
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
