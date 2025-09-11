# Overview

FRA Atlas is a fullstack web application designed for forest rights document management with OCR (Optical Character Recognition) capabilities and interactive mapping features. The system enables users to upload forest-related documents, extract information through OCR processing, and visualize forest claims on an interactive map. Built with a modern tech stack including React/Vite for the frontend and Express.js for the backend, the application features animated UI components and provides a comprehensive platform for managing forest rights documentation.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Component System**: Extensive use of shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Animations**: Framer Motion for page transitions and component animations, with custom background animations for visual appeal
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and API interactions
- **Form Handling**: React Hook Form with Zod validation for type-safe form processing
- **Styling**: Tailwind CSS with custom CSS variables for theming, forest-themed color palette

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful API design with organized route handling
- **File Storage**: Local filesystem storage with multer for file upload handling
- **Data Storage**: In-memory storage implementation (MemStorage) for development, with interface designed for easy database integration
- **Session Management**: Basic authentication flow (development-ready, extensible for production)

## Core Features Implementation
- **Document Upload & Processing**: Multer-based file upload with Tesseract.js OCR integration for text extraction
- **Interactive Mapping**: Google Maps API integration with satellite view support for forest claim visualization
- **Document Management**: CRUD operations for documents and claims with status tracking
- **User Authentication**: Basic login system with demo user capabilities
- **Real-time Updates**: React Query for optimistic updates and cache management

## Data Models
- **Users**: Basic user authentication with username, email, and password
- **Documents**: File metadata, OCR extracted text, processing status, and associated user
- **Claims**: Geographic coordinates, holder information, document references, and verification status

## External Dependencies

- **Google Maps API**: Interactive mapping with satellite imagery for visualizing forest claims and geographic data
- **Tesseract.js**: Client-side OCR processing for extracting text from uploaded document images
- **Neon Database**: PostgreSQL database service (configured via Drizzle ORM, though currently using in-memory storage)
- **Radix UI**: Headless UI component library providing accessible primitives for the component system
- **Framer Motion**: Animation library for smooth transitions and interactive UI elements
- **React Dropzone**: File upload interface with drag-and-drop functionality
- **TanStack Query**: Server state management for API calls and caching
- **Zod**: Runtime type validation for form inputs and API responses
- **Drizzle ORM**: Type-safe database ORM with PostgreSQL support (configured but not actively used in current implementation)