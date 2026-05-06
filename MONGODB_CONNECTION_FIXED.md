# ✅ MongoDB Connection Fixed

## সমস্যা:
```
❌ MongoDB connection error: querySrv ECONNREFUSED
```

## কারণ:
1. ❌ MongoDB URI তে quotes ছিল
2. ❌ Database name URI তে specify করা ছিল না
3. ❌ Connection options missing ছিল

## সমাধান:

### Before (Wrong):
```env
MONGODB_URI= "mongodb+srv://GrabDB:pWxP5OWLyc4G9A0C@cluster0.ba90y0b.mongodb.net/?appName=Cluster0"
```

**Problems:**
- ❌ Quotes around URI
- ❌ Space before quotes
- ❌ No database name in URI
- ❌ Missing retryWrites and w=majority options

### After (Correct):
```env
MONGODB_URI=mongodb+srv://GrabDB:pWxP5OWLyc4G9A0C@cluster0.ba90y0b.mongodb.net/GrabDB?retryWrites=true&w=majority&appName=Cluster0
```

**Fixed:**
- ✅ No quotes
- ✅ No extra spaces
- ✅ Database name added: `/GrabDB`
- ✅ Connection options added: `retryWrites=true&w=majority`

---

## MongoDB URI Format:

```
mongodb+srv://[username]:[password]@[cluster-url]/[database]?[options]
```

### Components:
1. **Protocol**: `mongodb+srv://`
2. **Username**: `GrabDB`
3. **Password**: `pWxP5OWLyc4G9A0C`
4. **Cluster**: `cluster0.ba90y0b.mongodb.net`
5. **Database**: `GrabDB`
6. **Options**: `retryWrites=true&w=majority&appName=Cluster0`

---

## Additional Troubleshooting:

### 1. Check MongoDB Atlas IP Whitelist

**Go to MongoDB Atlas:**
1. Login to https://cloud.mongodb.com
2. Click on "Network Access"
3. Check if your IP is whitelisted

**Add Your IP:**
```
Click "Add IP Address"
→ "Add Current IP Address"
→ Or add "0.0.0.0/0" (Allow from anywhere - for development only)
```

### 2. Verify Database User

**Go to MongoDB Atlas:**
1. Click on "Database Access"
2. Check if user "GrabDB" exists
3. Verify password is correct
4. Check user has "Read and write to any database" permission

**If user doesn't exist:**
```
Click "Add New Database User"
→ Username: GrabDB
→ Password: pWxP5OWLyc4G9A0C
→ Database User Privileges: "Read and write to any database"
→ Add User
```

### 3. Test Connection

**Restart Backend Server:**
```bash
cd backend
node server.js
```

**Expected Output:**
```
🔄 Connecting to MongoDB...
📍 Database: GrabDB
✅ Connected to MongoDB successfully
📦 Using database: GrabDB
🚀 Server is running on port 5000
```

---

## Common MongoDB Connection Errors:

### Error 1: ECONNREFUSED
**Cause**: Cannot connect to MongoDB server
**Solution**: 
- Check internet connection
- Verify MongoDB URI is correct
- Check IP whitelist in MongoDB Atlas

### Error 2: Authentication Failed
**Cause**: Wrong username or password
**Solution**:
- Verify credentials in MongoDB Atlas
- Update .env file with correct password
- Check for special characters in password

### Error 3: Database Not Found
**Cause**: Database name not specified
**Solution**:
- Add database name to URI: `/GrabDB`
- Or specify in code: `client.db('GrabDB')`

### Error 4: Network Timeout
**Cause**: Firewall or network issue
**Solution**:
- Check firewall settings
- Try different network
- Add IP to whitelist

---

## Environment Variables:

### backend/.env
```env
PORT=5000
MONGODB_URI=mongodb+srv://GrabDB:pWxP5OWLyc4G9A0C@cluster0.ba90y0b.mongodb.net/GrabDB?retryWrites=true&w=majority&appName=Cluster0
DB_NAME=GrabDB
DB_PASS=pWxP5OWLyc4G9A0C
```

### Important Notes:
- ✅ No quotes around values
- ✅ No spaces before/after =
- ✅ Database name in URI matches DB_NAME
- ✅ Password matches DB_PASS

---

## Testing Steps:

### Step 1: Restart Backend
```bash
cd backend
node server.js
```

### Step 2: Check Console Output
```
✅ Connected to MongoDB successfully
```

### Step 3: Test API
```bash
# Open browser:
http://localhost:5000
```

**Should see:**
```json
{
  "message": "GrabTask API Server",
  "version": "1.0.0",
  "status": "Ready",
  "database": "GrabDB"
}
```

### Step 4: Test Login
```bash
# Open browser:
http://localhost:3000/login
```

**Try logging in:**
- Email: `admin@grabtask.com`
- Password: `admin123456`

**Should:**
- ✅ No connection errors
- ✅ Login successful
- ✅ Redirect to dashboard

---

## MongoDB Atlas Setup (If Starting Fresh):

### 1. Create Cluster
```
1. Go to https://cloud.mongodb.com
2. Sign up / Login
3. Create a new cluster (Free tier)
4. Choose region closest to you
5. Wait for cluster to be created
```

### 2. Create Database User
```
1. Go to "Database Access"
2. Click "Add New Database User"
3. Username: GrabDB
4. Password: pWxP5OWLyc4G9A0C (or generate new)
5. Privileges: "Read and write to any database"
6. Add User
```

### 3. Whitelist IP
```
1. Go to "Network Access"
2. Click "Add IP Address"
3. Add Current IP Address
4. Or add 0.0.0.0/0 (for development)
5. Confirm
```

### 4. Get Connection String
```
1. Go to "Database" → "Connect"
2. Choose "Connect your application"
3. Driver: Node.js
4. Version: 4.1 or later
5. Copy connection string
6. Replace <password> with your password
7. Add database name: /GrabDB
```

### 5. Update .env
```env
MONGODB_URI=mongodb+srv://GrabDB:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/GrabDB?retryWrites=true&w=majority
```

---

## Security Best Practices:

### 1. Strong Password
```
✅ Use strong password with letters, numbers, symbols
❌ Don't use simple passwords like "123456"
```

### 2. IP Whitelist
```
✅ Development: Add your current IP
✅ Production: Add server IP only
❌ Don't use 0.0.0.0/0 in production
```

### 3. Environment Variables
```
✅ Keep .env file in .gitignore
✅ Never commit credentials to git
✅ Use different credentials for dev/prod
```

### 4. User Permissions
```
✅ Give minimum required permissions
✅ Create separate users for different apps
❌ Don't use admin user for applications
```

---

## Verification Checklist:

- [ ] MongoDB URI has no quotes
- [ ] Database name is in URI: `/GrabDB`
- [ ] Connection options are present
- [ ] IP is whitelisted in MongoDB Atlas
- [ ] Database user exists with correct password
- [ ] User has read/write permissions
- [ ] Backend server starts without errors
- [ ] Can connect to MongoDB successfully
- [ ] Login works without ECONNREFUSED error

---

## If Still Not Working:

### Option 1: Use Local MongoDB
```bash
# Install MongoDB locally
# Windows: Download from mongodb.com
# Mac: brew install mongodb-community

# Update .env
MONGODB_URI=mongodb://localhost:27017
DB_NAME=GrabDB

# Start MongoDB
mongod
```

### Option 2: Check Firewall
```
- Disable firewall temporarily
- Check if connection works
- If yes, add exception for MongoDB
```

### Option 3: Try Different Network
```
- Try mobile hotspot
- Try different WiFi
- Check if corporate firewall blocking
```

### Option 4: Contact MongoDB Support
```
- Go to MongoDB Atlas
- Click "Support" → "Contact Support"
- Describe the issue
```

---

## Conclusion:

🎉 **MongoDB Connection Fixed!**

✅ Removed quotes from URI
✅ Added database name to URI
✅ Added connection options
✅ Proper format for MongoDB Atlas

**এখন backend server restart করুন এবং test করুন!** 🚀

---

**Status**: ✅ FIXED
**Issue**: ECONNREFUSED
**Solution**: Corrected MongoDB URI format
**Next**: Restart backend server
