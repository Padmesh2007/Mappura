import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import Tesseract from "tesseract.js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface ScannerProps {
  onNavigateToMap: () => void;
}

interface ExtractedData {
  holderName: string;
  documentType: string;
  latitude: string;
  longitude: string;
  area: string;
  text: string;
}

export default function Scanner({ onNavigateToMap }: ScannerProps) {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [extractedData, setExtractedData] = useState<ExtractedData>({
    holderName: '',
    documentType: '',
    latitude: '',
    longitude: '',
    area: '',
    text: ''
  });
  const [currentStep, setCurrentStep] = useState<'idle' | 'uploading' | 'processing' | 'results'>('idle');
  const [currentDocument, setCurrentDocument] = useState<any>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      return apiRequest('POST', '/api/documents/upload', formData);
    },
    onSuccess: async (response) => {
      const data = await response.json();
      setCurrentDocument(data.document);
      setCurrentStep('processing');
      await processOCR(data.document);
    },
    onError: () => {
      toast({
        title: "Upload failed",
        description: "Failed to upload document. Please try again.",
        variant: "destructive",
      });
      setCurrentStep('idle');
    }
  });

  const saveDocumentMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', `/api/documents/${currentDocument.id}/process-ocr`, data);
    },
    onSuccess: () => {
      toast({
        title: "Document saved",
        description: "Document has been processed and saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/documents'] });
      queryClient.invalidateQueries({ queryKey: ['/api/claims'] });
    },
    onError: () => {
      toast({
        title: "Save failed",
        description: "Failed to save document. Please try again.",
        variant: "destructive",
      });
    }
  });

  const processOCR = async (document: any) => {
    try {
      const response = await fetch(`/uploads/${document.filename}`);
      const blob = await response.blob();
      const file = new File([blob], document.originalName, { type: blob.type });

      const worker = await Tesseract.createWorker('eng');
      
      const { data: { text } } = await worker.recognize(file);
      
      await worker.terminate();

      // Simple text parsing to extract information
      const extractedInfo = parseDocumentText(text);
      setExtractedData(extractedInfo);
      setCurrentStep('results');
      
    } catch (error) {
      console.error('OCR processing failed:', error);
      toast({
        title: "OCR failed",
        description: "Failed to process document text. Please try again.",
        variant: "destructive",
      });
      setCurrentStep('idle');
    }
  };

  const parseDocumentText = (text: string): ExtractedData => {
    // Simple regex patterns to extract common information
    const nameMatch = text.match(/(?:name|holder|owner)[:\s]+([a-zA-Z\s]+)/i);
    const latMatch = text.match(/(?:lat|latitude)[:\s]*([\d.-]+)/i);
    const lonMatch = text.match(/(?:lon|longitude|long)[:\s]*([\d.-]+)/i);
    const areaMatch = text.match(/(?:area|size)[:\s]*([\d.]+\s*(?:hectare|acre|sq|m))/i);
    
    return {
      holderName: nameMatch ? nameMatch[1].trim() : '',
      documentType: text.includes('certificate') ? 'Forest Rights Certificate' : 'Document',
      latitude: latMatch ? latMatch[1] : '',
      longitude: lonMatch ? lonMatch[1] : '',
      area: areaMatch ? areaMatch[1] : '',
      text: text
    };
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setCurrentStep('uploading');
      setUploadProgress(0);
      
      // Simulate upload progress
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(interval);
            uploadMutation.mutate(file);
            return 100;
          }
          return prev + 10;
        });
      }, 200);
    }
  }, [uploadMutation]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif'],
      'application/pdf': ['.pdf']
    },
    maxFiles: 1
  });

  const handleSaveDocument = () => {
    saveDocumentMutation.mutate({
      ocrText: extractedData.text,
      extracted: {
        holderName: extractedData.holderName,
        documentType: extractedData.documentType,
        latitude: extractedData.latitude,
        longitude: extractedData.longitude,
        area: extractedData.area
      }
    });
  };

  const handleInputChange = (field: keyof ExtractedData, value: string) => {
    setExtractedData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="p-6 animate-fade-in-up" data-testid="scanner-section">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Upload Area */}
        <AnimatePresence mode="wait">
          {currentStep === 'idle' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card 
                {...getRootProps()} 
                className={`border-2 border-dashed transition-all duration-300 cursor-pointer hover-lift ${
                  isDragActive 
                    ? 'border-primary bg-primary/5 scale-105' 
                    : 'border-muted hover:border-primary/50'
                }`}
                data-testid="upload-dropzone"
              >
                <CardContent className="p-8 text-center">
                  <input {...getInputProps()} />
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    className="mb-4"
                  >
                    <i className="fas fa-cloud-upload-alt text-6xl text-muted-foreground" />
                  </motion.div>
                  <h3 className="text-lg font-medium text-foreground mb-2">
                    {isDragActive ? 'Drop files here' : 'Drop files here or click to upload'}
                  </h3>
                  <p className="text-muted-foreground">
                    Support for images (PNG, JPG, GIF) and PDF documents
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Upload Progress */}
          {currentStep === 'uploading' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <i className="fas fa-upload mr-2 text-primary" />
                    Uploading Document...
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{Math.round(uploadProgress)}%</span>
                    </div>
                    <Progress value={uploadProgress} className="w-full" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* OCR Processing */}
          {currentStep === 'processing' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <div className="relative mr-2">
                      <i className="fas fa-file-alt text-4xl text-primary" />
                      <div className="absolute inset-0 bg-accent/20 animate-scan-line rounded" />
                    </div>
                    <div>
                      <div>Processing OCR...</div>
                      <div className="text-sm font-normal text-muted-foreground">
                        Extracting text from document
                      </div>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <div className="flex space-x-1">
                        {[0, 0.1, 0.2].map((delay, index) => (
                          <motion.div
                            key={index}
                            className="w-2 h-2 bg-primary rounded-full"
                            animate={{ y: [0, -8, 0] }}
                            transition={{ 
                              duration: 0.6, 
                              repeat: Infinity, 
                              delay 
                            }}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-muted-foreground">
                        Analyzing document structure...
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>OCR Progress</span>
                        <span>{Math.round(ocrProgress)}%</span>
                      </div>
                      <Progress value={ocrProgress} className="w-full" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* OCR Results */}
          {currentStep === 'results' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <i className="fas fa-check-circle text-accent mr-2" />
                    Extracted Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="holderName">Holder Name</Label>
                      <Input
                        id="holderName"
                        value={extractedData.holderName}
                        onChange={(e) => handleInputChange('holderName', e.target.value)}
                        placeholder="John Doe"
                        data-testid="input-holder-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="documentType">Document Type</Label>
                      <Input
                        id="documentType"
                        value={extractedData.documentType}
                        onChange={(e) => handleInputChange('documentType', e.target.value)}
                        placeholder="Forest Rights Certificate"
                        data-testid="input-document-type"
                      />
                    </div>
                    <div>
                      <Label htmlFor="latitude">Latitude</Label>
                      <Input
                        id="latitude"
                        type="number"
                        step="any"
                        value={extractedData.latitude}
                        onChange={(e) => handleInputChange('latitude', e.target.value)}
                        placeholder="12.9716"
                        data-testid="input-latitude"
                      />
                    </div>
                    <div>
                      <Label htmlFor="longitude">Longitude</Label>
                      <Input
                        id="longitude"
                        type="number"
                        step="any"
                        value={extractedData.longitude}
                        onChange={(e) => handleInputChange('longitude', e.target.value)}
                        placeholder="77.5946"
                        data-testid="input-longitude"
                      />
                    </div>
                    <div>
                      <Label htmlFor="area">Area</Label>
                      <Input
                        id="area"
                        value={extractedData.area}
                        onChange={(e) => handleInputChange('area', e.target.value)}
                        placeholder="2.5 hectares"
                        data-testid="input-area"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label htmlFor="extractedText">Extracted Text</Label>
                      <Textarea
                        id="extractedText"
                        value={extractedData.text}
                        onChange={(e) => handleInputChange('text', e.target.value)}
                        placeholder="Full extracted text will appear here..."
                        className="h-32"
                        data-testid="textarea-extracted-text"
                      />
                    </div>
                  </div>
                  <div className="mt-6 flex space-x-3">
                    <Button
                      onClick={handleSaveDocument}
                      disabled={saveDocumentMutation.isPending}
                      className="hover-lift ripple"
                      data-testid="button-save-document"
                    >
                      {saveDocumentMutation.isPending ? (
                        <>
                          <i className="fas fa-spinner fa-spin mr-2" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-save mr-2" />
                          Save Document
                        </>
                      )}
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={onNavigateToMap}
                      className="hover-lift ripple"
                      data-testid="button-view-map"
                    >
                      <i className="fas fa-map-marker-alt mr-2" />
                      View on Map
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setCurrentStep('idle');
                        setExtractedData({
                          holderName: '',
                          documentType: '',
                          latitude: '',
                          longitude: '',
                          area: '',
                          text: ''
                        });
                        setCurrentDocument(null);
                        setUploadProgress(0);
                        setOcrProgress(0);
                      }}
                      data-testid="button-scan-another"
                    >
                      <i className="fas fa-plus mr-2" />
                      Scan Another
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
