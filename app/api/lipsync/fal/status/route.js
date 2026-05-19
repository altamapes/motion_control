export const runtime = 'nodejs';

const FAL_ENDPOINT = 'fal-ai/kling-video/lipsync/audio-to-video';
const BASE = `https://queue.fal.run/${FAL_ENDPOINT}`;

function normalize(status) {
  const s = String(status || '').toUpperCase();
  if (s === 'COMPLETED' || s === 'OK') return 'completed';
  if (s === 'FAILED' || s === 'ERROR') return 'failed';
  if (s === 'IN_PROGRESS' || s === 'IN_QUEUE') return 'processing';
  return s.toLowerCase() || 'processing';
}

function extractVideo(data) {
  return data?.video?.url || data?.payload?.video?.url || data?.data?.video?.url || data?.url || null;
}

export async function POST(req) {
  try {
    const falKey = process.env.FAL_KEY?.trim();
    if (!falKey) return Response.json({ error: 'FAL_KEY belum diset di Vercel.' }, { status: 500 });

    const { taskId, requestId } = await req.json();
    const id = taskId || requestId;
    if (!id) return Response.json({ error: 'taskId/requestId wajib diisi.' }, { status: 400 });

    const headers = { Authorization: `Key ${falKey}` };
    const statusRes = await fetch(`${BASE}/requests/${id}/status?logs=1`, { headers });
    const statusData = await statusRes.json().catch(async () => ({ text: await statusRes.text().catch(() => '') }));
    if (!statusRes.ok) return Response.json({ error: statusData?.detail || statusData?.error || 'Gagal cek status Fal.', details: statusData }, { status: statusRes.status });

    const status = normalize(statusData.status);
    let resultData = null;
    let videoUrl = null;

    if (status === 'completed') {
      const resultRes = await fetch(`${BASE}/requests/${id}/response`, { headers });
      resultData = await resultRes.json().catch(async () => ({ text: await resultRes.text().catch(() => '') }));
      if (!resultRes.ok) return Response.json({ error: resultData?.detail || resultData?.error || 'Gagal mengambil hasil Fal.', details: resultData }, { status: resultRes.status });
      videoUrl = extractVideo(resultData);
    }

    return Response.json({
      provider: 'fal-kling-lipsync',
      taskId: id,
      requestId: id,
      status,
      videoUrl,
      raw: { status: statusData, result: resultData },
    });
  } catch (error) {
    return Response.json({ error: error?.message || 'Server error Fal LipSync status.' }, { status: 500 });
  }
}
