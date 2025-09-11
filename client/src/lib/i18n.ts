import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      'welcome': 'Welcome to FRA Atlas',
      'signin': 'Sign in to scan documents & map forest claims',
      'email': 'Email Address',
      'password': 'Password',
      'login': 'Sign In',
      'logging_in': 'Signing in...',
      'demo_note': 'First time? Demo credentials work for testing',
      'document_scanner': 'Document Scanner',
      'forest_map': 'Forest Map',
      'documents': 'Documents',
      'claims': 'Claims',
      'upload_area': 'Drop files here or click to upload',
      'upload_support': 'Support for images (PNG, JPG, GIF) and PDF documents',
      'processing_ocr': 'Processing OCR...',
      'extracting_text': 'Extracting text from document',
      'extracted_info': 'Extracted Information',
      'holder_name': 'Holder Name',
      'document_type': 'Document Type',
      'latitude': 'Latitude',
      'longitude': 'Longitude',
      'area': 'Area',
      'extracted_text': 'Extracted Text',
      'save_document': 'Save Document',
      'view_on_map': 'View on Map',
      'scan_another': 'Scan Another',
      'satellite_view': 'Satellite View',
      'map_view': 'Map View',
      'show_all_claims': 'Show All Claims',
      'search_location': 'Search location...',
      'claim_details': 'Claim Details',
      'holder': 'Holder',
      'status': 'Status',
      'date': 'Date',
      'coordinates': 'Coordinates',
      'total_claims': 'Total Claims',
      'verified': 'Verified',
      'pending': 'Pending',
      'rejected': 'Rejected',
      'document_library': 'Document Library',
      'manage_documents': 'Manage your forest documents and certificates',
      'add_document': 'Add Document',
      'no_documents': 'No documents yet',
      'upload_first': 'Start by uploading your first forest document',
      'upload_document': 'Upload Document',
      'forest_claims': 'Forest Claims',
      'track_claims': 'Track and manage forest land claims',
      'view_map': 'View Map',
      'no_claims': 'No claims yet',
      'claims_appear': 'Claims will appear here after processing documents with location data',
      'explore_map': 'Explore Map',
      'active_claims': 'Active Claims',
      'search_claims': 'Search claims...',
      'claim_id': 'Claim ID',
      'location': 'Location',
      'actions': 'Actions',
      'verified_claims': 'Verified Claims',
      'pending_review': 'Pending Review',
      'total_hectares': 'Total Hectares',
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
