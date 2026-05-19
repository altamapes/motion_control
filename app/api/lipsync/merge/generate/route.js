export const runtime = 'nodejs';

const FAL_ENDPOINT = 'fal-ai/ffmpeg-api/merge-videos';
const FAL_QUEUE_URL = `https://queue.fal.run/${FAL_ENDPOINT}`;

export async function POST(req) {
  try {
    const falKey = process.env.FAL_KEY?.trim();
    if (!falKey) return Response.json({ error: 'FAL_KEY belum diset di Vercel.' }, { status: 500 });

    const body = await req.json();
    const videoUrls = body.videoUrls || body.video_urls || [];
    if (!Array.isArray(videoUrls) || videoUrls.length < 2) {
      return Response.json({ error: 'Minimal 2 video URL diperlukan untuk stitch/merge.' }, { status: 400 });
    }

    const payload = { video_urls: videoUrls };
    const response = await fetch(FAL_QUEUE_URL, {
      method: 'POST',
      headers: {
        Authorization: `Key ${falKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(async () => ({ text: await response.text().catch(() => '') }));
    if (!response.ok) return Response.json({ error: data?.detail || data?.error || 'Fal merge-videos gagal.', details: data, sentPayload: payload }, { status: response.status });

    return Response.json({ provider: 'fal-ffmpeg-merge', taskId: data.request_id, requestId: data.request_id, status: 'processing', raw: data });
  } catch (error) {
    return Response.json({ error: error?.message || 'Server error Fal merge generate.' }, { status: 500 });
  }
}
