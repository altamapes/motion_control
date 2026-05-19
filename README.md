# Motion Control & LipSync Studio

Next.js + PWA app untuk:

1. Motion Control pendek:
   - Magnific/Kling route lama tetap aman: `/api/generate`, `/api/status`
   - Segmind Kling Motion Control route baru: `/api/segmind/generate`

2. Lip Sync pendek:
   - Fal Kling LipSync Audio-to-Video: `/api/lipsync/fal/generate`, `/api/lipsync/fal/status`

3. Long Lip Sync 3 menit:
   - Upload audio panjang ke Cloudinary
   - Split audio menjadi chunk via Cloudinary transformation URL
   - Generate LipSync per chunk via Fal
   - Stitch/merge hasil video via Fal FFmpeg merge-videos

## Vercel Environment Variables

Isi di Vercel Project Settings:

```env
MAGNIFIC_API_KEY=sk-mag-xxxx
SEGMIND_API_KEY=SG_xxxxx
FAL_KEY=fal_xxxxx
```

Opsional:

```env
APIFRAME_API_KEY=afk_xxxxx
```

Cloudinary sementara sudah diisi langsung di `app/page.js`:

```js
const CLOUDINARY_CLOUD_NAME = 'di3ucvll1';
const CLOUDINARY_PRESET = 'ml_default';
```

## Catatan batas API

- Fal Kling LipSync audio-to-video menerima `video_url` dan `audio_url`.
- Batas umum: video input 2-10 detik, audio 2-60 detik.
- Long LipSync 3 menit dibuat sebagai workflow split chunk, bukan satu request langsung.
- Jika Fal `ffmpeg-api/merge-videos` belum aktif di akun kamu, gunakan hasil chunk satu-satu atau aktifkan endpoint tersebut di Fal.

## Deploy

```bash
npm install
npm run build
npm run dev
```

Setelah upload ke GitHub, di Vercel gunakan **Redeploy without cache**.
