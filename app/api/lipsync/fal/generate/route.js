export const runtime = 'nodejs';

const FAL_ENDPOINT = 'fal-ai/kling-video/lipsync/audio-to-video';
const FAL_QUEUE_URL = `https://queue.fal.run/${FAL_ENDPOINT}`;

function json(data, status = 200) {
  return Response.json(data, { status });
}

export async function POST(req) {
  try {
    const falKey = process.env.FAL_KEY?.trim();
    if (!falKey) return json({ error: 'FAL_KEY belum diset di Vercel Environment Variables.' }, 500);

    const body = await req.json();
    const videoUrl = body.videoUrl || body.video_url;
    const audioUrl = body.audioUrl || body.audio_url;

    if (!videoUrl) return json({ error: 'videoUrl wajib diisi untuk Kling LipSync.' }, 400);
    if (!audioUrl) return json({ error: 'audioUrl wajib diisi untuk Kling LipSync.' }, 400);

    const payload = { video_url: videoUrl, audio_url: audioUrl };
    const response = await fetch(FAL_QUEUE_URL, {
      method: 'POST',
      headers: {
        Authorization: `Key ${falKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(async () => ({ text: await response.text().catch(() => '') }));
    if (!response.ok) {
      return json({ error: data?.detail || data?.error || data?.message || 'Fal Kling LipSync generate gagal.', details: data, sentPayload: payload }, response.status);
    }

    return json({
      provider: 'fal-kling-lipsync',
      endpoint: FAL_ENDPOINT,
      taskId: data.request_id || data.requestId,
      requestId: data.request_id || data.requestId,
      status: 'processing',
      statusUrl: data.status_url,
      responseUrl: data.response_url,
      raw: data,
    });
  } catch (error) {
    return json({ error: error?.message || 'Server error Fal LipSync generate.' }, 500);
  }
}
