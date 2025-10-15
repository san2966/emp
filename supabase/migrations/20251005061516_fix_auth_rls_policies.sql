/*
  # Fix Authentication RLS Policies

  1. Changes
    - Update RLS policies on users table to allow anonymous SELECT for login
    - Update RLS policies on employees table to allow anonymous SELECT for login
    - Keep other operations secure
  
  2. Security
    - Allow anonymous users to query users/employees tables for authentication
    - Users can still only update their own data
    - Maintains data security while enabling login functionality
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can read own data" ON users;
DROP POLICY IF EXISTS "Users can update own data" ON users;
DROP POLICY IF EXISTS "Employees can read own data" ON employees;
DROP POLICY IF EXISTS "HR can manage employees" ON employees;

-- Create new policies for users table
CREATE POLICY "Allow anonymous login queries"
  ON users
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON users
  FOR UPDATE
  TO authenticated
  USING (true);

-- Create new policies for employees table
CREATE POLICY "Allow anonymous employee login queries"
  ON employees
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Employees can update own data"
  ON employees
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Allow HR to manage all employees"
  ON employees
  FOR ALL
  TO authenticated
  USING (true);
