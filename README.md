# MediaVault - Personal Media Collection Tracker

A full-stack web app to track, organize, and share your movies, music, games, books, and TV shows.

## Features

### Core
- **Media Management** - Add, edit, delete media items with rich metadata (title, creator, release date, genre, description, cover art, platform, personal notes)
- **Status Tracking** - Mark items as Owned, Wishlist, In Progress, or Completed
- **Search & Filter** - Full-text search across all fields, filter by type/status/genre, sort by date/title/rating
- **Collections** - Create curated lists, mark as public or private
- **User Authentication** - Secure registration and login with encrypted passwords
- **Public Profiles** - Share your collection stats and public collections at `/u/username`

### AI Features
- **Auto-Fill** - Enter a movie/TV title and auto-populate details from OMDB API
- **Smart Recommendations** - Content-based recommendation engine analyzes your genres, ratings, and completion patterns
- **Collection Insights** - AI-generated summary of your collection with personalized suggestions
- **Genre Analysis** - Visual breakdown of your top genres with scoring

### Extra Features
- **Import/Export** - Export your collection as JSON, import from JSON files
- **Grid & List Views** - Toggle between card grid and compact list views
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Quick Status Toggle** - Change item status directly from the detail page
- **Cover Art Support** - Visual media cards with cover images
- **Tag System** - Add custom tags to organize media
- **Rating System** - Rate items on a 1-10 scale

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: SQLite via Prisma ORM
- **Authentication**: NextAuth.js (credentials provider)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd media-tracker

# Install dependencies
npm install

# Set up the database
npx prisma db push

# (Optional) Seed with demo data
npm run db:seed

# Start development server
npm run dev
```

The app will be running at [http://localhost:3000](http://localhost:3000).

### Demo Account
After seeding, you can login with:
- **Email**: demo@mediavault.app
- **Password**: demo123

### Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-random-secret-here"
NEXTAUTH_URL="http://localhost:3000"
OMDB_API_KEY=""  # Optional: get a free key at https://www.omdbapi.com/apikey.aspx
```

## Deployment

### Docker

```bash
docker build -t media-tracker .
docker run -p 3000:3000 -e NEXTAUTH_SECRET="your-secret" media-tracker
```

### Railway / Render

1. Connect your GitHub repository
2. Set the environment variables:
   - `NEXTAUTH_SECRET` - a random string
   - `NEXTAUTH_URL` - your deployment URL
   - `DATABASE_URL` - `file:./dev.db`
3. Build command: `npm run build`
4. Start command: `npm start`

Note: Make sure the platform supports persistent disk storage for SQLite.

## Project Structure

```
media-tracker/
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── seed.ts             # Demo data seeder
├── src/
│   ├── app/
│   │   ├── api/             # API routes
│   │   │   ├── auth/        # Authentication
│   │   │   ├── media/       # Media CRUD
│   │   │   ├── search/      # Search
│   │   │   ├── collections/ # Collections
│   │   │   ├── ai/          # AI features
│   │   │   ├── profile/     # User profiles
│   │   │   ├── stats/       # Dashboard stats
│   │   │   ├── export/      # Export collection
│   │   │   └── import/      # Import collection
│   │   ├── dashboard/       # Dashboard page
│   │   ├── library/         # Library pages
│   │   ├── collections/     # Collection pages
│   │   ├── search/          # Search page
│   │   ├── settings/        # User settings
│   │   ├── u/[username]/    # Public profiles
│   │   ├── login/           # Login page
│   │   └── register/        # Registration page
│   ├── components/          # Reusable UI components
│   ├── lib/                 # Utilities (prisma, auth, session)
│   └── types/               # TypeScript declarations
├── Dockerfile               # Docker deployment
└── README.md
```
