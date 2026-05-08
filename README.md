# Picture to Text (Local OCR)

Local web app to extract text from images.  
Main flow on Windows:

1. Press `Win + Shift + S`
2. Capture your screen area
3. Open this app and press `Ctrl + V`
4. Click **Extract text**
5. Click **Copy text**

## Run locally

```bash
npm install
npm run dev
```

Then open the shown local URL (usually `http://localhost:5173`).

## Tech stack

- React + Vite
- Tesseract.js (OCR in browser)

No cloud service is required for OCR processing.

## Run with Docker

Build image:

```bash
docker build -t picture-to-text-local .
```

Run container:

```bash
docker run --rm -p 8080:80 picture-to-text-local
```

Open `http://localhost:8080`.

## Setup Git and push to GitHub

If this folder is not a git repo yet:

```bash
git init
git add .
git commit -m "Initial local OCR app with Docker support"
```

Then connect your GitHub repository:

```bash
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```
