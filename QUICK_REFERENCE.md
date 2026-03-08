# Quick Reference - Render Deployment

## 🚀 Deploy in 5 Minutes

### Step 1: MongoDB Atlas (2 min)
```
1. Go to: https://www.mongodb.com/cloud/atlas
2. Sign up → Create Cluster (Free M0)
3. Database Access → Add User
4. Network Access → Add IP: 0.0.0.0/0
5. Connect → Get connection string
   Format: mongodb+srv://user:pass@cluster.mongodb.net/student_feedback
```

### Step 2: Push to GitHub (1 min)
```bash
git add .
git commit -m "Production ready"
git push origin main
```

### Step 3: Deploy to Render (2 min)
```
1. Go to: https://dashboard.render.com
2. New → Blueprint
3. Connect GitHub repo
4. Set MONGODB_URI in backend env vars
5. Click "Apply"
```

## 📋 Essential Environment Variables

### Backend (Required)
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/student_feedback
JWT_SECRET=auto-generated
SESSION_SECRET=auto-generated
```

### Backend (Optional - Google OAuth)
```
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
```

## 🔧 Post-Deployment Commands

### In Render Backend Shell:
```bash
# Create admin user
node scripts/createAdminUser.js

# Create department codes
node scripts/createDepartmentCodes.js
```

## 🌐 Your URLs

After deployment, you'll get:
```
Frontend: https://student-feedback-frontend.onrender.com
Backend:  https://student-feedback-backend.onrender.com
Health:   https://student-feedback-backend.onrender.com/health
```

## ✅ Quick Test Checklist

- [ ] Frontend loads
- [ ] Can register new user
- [ ] Can login
- [ ] Can verify department
- [ ] Can submit feedback
- [ ] Admin dashboard works

## 🆘 Quick Troubleshooting

### Backend won't start?
```
Check: Render Dashboard → Backend → Logs
Fix: Verify MONGODB_URI is correct
```

### Frontend can't connect?
```
Check: Browser Console (F12)
Fix: Verify REACT_APP_API_URL is set
```

### Database connection failed?
```
Check: MongoDB Atlas → Network Access
Fix: Add 0.0.0.0/0 to IP whitelist
```

## 📚 Full Documentation

- **Quick Start**: README_RENDER.md
- **Detailed Guide**: DEPLOYMENT.md
- **Checklist**: PRODUCTION_CHECKLIST.md
- **Summary**: RENDER_SETUP_SUMMARY.md

## 💡 Pro Tips

1. **Free Tier**: Services sleep after 15 min inactivity
2. **First Load**: Takes 30-60 seconds after sleep
3. **Logs**: Check Render dashboard for errors
4. **Updates**: Auto-deploy on git push
5. **Custom Domain**: Available on paid plans

## 🎯 Common Commands

### Local Development
```bash
npm start                    # Start both services
npm run start:backend        # Backend only
npm run start:frontend       # Frontend only
```

### Production (Render)
```bash
# Automatic on git push to main branch
git push origin main
```

### Database Scripts
```bash
cd backend
node scripts/createAdminUser.js
node scripts/createDepartmentCodes.js
node scripts/reanalyze-sentiment.js
```

## 📊 Service Status

Check health:
```bash
curl https://your-backend.onrender.com/health
```

Expected:
```json
{
  "uptime": 12345,
  "message": "OK",
  "database": "connected"
}
```

## 🔐 Security Checklist

- [x] HTTPS enabled (automatic)
- [x] Environment variables secure
- [x] CORS configured
- [x] Rate limiting active
- [x] Input validation enabled
- [x] Secure cookies in production

## 💰 Cost

**Free Tier Includes:**
- Backend: 750 hours/month
- Frontend: 100GB bandwidth
- MongoDB: 512MB storage
- **Total: $0/month**

## 🎉 Success!

Your app is live when you see:
- ✅ Both services show "Live" in Render
- ✅ Health check returns 200 OK
- ✅ Frontend loads without errors
- ✅ Can register and login

---

**Need Help?** Check the full guides:
- DEPLOYMENT.md (detailed)
- README_RENDER.md (quick start)
- PRODUCTION_CHECKLIST.md (verification)
