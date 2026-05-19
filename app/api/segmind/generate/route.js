export const runtime = 'nodejs';

const SEGMIND_API_URL = 'https://api.segmind.com/v1/kling-2.6-standard-motion-control';

export async function POST(req) {
  try {
    const apiKey = process.env.SEGMIND_API_KEY?.trim();
    if (!apiKey) return Response.json({ error: 'SEGMIND_API_KEY belum diset di Vercel.' }, { status: 500 });

    const body = await req.json();
    const imageUrl = body.imageUrl || body.image_url;
    const videoUrl = body.videoUrl || body.video_url;
    if (!imageUrl) return Response.json({ error: 'imageUrl wajib diisi untuk Segmind Motion Control.' }, { status: 400 });
    if (!videoUrl) return Response.json({ error: 'videoUrl wajib diisi untuk Segmind Motion Control.' }, { status: 400 });

    const payload = {
      image_url: imageUrl,
      video_url: videoUrl,
      prompt: body.prompt || 'cinematic realistic motion transfer, high quality',
      character_orientation: body.orientation || body.character_orientation || 'video',
      keep_original_sound: Boolean(body.keepOriginalSound ?? true),
    };

    const response = await fetch(SEGMIND_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey },
      body: JSON.stringify(payload),
    });

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
      ? await response.json().catch(() => null)
      : { text: await response.text().catch(() => '') };

    if (!response.ok) return Response.json({ error: data?.error || data?.message || data?.detail || data?.text || 'Segmind generate gagal.', details: data, sentPayload: payload }, { status: response.status });

    const videoUrlOut = data?.video_url || data?.output_url || data?.url || data?.output?.url || data?.output?.video_url || null;
    const taskId = data?.id || data?.task_id || data?.request_id || null;

    return Response.json({ provider: 'segmind-motion-control', taskId, status: videoUrlOut ? 'completed' : 'processing', videoUrl: videoUrlOut, raw: data });
  } catch (error) {
    return Response.json({ error: error?.message || 'Server error Segmind generate.' }, { status: 500 });
  }
}
