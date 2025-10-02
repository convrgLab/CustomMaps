# Custom Maps - Complete Technical Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Frontend Structure](#frontend-structure)
4. [Data Model](#data-model)
5. [API Layer](#api-layer)
6. [Backend Requirements](#backend-requirements)
7. [Features & Components](#features--components)
8. [Map Integration](#map-integration)
9. [Export Functionality](#export-functionality)
10. [State Management](#state-management)
11. [Design System](#design-system)
12. [Deployment Guide](#deployment-guide)
13. [Development Workflow](#development-workflow)

---

## Project Overview

### What is Custom Maps?

Custom Maps is an Airbnb-inspired web application for creating, organizing, and sharing custom interactive maps with categorized location pins. Users can create multiple maps, add pins with rich metadata (categories, descriptions, images, ratings), and export their maps to GeoJSON or KML formats for use in Google My Maps.

### Technology Stack

**Frontend:**
- React 18 with TypeScript
- Vite (build tool)
- Tailwind CSS (styling)
- shadcn/ui (component library)
- MapLibre GL JS (maps)
- Zustand (state management)
- React Query (server state - ready for backend)
- React Router (routing)

**Currently Missing (Backend):**
- Database (PostgreSQL with PostGIS recommended)
- API Server (Node.js/Express, Django, Rails, or similar)
- File Storage (S3 or equivalent for images)
- Authentication System (JWT, OAuth, or session-based)

### Key Features

✅ **Implemented (Frontend Only):**
- Dashboard with map cards and search
- Map workspace with interactive pins
- Collapsible side panel with filters
- Pin management (CRUD operations)
- Hover synchronization (list ↔ map)
- Category-based organization
- Tag system
- GeoJSON/KML export
- Light/Dark theme toggle
- Responsive design (mobile/tablet/desktop)
- Mock data layer ready for backend integration

🔜 **Needs Backend:**
- User authentication
- Persistent data storage
- Multi-user collaboration
- Image upload and storage
- Share URLs with access control
- Real-time updates
- API rate limiting
- Database indexing for performance

---

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (Client)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  Dashboard   │  │   Workspace  │  │  Components  │  │
│  │    Page      │  │     Page     │  │   (shared)   │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  │
│         │                 │                  │           │
│         └─────────────────┴──────────────────┘           │
│                         │                                │
│                 ┌───────▼────────┐                       │
│                 │   API Layer    │  (mockData.ts)        │
│                 │  (abstracted)  │                       │
│                 └───────┬────────┘                       │
└─────────────────────────┼──────────────────────────────┘
                          │
                 ┌────────▼────────┐
                 │  Backend (TODO) │
                 │                 │
                 │  ┌───────────┐  │
                 │  │  REST API │  │
                 │  └─────┬─────┘  │
                 │        │        │
                 │  ┌─────▼─────┐  │
                 │  │ Database  │  │
                 │  │ (PostGIS) │  │
                 │  └───────────┘  │
                 │                 │
                 │  ┌───────────┐  │
                 │  │  Storage  │  │
                 │  │   (S3)    │  │
                 │  └───────────┘  │
                 └─────────────────┘
```

### Request Flow

```
User Action → React Component → API Helper (mockData.ts) → [Backend API] → Database
                     ↑                                           ↓
                     └───────── Response ←──────────────────────┘
```

**Current State:** API helpers return mock data with simulated latency
**Target State:** API helpers make HTTP requests to backend endpoints

---

## Frontend Structure

### Directory Organization

```
src/
├── components/
│   ├── common/                    # Reusable components
│   │   ├── CategoryFilter.tsx     # Category checkbox filters
│   │   ├── SearchInput.tsx        # Debounced search with clear
│   │   └── TagChips.tsx           # Tag badges with remove option
│   │
│   ├── dashboard/                 # Dashboard-specific components
│   │   ├── CreateMapDialog.tsx    # Modal for creating new maps
│   │   └── MapCard.tsx            # Map preview card with metadata
│   │
│   ├── layout/                    # Layout components
│   │   ├── Header.tsx             # Global app header with logo
│   │   └── ThemeToggle.tsx        # Light/dark mode toggle
│   │
│   ├── workspace/                 # Map workspace components
│   │   ├── AddPinDialog.tsx       # Modal for adding new pins
│   │   ├── MapCanvas.tsx          # TomTom Maps integration
│   │   ├── PinDrawer.tsx          # Right drawer for pin details
│   │   ├── PinList.tsx            # Scrollable list of pins
│   │   ├── SidePanel.tsx          # Left panel with search & filters
│   │   ├── Toolbar.tsx            # Map tools (add pin, draw, measure)
│   │   └── TopBar.tsx             # Workspace header with actions
│   │
│   └── ui/                        # shadcn/ui components (50+ components)
│
├── data/
│   └── mockData.ts                # Mock data + API abstraction layer
│
├── hooks/
│   ├── use-mobile.tsx             # Mobile breakpoint detection
│   └── use-toast.ts               # Toast notification system
│
├── lib/
│   ├── categoryIcons.ts           # Category → Lucide icon mapping
│   ├── export.ts                  # GeoJSON/KML generation & download
│   └── utils.ts                   # Utility functions (cn, etc.)
│
├── pages/
│   ├── Dashboard.tsx              # Home page with map cards
│   ├── MapWorkspace.tsx           # Map editing interface
│   └── NotFound.tsx               # 404 page
│
├── store/
│   └── mapStore.ts                # Zustand global state
│
├── types/
│   └── index.ts                   # TypeScript type definitions
│
├── App.tsx                        # Root component with routing
├── index.css                      # Design system tokens
└── main.tsx                       # Entry point
```

### Component Hierarchy

```
App
├── Dashboard
│   ├── Header
│   │   └── ThemeToggle
│   ├── SearchInput
│   ├── CreateMapDialog
│   └── MapCard (multiple)
│
└── MapWorkspace
    ├── Header
    │   └── ThemeToggle
    ├── TopBar
    │   └── DropdownMenu (Export)
    ├── SidePanel
    │   ├── SearchInput
    │   ├── CategoryFilter
    │   └── PinList
    │       └── PinListItem (multiple)
    ├── MapCanvas
    │   └── TomTom Maps GL Map
    │       └── Markers (multiple)
    ├── Toolbar
    │   └── Tool Buttons
    ├── PinDrawer (conditional)
    │   └── Pin Details & Actions
    └── AddPinDialog (conditional)
```

---

## Data Model

### TypeScript Types

```typescript
// Core category types
type Category = 
  | 'hotel' 
  | 'restaurant' 
  | 'bar' 
  | 'cafe' 
  | 'coworking' 
  | 'museum' 
  | 'custom';

// Map style options
type MapStyle = 'light' | 'dark' | 'satellite';

// Pin entity (location marker on a map)
interface Pin {
  id: string;                    // Unique identifier (UUID recommended)
  mapId: string;                 // Foreign key to parent map
  name: string;                  // Pin name/title
  category: Category;            // Category type
  lat: number;                   // Latitude (-90 to 90)
  lng: number;                   // Longitude (-180 to 180)
  address?: string;              // Human-readable address
  tags?: string[];               // Array of tag strings
  rating?: number;               // 1-5 rating
  images?: string[];             // Array of image URLs
  description?: string;          // Long-form description
  createdAt: string;             // ISO 8601 timestamp
  updatedAt: string;             // ISO 8601 timestamp
}

// Map entity (collection of pins)
interface CustomMap {
  id: string;                    // Unique identifier (UUID recommended)
  title: string;                 // Map name
  description?: string;          // Map description
  coverImage?: string;           // Cover image URL
  tags?: string[];               // Array of tag strings
  pinCount: number;              // Cached count of pins
  style: MapStyle;               // Map display style
  createdAt: string;             // ISO 8601 timestamp
  updatedAt: string;             // ISO 8601 timestamp
}
```

### Database Schema (Recommended)

**PostgreSQL with PostGIS Extension**

```sql
-- Enable PostGIS for geospatial operations
CREATE EXTENSION IF NOT EXISTS postgis;

-- Users table (for authentication)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255),
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Maps table
CREATE TABLE maps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  cover_image_url TEXT,
  tags TEXT[],  -- Array of tags
  pin_count INTEGER DEFAULT 0,
  style VARCHAR(20) DEFAULT 'light' CHECK (style IN ('light', 'dark', 'satellite')),
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pins table
CREATE TABLE pins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  map_id UUID NOT NULL REFERENCES maps(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL CHECK (category IN ('hotel', 'restaurant', 'bar', 'cafe', 'coworking', 'museum', 'custom')),
  location GEOGRAPHY(POINT, 4326) NOT NULL,  -- PostGIS geography type
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  address TEXT,
  tags TEXT[],
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  images TEXT[],  -- Array of image URLs
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_maps_user_id ON maps(user_id);
CREATE INDEX idx_maps_created_at ON maps(created_at DESC);
CREATE INDEX idx_maps_tags ON maps USING GIN(tags);

CREATE INDEX idx_pins_map_id ON pins(map_id);
CREATE INDEX idx_pins_category ON pins(category);
CREATE INDEX idx_pins_location ON pins USING GIST(location);  -- Spatial index
CREATE INDEX idx_pins_tags ON pins USING GIN(tags);

-- Trigger to update pin_count on maps table
CREATE OR REPLACE FUNCTION update_map_pin_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE maps SET pin_count = pin_count + 1 WHERE id = NEW.map_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE maps SET pin_count = pin_count - 1 WHERE id = OLD.map_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_pin_count
AFTER INSERT OR DELETE ON pins
FOR EACH ROW EXECUTE FUNCTION update_map_pin_count();

-- Trigger to update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_maps_updated_at
BEFORE UPDATE ON maps
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_pins_updated_at
BEFORE UPDATE ON pins
FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

---

## API Layer

### Current Implementation (Frontend Only)

**File:** `src/data/mockData.ts`

All API functions return Promises with simulated latency (200-300ms) to mimic real API behavior.

```typescript
export const api = {
  // Maps
  async listMaps(): Promise<CustomMap[]>
  async getMap(mapId: string): Promise<CustomMap | null>
  async createMap(data: Partial<CustomMap>): Promise<CustomMap>
  async updateMap(mapId: string, data: Partial<CustomMap>): Promise<CustomMap | null>
  
  // Pins
  async listPins(mapId: string): Promise<Pin[]>
  async createPin(mapId: string, data: Partial<Pin>): Promise<Pin>
  async updatePin(pinId: string, data: Partial<Pin>): Promise<Pin | null>
  async deletePin(pinId: string): Promise<boolean>
}
```

### Required Backend API Endpoints

**Base URL:** `https://api.yourdomain.com/v1`

#### Authentication Endpoints

```
POST   /auth/register          - Create new user account
POST   /auth/login             - Authenticate user
POST   /auth/logout            - Invalidate session
POST   /auth/refresh           - Refresh access token
GET    /auth/me                - Get current user info
```

**Request/Response Examples:**

```json
// POST /auth/register
{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "John Doe"
}

// Response
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "accessToken": "jwt_token",
  "refreshToken": "refresh_token"
}
```

#### Maps Endpoints

```
GET    /maps                   - List user's maps (with pagination & search)
GET    /maps/:id               - Get single map details
POST   /maps                   - Create new map
PATCH  /maps/:id               - Update map
DELETE /maps/:id               - Delete map
GET    /maps/:id/share         - Get public share info
POST   /maps/:id/share         - Enable/update sharing settings
```

**Query Parameters for GET /maps:**
- `page` (integer, default: 1)
- `limit` (integer, default: 20, max: 100)
- `search` (string) - Search in title, description, tags
- `sort` (string: 'created_at', 'updated_at', 'title')
- `order` (string: 'asc', 'desc')

**Request/Response Examples:**

```json
// GET /maps?search=coffee&limit=10
{
  "data": [
    {
      "id": "uuid",
      "title": "NRW Coffee Crawl",
      "description": "Best specialty coffee...",
      "coverImage": "https://...",
      "tags": ["coffee", "NRW"],
      "pinCount": 12,
      "style": "light",
      "isPublic": false,
      "createdAt": "2024-01-15T10:00:00Z",
      "updatedAt": "2024-01-20T14:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 23,
    "totalPages": 3
  }
}

// POST /maps
{
  "title": "Tokyo Food Tour",
  "description": "Best ramen spots in Tokyo",
  "tags": ["food", "tokyo", "japan"],
  "style": "light"
}

// Response
{
  "id": "uuid",
  "title": "Tokyo Food Tour",
  "description": "Best ramen spots in Tokyo",
  "tags": ["food", "tokyo", "japan"],
  "pinCount": 0,
  "style": "light",
  "isPublic": false,
  "createdAt": "2024-01-22T10:00:00Z",
  "updatedAt": "2024-01-22T10:00:00Z"
}

// PATCH /maps/:id
{
  "title": "Updated Title",
  "tags": ["new", "tags"]
}
```

#### Pins Endpoints

```
GET    /maps/:mapId/pins       - List pins for a map
GET    /pins/:id               - Get single pin details
POST   /maps/:mapId/pins       - Create new pin
PATCH  /pins/:id               - Update pin
DELETE /pins/:id               - Delete pin
POST   /pins/:id/images        - Upload pin images (multipart/form-data)
DELETE /pins/:id/images/:imageId - Delete pin image
```

**Query Parameters for GET /maps/:mapId/pins:**
- `category` (array) - Filter by categories
- `tags` (array) - Filter by tags
- `search` (string) - Search in name, address, description

**Request/Response Examples:**

```json
// GET /maps/:mapId/pins?category=cafe,restaurant
{
  "data": [
    {
      "id": "uuid",
      "mapId": "map-uuid",
      "name": "Mondo Coffee",
      "category": "cafe",
      "lat": 51.2277,
      "lng": 6.7735,
      "address": "Breite Str. 8, 40213 Düsseldorf",
      "tags": ["specialty", "roastery"],
      "rating": 5,
      "images": ["https://..."],
      "description": "Award-winning specialty...",
      "createdAt": "2024-01-15T10:00:00Z",
      "updatedAt": "2024-01-15T10:00:00Z"
    }
  ]
}

// POST /maps/:mapId/pins
{
  "name": "Best Coffee Shop",
  "category": "cafe",
  "lat": 51.2277,
  "lng": 6.7735,
  "address": "123 Main St",
  "tags": ["wifi", "breakfast"],
  "description": "Cozy spot with great coffee"
}

// POST /pins/:id/images (multipart/form-data)
FormData: { file: <binary> }

// Response
{
  "imageUrl": "https://storage.../image-uuid.jpg"
}
```

#### Error Responses

All endpoints should return consistent error responses:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "title": "Title is required",
      "lat": "Latitude must be between -90 and 90"
    }
  }
}
```

**Error Codes:**
- `VALIDATION_ERROR` (400) - Invalid request data
- `UNAUTHORIZED` (401) - Not authenticated
- `FORBIDDEN` (403) - Not authorized to access resource
- `NOT_FOUND` (404) - Resource not found
- `CONFLICT` (409) - Resource conflict (e.g., duplicate email)
- `RATE_LIMIT_EXCEEDED` (429) - Too many requests
- `INTERNAL_ERROR` (500) - Server error

---

## Backend Requirements

### Tech Stack Recommendations

**Option 1: Node.js/Express (Recommended)**
- **Runtime:** Node.js 18+
- **Framework:** Express.js or Fastify
- **Database:** PostgreSQL 14+ with PostGIS extension
- **ORM:** Prisma or Sequelize
- **Authentication:** Passport.js with JWT strategy
- **File Upload:** multer + AWS SDK for S3
- **Validation:** zod or joi

**Option 2: Python/Django**
- **Runtime:** Python 3.10+
- **Framework:** Django + Django REST Framework
- **Database:** PostgreSQL 14+ with PostGIS extension
- **ORM:** Django ORM with geodjango
- **Authentication:** Django Rest Auth + JWT
- **File Upload:** django-storages + boto3

**Option 3: Ruby on Rails**
- **Runtime:** Ruby 3.0+
- **Framework:** Rails 7+ with Active Record
- **Database:** PostgreSQL 14+ with PostGIS extension
- **Authentication:** Devise + JWT
- **File Upload:** ActiveStorage + AWS SDK

### Infrastructure Requirements

**Database:**
- PostgreSQL 14+ with PostGIS extension
- Minimum 2GB RAM, 20GB storage
- Automated backups (daily minimum)
- Connection pooling (PgBouncer recommended)

**File Storage:**
- AWS S3 or compatible (DigitalOcean Spaces, Cloudflare R2)
- CDN for image delivery (CloudFront, Cloudflare)
- Image optimization service (imgix, Cloudinary)

**Hosting:**
- **Backend:** Heroku, Railway, Render, DigitalOcean App Platform, AWS ECS
- **Frontend:** Vercel, Netlify, Cloudflare Pages, AWS Amplify
- **Minimum:** 512MB RAM, 1 CPU core

**Caching (Optional but Recommended):**
- Redis for session storage and caching
- CDN for static assets

### Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@host:5432/customaps
DATABASE_POOL_SIZE=10

# Authentication
JWT_SECRET=your-secret-key
JWT_EXPIRATION=7d
REFRESH_TOKEN_EXPIRATION=30d

# Storage
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_BUCKET=your-bucket-name
AWS_S3_REGION=us-east-1
CDN_URL=https://cdn.yourdomain.com

# API
API_PORT=3000
API_BASE_URL=https://api.yourdomain.com
CORS_ORIGIN=https://yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW=15m
RATE_LIMIT_MAX_REQUESTS=100

# Email (Optional)
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=your-sendgrid-key
FROM_EMAIL=noreply@yourdomain.com

# TomTom Maps (for server-side geocoding)
TOMTOM_ACCESS_TOKEN=your-tomtom-token
```

### Security Considerations

**Authentication:**
- Use bcrypt or argon2 for password hashing (cost factor >= 12)
- Implement JWT with short expiration (15min - 1hr)
- Use refresh tokens with longer expiration (7-30 days)
- Store refresh tokens in httpOnly cookies

**Authorization:**
- Implement row-level security (check user_id on all queries)
- Validate ownership before updates/deletes
- Rate limiting on all endpoints (100 req/15min per IP)

**Input Validation:**
- Validate all inputs on server-side (never trust client)
- Sanitize user input to prevent XSS
- Use parameterized queries to prevent SQL injection
- Limit file upload sizes (5MB recommended)
- Validate image types (JPEG, PNG, WebP only)

**API Security:**
- Use HTTPS only (no HTTP)
- Implement CORS with specific origins
- Add security headers (helmet.js)
- Log security events (failed logins, etc.)

---

## Features & Components

### 1. Dashboard (`/`)

**Purpose:** Browse and manage user's maps

**Components:**
- `Dashboard.tsx` - Main page component
- `MapCard.tsx` - Individual map preview card
- `CreateMapDialog.tsx` - Modal for creating new maps
- `SearchInput.tsx` - Global search across maps

**Features:**
- Display maps as cards with cover images
- Search by title, description, tags
- Click card to open map workspace
- Create new map button
- Show pin count and last edited date
- Responsive grid (1 col mobile, 2 tablet, 3 desktop)

**State Management:**
- Local state for maps list
- Local state for search query
- React Query (when backend connected)

**Mock Data:**
- 4 sample maps with different themes
- Each with 8-15 pins

### 2. Map Workspace (`/map/:id`)

**Purpose:** Edit map and manage pins

**Layout:**
```
┌─────────────────────────────────────────────────────┐
│              TopBar (Title, Actions)                 │
├──────────┬────────────────────────────┬─────────────┤
│          │                            │             │
│  Side    │        MapCanvas          │   Pin       │
│  Panel   │     (Mapbox GL JS)        │  Drawer     │
│          │                            │ (optional)  │
│ - Search │   ┌─────────────────┐     │             │
│ - Filter │   │    Toolbar      │     │             │
│ - Pin    │   │  (floating)     │     │             │
│   List   │   └─────────────────┘     │             │
│          │                            │             │
└──────────┴────────────────────────────┴─────────────┘
```

**Components:**
- `TopBar.tsx` - Title editing, share, export buttons
- `SidePanel.tsx` - Collapsible panel with pin list
- `MapCanvas.tsx` - TomTom Maps integration
- `PinList.tsx` - Scrollable pin list with search
- `PinDrawer.tsx` - Right drawer for pin details
- `Toolbar.tsx` - Floating tools (add pin, draw, measure)
- `AddPinDialog.tsx` - Modal for creating pins

**Features:**

**Side Panel:**
- Collapsible (56px → 400px)
- Search pins by name/address/tags
- Category filters (checkboxes)
- Scrollable pin list
- Hover to highlight pin on map
- Click to select and open drawer

**Map Canvas:**
- Interactive TomTom Maps GL map
- Custom markers colored by category
- Click marker to select pin
- Hover marker to highlight in list
- Add pin mode (click map to place)
- Navigation controls (zoom, rotate)
- Fullscreen toggle

**Pin Drawer:**
- Shows full pin details
- Edit mode for all fields
- Image carousel
- Category dropdown
- Tag editor (add/remove)
- Actions: Copy link, Delete

**Top Bar:**
- Editable map title
- Share button (copy link)
- Export dropdown (GeoJSON, KML)
- Settings button (future)

**State Management:**
- Zustand store for:
  - Selected pin ID
  - Hovered pin ID
  - Panel collapsed state
  - Map style preference
- Local state for:
  - Pins array
  - Map metadata
  - Add pin mode
  - Pending pin location

### 3. Pin Management

**Add Pin Flow:**
1. Click "Add Pin" tool in toolbar
2. Map cursor changes to crosshair
3. Click location on map
4. Dialog opens with coordinates
5. Enter name, category, description, tags
6. Submit → Pin created

**Edit Pin Flow:**
1. Click pin marker or list item
2. Drawer opens with details
3. Click "Edit Pin" button
4. Fields become editable
5. Change any field (name, category, etc.)
6. Click "Save Changes"
7. Drawer updates, map marker updates

**Delete Pin Flow:**
1. Open pin drawer
2. Click "Delete" button
3. Confirm deletion
4. Pin removed from map and list

### 4. Export Functionality

**File:** `src/lib/export.ts`

**GeoJSON Export:**
```typescript
{
  "type": "FeatureCollection",
  "name": "Map Title",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Point",
        "coordinates": [lng, lat]
      },
      "properties": {
        "name": "Pin Name",
        "category": "cafe",
        "address": "...",
        "description": "...",
        "tags": "wifi, outdoor",
        "rating": "5"
      }
    }
  ]
}
```

**KML Export:**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>Map Title</name>
    <Placemark>
      <name>Pin Name</name>
      <description><![CDATA[...]]></description>
      <ExtendedData>
        <Data name="category">
          <value>cafe</value>
        </Data>
      </ExtendedData>
      <Point>
        <coordinates>lng,lat,0</coordinates>
      </Point>
    </Placemark>
  </Document>
</kml>
```

**Usage:**
1. Click "Export" in top bar
2. Choose format (GeoJSON or KML)
3. File downloads automatically
4. Import into Google My Maps:
   - Open [Google My Maps](https://www.google.com/maps/d/)
   - Create new map or open existing
   - Click "Import" under layer
   - Upload downloaded file
   - Pins appear with full metadata

### 5. Hover Synchronization

**Implementation:**

```typescript
// In PinList.tsx
<button
  onMouseEnter={() => setHoveredPinId(pin.id)}
  onMouseLeave={() => setHoveredPinId(null)}
>
  {/* Pin list item content */}
</button>

// In MapCanvas.tsx
useEffect(() => {
  pins.forEach(pin => {
    const marker = markers.get(pin.id);
    if (pin.id === hoveredPinId) {
      // Scale up marker
      marker.getElement().style.transform = 'scale(1.2)';
    } else {
      marker.getElement().style.transform = 'scale(1)';
    }
  });
}, [hoveredPinId]);
```

**States:**
- `hoveredPinId` in Zustand store
- Visual feedback on both list and map
- Smooth scale transitions (0.2s ease)

---

## Map Integration

### TomTom Maps GL JS Setup

**Installation:**
```bash
npm install maplibre-gl @types/maplibre-gl
```

**Configuration:**
```typescript
// src/components/workspace/MapCanvas.tsx
const TOMTOM_API_KEY = import.meta.env.VITE_TOMTOM_API_KEY || '';

const map = new maplibregl.Map({
  container: mapContainer.current,
  style: `https://api.tomtom.com/map/1/style/basic-main.json?key=${TOMTOM_API_KEY}`,
  center: [lng, lat],
  zoom: 10
});
```

**Getting an API Key:**
1. Sign up at [developer.tomtom.com](https://developer.tomtom.com/)
2. Go to My Apps
3. Create new app and get API key
4. Add to `.env` file: `VITE_TOMTOM_API_KEY="your_key_here"`

**Map Styles:**
- `light` → `https://api.tomtom.com/map/1/style/basic-main.json?key=${TOMTOM_API_KEY}`
- `dark` → `https://api.tomtom.com/map/1/style/basic-main-dark.json?key=${TOMTOM_API_KEY}`
- `satellite` → `https://api.tomtom.com/map/1/style/satellite.json?key=${TOMTOM_API_KEY}`

### Custom Markers

```typescript
const createMarkerElement = (pin: Pin): HTMLDivElement => {
  const el = document.createElement('div');
  el.style.cssText = `
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background-color: ${categoryColors[pin.category]};
    border: 3px solid white;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
    cursor: pointer;
    transition: all 0.2s ease;
  `;
  return el;
};

const marker = new mapboxgl.Marker({ element: el })
  .setLngLat([pin.lng, pin.lat])
  .addTo(map);
```

### Clustering (TODO)

For maps with 50+ pins, implement clustering:

```typescript
map.addSource('pins', {
  type: 'geojson',
  data: {
    type: 'FeatureCollection',
    features: pins.map(pin => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [pin.lng, pin.lat] },
      properties: { id: pin.id, category: pin.category }
    }))
  },
  cluster: true,
  clusterMaxZoom: 14,
  clusterRadius: 50
});
```

### Alternative: Google Maps

To switch to Google Maps:

1. Install: `npm install @googlemaps/js-api-loader`
2. Replace MapCanvas.tsx with Google Maps initialization:

```typescript
import { Loader } from '@googlemaps/js-api-loader';

const loader = new Loader({
  apiKey: 'YOUR_GOOGLE_MAPS_API_KEY',
  version: 'weekly'
});

loader.load().then(async () => {
  const { Map } = await google.maps.importLibrary('maps');
  const map = new Map(mapContainer.current, {
    center: { lat, lng },
    zoom: 10
  });
});
```

### Alternative: Leaflet

To switch to Leaflet (open source):

1. Install: `npm install leaflet react-leaflet @types/leaflet`
2. Replace MapCanvas.tsx with Leaflet component:

```tsx
import { MapContainer, TileLayer, Marker } from 'react-leaflet';

<MapContainer center={[lat, lng]} zoom={10}>
  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
  {pins.map(pin => (
    <Marker key={pin.id} position={[pin.lat, pin.lng]} />
  ))}
</MapContainer>
```

---

## State Management

### Zustand Store

**File:** `src/store/mapStore.ts`

```typescript
interface MapStore {
  // Selected pin (drawer open)
  selectedPinId: string | null;
  setSelectedPinId: (id: string | null) => void;
  
  // Hovered pin (list or map)
  hoveredPinId: string | null;
  setHoveredPinId: (id: string | null) => void;
  
  // Map display style
  mapStyle: 'light' | 'dark' | 'satellite';
  setMapStyle: (style: 'light' | 'dark' | 'satellite') => void;
  
  // Panel UI state
  isPanelCollapsed: boolean;
  setIsPanelCollapsed: (collapsed: boolean) => void;
  
  panelWidth: number;
  setPanelWidth: (width: number) => void;
}
```

**Usage:**
```typescript
import { useMapStore } from '@/store/mapStore';

const { selectedPinId, setSelectedPinId } = useMapStore();
```

### React Query (Ready for Backend)

Currently configured but not used (mock data only).

**When backend is ready:**

```typescript
// In Dashboard.tsx
const { data: maps, isLoading } = useQuery({
  queryKey: ['maps'],
  queryFn: () => api.listMaps()
});

// In MapWorkspace.tsx
const { data: pins } = useQuery({
  queryKey: ['pins', mapId],
  queryFn: () => api.listPins(mapId)
});

const createPinMutation = useMutation({
  mutationFn: (data) => api.createPin(mapId, data),
  onSuccess: () => {
    queryClient.invalidateQueries(['pins', mapId]);
  }
});
```

---

## Design System

### Color Tokens (HSL)

**File:** `src/index.css`

```css
:root {
  /* Airbnb-inspired coral primary */
  --primary: 348 100% 60%;
  --primary-foreground: 0 0% 100%;
  --primary-hover: 348 100% 55%;
  
  /* Backgrounds */
  --background: 0 0% 100%;
  --foreground: 222 13% 13%;
  
  /* Surfaces */
  --card: 0 0% 100%;
  --panel-bg: 0 0% 100%;
  
  /* Interactive states */
  --hover-bg: 220 13% 98%;
  --active-bg: 348 100% 97%;
  
  /* Borders */
  --border: 220 13% 91%;
  --panel-border: 220 13% 91%;
  
  /* Shadows */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
}

.dark {
  --primary: 348 100% 60%;
  --background: 222 20% 8%;
  --foreground: 210 40% 98%;
  /* ... dark mode overrides */
}
```

### Category Colors

```typescript
export const categoryColors = {
  hotel: '#FF385C',      // Coral red
  restaurant: '#00A699', // Teal
  bar: '#FC642D',        // Orange
  cafe: '#484848',       // Dark gray
  coworking: '#008489',  // Deep teal
  museum: '#7B0051',     // Purple
  custom: '#767676',     // Gray
};
```

### Typography

- **Headings:** System font stack (system-ui, -apple-system, BlinkMacSystemFont)
- **Body:** Same as headings for consistency
- **Monospace:** For coordinates and code

**Scales:**
- H1: 2.25rem (36px) / font-bold
- H2: 1.5rem (24px) / font-semibold
- H3: 1.25rem (20px) / font-semibold
- Body: 1rem (16px) / font-normal
- Small: 0.875rem (14px) / font-normal
- XS: 0.75rem (12px) / font-normal

### Spacing

Tailwind default scale (4px base):
- xs: 0.5rem (8px)
- sm: 1rem (16px)
- md: 1.5rem (24px)
- lg: 2rem (32px)
- xl: 3rem (48px)

### Border Radius

- `--radius`: 0.75rem (12px) - default
- `lg`: 0.75rem (12px)
- `md`: 0.5rem (8px)
- `sm`: 0.25rem (4px)
- `full`: 9999px (circles)

### Animations

```css
/* Fade in */
@keyframes fade-in {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Slide in (side panel) */
@keyframes slide-in {
  from { transform: translateX(-100%); }
  to { transform: translateX(0); }
}

/* Scale in (drawers) */
@keyframes scale-in {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
```

---

## Deployment Guide

### Frontend Deployment (Vercel/Netlify)

**1. Build Command:**
```bash
npm run build
```

**2. Output Directory:**
```
dist/
```

**3. Environment Variables:**
None required (Mapbox token is public)

**4. Deployment:**

**Vercel:**
```bash
npm install -g vercel
vercel login
vercel
```

**Netlify:**
```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

### Backend Deployment

**Option 1: Heroku**

```bash
# Create app
heroku create your-app-name

# Add PostgreSQL with PostGIS
heroku addons:create heroku-postgresql:mini
heroku pg:psql -c "CREATE EXTENSION postgis;"

# Set environment variables
heroku config:set JWT_SECRET=your-secret
heroku config:set AWS_ACCESS_KEY_ID=your-key

# Deploy
git push heroku main

# Run migrations
heroku run npm run migrate
```

**Option 2: Railway**

1. Connect GitHub repo
2. Add PostgreSQL plugin (PostGIS enabled by default)
3. Set environment variables
4. Deploy automatically on push

**Option 3: DigitalOcean App Platform**

1. Create new app from GitHub
2. Add managed PostgreSQL database
3. Enable PostGIS extension
4. Configure environment variables
5. Deploy

### Database Migrations

Use a migration tool:
- **Node.js:** Prisma Migrate, Knex.js, Sequelize
- **Python:** Django Migrations, Alembic
- **Ruby:** Rails Migrations

**Example (Prisma):**
```bash
npx prisma migrate dev --name init
npx prisma generate
```

---

## Development Workflow

### Local Development

```bash
# Install dependencies
npm install

# Start dev server (http://localhost:8080)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type check
npm run build

# Lint (if configured)
npm run lint
```

### Adding New Features

**1. Add a new page:**
- Create component in `src/pages/`
- Add route in `src/App.tsx`
- Update navigation links

**2. Add a new component:**
- Create in appropriate `src/components/` subfolder
- Import and use in page/component
- Add to index.ts for easier imports (optional)

**3. Add new API endpoint:**
- Add function to `src/data/mockData.ts`
- Return Promise with mock data
- Use in component with async/await or React Query

**4. Modify design system:**
- Edit `src/index.css` for color tokens
- Edit `tailwind.config.ts` for theme extensions
- Components automatically pick up changes

### Testing Strategy (TODO)

**Unit Tests (Recommended):**
- Vitest + React Testing Library
- Test utility functions (`lib/export.ts`, `lib/utils.ts`)
- Test API helpers (mock mode)

**Component Tests:**
- Test PinList filtering logic
- Test SearchInput debouncing
- Test CategoryFilter selections

**Integration Tests:**
- Test full pin creation flow
- Test export functionality
- Test hover sync behavior

**E2E Tests (Optional):**
- Playwright or Cypress
- Test dashboard → workspace flow
- Test pin CRUD operations
- Test export downloads

---

## Troubleshooting

### Map Not Displaying

**Symptom:** Blank area where map should be

**Solutions:**
1. Check if Mapbox token is set in `MapCanvas.tsx` line 10
2. Verify token is valid at [Mapbox Account](https://account.mapbox.com/access-tokens/)
3. Check browser console for errors
4. Ensure `mapbox-gl` CSS is imported

### Pins Not Appearing

**Symptom:** Map loads but no markers visible

**Solutions:**
1. Check if pins array has data (console.log)
2. Verify lat/lng values are valid (-90 to 90, -180 to 180)
3. Check map is zoomed appropriately
4. Verify marker creation code runs

### Build Errors

**TypeScript Errors:**
- Run `npm run build` to see all errors
- Check type imports from `@/types`
- Verify all props match interfaces

**Missing Dependencies:**
```bash
rm -rf node_modules package-lock.json
npm install
```

### Performance Issues

**Large Pin Lists:**
- Implement virtualization (react-window)
- Add pagination (load pins in chunks)
- Implement clustering for map

**Slow Map Rendering:**
- Reduce marker complexity
- Use sprite sheets for icons
- Implement clustering

---

## Future Enhancements

### Short Term (Post-Backend)
- [ ] User authentication and profiles
- [ ] Public/private map sharing
- [ ] Collaborative editing (multiple users)
- [ ] Pin image uploads
- [ ] Reverse geocoding (address from lat/lng)
- [ ] Map templates

### Medium Term
- [ ] Mobile apps (React Native or Capacitor)
- [ ] Offline mode (PWA with service workers)
- [ ] Import from Google Maps (scraping)
- [ ] Custom map styles
- [ ] Print/PDF export
- [ ] Embeddable maps (iframe)

### Long Term
- [ ] AI-powered suggestions (pin recommendations)
- [ ] Route planning (directions between pins)
- [ ] Heatmaps and data visualization
- [ ] Integrations (Foursquare, Yelp, TripAdvisor)
- [ ] Social features (follow users, like maps)
- [ ] Monetization (premium features)

---

## Resources

### Documentation Links
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Mapbox GL JS API](https://docs.mapbox.com/mapbox-gl-js/)
- [shadcn/ui Components](https://ui.shadcn.com/)
- [Zustand Guide](https://docs.pmnd.rs/zustand/)
- [React Query](https://tanstack.com/query/)

### Related Technologies
- [PostGIS Documentation](https://postgis.net/documentation/)
- [GeoJSON Specification](https://geojson.org/)
- [KML Reference](https://developers.google.com/kml/documentation/)
- [Google My Maps Help](https://support.google.com/mymaps/)

---

## License

MIT License - Feel free to use for personal or commercial projects.

---

## Support

For issues or questions:
1. Check this documentation
2. Review code comments
3. Check browser console for errors
4. Verify Mapbox token is configured
5. Ensure all dependencies are installed

---

**Document Version:** 1.0
**Last Updated:** 2025-10-02
**Project Status:** Frontend Complete, Backend Pending
