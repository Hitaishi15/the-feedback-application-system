# Production Deployment Checklist

Use this checklist to ensure your application is production-ready before deploying to Render.

## Pre-Deployment

### Database Setup
- [ ] MongoDB Atlas account created
- [ ] Free cluster created and configured
- [ ] Database user created with strong password
- [ ] IP whitelist configured (0.0.0.0/0 for Render)
- [ ] Connection string obtained and tested
- [ ] Database name set to `student_feedback`

### Google OAuth (Optional)
- [ ] Google Cloud Console project created
- [ ] OAuth 2.0 credentials created
- [ ] Authorized redirect URIs configured
- [ ] Client ID and Client Secret obtained
- [ ] Callback URL matches backend URL

### Code Preparation
- [ ] All code committed to GitHub
- [ ] `.env` file NOT committed (in .gitignore)
- [ ] `render.yaml` file present in root
- [ ] Production scripts added to package.json
- [ ] CORS configuration updated for production
- [ ] API URL configuration added to frontend

## Render Deployment

### Initial Setup
- [ ] Render account created
- [ ] GitHub repository connected
- [ ] Blueprint deployment initiated
- [ ] Both services (backend + frontend) created

### Backend Configuration
- [ ] Service name: `student-feedback-backend`
- [ ] Environment: Node
- [ ] Build command: `cd backend && npm install`
- [ ] Start command: `cd backend && npm run start:prod`
- [ ] Health check path: `/health`

### Backend Environment Variables
- [ ] `NODE_ENV` = production
- [ ] `PORT` = 5000
- [ ] `MONGODB_URI` = (your MongoDB Atlas connection string)
- [ ] `JWT_SECRET` = (auto-generated or custom)
- [ ] `SESSION_SECRET` = (auto-generated or custom)
- [ ] `GOOGLE_CLIENT_ID` = (if using Google OAuth)
- [ ] `GOOGLE_CLIENT_SECRET` = (if using Google OAuth)
- [ ] `JWT_EXPIRES_IN` = 7d
- [ ] `FRONTEND_URL` = (auto-linked from frontend service)

### Frontend Configuration
- [ ] Service name: `student-feedback-frontend`
- [ ] Environment: Static Site
- [ ] Build command: `cd frontend && npm install && npm run build`
- [ ] Publish directory: `./frontend/build`

### Frontend Environment Variables
- [ ] `NODE_ENV` = production
- [ ] `REACT_APP_API_URL` = (auto-linked from backend service)

## Post-Deployment

### Verification
- [ ] Backend service deployed successfully
- [ ] Frontend service deployed successfully
- [ ] Backend health check returns 200 OK
- [ ] Frontend loads without errors
- [ ] Frontend can connect to backend API

### Database Initialization
- [ ] Admin user created via backend shell
  ```bash
  node scripts/createAdminUser.js
  ```
- [ ] Department codes created via backend shell
  ```bash
  node scripts/createDepartmentCodes.js
  ```

### Testing
- [ ] User registration works
- [ ] User login works
- [ ] Google OAuth works (if configured)
- [ ] Department verification works
- [ ] Feedback submission works
- [ ] Sentiment analysis works
- [ ] Admin dashboard accessible
- [ ] Analytics display correctly
- [ ] Community posts work
- [ ] CSV export works

### Security
- [ ] HTTPS enabled (automatic on Render)
- [ ] CORS configured correctly
- [ ] Rate limiting active
- [ ] JWT tokens working
- [ ] Session cookies secure
- [ ] No sensitive data in logs
- [ ] Environment variables not exposed

### Performance
- [ ] Backend responds within 2 seconds
- [ ] Frontend loads within 3 seconds
- [ ] Database queries optimized
- [ ] No memory leaks detected
- [ ] Rate limits appropriate

### Monitoring
- [ ] Backend logs accessible in Render
- [ ] Frontend logs accessible in Render
- [ ] MongoDB Atlas monitoring enabled
- [ ] Health check endpoint working
- [ ] Error tracking configured

## Production URLs

Record your production URLs here:

```
Frontend: https://_____________________.onrender.com
Backend:  https://_____________________.onrender.com
Health:   https://_____________________.onrender.com/health
MongoDB:  mongodb+srv://_____________________.mongodb.net/student_feedback
```

## Admin Credentials

Record your admin credentials securely (NOT in this file):

```
Email: ____________________
Password: ____________________
```

## Important Notes

### Free Tier Limitations
- Services sleep after 15 minutes of inactivity
- First request after sleep takes 30-60 seconds
- 750 hours/month of runtime per service
- 100GB bandwidth per month
- MongoDB Atlas: 512MB storage

### Upgrade Considerations
Consider upgrading if you experience:
- Frequent service sleeping
- Slow response times
- High traffic volumes
- Need for custom domains
- Need for faster builds

## Troubleshooting

### Backend Won't Start
1. Check MongoDB connection string
2. Verify all environment variables are set
3. Check logs in Render dashboard
4. Verify build completed successfully

### Frontend Can't Connect
1. Verify `REACT_APP_API_URL` is set correctly
2. Check CORS configuration in backend
3. Ensure backend service is running
4. Check browser console for errors

### Database Connection Issues
1. Verify MongoDB Atlas IP whitelist includes 0.0.0.0/0
2. Check connection string format
3. Verify database user permissions
4. Check MongoDB Atlas status

### Google OAuth Not Working
1. Verify redirect URIs in Google Console
2. Check `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
3. Ensure callback URL matches backend URL
4. Check CORS configuration

## Maintenance

### Regular Tasks
- [ ] Monitor error logs weekly
- [ ] Check MongoDB storage usage
- [ ] Review rate limit hits
- [ ] Update dependencies monthly
- [ ] Backup database regularly
- [ ] Review security alerts

### Updates
- [ ] Test updates in development first
- [ ] Use git tags for releases
- [ ] Document changes in CHANGELOG
- [ ] Notify users of major updates
- [ ] Monitor after deployment

## Support Resources

- Render Documentation: https://render.com/docs
- MongoDB Atlas Docs: https://docs.atlas.mongodb.com/
- Project README: README.md
- Deployment Guide: DEPLOYMENT.md
- Quick Start: README_RENDER.md

## Completion

Date Deployed: _______________
Deployed By: _______________
Version: _______________

All checks completed: [ ]

---

**Note**: Keep this checklist updated as you make changes to your deployment process.
