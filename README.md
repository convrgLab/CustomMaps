# MakeMaps - Custom Map Creation Platform

A full-stack web application for creating, organizing, and sharing custom maps with categorized pins. Built with React, TypeScript, Node.js, and PostgreSQL.

## 🌟 Features

### Core Functionality
- **Interactive Maps**: Create and edit custom maps with MapLibre GL JS
- **Pin Management**: Add, edit, delete, and categorize location pins
- **Map CRUD**: Complete create, read, update, delete operations for maps
- **Dark Mode**: Automatic theme switching with dark/light map styles
- **Export/Import**: Export maps to GeoJSON and KML formats
- **Responsive Design**: Works on desktop, tablet, and mobile devices

### Advanced Features
- **Real-time Hover Sync**: Hover over pins in list to highlight on map (and vice versa)
- **Smart Auto-zoom**: Map automatically zooms to show all pins
- **Geocoding**: Address-to-coordinate conversion using OpenStreetMap Nominatim
- **Map Styles**: Light, dark, and satellite map styles
- **Image Uploads**: Add cover images to maps
- **Search & Filter**: Find maps and pins quickly
- **Authentication**: JWT-based user authentication
- **File Uploads**: Support for pin images and map covers

## 🏗️ Architecture

### Frontend (React + TypeScript)
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: Zustand for UI state, React Query for server state
- **Maps**: MapLibre GL JS (replaces Mapbox GL JS)
- **Routing**: React Router v6
- **Icons**: Lucide React

### Backend (Node.js + Express)
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with PostGIS extension
- **ORM**: Prisma
- **Authentication**: JWT with refresh tokens
- **File Uploads**: Multer
- **Security**: Helmet, CORS, rate limiting
- **Logging**: Pino HTTP

### Database Schema
```sql
-- Users table
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Maps table
CREATE TABLE maps (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id),
  title TEXT NOT NULL,
  description TEXT,
  cover_image TEXT,
  tags TEXT[],
  style TEXT DEFAULT 'light',
  pin_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Pins table with PostGIS
CREATE TABLE pins (
  id TEXT PRIMARY KEY,
  map_id TEXT REFERENCES maps(id),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  lat DECIMAL(10, 8) NOT NULL,
  lng DECIMAL(11, 8) NOT NULL,
  location GEOGRAPHY(POINT, 4326),
  address TEXT,
  tags TEXT[],
  rating INTEGER,
  images TEXT[],
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 14+ with PostGIS extension
- Git

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/makemaps.git
cd makemaps
```

2. **Install dependencies**
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

3. **Set up environment variables**
```bash
# Copy environment templates
cp .env.example .env
cp server/.env.example server/.env

# Edit .env files with your actual values
# Frontend (.env)
VITE_API_BASE_URL="http://localhost:3000/v1"
VITE_TOMTOM_API_KEY="your_tomtom_api_key_here"

# Backend (server/.env)
NODE_ENV=development
DATABASE_URL="postgresql://username:password@localhost:5432/makemaps?schema=public"
JWT_SECRET="your_secure_jwt_secret_here"
JWT_EXPIRATION="1h"
REFRESH_TOKEN_EXPIRATION="30d"
CORS_ORIGIN="http://localhost:8080"
PORT=3000
UPLOAD_DIR="./uploads"
```

4. **Set up the database**
```bash
cd server

# Run database migrations
npx prisma migrate dev

# (Optional) Seed the database
npx prisma db seed
```

5. **Start the development servers**
```bash
# Terminal 1: Start backend
cd server
npm run dev

# Terminal 2: Start frontend
npm run dev
```

The application will be available at:
- Frontend: http://localhost:8080
- Backend API: http://localhost:3000

## 🗺️ Map Configuration

### TomTom Maps (Recommended)
1. Get a free API key from [TomTom Developer Portal](https://developer.tomtom.com/user/me/apps)
2. Add your API key to `.env`:
```bash
VITE_TOMTOM_API_KEY="your_tomtom_api_key_here"
```

### Fallback Maps (No API Key Required)
The app automatically falls back to OpenStreetMap and Esri World Imagery tiles if no TomTom API key is provided.

## 📁 Project Structure

```
makemaps/
├── src/                          # Frontend source code
│   ├── components/               # React components
│   │   ├── common/              # Reusable components
│   │   ├── dashboard/           # Dashboard page components
│   │   ├── layout/              # Layout components
│   │   ├── ui/                  # shadcn/ui components
│   │   └── workspace/           # Map workspace components
│   ├── data/                    # API client and data layer
│   ├── lib/                     # Utility functions
│   ├── pages/                   # Page components
│   ├── store/                   # Zustand state management
│   └── types/                   # TypeScript type definitions
├── server/                      # Backend source code
│   ├── src/                     # Backend source
│   │   ├── middleware/          # Express middleware
│   │   ├── routes/              # API routes
│   │   └── sharedData.ts        # In-memory data for development
│   ├── prisma/                  # Database schema and migrations
│   ├── tests/                   # Backend tests
│   └── uploads/                 # File upload directory
├── public/                      # Static assets
└── docs/                        # Documentation
```

## 🔧 Development

### Available Scripts

#### Frontend
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript type checking
```

#### Backend
```bash
cd server
npm run dev          # Start development server with hot reload
npm run build        # Build TypeScript to JavaScript
npm run start        # Start production server
npm run test         # Run tests
npm run test:watch   # Run tests in watch mode
npm run db:migrate   # Run database migrations
npm run db:seed      # Seed database with sample data
```

### API Endpoints

#### Authentication
- `POST /v1/auth/register` - Register new user
- `POST /v1/auth/login` - Login user
- `POST /v1/auth/refresh` - Refresh JWT token
- `POST /v1/auth/logout` - Logout user

#### Maps
- `GET /v1/maps` - List user's maps (with pagination, search, sorting)
- `GET /v1/maps/:id` - Get single map
- `POST /v1/maps` - Create new map
- `PATCH /v1/maps/:id` - Update map
- `DELETE /v1/maps/:id` - Delete map

#### Pins
- `GET /v1/maps/:mapId/pins` - List pins for a map
- `POST /v1/maps/:mapId/pins` - Create new pin
- `GET /v1/pins/:id` - Get single pin
- `PATCH /v1/pins/:id` - Update pin
- `DELETE /v1/pins/:id` - Delete pin

#### File Uploads
- `POST /v1/upload` - Upload image files

### Database Operations

#### Using Prisma CLI
```bash
cd server

# Generate Prisma client
npx prisma generate

# View database in Prisma Studio
npx prisma studio

# Reset database
npx prisma migrate reset

# Deploy migrations to production
npx prisma migrate deploy
```

## 🧪 Testing

### Frontend Testing
```bash
# Run type checking
npm run type-check

# Run linting
npm run lint

# Build test
npm run build
```

### Backend Testing
```bash
cd server

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test auth.test.ts

# Run tests with coverage
npm run test:coverage
```

### Test Coverage
The backend includes comprehensive tests for:
- Authentication endpoints
- Map CRUD operations
- Pin CRUD operations
- File upload functionality
- Error handling
- Security middleware

## 🚀 Deployment

### Frontend Deployment (Vercel/Netlify)
1. Build the project: `npm run build`
2. Deploy the `dist` folder
3. Set environment variables in your deployment platform

### Backend Deployment (Railway/Heroku/DigitalOcean)
1. Set up PostgreSQL database with PostGIS
2. Configure environment variables
3. Run database migrations: `npx prisma migrate deploy`
4. Deploy the server code

### Environment Variables for Production
```bash
# Frontend
VITE_API_BASE_URL="https://your-api-domain.com/v1"
VITE_TOMTOM_API_KEY="your_production_tomtom_key"

# Backend
NODE_ENV=production
DATABASE_URL="postgresql://user:pass@host:5432/db"
JWT_SECRET="your_secure_production_jwt_secret"
CORS_ORIGIN="https://your-frontend-domain.com"
PORT=3000
```

## 🔒 Security

### Implemented Security Measures
- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for password security
- **CORS Protection**: Configured for specific origins
- **Rate Limiting**: Prevents API abuse
- **Helmet**: Security headers
- **Input Validation**: Request validation and sanitization
- **SQL Injection Protection**: Prisma ORM prevents SQL injection
- **XSS Protection**: React's built-in XSS protection
- **CSRF Protection**: SameSite cookies and CSRF tokens

### Security Best Practices
- Never commit `.env` files
- Use strong JWT secrets in production
- Enable HTTPS in production
- Regularly update dependencies
- Monitor for security vulnerabilities
- Use environment-specific configurations

## 📱 Mobile Support

The application is fully responsive and optimized for mobile devices:
- **Touch-friendly**: Large touch targets and gestures
- **Responsive Layout**: Adapts to different screen sizes
- **Mobile Navigation**: Collapsible side panels and bottom sheets
- **Performance**: Optimized for mobile networks

## 🐛 Troubleshooting

### Common Issues

#### Map Not Loading
- Check if TomTom API key is correctly set in `.env`
- Verify API key has proper permissions
- Check browser console for errors

#### Database Connection Issues
- Ensure PostgreSQL is running
- Verify database credentials in `server/.env`
- Check if PostGIS extension is installed

#### Authentication Issues
- Clear browser cookies and localStorage
- Check JWT secret configuration
- Verify CORS settings

#### File Upload Issues
- Check upload directory permissions
- Verify file size limits
- Ensure proper MIME type validation

### Debug Mode
Enable debug logging by setting:
```bash
DEBUG=makemaps:*
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Write tests for new features
- Update documentation
- Follow the existing code style
- Ensure all tests pass

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [MapLibre GL JS](https://maplibre.org/) for map rendering
- [TomTom](https://www.tomtom.com/) for map tiles and services
- [OpenStreetMap](https://www.openstreetmap.org/) for open map data
- [shadcn/ui](https://ui.shadcn.com/) for UI components
- [Prisma](https://www.prisma.io/) for database management
- [React](https://reactjs.org/) and [Vite](https://vitejs.dev/) for the frontend

## 📞 Support

If you encounter any issues or have questions:
1. Check the [troubleshooting section](#-troubleshooting)
2. Search existing [GitHub issues](https://github.com/yourusername/makemaps/issues)
3. Create a new issue with detailed information

---

**Built with ❤️ using React, TypeScript, Node.js, and PostgreSQL**