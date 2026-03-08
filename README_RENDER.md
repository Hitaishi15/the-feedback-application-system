# Quick Deploy to Render

## 🚀 One-Click Deploy

1. **Fork this repository** to your GitHub account

2. **Set up MongoDB Atlas** (Free):
   - Go to https://www.mongodb.com/cloud/atlas
   - Create a free cluster
   - Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/student_feedback`

3. **Deploy to Render**:
   - Go to https://dashboard.render.com
   - Click "New" → "Blueprint"
   - Connect your forked repository
   - Render will detect `render.yaml` automatically

4. **Set Environment Variables** in Render Dashboard:
   
   **Backend Service:**
   ```
   MONGODB_URI=mongodb+srv://your-connection-string
   JWT_SECRET=auto-generated-by-render
   SESSION_SECRET=auto-generated-by-render
   NODE_ENV=production
   ```

   **Frontend Service:**
   ```
   REACT_APP_API_URL=auto-linked-to-backend
   ```

5. **Click "Apply"** - Render will deploy both services!

## 📝 Post-Deployment

### Create Admin User
```bash
# In Render backend shell
node scripts/createAdminUser.js
```

### Create Department Codes
```bash
# In Render backend shell
node scripts/createDepartmentCodes.js
```

## 🔗 Your URLs

After deployment:
- Frontend: `https://student-feedback-frontend.onrender.com`
- Backend: `https://student-feedback-backend.onrender.com`
- Health Check: `https://student-feedback-backend.onrender.com/health`

## ⚠️ Important Notes

- Free tier services sleep after 15 minutes of inactivity
- First request after sleep takes ~30-60 seconds
- MongoDB Atlas free tier: 512MB storage
- For production use, consider upgrading to paid tiers

## 🔧 Troubleshooting

**Backend won't start?**
- Check MongoDB connection string
- Verify environment variables are set
- Check logs in Render dashboard

**Frontend can't connect?**
- Verify REACT_APP_API_URL is set
- Check CORS configuration
- Ensure backend is running

**Need help?** Check `DEPLOYMENT.md` for detailed guide.

## 📊 Monitoring

- Backend health: `https://your-backend.onrender.com/health`
- Logs: Available in Render dashboard
- MongoDB: Monitor in Atlas dashboard

## 🎉 You're Done!

Your Student Feedback System is now live and ready to use!
