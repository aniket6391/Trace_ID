# BioLink Backend API

Backend server for BioLink Aadhaar system with MongoDB integration.

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (running on localhost:27017)

## Installation

```bash
cd Backend
npm install
```

## MongoDB Setup

1. **Install MongoDB** (if not already installed):
   - Download from: https://www.mongodb.com/try/download/community
   - Or use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas

2. **Start MongoDB** (if using local installation):
   ```bash
   # Windows
   mongod

   # Or if MongoDB is installed as a service, it should already be running
   ```

3. **Verify MongoDB is running**:
   ```bash
   # Open MongoDB shell
   mongosh

   # Or check if port 27017 is listening
   netstat -an | findstr "27017"
   ```

## Running the Server

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on **http://localhost:5000**

## API Endpoints

### Health Check
```
GET /api/health
```
Check if the API server is running and database is connected.

### User Registration
```
POST /api/register
Content-Type: application/json

{
  "name": "Aryan Mehta",
  "fathers_name": "Vikram Mehta",
  "dob": "1990-03-15",
  "age": 35,
  "gender": "Male",
  "gender_prefix": "S/O",
  "phone": "+91-9876543210",
  "address": "42, Sector-7 Residency, Cyber City, Gurugram - 122002",
  "photo": "data:image/jpeg;base64,...",
  "fingerprint_template": "BIO:AES256:...",
  "bio_id": "BIO-410-501-3690",
  "aadhaar_number": "2345 6789 0123"
}
```

### Get All Users
```
GET /api/users?page=1&limit=10&search=aryan
```

### Get User by ID
```
GET /api/users/:id
```

### Get User by Bio ID
```
GET /api/users/bio/:bioId
```

### Get User by Aadhaar Number
```
GET /api/users/aadhaar/:aadhaarNumber
```

### Update User
```
PUT /api/users/:id
Content-Type: application/json

{
  "phone": "+91-9999999999",
  "address": "New Address"
}
```

### Delete User
```
DELETE /api/users/:id
```

### Get Statistics
```
GET /api/stats
```

### Verify Fingerprint
```
POST /api/verify-fingerprint
Content-Type: application/json

{
  "fingerprint_template": "BIO:AES256:..."
}
```

## Database Schema

### User Collection

```javascript
{
  name: String (required),
  fathers_name: String (required),
  mothers_name: String,
  dob: String (required),
  age: Number (required),
  gender: String (Male/Female/Other),
  gender_prefix: String (S/O, D/O, C/O),
  phone: String (required, unique),
  email: String,
  address: String (required),
  city: String,
  state: String,
  pincode: String,
  photo: String (Base64),
  fingerprint_template: String (required),
  bio_id: String (required, unique),
  aadhaar_number: String (unique),
  family: Array,
  status: String (active/inactive/pending),
  registered_at: Date,
  updated_at: Date
}
```

## Environment Variables

Create a `.env` file in the Backend directory (optional):

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/biolink
```

## Testing the API

### Using cURL

```bash
# Health Check
curl http://localhost:5000/api/health

# Get Statistics
curl http://localhost:5000/api/stats

# Get All Users
curl http://localhost:5000/api/users
```

### Using Postman

1. Import the endpoints listed above
2. Set Content-Type to `application/json`
3. Test each endpoint

## Troubleshooting

### MongoDB Connection Error

**Error:** `MongoServerError: connect ECONNREFUSED`

**Solution:**
1. Ensure MongoDB is running:
   ```bash
   mongod
   ```
2. Check if port 27017 is available
3. Verify MongoDB service is started

### Port Already in Use

**Error:** `EADDRINUSE: address already in use :::5000`

**Solution:**
1. Change the port in `server.js` or use environment variable
2. Or kill the process using port 5000:
   ```bash
   # Windows
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   ```

### CORS Error

**Error:** `Access to fetch at 'http://localhost:5000' from origin 'http://localhost:5174' has been blocked by CORS`

**Solution:**
- CORS is already configured in the server
- Ensure the frontend is running on the correct port
- Check browser console for specific CORS errors

## Development Tips

1. **View Database Records:**
   ```bash
   mongosh
   use biolink
   db.users.find().pretty()
   ```

2. **Clear Database:**
   ```bash
   mongosh
   use biolink
   db.users.deleteMany({})
   ```

3. **Monitor Server Logs:**
   - All requests are logged to console
   - Check for errors in the terminal

## Production Deployment

1. Set environment variables
2. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start server.js --name biolink-api
   ```
3. Set up MongoDB Atlas for cloud database
4. Configure proper security (authentication, rate limiting, etc.)

## Security Notes

⚠️ **Important for Production:**

- Add authentication middleware
- Implement rate limiting
- Validate and sanitize all inputs
- Use HTTPS
- Store sensitive data encrypted
- Add proper error handling
- Implement logging and monitoring

## Support

For issues or questions:
1. Check the console logs
2. Verify MongoDB is running
3. Ensure all dependencies are installed
4. Check the API endpoint URLs

---

**Version:** 1.0.0  
**Last Updated:** April 25, 2026
