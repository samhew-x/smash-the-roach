# GitHub Setup Instructions

Your project is ready for GitHub! Follow these steps to deploy:

## Step 1: Create Repository on GitHub

1. Go to [github.com](https://github.com) and sign in
2. Click **"+"** in top-right → **"New repository"**
3. Fill in:
   - **Repository name**: `smash-the-roach`
   - **Description**: "Smash the Roach - Mobile badminton game"
   - **Visibility**: Public (so others can play!)
   - **Initialize with**: ✅ (don't add anything - we'll push existing)
4. Click **"Create repository"**

## Step 2: Push to GitHub

Copy-paste these commands into your terminal:

```bash
cd "C:\Users\PC\Desktop\laopo game\smash-the-roach"

git branch -M main

git remote add origin https://github.com/YOUR_USERNAME/smash-the-roach.git

git push -u origin main
```

**Important**: Replace `YOUR_USERNAME` with your actual GitHub username!

## Step 3: Enable GitHub Pages

1. Go to your repository: `github.com/YOUR_USERNAME/smash-the-roach`
2. Click **Settings** (⚙️ icon, right side)
3. Click **Pages** (left sidebar)
4. Under "Source", select:
   - Branch: **main**
   - Folder: **/root** (or **/ (root)** depending on version)
5. Click **Save**

Wait ~2-3 minutes for pages to build...

## Step 4: Share Your Game!

Your game is now live at:

**🎮 https://YOUR_USERNAME.github.io/smash-the-roach/**

Share this link with friends! No installation needed - they just click and play.

## Step 5: Create Release with APK (Optional)

When you have your APK ready:

1. Go to **Releases** tab on your GitHub repo
2. Click **Create a new release**
3. **Tag version**: `v1.0`
4. **Release title**: `Smash the Roach v1.0`
5. Upload your APK file
6. Click **Publish release**

Users can then download the APK directly from your releases page!

---

## Troubleshooting

### "Push rejected" error
- Make sure you created the empty repository on GitHub first
- Check that you replaced YOUR_USERNAME with your actual username

### Pages not building
- Check that repository is PUBLIC (not private)
- Check Settings > Pages shows branch: main
- Wait a few minutes and refresh

### Can't push (permission denied)
- You may need to set up Git credentials or SSH key
- See: https://docs.github.com/en/authentication

---

## File Structure on GitHub

```
smash-the-roach/
├── index.html                (Your game!)
├── project/
│   ├── index.html           (Main game file)
│   └── Smash the Roach.html (Original - can delete)
├── README.md                (Game info & how to play)
├── .gitignore               (Git settings)
├── docs/
│   ├── DEPLOYMENT_GUIDE.md
│   ├── IMPLEMENTATION_SUMMARY.md
│   └── SWIPE_TESTING_GUIDE.md
└── GITHUB_SETUP.md          (This file)
```

---

## Next: Create APK

Once your web version is live, follow [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) to create the Android APK.

---

**Questions?** See the full [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for detailed instructions.

Good luck! 🚀
