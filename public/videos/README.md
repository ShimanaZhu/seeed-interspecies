# Videos Directory (`public/videos/`)

Place local MP4 videos here so Astro serves them cleanly at `/videos/<filename>`.

## Uploading the MakerFaire Guest Keynote ("TechSmith")

1. **Recommended (video ≤ 50 MB):**
   - Rename your video file to **`techsmith-makerfaire.mp4`** (H.264 video + AAC audio).
   - Drop it directly into this folder: `public/videos/techsmith-makerfaire.mp4`.
   - Commit & push — both the **Homepage** and **Events** page will automatically load and play it with zero code changes.

2. **If your video is larger than 100 MB (GitHub's per-file limit):**
   - Either compress it to ≤ 50 MB (e.g. `ffmpeg -i input.mp4 -vcodec libx264 -crf 24 -vf scale=1280:-2 -movflags +faststart public/videos/techsmith-makerfaire.mp4`),
   - **OR** upload it to YouTube / Bilibili / GitHub Releases / Cloudflare R2 and set `embedUrl` (or `videoUrl`) in `src/data/content.js` under `TECHSMITH_KEYNOTE`.
