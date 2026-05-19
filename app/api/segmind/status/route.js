export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const body = await req.json();
    // Segmind serverless endpoints often return output directly. This placeholder keeps the UI safe.
    return Response.json({ provider: 'segmind-motion-control', taskId: body.taskId || null, status: body.videoUrl ? 'completed' : 'processing', videoUrl: body.videoUrl || null, raw: body });
  } catch (error) {
    return Response.json({ error: error?.message || 'Server error Segmind status.' }, { status: 500 });
  }
}
