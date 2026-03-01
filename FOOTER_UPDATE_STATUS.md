# Footer Update Status

## Changes Required:
1. Change copyright year from **2023** to **2026**
2. Add hyperlink to "Pneuma Freedom Experience Ministry" → `https://freedomexperienceministry.org`
3. Change "Developed by Pastor Denis Matovu" to "Developed by Ion Hosting Digital Services"
4. Add hyperlink to "Ion Hosting Digital Services" → `https://ionhostingdigitalservices.com`

## Updated Files ✅
- ✅ `/home/user/apps/web/app/page.tsx` (Home)
- ✅ `/home/user/apps/web/app/about/page.tsx` (About)
- ✅ `/home/user/apps/web/app/community/page.tsx` (Community)

## Pending Files 📝
- ⏳ `/home/user/apps/web/app/bible-reader/page.tsx` (Bible Reader)
- ⏳ `/home/user/apps/web/app/login/page.tsx` (Login)
- ⏳ `/home/user/apps/web/app/signup/page.tsx` (Signup)
- ⏳ `/home/user/apps/web/app/admin-panel/page.tsx` (Admin Panel)

## Update Script Available
A bash script has been created at `/home/user/apps/web/update-footers.sh` that can be executed to update all remaining files automatically.

To apply updates manually, search for these lines in each file and replace:

### Old Copyright Line:
```tsx
<p>&copy; 2023 Pneuma Freedom Experience Ministry. All rights reserved.</p>
```

### New Copyright Line:
```tsx
<p>&copy; 2026 <a href="https://freedomexperienceministry.org" target="_blank" rel="noopener noreferrer" className="hover:text-gold-500 transition-colors underline">Pneuma Freedom Experience Ministry</a>. All rights reserved.</p>
```

### Old Developer Credit:
```tsx
<p>Developed by <span className="text-stone-400">Pastor Denis Matovu</span></p>
```

### New Developer Credit:
```tsx
<p>Developed by <a href="https://ionhostingdigitalservices.com" target="_blank" rel="noopener noreferrer" className="text-stone-400 hover:text-gold-500 transition-colors underline">Ion Hosting Digital Services</a></p>
```
