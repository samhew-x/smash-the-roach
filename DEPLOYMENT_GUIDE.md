# Smash the Roach - Deployment Guide

## Overview

This guide covers:
1. **Web Deployment** - Host on GitHub Pages (free, fast)
2. **APK Creation** - Package for Android devices
3. **Distribution** - Share with users

---

## Part 1: Web Deployment (GitHub Pages)

### Step 1: Create GitHub Repository

1. Go to [github.com](https://github.com) and sign in (create account if needed)
2. Click **"+"** icon → **"New repository"**
3. Repository settings:
   - **Name**: `smash-the-roach`
   - **Description**: "Smash the Roach - Mobile badminton game"
   - **Visibility**: Public
   - **Add README.md**: Yes
   - Click **"Create repository"**

### Step 2: Organize Files

Create this folder structure in your local repo:

```
smash-the-roach/
├── index.html                  (rename from "Smash the Roach.html")
├── README.md                   (instructions for players)
├── .gitignore
└── docs/
    ├── SWIPE_TESTING_GUIDE.md
    ├── IMPLEMENTATION_SUMMARY.md
    └── DEPLOYMENT_GUIDE.md
```

### Step 3: Prepare Files

1. **Rename the game file** from `Smash the Roach.html` to `index.html`
   ```bash
   cd "C:\Users\PC\Desktop\laopo game\smash-the-roach\project"
   mv "Smash the Roach.html" index.html
   ```

2. **Create README.md** (see section below for content)

3. **Create .gitignore** (optional, for node_modules if you add them later)
   ```
   node_modules/
   .DS_Store
   *.log
   .env
   ```

### Step 4: Push to GitHub

Using Git command line or GitHub Desktop:

```bash
cd "C:\Users\PC\Desktop\laopo game\smash-the-roach"

# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Smash the Roach game with swipe controls"

# Add remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/smash-the-roach.git

# Push to main branch
git branch -M main
git push -u origin main
```

### Step 5: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click **"Settings"** → **"Pages"** (left sidebar)
3. **Source**: Select branch `main` → folder `/root`
4. Click **"Save"**
5. Wait ~2 minutes
6. Your game is live at: `https://YOUR_USERNAME.github.io/smash-the-roach/`

✅ **Done!** Share this URL with friends to play online

---

## Part 2: Create Android APK

### Prerequisites

- **Node.js** (download from [nodejs.org](https://nodejs.org))
- **Android SDK** (part of Android Studio)
- **Java Development Kit (JDK)** 8 or higher

### Option A: Using Apache Cordova (Recommended)

#### Step 1: Install Cordova

```bash
npm install -g cordova
```

#### Step 2: Create Cordova Project

```bash
# Navigate to parent directory
cd "C:\Users\PC\Desktop\laopo game"

# Create new Cordova project
cordova create roach-apk com.example.smashroach "Smash the Roach"

cd roach-apk
```

#### Step 3: Add Android Platform

```bash
cordova platform add android
```

#### Step 4: Copy Game Files

1. Delete the default `www` folder contents
2. Copy your `index.html` (and any assets) to `www/` folder
3. Update `www/index.html` to include Cordova script at the end of `<body>`:
   ```html
   <script src="cordova.js"></script>
   ```

#### Step 5: Configure App

Edit `config.xml`:

```xml
<?xml version='1.0' encoding='utf-8'?>
<widget id="com.example.smashroach" version="1.0.0" xmlns="http://www.w3.org/ns/widgets">
  <name>Smash the Roach</name>
  <description>
    Smash the Roach - A mobile badminton game where you hit a cockroach back and forth!
  </description>
  <author email="dev@example.com" href="https://example.com">
    Developer
  </author>
  <content src="index.html" />
  <access origin="*" />
  <allow-intent href="http://*/*" />
  <allow-intent href="https://*/*" />
  <platform name="android">
    <allow-intent href="market:*" />
  </platform>
  <preference name="Orientation" value="portrait" />
  <preference name="BackgroundColor" value="#0a0a0a" />
</widget>
```

#### Step 6: Build APK

```bash
# For debug APK (faster, for testing)
cordova build android

# For release APK (smaller, optimized for distribution)
cordova build android --release
```

#### Step 7: Find Your APK

Debug APK: `platforms\android\app\build\outputs\apk\debug\app-debug.apk`

Release APK: `platforms\android\app\build\outputs\apk\release\app-release-unsigned.apk`

### Option B: Quick Alternative - Using Online Converter

If Cordova is too complex, use an online tool:

1. Visit [AppsGeyser](https://www.appsgeyser.com) or [WebView App Maker](https://www.webview-apps.com)
2. Upload your HTML file
3. Configure app name, icon, splash screen
4. Generate APK
5. Download APK file

⚠️ **Note**: Online converters are simpler but have less control

---

## Part 3: Sign & Distribute APK

### For Debug APK (Testing Only)

Debug APKs can be installed directly on Android devices:

```bash
adb install path/to/app-debug.apk
```

### For Release APK (Distribution)

Release APKs need to be signed. Use this one-liner:

```bash
# First, create a keystore (one-time only)
keytool -genkey -v -keystore my-release-key.keystore -keyalg RSA -keysize 2048 -validity 10000 -alias my-key-alias

# Then sign the APK
jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256 -keystore my-release-key.keystore app-release-unsigned.apk my-key-alias

# Optimize APK (optional but recommended)
zipalign -v 4 app-release-unsigned.apk smash-the-roach.apk
```

Result: `smash-the-roach.apk` is ready for distribution

### Create Download Link

1. Upload APK to GitHub Releases:
   - Go to Releases → Create new release
   - Upload `smash-the-roach.apk`
   - Users can download directly

2. Or use a cloud storage service:
   - Google Drive
   - Dropbox
   - OneDrive
   - Your own website

---

## Part 4: Create README.md

Use this template:

```markdown
# 🪳 Smash the Roach

A hilarious mobile badminton game where you hit a cockroach back and forth!

## 🎮 Features

- **1v1 Mode**: Play against the CPU with Easy/Normal/Hard difficulty
- **2-Player Mode**: Challenge a friend locally
- **Swipe Controls**: Swipe left/right to control shot direction
- **Dynamic Physics**: Roach moves in 3D space with gravity
- **Chaos Events**: Funny modifiers that shake things up
- **Sound Toggle**: Customize your audio experience

## 🕹️ How to Play

### Controls

**Desktop (1v1 Mode):**
- **Mouse**: Move the racket
- **Click/Hold**: Swing (hold longer for more power)
- **Swipe**: Drag left/right to control shot direction

**Mobile (1v1 Mode):**
- **Touch & Drag**: Position and aim your racket
- **Release**: Swing the racket
- **Swipe**: Slide left/right for direction control

**2-Player Mode:**
- **Player 1** (Bottom): Mouse or bottom-half touch
- **Player 2** (Top): Keyboard (A/D/W/S) or top-half touch

### Game Rules

- First to 11 points wins
- Hit the roach over the net to opponent's side
- Roach bounces toward the viewer - intercept before it reaches you!
- Roach must clear the net
- Chaos events trigger at 100% chaos meter

## 🚀 Play Online

**[Play Now](https://YOUR_USERNAME.github.io/smash-the-roach/)** - No installation needed!

## 📱 Download APK

Install as a native Android app:
- [Download APK (v1.0)](https://github.com/YOUR_USERNAME/smash-the-roach/releases/download/v1.0/smash-the-roach.apk)

## 📋 Instructions

1. **Open the game** in your browser or install the APK
2. **Select mode**: 1P VS CPU or 2P LOCAL
3. **Choose difficulty** (CPU only): Easy, Normal, or Hard
4. **Start playing**: Follow on-screen instructions
5. **Tips**:
   - Hold longer for more power
   - Swipe to control direction
   - Watch the chaos meter - crazy things happen!

## 🎯 Swipe Controls Guide

- **Swipe Left**: Shot goes left (← arrow)
- **Swipe Right**: Shot goes right (→ arrow)
- **No Swipe**: Shot goes straight (↑ arrow)
- **Power**: Hold longer before releasing = stronger shot

## 🐛 Difficulty Levels

- **Easy**: CPU makes lots of mistakes, easy to win
- **Normal**: Fair challenge, balanced gameplay
- **Hard**: Very competitive, requires skill

## 🎨 Features

- Custom roach artwork with animations
- 3D-like depth physics (Z-axis gravity)
- Particle effects and animations
- Procedural sound synthesis
- Responsive UI for all devices
- Smooth 60fps gameplay

## 🔊 Sound

Toggle sound on/off:
- **In-game**: Click the 🔊 icon in top-right
- **Persistent**: Setting saved between games

## 🎉 Chaos Events

Random events that spice things up:
- Flying roach (ignore gravity)
- Split personality (roach divides)
- Sticky racket (slows roach)
- And more!

## 💻 Technical Details

- **Built with**: Pure JavaScript, HTML5 Canvas
- **No dependencies**: Plays anywhere with a browser
- **Mobile optimized**: Touch-friendly controls
- **Responsive**: Works on any screen size

## 📄 Browser Support

- Chrome/Chromium (recommended)
- Firefox
- Safari
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🤝 Contributing

Found a bug? Have a suggestion? Feel free to:
- [Report an issue](https://github.com/YOUR_USERNAME/smash-the-roach/issues)
- [Create a pull request](https://github.com/YOUR_USERNAME/smash-the-roach/pulls)

## 📝 License

This game is open source. Feel free to modify and share!

## 🙏 Credits

- Game design and development: You
- Sound synthesis: Web Audio API
- Physics engine: Custom implementation

---

**Enjoy smashing roaches! 🎮**

*Last updated: 2026-04-27*
```

---

## Deployment Checklist

### Web Deployment
- [ ] Repository created on GitHub
- [ ] Files organized and named correctly (index.html)
- [ ] README.md created with instructions
- [ ] Code pushed to GitHub
- [ ] GitHub Pages enabled
- [ ] Game tested at live URL
- [ ] Share link works and game plays

### APK Creation
- [ ] Node.js installed
- [ ] Cordova installed globally
- [ ] Cordova project created
- [ ] Game files copied to `www/`
- [ ] config.xml configured
- [ ] APK built successfully
- [ ] APK installed and tested on Android device
- [ ] APK signed (if creating release version)

### Distribution
- [ ] APK uploaded to GitHub Releases
- [ ] Download link shared or published
- [ ] Web link shared for online play
- [ ] Both links tested by opening in new browser/device
- [ ] README accessible to users

---

## Troubleshooting

### GitHub Pages

**Problem**: Site shows 404
- Solution: Check that filename is `index.html` and Pages is enabled in Settings

**Problem**: Game looks broken online
- Solution: Check browser console (F12) for errors. May be relative path issues.

### APK Creation

**Problem**: Cordova build fails
- Solution: Ensure Android SDK is installed. Run `cordova platform ls` to verify.

**Problem**: APK too large
- Solution: Use `--release` flag for smaller file size

**Problem**: App closes on Android
- Solution: Check device logs: `adb logcat | grep ERROR`

### Installation Issues

**Problem**: "Unknown app source" warning on Android
- Solution: Enable "Install from unknown sources" in Android Settings

**Problem**: Can't install APK
- Solution: Ensure device has enough storage. May need to uninstall similar apps.

---

## Next Steps

1. **Deploy to GitHub Pages** (5 minutes)
2. **Create and test APK** (15 minutes)
3. **Share both links** with friends/family
4. **Collect feedback** and iterate
5. **Optional**: Publish to Google Play Store (requires developer account)

---

## Quick Links

- [GitHub Pages Documentation](https://docs.github.com/en/pages)
- [Apache Cordova Documentation](https://cordova.apache.org/docs/en/latest/)
- [Android Studio Download](https://developer.android.com/studio)
- [Node.js Download](https://nodejs.org/)

---

Good luck! 🎮🚀
