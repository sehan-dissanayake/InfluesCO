# Quick Reference: Google Indexing Setup

## 🎯 IMMEDIATE ACTIONS NEEDED

### 1. Replace Domain URLs (REQUIRED)
Search and replace `influesco.live` with YOUR actual domain in:
- ✅ `/public/robots.txt`
- ✅ `/public/sitemap.xml`
- ✅ `/index.html`

### 2. Build & Deploy
```bash
cd frontend
npm run build
# Then deploy via your usual method (Vercel CLI or Git push)
```

### 3. Verify Files Are Live
Check these URLs after deployment:
- `https://YOUR-DOMAIN.com/robots.txt` ✓
- `https://YOUR-DOMAIN.com/sitemap.xml` ✓

---

## 🔧 GOOGLE SEARCH CONSOLE SETUP

### Quick Steps:
1. Go to: https://search.google.com/search-console/
2. Click "Add Property" → Choose "URL prefix"
3. Enter your domain
4. Verify ownership (HTML file or meta tag - easiest)
5. Go to "Sitemaps" → Submit `sitemap.xml`
6. Go to "URL Inspection" → Request indexing for homepage

---

## 📋 FILES CREATED

✅ `/public/robots.txt` - Tells search engines what to crawl
✅ `/public/sitemap.xml` - Lists all your pages
✅ `/index.html` - Enhanced with SEO meta tags
✅ `/vercel.json` - Updated for proper file serving
✅ `GOOGLE_SEO_SETUP_GUIDE.md` - Detailed guide

---

## ⏱️ EXPECTED TIMELINE

- Day 1-2: Google discovers your site
- Day 3-7: First pages indexed
- Week 2-4: Full site indexed
- Month 1-3: Search rankings improve

---

## 🆘 SUPPORT

For detailed instructions, see: `GOOGLE_SEO_SETUP_GUIDE.md`

Any questions? Just ask!
