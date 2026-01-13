# MongoDB Atlas Setup Guide

## Step 1: Create .env File

Create a `.env` file in the root directory (`food-finder-backend/.env`) with the following content:

```env
# Server Configuration
PORT=4000
NODE_ENV=development

# MongoDB Configuration (MongoDB Atlas)
# Replace <db_password> with your actual database password
MONGODB_URI=mongodb+srv://ruhulaminparvez007_db_user:<db_password>@cluster0.ah8erjt.mongodb.net/food-finder?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=ef70f91d5ccdb88e5dba79a5f6fc88f94673b42ae444cb78869fb876b129803a0f1b17baf63fa86efe9ddf72dcf6fa42e014ead24de291d807e9d5e5fb9a8e30
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# CORS Configuration (optional)
CORS_ORIGIN=http://localhost:3000
```

## Step 2: Replace Placeholders

1. **Replace `<db_password>`** with your actual MongoDB Atlas database password
2. The database name is set to `food-finder` (you can change it if needed)

## Step 3: MongoDB Atlas Configuration

### Network Access
1. Go to MongoDB Atlas Dashboard
2. Navigate to **Network Access**
3. Add your IP address or use `0.0.0.0/0` for development (⚠️ Not recommended for production)

### Database User
1. Go to **Database Access**
2. Ensure the user `ruhulaminparvez007_db_user` exists
3. Make sure the password is correct
4. User should have **Read and write** permissions

## Step 4: Connection String Format

Your connection string should look like this:
```
mongodb+srv://ruhulaminparvez007_db_user:YOUR_ACTUAL_PASSWORD@cluster0.ah8erjt.mongodb.net/food-finder?retryWrites=true&w=majority
```

**Important Notes:**
- Replace `YOUR_ACTUAL_PASSWORD` with your real password
- The database name `food-finder` will be created automatically if it doesn't exist
- `?retryWrites=true&w=majority` ensures proper write operations

## Step 5: Test Connection

Run the server to test the connection:

```bash
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server running on http://localhost:4000
```

## Troubleshooting

### Connection Timeout
- Check your IP is whitelisted in MongoDB Atlas Network Access
- Verify your internet connection

### Authentication Failed
- Double-check your username and password
- Ensure the database user has proper permissions

### SSL/TLS Error
- MongoDB Atlas uses SSL by default
- Make sure your connection string includes `mongodb+srv://` (not `mongodb://`)

## Using MongoDB Compass

To connect via MongoDB Compass:

1. Open MongoDB Compass
2. Use this connection string:
   ```
   mongodb+srv://ruhulaminparvez007_db_user:YOUR_PASSWORD@cluster0.ah8erjt.mongodb.net/food-finder
   ```
3. Click **Connect**

## Security Best Practices

1. **Never commit `.env` file** to version control (already in `.gitignore`)
2. Use different passwords for development, staging, and production
3. Restrict IP access in production
4. Use environment-specific connection strings
5. Rotate passwords regularly
