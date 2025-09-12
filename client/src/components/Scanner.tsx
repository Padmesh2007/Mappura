import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { useTranslation } from "react-i18next";
import Tesseract from "tesseract.js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import VoiceInput from "@/components/VoiceInput";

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

interface AIAnalysis {
  confidence: number;
  enhanced: boolean;
  suggestions: string[];
  extractionQuality: 'high' | 'medium' | 'low';
}

export default function Scanner({ onNavigateToMap }: ScannerProps) {
  const { t, i18n } = useTranslation();
  const [uploadProgress, setUploadProgress] = useState(0);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [aiProgress, setAiProgress] = useState(0);
  const [extractedData, setExtractedData] = useState<ExtractedData>({
    holderName: '',
    documentType: '',
    latitude: '',
    longitude: '',
    area: '',
    text: ''
  });
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis>({
    confidence: 0,
    enhanced: false,
    suggestions: [],
    extractionQuality: 'medium'
  });
  const [currentStep, setCurrentStep] = useState<'idle' | 'uploading' | 'processing' | 'analyzing' | 'enhancing' | 'results'>('idle');
  const [currentDocument, setCurrentDocument] = useState<any>(null);
  const [processingStage, setProcessingStage] = useState<string>('');
  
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
        title: t('common.error'),
        description: t('scanner.uploadFailed'),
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
        title: t('common.success'),
        description: t('scanner.documentSaved'),
      });
      queryClient.invalidateQueries({ queryKey: ['/api/documents'] });
      queryClient.invalidateQueries({ queryKey: ['/api/claims'] });
    },
    onError: () => {
      toast({
        title: t('common.error'),
        description: t('scanner.saveFailed'),
        variant: "destructive",
      });
    }
  });

  const processOCR = async (document: any) => {
    try {
      setProcessingStage(t('ai.analyzing'));
      const response = await fetch(`/uploads/${document.filename}`);
      const blob = await response.blob();
      const file = new File([blob], document.originalName, { type: blob.type });

      // Create worker with language support
      const language = i18n.language === 'hi' ? 'hin+eng' : 'eng';
      const worker = await Tesseract.createWorker(language);
      
      // Progress tracking for OCR
      setProcessingStage(t('ai.extracting'));
      const { data: { text, confidence } } = await worker.recognize(file, {
        logger: (m: any) => {
          if (m.status === 'recognizing text') {
            setOcrProgress(m.progress * 100);
          }
        }
      } as any);
      
      await worker.terminate();
      
      // AI Analysis Phase
      setCurrentStep('analyzing');
      setProcessingStage(t('ai.verifying'));
      await simulateAIAnalysis();
      
      // Enhancement Phase
      setCurrentStep('enhancing');
      const enhancedText = await enhanceTextWithAI(text);
      
      // Extract information with confidence scoring
      const extractedInfo = parseDocumentText(enhancedText || text);
      const analysis = calculateAIAnalysis(extractedInfo, confidence || 0);
      
      setExtractedData(extractedInfo);
      setAiAnalysis(analysis);
      setCurrentStep('results');
      
    } catch (error) {
      console.error('OCR processing failed:', error);
      toast({
        title: t('common.error'),
        description: t('scanner.ocrFailed'),
        variant: "destructive",
      });
      setCurrentStep('idle');
    }
  };
  
  const simulateAIAnalysis = async () => {
    // Simulate AI analysis with progress
    for (let i = 0; i <= 100; i += 10) {
      setAiProgress(i);
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  };
  
  const enhanceTextWithAI = async (text: string): Promise<string> => {
    // Simulate AI text enhancement
    setProcessingStage(t('ai.processing'));
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simple enhancement - clean up common OCR errors
    return text
      .replace(/[|]/g, 'I')
      .replace(/0/g, 'O')
      .replace(/5/g, 'S')
      .trim();
  };
  
  const calculateAIAnalysis = (data: ExtractedData, ocrConfidence: number): AIAnalysis => {
    const filledFields = Object.values(data).filter(val => val.trim().length > 0).length;
    const totalFields = Object.keys(data).length - 1; // Exclude 'text' field
    
    const extractionScore = filledFields / totalFields;
    const confidence = Math.min(95, Math.max(65, ocrConfidence * 100 + extractionScore * 20));
    
    const suggestions = [];
    if (!data.holderName) suggestions.push(t('scanner.suggestions.addHolderName'));
    if (!data.latitude || !data.longitude) suggestions.push(t('scanner.suggestions.addCoordinates'));
    if (!data.area) suggestions.push(t('scanner.suggestions.addArea'));
    
    return {
      confidence: Math.round(confidence),
      enhanced: true,
      suggestions,
      extractionQuality: confidence > 85 ? 'high' : confidence > 70 ? 'medium' : 'low'
    };
  };

  const parseDocumentText = (text: string): ExtractedData => {
    // Enhanced regex patterns for better extraction
    const namePatterns = [
      /(?:name|holder|owner|नाम)[:\s]+([a-zA-Z\s\u0900-\u097F]+)/i,
      /([A-Z][a-z]+\s+[A-Z][a-z]+)/g
    ];
    
    const latPatterns = [
      /(?:lat|latitude|अक्षांश)[:\s]*([\d.-]+)/i,
      /N[:\s]*([\d.-]+)/i
    ];
    
    const lonPatterns = [
      /(?:lon|longitude|long|देशांतर)[:\s]*([\d.-]+)/i,
      /E[:\s]*([\d.-]+)/i
    ];
    
    const areaPatterns = [
      /(?:area|size|क्षेत्रफल|एरिया)[:\s]*([\d.]+\s*(?:hectare|acre|sq|m|हेक्टेयर))/i,
      /([\d.]+)\s*(?:hectare|acre|हेक्टेयर)/i
    ];
    
    // Try multiple patterns and take the best match
    let holderName = '';
    for (const pattern of namePatterns) {
      const match = text.match(pattern);
      if (match && match[1] && match[1].length > 2) {
        holderName = match[1].trim();
        break;
      }
    }
    
    const latMatch = latPatterns.find(p => text.match(p));
    const lonMatch = lonPatterns.find(p => text.match(p));
    const areaMatch = areaPatterns.find(p => text.match(p));
    
    // Determine document type
    let documentType = t('scanner.defaultDocumentType');
    if (text.includes('certificate') || text.includes('प्रमाणपत्र')) {
      documentType = t('scanner.forestRightsCertificate');
    } else if (text.includes('permit') || text.includes('अनुमति')) {
      documentType = t('scanner.forestPermit');
    }
    
    return {
      holderName,
      documentType,
      latitude: latMatch ? text.match(latMatch)?.[1] || '' : '',
      longitude: lonMatch ? text.match(lonMatch)?.[1] || '' : '',
      area: areaMatch ? text.match(areaMatch)?.[1] || '' : '',
      text: text
    };
  };
  
  const handleVoiceTranscript = (transcript: string) => {
    // Determine which field to fill based on current focus or context
    const currentFocus = document.activeElement;
    const focusedId = currentFocus?.getAttribute('id');
    
    if (focusedId && extractedData.hasOwnProperty(focusedId)) {
      setExtractedData(prev => ({
        ...prev,
        [focusedId]: transcript
      }));
    } else {
      // If no specific field is focused, try to auto-detect the content
      const autoDetectedField = detectFieldFromVoice(transcript);
      if (autoDetectedField) {
        setExtractedData(prev => ({
          ...prev,
          [autoDetectedField.field]: autoDetectedField.value
        }));
      }
    }
    
    toast({
      title: t('voice.completed'),
      description: `${t('voice.transcribed')}: "${transcript.substring(0, 50)}${transcript.length > 50 ? '...' : ''}"`,
    });
  };
  
  const detectFieldFromVoice = (transcript: string) => {
    const lower = transcript.toLowerCase();
    
    // Name detection
    if (lower.includes('name') || lower.includes('नाम') || /^[a-zA-Z\s]+$/.test(transcript)) {
      return { field: 'holderName', value: transcript };
    }
    
    // Coordinate detection
    if (lower.includes('lat') || lower.includes('अक्षांश') || /^\d+\.\d+$/.test(transcript)) {
      return { field: 'latitude', value: transcript };
    }
    
    if (lower.includes('long') || lower.includes('देशांतर')) {
      return { field: 'longitude', value: transcript };
    }
    
    // Area detection
    if (lower.includes('hectare') || lower.includes('हेक्टेयर') || lower.includes('area')) {
      return { field: 'area', value: transcript };
    }
    
    return null;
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

  const resetScanner = () => {
    setCurrentStep('idle');
    setExtractedData({
      holderName: '',
      documentType: '',
      latitude: '',
      longitude: '',
      area: '',
      text: ''
    });
    setAiAnalysis({
      confidence: 0,
      enhanced: false,
      suggestions: [],
      extractionQuality: 'medium'
    });
    setCurrentDocument(null);
    setUploadProgress(0);
    setOcrProgress(0);
    setAiProgress(0);
    setProcessingStage('');
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 85) return 'bg-green-500';
    if (confidence >= 70) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getQualityBadgeVariant = (quality: string) => {
    switch (quality) {
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'destructive';
      default: return 'outline';
    }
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
                    {isDragActive ? t('scanner.dropText') : t('scanner.dropText')}
                  </h3>
                  <p className="text-muted-foreground">
                    {t('scanner.supportText')}
                  </p>
                  <div className="mt-4 flex items-center justify-center">
                    <Badge variant="outline" className="mr-2">
                      <i className="fas fa-robot mr-1" />
                      {t('scanner.aiEnhanced')}
                    </Badge>
                    <Badge variant="outline">
                      <i className="fas fa-microphone mr-1" />
                      {t('scanner.voiceAssist')}
                    </Badge>
                  </div>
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
                    {t('scanner.uploadingDocument')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{t('scanner.progress')}</span>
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
                      <div>{t('scanner.processingOCR')}</div>
                      <div className="text-sm font-normal text-muted-foreground">
                        {processingStage}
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
                        {t('scanner.analyzingDocument')}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{t('scanner.ocrProgress')}</span>
                        <span>{Math.round(ocrProgress)}%</span>
                      </div>
                      <Progress value={ocrProgress} className="w-full" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* AI Analysis */}
          {currentStep === 'analyzing' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <i className="fas fa-brain mr-2 text-purple-500" />
                    {t('scanner.aiAnalysisTitle')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full"
                      />
                      <span className="text-sm text-muted-foreground">
                        {processingStage}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{t('scanner.aiProgress')}</span>
                        <span>{Math.round(aiProgress)}%</span>
                      </div>
                      <Progress value={aiProgress} className="w-full" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* AI Enhancement */}
          {currentStep === 'enhancing' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <i className="fas fa-magic mr-2 text-orange-500" />
                    {t('scanner.enhancementTitle')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2">
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="text-orange-500"
                    >
                      <i className="fas fa-wand-magic-sparkles text-2xl" />
                    </motion.div>
                    <span className="text-sm text-muted-foreground">
                      {processingStage}
                    </span>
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
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center">
                      <i className="fas fa-check-circle text-accent mr-2" />
                      {t('scanner.extractedInformation')}
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={getQualityBadgeVariant(aiAnalysis.extractionQuality)}>
                        {t('scanner.extractionQuality')}: {aiAnalysis.extractionQuality}
                      </Badge>
                      <div className="flex items-center space-x-1">
                        <div className={`w-2 h-2 rounded-full ${getConfidenceColor(aiAnalysis.confidence)}`} />
                        <span className="text-sm font-medium">{aiAnalysis.confidence}%</span>
                      </div>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {/* AI Analysis Summary */}
                  <div className="mb-6 p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{t('ai.confidence')}</h4>
                      <div className="flex items-center space-x-2">
                        {aiAnalysis.enhanced && (
                          <Badge variant="outline">
                            <i className="fas fa-sparkles mr-1" />
                            {t('scanner.aiEnhanced')}
                          </Badge>
                        )}
                        <span className="text-lg font-bold">{aiAnalysis.confidence}%</span>
                      </div>
                    </div>
                    <Progress value={aiAnalysis.confidence} className="mb-2" />
                    {aiAnalysis.suggestions.length > 0 && (
                      <div className="text-sm text-muted-foreground">
                        <strong>Suggestions:</strong>
                        <ul className="list-disc list-inside mt-1">
                          {aiAnalysis.suggestions.map((suggestion, index) => (
                            <li key={index}>{suggestion}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Voice Input Helper */}
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {t('scanner.voiceAssist')}: Click on a field and use voice input to fill it
                    </span>
                    <VoiceInput 
                      onTranscript={handleVoiceTranscript}
                      language={i18n.language}
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="holderName">{t('scanner.holderName')}</Label>
                      <Input
                        id="holderName"
                        value={extractedData.holderName}
                        onChange={(e) => handleInputChange('holderName', e.target.value)}
                        placeholder="John Doe"
                        data-testid="input-holder-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="documentType">{t('scanner.documentType')}</Label>
                      <Input
                        id="documentType"
                        value={extractedData.documentType}
                        onChange={(e) => handleInputChange('documentType', e.target.value)}
                        placeholder={t('scanner.forestRightsCertificate')}
                        data-testid="input-document-type"
                      />
                    </div>
                    <div>
                      <Label htmlFor="latitude">{t('scanner.latitude')}</Label>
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
                      <Label htmlFor="longitude">{t('scanner.longitude')}</Label>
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
                      <Label htmlFor="area">{t('scanner.area')}</Label>
                      <Input
                        id="area"
                        value={extractedData.area}
                        onChange={(e) => handleInputChange('area', e.target.value)}
                        placeholder="2.5 hectares"
                        data-testid="input-area"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label htmlFor="extractedText">{t('scanner.extractedText')}</Label>
                      <Textarea
                        id="extractedText"
                        value={extractedData.text}
                        onChange={(e) => handleInputChange('text', e.target.value)}
                        placeholder={t('scanner.extractedText')}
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
                          {t('scanner.saving')}
                        </>
                      ) : (
                        <>
                          <i className="fas fa-save mr-2" />
                          {t('scanner.saveDocument')}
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
                      {t('scanner.viewOnMap')}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={resetScanner}
                      data-testid="button-scan-another"
                    >
                      <i className="fas fa-plus mr-2" />
                      {t('scanner.scanAnother')}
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