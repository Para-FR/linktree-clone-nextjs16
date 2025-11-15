# LinkTree Clone

A modern, feature-rich LinkTree clone built with Next.js 16, MongoDB Atlas, and Shadcn UI.

## Features

- **User Authentication**: Secure registration and login system
- **Link Management**: Add, edit, delete, and reorder links
- **Customizable Profiles**: Personalize your profile with bio, images, and themes
- **Analytics**: Track link clicks and user engagement
- **Responsive Design**: Works perfectly on all devices
- **Real-time Updates**: Instant link updates and reordering

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS, Shadcn UI
- **Database**: MongoDB Atlas with Mongoose
- **Authentication**: JWT tokens with bcrypt password hashing
- **Deployment**: Ready for Vercel, Netlify, or any Node.js hosting

## Prerequisites

- Node.js 18+ and npm
- MongoDB Atlas account (or local MongoDB)

## Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd linktree-clone
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
Create a `.env.local` file in the root directory with:
```env
MONGODB_URI=your-mongodb-connection-string
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here
JWT_SECRET=your-jwt-secret-here
```

4. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Project Structure

```
linktree-clone/
├── app/                  # Next.js 16 app directory
│   ├── api/             # API routes
│   ├── dashboard/       # Dashboard pages
│   ├── [username]/      # Public profile pages
│   └── ...              # Other pages
├── components/          # React components
│   └── ui/             # Shadcn UI components
├── models/             # MongoDB models
├── lib/                # Utility functions
├── hooks/              # Custom React hooks
└── public/             # Static assets
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Links Management
- `GET /api/links` - Get user's links
- `POST /api/links` - Create new link
- `PUT /api/links` - Update link
- `DELETE /api/links?id=<linkId>` - Delete link
- `POST /api/links/reorder` - Reorder links

### Profile
- `GET /api/profile/[username]` - Get public profile
- `POST /api/profile/[username]` - Track link click

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import your repository on [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy!

### Other Platforms

The application can be deployed to any platform that supports Node.js:

1. Build the application:
```bash
npm run build
```

2. Start the production server:
```bash
npm run start
```

## Environment Variables

- `MONGODB_URI`: MongoDB connection string
- `NEXTAUTH_URL`: Your application URL
- `NEXTAUTH_SECRET`: Secret for NextAuth session encryption
- `JWT_SECRET`: Secret for JWT token generation

## Database Schema

### User Model
- username (unique)
- email (unique)
- password (hashed)
- displayName
- bio
- profileImage
- background settings

### Link Model
- userId (reference to User)
- title
- url
- description
- thumbnail
- isActive
- clicks
- order
- style settings

### Analytics Model
- linkId (reference to Link)
- userId (reference to User)
- tracking data (IP, user agent, referrer, etc.)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the MIT License.