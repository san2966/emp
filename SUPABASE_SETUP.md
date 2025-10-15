# Supabase Setup Guide for VMCC Employee Portal

Follow these steps to set up your Supabase database correctly:

## Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up or log in to your account
3. Click "New Project"
4. Choose your organization
5. Fill in project details:
   - **Name**: VMCC Employee Portal
   - **Database Password**: Choose a strong password
   - **Region**: Select closest to your location
6. Click "Create new project"
7. Wait for the project to be fully set up (this may take a few minutes)

## Step 2: Get Your Project Credentials

1. In your Supabase dashboard, go to **Settings** > **API**
2. Copy the following values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **Anon public key** (starts with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

## Step 3: Configure Environment Variables

1. In your project root, copy `.env.example` to `.env`
2. Replace the placeholder values with your actual Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## Step 4: Run Database Migrations

### Method 1: Using Supabase Dashboard (Recommended)

1. Go to your Supabase dashboard
2. Navigate to **SQL Editor**
3. Click **New Query**
4. Copy the entire content from `supabase/migrations/01_create_initial_schema.sql`
5. Paste it into the SQL editor
6. Click **Run** to execute the migration
7. Wait for it to complete (you should see "Success. No rows returned")

8. Create another new query
9. Copy the entire content from `supabase/migrations/02_insert_default_users.sql`
10. Paste it into the SQL editor
11. Click **Run** to execute
12. You should see "Success. 5 rows affected" or similar

### Method 2: Using Supabase CLI (Advanced)

If you have Supabase CLI installed:

```bash
# Initialize Supabase in your project
supabase init

# Link to your remote project
supabase link --project-ref your-project-id

# Apply migrations
supabase db push
```

## Step 5: Verify Setup

1. Go to **Table Editor** in your Supabase dashboard
2. You should see all the tables created:
   - users
   - employees
   - tasks
   - organizations
   - products
   - notices
   - calendar_events
   - notes
   - payments
   - visitors
   - assets
   - vehicles
   - vehicle_assignments
   - fuel_entries
   - it_assets
   - passwords
   - network_images
   - telephone_entries
   - contacts
   - requirements
   - leave_requests
   - reports
   - user_sessions
   - inward_records
   - outward_records

3. Check the `users` table - it should contain 5 default users

## Step 6: Test the Application

1. Run your development server:
   ```bash
   npm run dev
   ```

2. Try logging in with any of the default credentials:
   - **Director**: director@vmcc-india.com / Director@100
   - **HR**: HR@vmcc-india.com / Hr@12345
   - **Accounts**: accounts@vmcc-india.com / Account@1
   - **Admin**: admin@vmcc-india.com / Admin@100
   - **IT Head**: it-head@vmcc-india.com / IT-Head@100

## Troubleshooting

### Common Issues:

1. **"Failed to resolve import" errors**
   - Make sure your `.env` file is properly configured
   - Restart your development server after adding environment variables

2. **Database connection errors**
   - Verify your Supabase URL and anon key are correct
   - Check that your Supabase project is active and not paused

3. **Migration errors**
   - Make sure you're running the SQL in the correct order
   - Check for any syntax errors in the SQL editor
   - Ensure you have the necessary permissions

4. **Login not working**
   - Verify the default users were inserted correctly
   - Check the browser console for any authentication errors

### Getting Help:

If you encounter issues:
1. Check the browser console for error messages
2. Verify your Supabase project is active
3. Ensure all environment variables are set correctly
4. Try refreshing your browser and clearing cache

## Production Deployment

For production deployment:
1. Set the environment variables in your hosting platform
2. Ensure your Supabase project is on a paid plan for production use
3. Consider implementing proper password hashing (currently using plain text for demo)
4. Set up proper backup and monitoring

Your VMCC Employee Portal should now be fully connected to Supabase and ready for use!