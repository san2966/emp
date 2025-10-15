# VMCC Employee Portal

A comprehensive employee management system built with React, TypeScript, and Supabase.

## Features

- **Multi-role Authentication**: Director, HR, Accounts, Employee, Admin, IT Head
- **Employee Management**: Complete HR system with employee records
- **Task Management**: Assign and track tasks across the organization
- **Asset Management**: Track company assets and IT equipment
- **Visitor Management**: Log and manage office visitors
- **Payment Tracking**: Handle vouchers and travel expenses
- **Calendar & Notes**: Personal productivity tools
- **Real-time Dashboard**: Live updates and analytics

## Setup Instructions

### 1. Supabase Setup

1. Go to [Supabase](https://supabase.com) and create a new project
2. Wait for the project to be fully set up
3. Go to Settings > API to get your project URL and anon key
4. Copy `.env.example` to `.env` and fill in your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 2. Database Setup

1. In your Supabase dashboard, go to the SQL Editor
2. Copy the contents of `supabase/migrations/create_initial_schema.sql`
3. Paste and run the SQL to create all necessary tables and policies

### 3. Default Users Setup

Run this SQL in your Supabase SQL Editor to create default users:

```sql
-- Insert default users
INSERT INTO users (username, password_hash, role, profile) VALUES
('director@vmcc-india.com', 'Director@100', 'director', '{"firstName": "Director", "lastName": "User", "email": "director@vmcc-india.com", "phone": "", "designation": "Director"}'),
('HR@vmcc-india.com', 'Hr@12345', 'hr', '{"firstName": "HR", "lastName": "User", "email": "HR@vmcc-india.com", "phone": "", "designation": "Human Resources"}'),
('accounts@vmcc-india.com', 'Account@1', 'accounts', '{"firstName": "Accounts", "lastName": "User", "email": "accounts@vmcc-india.com", "phone": "", "designation": "Accounts Manager"}'),
('admin@vmcc-india.com', 'Admin@100', 'admin', '{"firstName": "Admin", "lastName": "User", "email": "admin@vmcc-india.com", "phone": "", "designation": "Administrator"}'),
('it-head@vmcc-india.com', 'IT-Head@100', 'ithead', '{"firstName": "IT Head", "lastName": "User", "email": "it-head@vmcc-india.com", "phone": "", "designation": "IT Head"}');
```

### 4. Installation

```bash
npm install
npm run dev
```

## Default Login Credentials

- **Director**: director@vmcc-india.com / Director@100
- **HR**: HR@vmcc-india.com / Hr@12345
- **Accounts**: accounts@vmcc-india.com / Account@1
- **Admin**: admin@vmcc-india.com / Admin@100
- **IT Head**: it-head@vmcc-india.com / IT-Head@100

## Deployment

The application is ready for deployment on platforms like Netlify, Vercel, or any static hosting service.

### Environment Variables for Production

Make sure to set these environment variables in your deployment platform:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Database Schema

The application uses a comprehensive database schema with the following main tables:

- **users**: Authentication and user profiles
- **employees**: Employee records managed by HR
- **tasks**: Task assignment and tracking
- **organizations**: Organization management
- **products**: Product catalog and sales
- **notices**: Company announcements
- **calendar_events**: Personal and shared events
- **payments**: Financial transactions
- **visitors**: Visitor management
- **assets**: Asset tracking
- **vehicles**: Vehicle management
- **it_assets**: IT equipment tracking

## Security

- Row Level Security (RLS) enabled on all tables
- Role-based access control
- Secure authentication with Supabase Auth
- Data isolation between users and roles

## Support

For technical support or questions about the VMCC Employee Portal, please contact the development team.