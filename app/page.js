'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clapperboard,
  Cloud,
  Copy,
  Download,
  ExternalLink,
  FileAudio,
  FileVideo,
  Image as ImageIcon,
  Layers,
  Loader2,
  MonitorSmartphone,
  Play,
  RefreshCw,
  Rocket,
  Scissors,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Wand2,
  Zap,
} from 'lucide-react';

const MOTION_MODELS = [
  { label: 'Kling 2.6 Standard', value: 'kling-v2-6-motion-control-std', tag: 'Stable' },
  { label: 'Kling 2.6 Pro', value: 'kling-v2-6-motion-control-pro', tag: 'Quality' },
  { label: 'Kling 3 Standard', value: 'kling-v3-motion-control-std', tag: 'New' },
  { label: 'Kling 3 Pro', value: 'kling-v3-motion-control-pro', tag: 'Best' },
];

const CLOUDINARY_CLOUD_NAME = 'di3ucvll1';
const CLOUDINARY_PRESET = 'ml_default';
const MAX_IMAGE_MB = 25;
const MAX_VIDEO_MB = 250;
const MAX_AUDIO_MB = 80;

function cx(...items) {
  return items.filter(Boolean).join(' ');
}

function formatBytes(bytes) {
  if (!bytes) return '0 MB';
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size.toFixed(size >= 10 ? 0 : 1)} ${units[unit]}`;
}

function normalizeStatus(status) {
  const value = String(status || '').toLowerCase();
  if (['succeeded', 'success', 'completed', 'complete', 'done', 'finished', 'ok'].includes(value)) return 'completed';
  if (['failed', 'error', 'canceled', 'cancelled'].includes(value)) return 'failed';
  if (['processing', 'running', 'pending', 'queued', 'created', 'in_progress', 'in_queue'].includes(value)) return 'processing';
  return value || 'idle';
}

function useObjectUrl(file) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!file) {
      setUrl('');
      return;
    }
    const nextUrl = URL.createObjectURL(file);
    setUrl(nextUrl);
    return () => URL.revokeObjectURL(nextUrl);
  }, [file]);
  return url;
}

function PwaRegister() {
  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => null);
    }
  }, []);
  return null;
}

function Step({ number, title, text, active }) {
  return (
    <div className={cx('rounded-2xl border p-4', active ? 'border-yellow-300/40 bg-yellow-300/10' : 'border-white/10 bg-white/[0.04]')}>
      <div className="mb-2 flex items-center gap-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-black text-yellow-200">{number}</span>
        <b>{title}</b>
      </div>
      <p className="small leading-relaxed">{text}</p>
    </div>
  );
}

function FileBox({ kind, title, hint, accept, file, onFile, maxMb }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const previewUrl = useObjectUrl(file);
  const isVideo = kind === 'video';
  const isAudio = kind === 'audio';

  const handleFile = useCallback((selected) => {
    if (!selected) return;
    const limit = maxMb * 1024 * 1024;
    if (selected.size > limit) {
      alert(`${title} terlalu besar. Maksimal ${maxMb}MB.`);
      return;
    }
    onFile(selected);
  }, [maxMb, onFile, title]);

  return (
    <div
      className={cx('drop relative overflow-hidden p-5', dragging && 'border-yellow-300')}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files?.[0]); }}
    >
      <input ref={inputRef} className="hidden" type="file" accept={accept} onChange={(e) => handleFile(e.target.files?.[0])} />
      <div className="relative z-10 flex h-full min-h-[145px] flex-col justify-between gap-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="label mb-2">{title}</div>
            <p className="text-sm text-zinc-300">{hint}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-3 text-yellow-200">
            {isAudio ? <FileAudio size={22} /> : isVideo ? <FileVideo size={22} /> : <ImageIcon size={22} />}
          </div>
        </div>

        {file ? (
          <div className="grid gap-4 sm:grid-cols-[130px_1fr] sm:items-center">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/40">
              {isAudio ? (
                <div className="flex h-28 items-center justify-center"><FileAudio className="text-yellow-200" size={36} /></div>
              ) : isVideo ? (
                <video src={previewUrl} muted playsInline className="h-28 w-full object-cover" />
              ) : (
                <img src={previewUrl} alt="Preview" className="h-28 w-full object-cover" />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate font-black text-white">{file.name}</p>
              <p className="small mt-1">{formatBytes(file.size)} · upload langsung ke Cloudinary</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn-ghost text-xs" onClick={() => inputRef.current?.click()}>Ganti file</button>
                <button type="button" className="btn-ghost text-xs" onClick={() => onFile(null)}>Hapus</button>
              </div>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => inputRef.current?.click()} className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/20 px-4 py-8 text-center transition hover:bg-black/30">
            <UploadCloud className="mb-3 text-yellow-200" size={34} />
            <span className="font-black">Klik atau drag file ke sini</span>
            <span className="small mt-1">Maksimal {maxMb}MB</span>
          </button>
        )}
      </div>
    </div>
  );
}

function ResultPanel({ title, status, subtitle, taskId, error, resultVideo, raw, onCheck, autoPoll, setAutoPoll }) {
  async function copy(text) {
    await navigator.clipboard.writeText(text);
  }

  return (
    <div className="card overflow-hidden p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="label">Output</div>
          <h2 className="text-2xl font-black">{title}</h2>
        </div>
        {typeof autoPoll !== 'undefined' && (
          <label className="flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-bold text-zinc-300">
            <input type="checkbox" checked={autoPoll} onChange={(e) => setAutoPoll(e.target.checked)} /> Auto check
          </label>
        )}
      </div>

      <div className="rounded-3xl border border-white/10 bg-black/28 p-4">
        <div className="mb-4 flex items-center gap-3">
          {error ? <AlertTriangle className="text-rose-300" /> : resultVideo ? <CheckCircle2 className="text-green-300" /> : ['processing', 'uploading', 'creating'].includes(status) ? <Loader2 className="animate-spin text-yellow-200" /> : <Play className="text-zinc-400" />}
          <div>
            <p className="font-black capitalize">Status: {status}</p>
            <p className="small">{subtitle || 'Belum ada proses.'}</p>
          </div>
        </div>

        {taskId && (
          <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
            <code className="prose-code flex-1 text-xs text-yellow-100">{taskId}</code>
            <button className="btn-ghost text-xs" onClick={() => copy(taskId)}><Copy size={14} className="inline" /> Copy</button>
            {onCheck && <button className="btn-ghost text-xs" onClick={onCheck}><RefreshCw size={14} className="inline" /> Cek</button>}
          </div>
        )}

        {error && <div className="mb-4 rounded-2xl border border-rose-400/25 bg-rose-500/10 p-4 text-sm leading-6 text-rose-100">{error}</div>}

        {resultVideo ? (
          <div>
            <video className="aspect-video w-full rounded-2xl border border-yellow-300/20 bg-black object-contain" controls src={resultVideo} />
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <a className="btn-primary inline-flex flex-1 items-center justify-center gap-2 text-center" href={resultVideo} target="_blank" rel="noreferrer"><ExternalLink size={17} /> Buka Video</a>
              <a className="btn-ghost inline-flex flex-1 items-center justify-center gap-2 text-center" href={resultVideo} download><Download size={17} /> Download</a>
            </div>
          </div>
        ) : (
          <div className="flex aspect-video w-full flex-col items-center justify-center rounded-2xl border border-dashed border-white/12 bg-black/24 text-center">
            <Play className="mb-3 text-zinc-500" size={38} />
            <p className="font-black text-zinc-300">Video result akan tampil di sini</p>
            <p className="small mt-1">Setelah task selesai, output akan muncul otomatis.</p>
          </div>
        )}

        {raw && (
          <details className="mt-4">
            <summary className="cursor-pointer text-sm font-bold text-yellow-200">Raw Response</summary>
            <pre className="mt-3 max-h-80 overflow-auto rounded-2xl bg-black/70 p-4 text-xs text-zinc-300">{JSON.stringify(raw, null, 2)}</pre>
          </details>
        )}
      </div>
    </div>
  );
}

function makeCloudinaryChunkUrl(url, start, duration) {
  if (!url || !url.includes('/upload/')) return url;
  const transform = `so_${start},du_${duration}`;
  return url.replace('/upload/', `/upload/${transform}/`);
}

export default function Home() {
  const [mode, setMode] = useState('motion');

  const [imageFile, setImageFile] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [motionProvider, setMotionProvider] = useState('magnific');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('kling-v3-motion-control-std');
  const [prompt, setPrompt] = useState('');
  const [orientation, setOrientation] = useState('video');
  const [cfgScale, setCfgScale] = useState(0.5);
  const [motionTaskId, setMotionTaskId] = useState('');
  const [motionStatus, setMotionStatus] = useState('idle');
  const [motionResult, setMotionResult] = useState('');
  const [motionError, setMotionError] = useState('');
  const [motionRaw, setMotionRaw] = useState(null);
  const [motionProgress, setMotionProgress] = useState('');
  const [motionLoading, setMotionLoading] = useState(false);

  const [lipVideoFile, setLipVideoFile] = useState(null);
  const [lipAudioFile, setLipAudioFile] = useState(null);
  const [lipVideoUrl, setLipVideoUrl] = useState('');
  const [lipAudioUrl, setLipAudioUrl] = useState('');
  const [lipTaskId, setLipTaskId] = useState('');
  const [lipStatus, setLipStatus] = useState('idle');
  const [lipResult, setLipResult] = useState('');
  const [lipError, setLipError] = useState('');
  const [lipRaw, setLipRaw] = useState(null);
  const [lipProgress, setLipProgress] = useState('');
  const [lipLoading, setLipLoading] = useState(false);

  const [longVideoFile, setLongVideoFile] = useState(null);
  const [longAudioFile, setLongAudioFile] = useState(null);
  const [longVideoUrl, setLongVideoUrl] = useState('');
  const [longAudioUrl, setLongAudioUrl] = useState('');
  const [chunkSeconds, setChunkSeconds] = useState(60);
  const [totalSeconds, setTotalSeconds] = useState(180);
  const [chunks, setChunks] = useState([]);
  const [longStatus, setLongStatus] = useState('idle');
  const [longError, setLongError] = useState('');
  const [longRaw, setLongRaw] = useState(null);
  const [mergeTaskId, setMergeTaskId] = useState('');
  const [mergeResult, setMergeResult] = useState('');
  const [mergeStatus, setMergeStatus] = useState('idle');

  const [autoPoll, setAutoPoll] = useState(true);

  async function uploadToCloudinary(file, type) {
    const resourceType = type === 'image' ? 'image' : 'video';
    const form = new FormData();
    form.append('file', file);
    form.append('upload_preset', CLOUDINARY_PRESET);
    form.append('folder', type === 'audio' ? 'lipsync-audio' : type === 'video' ? 'motion-control-video' : 'motion-control-image');

    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`, { method: 'POST', body: form });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error?.message || `Upload ${type} ke Cloudinary gagal. Pastikan preset ${CLOUDINARY_PRESET} Unsigned.`);
    return data.secure_url;
  }

  const canMotion = useMemo(() => Boolean((imageFile || imageUrl.trim()) && (videoFile || videoUrl.trim()) && !motionLoading), [imageFile, imageUrl, videoFile, videoUrl, motionLoading]);
  const canLip = useMemo(() => Boolean((lipVideoFile || lipVideoUrl.trim()) && (lipAudioFile || lipAudioUrl.trim()) && !lipLoading), [lipVideoFile, lipVideoUrl, lipAudioFile, lipAudioUrl, lipLoading]);

  async function generateMotion() {
    setMotionLoading(true);
    setMotionError('');
    setMotionRaw(null);
    setMotionTaskId('');
    setMotionResult('');
    setMotionStatus('uploading');
    setMotionProgress('Menyiapkan media...');
    try {
      let finalImageUrl = imageUrl.trim();
      let finalVideoUrl = videoUrl.trim();
      if (!finalImageUrl && imageFile) { setMotionProgress('Upload image ke Cloudinary...'); finalImageUrl = await uploadToCloudinary(imageFile, 'image'); setImageUrl(finalImageUrl); }
      if (!finalVideoUrl && videoFile) { setMotionProgress('Upload motion video ke Cloudinary...'); finalVideoUrl = await uploadToCloudinary(videoFile, 'video'); setVideoUrl(finalVideoUrl); }

      setMotionStatus('creating');
      setMotionProgress('Membuat task motion control...');
      const endpoint = motionProvider === 'segmind' ? '/api/segmind/generate' : '/api/generate';
      const payload = motionProvider === 'segmind'
        ? { imageUrl: finalImageUrl, videoUrl: finalVideoUrl, prompt, orientation, keepOriginalSound: true }
        : { apiKey: apiKey.trim(), imageUrl: finalImageUrl, videoUrl: finalVideoUrl, model, prompt, orientation, cfgScale };

      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      setMotionRaw(data);
      if (!res.ok) throw new Error(data.error || 'Generate motion control gagal.');
      if (data.videoUrl || data.video_url) { setMotionResult(data.videoUrl || data.video_url); setMotionStatus('completed'); return; }
      const id = data.task_id || data.taskId || data.jobId || data.id;
      if (!id && motionProvider !== 'segmind') throw new Error('Task ID tidak ditemukan dari response API.');
      setMotionTaskId(id || 'segmind-direct');
      setMotionStatus('processing');
      setMotionProgress('Task dibuat. Menunggu hasil...');
    } catch (err) {
      setMotionError(err?.message || 'Terjadi error.');
      setMotionStatus('failed');
    } finally {
      setMotionLoading(false);
    }
  }

  async function checkMotion() {
    if (!motionTaskId || motionProvider === 'segmind') return;
    setMotionError('');
    try {
      const res = await fetch('/api/status', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ apiKey: apiKey.trim(), model, taskId: motionTaskId }) });
      const data = await res.json().catch(() => ({}));
      setMotionRaw(data);
      if (!res.ok) throw new Error(data.error || 'Gagal cek status.');
      const next = normalizeStatus(data?.normalized?.status || data?.status || data?.state);
      setMotionStatus(next);
      const video = data?.normalized?.videoUrl || data?.videoUrl || data?.video_url || data?.url || data?.resultVideo;
      if (video) { setMotionResult(video); setMotionStatus('completed'); }
    } catch (err) { setMotionError(err?.message || 'Status error.'); }
  }

  async function generateLip() {
    setLipLoading(true);
    setLipError('');
    setLipRaw(null);
    setLipTaskId('');
    setLipResult('');
    setLipStatus('uploading');
    setLipProgress('Menyiapkan video dan audio...');
    try {
      let finalVideoUrl = lipVideoUrl.trim();
      let finalAudioUrl = lipAudioUrl.trim();
      if (!finalVideoUrl && lipVideoFile) { setLipProgress('Upload face video ke Cloudinary...'); finalVideoUrl = await uploadToCloudinary(lipVideoFile, 'video'); setLipVideoUrl(finalVideoUrl); }
      if (!finalAudioUrl && lipAudioFile) { setLipProgress('Upload audio ke Cloudinary...'); finalAudioUrl = await uploadToCloudinary(lipAudioFile, 'audio'); setLipAudioUrl(finalAudioUrl); }

      setLipStatus('creating');
      setLipProgress('Membuat task Kling LipSync di Fal...');
      const res = await fetch('/api/lipsync/fal/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ videoUrl: finalVideoUrl, audioUrl: finalAudioUrl }) });
      const data = await res.json().catch(() => ({}));
      setLipRaw(data);
      if (!res.ok) throw new Error(data.error || 'Generate LipSync gagal.');
      setLipTaskId(data.taskId || data.requestId);
      setLipStatus('processing');
      setLipProgress('Task LipSync dibuat. Menunggu hasil...');
    } catch (err) { setLipError(err?.message || 'Terjadi error.'); setLipStatus('failed'); }
    finally { setLipLoading(false); }
  }

  async function checkLip() {
    if (!lipTaskId) return;
    setLipError('');
    try {
      const res = await fetch('/api/lipsync/fal/status', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ taskId: lipTaskId }) });
      const data = await res.json().catch(() => ({}));
      setLipRaw(data);
      if (!res.ok) throw new Error(data.error || 'Gagal cek status LipSync.');
      setLipStatus(normalizeStatus(data.status));
      if (data.videoUrl) { setLipResult(data.videoUrl); setLipStatus('completed'); }
    } catch (err) { setLipError(err?.message || 'Status LipSync error.'); }
  }

  async function prepareLongChunks() {
    setLongError('');
    setLongRaw(null);
    setChunks([]);
    setMergeResult('');
    setMergeTaskId('');
    setMergeStatus('idle');
    setLongStatus('uploading');
    try {
      let finalVideoUrl = longVideoUrl.trim();
      let finalAudioUrl = longAudioUrl.trim();
      if (!finalVideoUrl && longVideoFile) { finalVideoUrl = await uploadToCloudinary(longVideoFile, 'video'); setLongVideoUrl(finalVideoUrl); }
      if (!finalAudioUrl && longAudioFile) { finalAudioUrl = await uploadToCloudinary(longAudioFile, 'audio'); setLongAudioUrl(finalAudioUrl); }
      if (!finalVideoUrl) throw new Error('Face video wajib diisi. Gunakan video pendek 2-10 detik.');
      if (!finalAudioUrl) throw new Error('Audio panjang wajib diisi.');

      const count = Math.ceil(Number(totalSeconds) / Number(chunkSeconds));
      const nextChunks = Array.from({ length: count }).map((_, index) => {
        const start = index * Number(chunkSeconds);
        const duration = Math.min(Number(chunkSeconds), Number(totalSeconds) - start);
        return {
          index,
          start,
          duration,
          audioUrl: makeCloudinaryChunkUrl(finalAudioUrl, start, duration),
          taskId: '',
          status: 'ready',
          videoUrl: '',
          raw: null,
          error: '',
        };
      });
      setChunks(nextChunks);
      setLongStatus('ready');
      setLongRaw({ message: 'Chunk URLs dibuat dari Cloudinary transformation.', chunks: nextChunks });
    } catch (err) { setLongError(err?.message || 'Gagal membuat chunks.'); setLongStatus('failed'); }
  }

  async function generateLongChunk(index) {
    setLongError('');
    const chunk = chunks[index];
    if (!chunk) return;
    const videoReference = longVideoUrl.trim();
    setChunks((items) => items.map((item, i) => i === index ? { ...item, status: 'creating', error: '' } : item));
    try {
      const res = await fetch('/api/lipsync/fal/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ videoUrl: videoReference, audioUrl: chunk.audioUrl }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Generate chunk gagal.');
      setChunks((items) => items.map((item, i) => i === index ? { ...item, taskId: data.taskId || data.requestId, status: 'processing', raw: data } : item));
    } catch (err) {
      setChunks((items) => items.map((item, i) => i === index ? { ...item, status: 'failed', error: err?.message || 'Chunk gagal.' } : item));
    }
  }

  async function checkLongChunk(index) {
    const chunk = chunks[index];
    if (!chunk?.taskId) return;
    try {
      const res = await fetch('/api/lipsync/fal/status', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ taskId: chunk.taskId }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gagal cek chunk.');
      const status = normalizeStatus(data.status);
      setChunks((items) => items.map((item, i) => i === index ? { ...item, status, videoUrl: data.videoUrl || item.videoUrl, raw: data } : item));
    } catch (err) {
      setChunks((items) => items.map((item, i) => i === index ? { ...item, error: err?.message || 'Cek chunk gagal.' } : item));
    }
  }

  async function mergeChunks() {
    setLongError('');
    setMergeResult('');
    setMergeTaskId('');
    const urls = chunks.map((c) => c.videoUrl).filter(Boolean);
    if (urls.length < 2) { setLongError('Minimal 2 chunk video selesai diperlukan untuk stitch.'); return; }
    setMergeStatus('creating');
    try {
      const res = await fetch('/api/lipsync/merge/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ videoUrls: urls }) });
      const data = await res.json().catch(() => ({}));
      setLongRaw(data);
      if (!res.ok) throw new Error(data.error || 'Merge gagal.');
      setMergeTaskId(data.taskId || data.requestId);
      setMergeStatus('processing');
    } catch (err) { setLongError(err?.message || 'Merge error.'); setMergeStatus('failed'); }
  }

  async function checkMerge() {
    if (!mergeTaskId) return;
    try {
      const res = await fetch('/api/lipsync/merge/status', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ taskId: mergeTaskId }) });
      const data = await res.json().catch(() => ({}));
      setLongRaw(data);
      if (!res.ok) throw new Error(data.error || 'Cek merge gagal.');
      setMergeStatus(normalizeStatus(data.status));
      if (data.videoUrl) { setMergeResult(data.videoUrl); setMergeStatus('completed'); }
    } catch (err) { setLongError(err?.message || 'Cek merge error.'); }
  }

  useEffect(() => {
    if (!autoPoll) return;
    const timer = setInterval(() => {
      if (motionTaskId && !motionResult && !['failed', 'completed'].includes(motionStatus)) checkMotion();
      if (lipTaskId && !lipResult && !['failed', 'completed'].includes(lipStatus)) checkLip();
      chunks.forEach((chunk, index) => { if (chunk.taskId && !chunk.videoUrl && !['failed', 'completed'].includes(chunk.status)) checkLongChunk(index); });
      if (mergeTaskId && !mergeResult && !['failed', 'completed'].includes(mergeStatus)) checkMerge();
    }, 10000);
    return () => clearInterval(timer);
  }, [autoPoll, motionTaskId, motionResult, motionStatus, lipTaskId, lipResult, lipStatus, chunks, mergeTaskId, mergeResult, mergeStatus]);

  const progressIndex = mode === 'motion'
    ? (motionStatus === 'idle' ? 0 : motionStatus === 'uploading' ? 1 : motionStatus === 'creating' ? 2 : motionStatus === 'processing' ? 3 : motionStatus === 'completed' ? 4 : 0)
    : (lipStatus === 'idle' ? 0 : lipStatus === 'uploading' ? 1 : lipStatus === 'creating' ? 2 : lipStatus === 'processing' ? 3 : lipStatus === 'completed' ? 4 : 0);

  return (
    <>
      <PwaRegister />
      <main className="relative mx-auto min-h-screen w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
        <header className="mb-7 grid gap-5 lg:grid-cols-[1.3fr_.7fr] lg:items-stretch">
          <section className="glass overflow-hidden rounded-[32px] p-6 sm:p-8 lg:p-10">
            <div className="mb-6 flex flex-wrap gap-2">
              <span className="badge"><Sparkles size={14} /> Motion + LipSync</span>
              <span className="badge"><MonitorSmartphone size={14} /> Mobile + PWA</span>
              <span className="badge"><Cloud size={14} /> Cloudinary Upload</span>
            </div>
            <div className="max-w-3xl">
              <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
                Motion Control & <span className="bg-gradient-to-r from-yellow-200 via-orange-300 to-purple-300 bg-clip-text text-transparent">LipSync Studio</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-zinc-300 sm:text-lg">
                Satu app untuk motion-control pendek, lip sync pendek, dan workflow long lip sync sampai 3 menit dengan sistem split audio chunk + stitch hasil video.
              </p>
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={() => document.getElementById('generator')?.scrollIntoView()} className="btn-primary inline-flex items-center justify-center gap-2">Mulai Generate <ArrowRight size={18} /></button>
              <a href="#setup" className="btn-ghost inline-flex items-center justify-center gap-2 text-center">Setup API <ShieldCheck size={18} /></a>
            </div>
          </section>
          <aside className="card p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div><div className="label mb-1">Pipeline</div><h2 className="text-2xl font-black">Proses</h2></div>
              <div className="rounded-2xl bg-yellow-300/15 p-3 text-yellow-200"><Rocket size={25} /></div>
            </div>
            <div className="grid gap-3">
              <Step number="1" title="Upload" text="Media diupload langsung dari browser ke Cloudinary." active={progressIndex >= 1} />
              <Step number="2" title="Create Task" text="URL publik dikirim ke API provider." active={progressIndex >= 2} />
              <Step number="3" title="Polling" text="Aplikasi cek status otomatis setiap 10 detik." active={progressIndex >= 3} />
              <Step number="4" title="Result" text="Video hasil generate bisa dibuka/download." active={progressIndex >= 4} />
            </div>
          </aside>
        </header>

        <section id="generator" className="mb-6 card p-3 sm:p-4">
          <div className="grid gap-3 md:grid-cols-3">
            {[
              ['motion', 'Motion Control', 'Magnific/Kling atau Segmind', Clapperboard],
              ['lipsync', 'Lip Sync Pendek', 'Fal Kling LipSync audio-to-video', FileAudio],
              ['long', 'Long Lip Sync 3 Menit', 'Split audio chunk + stitch', Layers],
            ].map(([key, title, desc, Icon]) => (
              <button key={key} onClick={() => setMode(key)} className={cx('rounded-2xl border p-4 text-left transition', mode === key ? 'border-yellow-300/60 bg-yellow-300/12' : 'border-white/10 bg-white/[0.04] hover:bg-white/[0.07]')}>
                <div className="mb-2 flex items-center gap-3"><Icon className="text-yellow-200" size={20} /><b>{title}</b></div>
                <p className="small">{desc}</p>
              </button>
            ))}
          </div>
        </section>

        {mode === 'motion' && (
          <section className="grid gap-6 lg:grid-cols-[.95fr_1.05fr]">
            <div className="grid content-start gap-6">
              <div className="card p-5 sm:p-6">
                <div className="mb-5 flex items-center gap-3"><div className="rounded-2xl bg-white/10 p-3 text-yellow-200"><Clapperboard size={22} /></div><div><div className="label">Input Media</div><h2 className="text-2xl font-black">Reference Files</h2></div></div>
                <div className="grid gap-4">
                  <FileBox kind="image" title="Reference Image" hint="Gambar karakter / subject utama" accept="image/*" file={imageFile} onFile={setImageFile} maxMb={MAX_IMAGE_MB} />
                  <FileBox kind="video" title="Reference Motion Video" hint="Video motion / gerakan yang ingin ditiru" accept="video/mp4,video/webm,video/quicktime,video/*" file={videoFile} onFile={setVideoFile} maxMb={MAX_VIDEO_MB} />
                </div>
              </div>
              <div className="card p-5 sm:p-6"><div className="label mb-4">Atau pakai URL publik</div><div className="grid gap-4"><input className="input" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Image URL" /><input className="input" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="Video URL" /></div></div>
            </div>
            <div className="grid content-start gap-6">
              <div className="card p-5 sm:p-6">
                <div className="mb-5 flex items-center gap-3"><div className="rounded-2xl bg-white/10 p-3 text-yellow-200"><Wand2 size={22} /></div><div><div className="label">Generate Settings</div><h2 className="text-2xl font-black">Motion Control</h2></div></div>
                <div className="grid gap-5">
                  <div><label className="label mb-2">Provider</label><div className="grid gap-3 sm:grid-cols-2"><button onClick={() => setMotionProvider('magnific')} className={cx('rounded-2xl border p-4 text-left', motionProvider === 'magnific' ? 'border-yellow-300/60 bg-yellow-300/12' : 'border-white/10 bg-white/[0.04]')}><b>Magnific/Kling</b><p className="small mt-1">Route lama: /api/generate</p></button><button onClick={() => setMotionProvider('segmind')} className={cx('rounded-2xl border p-4 text-left', motionProvider === 'segmind' ? 'border-yellow-300/60 bg-yellow-300/12' : 'border-white/10 bg-white/[0.04]')}><b>Segmind Kling 2.6</b><p className="small mt-1">Route baru: /api/segmind/generate</p></button></div></div>
                  {motionProvider === 'magnific' && <div><label className="label mb-2">API Key optional</label><input className="input" value={apiKey} onChange={(e) => setApiKey(e.target.value)} type="password" placeholder="Kosongkan jika MAGNIFIC_API_KEY sudah di Vercel" /></div>}
                  {motionProvider === 'magnific' && <div><label className="label mb-2">Model</label><div className="grid gap-3 sm:grid-cols-2">{MOTION_MODELS.map((item) => <button key={item.value} onClick={() => setModel(item.value)} className={cx('rounded-2xl border p-4 text-left', model === item.value ? 'border-yellow-300/60 bg-yellow-300/12' : 'border-white/10 bg-white/[0.04]')}><div className="mb-2 flex items-center justify-between"><b>{item.label}</b><span className="rounded-full bg-white/10 px-2 py-1 text-[10px] font-black text-yellow-200">{item.tag}</span></div><p className="small">{item.value}</p></button>)}</div></div>}
                  <div><label className="label mb-2">Prompt Optional</label><textarea className="input min-h-[132px] resize-y" value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={2500} placeholder="cinematic camera motion, realistic face, smooth movement..." /></div>
                  <div className="grid gap-4 sm:grid-cols-2"><div><label className="label mb-2">Character Orientation</label><select className="input" value={orientation} onChange={(e) => setOrientation(e.target.value)}><option value="video">Video - ikuti video motion</option><option value="image">Image - ikuti image subject</option></select></div><div><label className="label mb-2">CFG Scale: {Number(cfgScale).toFixed(2)}</label><div className="rounded-2xl border border-white/10 bg-black/25 px-4 py-5"><input type="range" min="0" max="1" step="0.01" value={cfgScale} onChange={(e) => setCfgScale(e.target.value)} /></div></div></div>
                  <button className="btn-primary flex items-center justify-center gap-2" onClick={generateMotion} disabled={!canMotion}>{motionLoading ? <Loader2 className="animate-spin" size={19} /> : <Zap size={19} />} Generate Motion Video</button>
                </div>
              </div>
              <ResultPanel title="Motion Result" status={motionStatus} subtitle={motionProgress} taskId={motionTaskId} error={motionError} resultVideo={motionResult} raw={motionRaw} onCheck={checkMotion} autoPoll={autoPoll} setAutoPoll={setAutoPoll} />
            </div>
          </section>
        )}

        {mode === 'lipsync' && (
          <section className="grid gap-6 lg:grid-cols-[.95fr_1.05fr]">
            <div className="grid content-start gap-6">
              <div className="card p-5 sm:p-6"><div className="mb-5 flex items-center gap-3"><div className="rounded-2xl bg-white/10 p-3 text-yellow-200"><FileAudio size={22} /></div><div><div className="label">LipSync Input</div><h2 className="text-2xl font-black">Video + Audio</h2></div></div><div className="grid gap-4"><FileBox kind="video" title="Face Video" hint="Video wajah 2-10 detik, mp4/mov, 720p/1080p" accept="video/mp4,video/quicktime,video/*" file={lipVideoFile} onFile={setLipVideoFile} maxMb={100} /><FileBox kind="audio" title="Audio Voice" hint="Audio 2-60 detik, mp3/wav/m4a, disarankan <5MB" accept="audio/*" file={lipAudioFile} onFile={setLipAudioFile} maxMb={MAX_AUDIO_MB} /></div></div>
              <div className="card p-5 sm:p-6"><div className="label mb-4">Atau pakai URL publik</div><div className="grid gap-4"><input className="input" value={lipVideoUrl} onChange={(e) => setLipVideoUrl(e.target.value)} placeholder="Face Video URL" /><input className="input" value={lipAudioUrl} onChange={(e) => setLipAudioUrl(e.target.value)} placeholder="Audio URL" /></div><p className="small mt-4">Fal Kling LipSync menerima video_url dan audio_url publik.</p></div>
            </div>
            <div className="grid content-start gap-6">
              <div className="card p-5 sm:p-6"><div className="label mb-2">Provider</div><h2 className="text-2xl font-black">Fal Kling LipSync</h2><p className="mt-3 text-sm leading-7 text-zinc-300">Mode ini cocok untuk lip sync pendek. Untuk 3 menit, gunakan tab Long Lip Sync supaya audio dipotong menjadi chunk 60 detik.</p><button className="btn-primary mt-5 flex w-full items-center justify-center gap-2" onClick={generateLip} disabled={!canLip}>{lipLoading ? <Loader2 className="animate-spin" size={19} /> : <Zap size={19} />} Generate Lip Sync</button></div>
              <ResultPanel title="LipSync Result" status={lipStatus} subtitle={lipProgress} taskId={lipTaskId} error={lipError} resultVideo={lipResult} raw={lipRaw} onCheck={checkLip} autoPoll={autoPoll} setAutoPoll={setAutoPoll} />
            </div>
          </section>
        )}

        {mode === 'long' && (
          <section className="grid gap-6 lg:grid-cols-[.95fr_1.05fr]">
            <div className="grid content-start gap-6">
              <div className="card p-5 sm:p-6"><div className="mb-5 flex items-center gap-3"><div className="rounded-2xl bg-white/10 p-3 text-yellow-200"><Scissors size={22} /></div><div><div className="label">Long LipSync</div><h2 className="text-2xl font-black">Split Audio + Stitch</h2></div></div><div className="grid gap-4"><FileBox kind="video" title="Face Video Loop" hint="Video wajah pendek 2-10 detik untuk tiap chunk" accept="video/mp4,video/quicktime,video/*" file={longVideoFile} onFile={setLongVideoFile} maxMb={100} /><FileBox kind="audio" title="Long Audio" hint="Audio panjang, contoh 180 detik / 3 menit" accept="audio/*" file={longAudioFile} onFile={setLongAudioFile} maxMb={MAX_AUDIO_MB} /></div></div>
              <div className="card p-5 sm:p-6"><div className="label mb-4">URL publik / Pengaturan</div><div className="grid gap-4"><input className="input" value={longVideoUrl} onChange={(e) => setLongVideoUrl(e.target.value)} placeholder="Face Video URL" /><input className="input" value={longAudioUrl} onChange={(e) => setLongAudioUrl(e.target.value)} placeholder="Long Audio URL" /><div className="grid gap-4 sm:grid-cols-2"><div><label className="small mb-2 block">Total Audio Seconds</label><input className="input" type="number" value={totalSeconds} onChange={(e) => setTotalSeconds(e.target.value)} /></div><div><label className="small mb-2 block">Chunk Seconds</label><select className="input" value={chunkSeconds} onChange={(e) => setChunkSeconds(e.target.value)}><option value="30">30</option><option value="45">45</option><option value="60">60</option></select></div></div></div><button className="btn-primary mt-5 w-full" onClick={prepareLongChunks}>Prepare Chunks</button>{longError && <div className="mt-4 rounded-2xl border border-rose-400/25 bg-rose-500/10 p-4 text-sm text-rose-100">{longError}</div>}</div>
            </div>
            <div className="grid content-start gap-6">
              <div className="card p-5 sm:p-6"><div className="mb-4 flex items-center justify-between"><div><div className="label">Chunk Jobs</div><h2 className="text-2xl font-black">{chunks.length || 0} Chunks</h2></div><label className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-bold"><input type="checkbox" checked={autoPoll} onChange={(e) => setAutoPoll(e.target.checked)} /> Auto check</label></div><div className="grid gap-3">{chunks.length === 0 && <p className="small">Klik Prepare Chunks untuk membuat potongan audio dari URL Cloudinary.</p>}{chunks.map((chunk, index) => <div key={index} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><b>Chunk {index + 1}</b><p className="small">Start {chunk.start}s · Duration {chunk.duration}s · Status {chunk.status}</p></div><div className="flex flex-wrap gap-2"><button className="btn-ghost text-xs" onClick={() => generateLongChunk(index)}>Generate</button><button className="btn-ghost text-xs" onClick={() => checkLongChunk(index)}>Check</button></div></div>{chunk.taskId && <p className="small mt-2 break-all">Task: {chunk.taskId}</p>}{chunk.audioUrl && <p className="small mt-2 break-all">Audio: {chunk.audioUrl}</p>}{chunk.error && <div className="mt-3 rounded-xl bg-rose-500/10 p-3 text-xs text-rose-100">{chunk.error}</div>}{chunk.videoUrl && <video className="mt-3 aspect-video w-full rounded-xl bg-black" controls src={chunk.videoUrl} />}</div>)}</div></div>
              <div className="card p-5 sm:p-6"><div className="mb-4"><div className="label">Stitch</div><h2 className="text-2xl font-black">Gabungkan Chunk Video</h2><p className="small mt-2">Setelah minimal 2 chunk selesai, klik merge untuk menyatukan hasil menjadi satu video panjang.</p></div><button className="btn-primary w-full" onClick={mergeChunks}>Merge / Stitch Videos</button><ResultPanel title="Long LipSync Final" status={mergeStatus} subtitle="Fal FFmpeg merge-videos" taskId={mergeTaskId} error={longError} resultVideo={mergeResult} raw={longRaw} onCheck={checkMerge} autoPoll={autoPoll} setAutoPoll={setAutoPoll} /></div>
            </div>
          </section>
        )}

        <section id="setup" className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="card p-5 sm:p-6 lg:col-span-2">
            <div className="label mb-2">Vercel Environment</div>
            <h2 className="text-2xl font-black">Setup API</h2>
            <p className="mt-3 text-sm leading-7 text-zinc-300">Cloudinary tetap hardcoded memakai cloud name/preset kamu. API key rahasia harus di Vercel.</p>
            <pre className="prose-code mt-4 overflow-auto rounded-2xl border border-white/10 bg-black/65 p-4 text-xs leading-6 text-zinc-200">{`MAGNIFIC_API_KEY=sk-mag-xxxx
SEGMIND_API_KEY=SG_xxxxx
FAL_KEY=key_fal_ai_kamu

# Optional kalau masih mau eksperimen Apiframe:
APIFRAME_API_KEY=afk_xxxxx

# Cloudinary di app/page.js:
# cloudName = ${CLOUDINARY_CLOUD_NAME}
# preset = ${CLOUDINARY_PRESET}`}</pre>
          </div>
          <div className="card p-5 sm:p-6"><div className="label mb-2">Batas penting</div><ul className="space-y-3 text-sm leading-6 text-zinc-300"><li>• Fal Kling LipSync audio-to-video: video input 2-10 detik, audio 2-60 detik.</li><li>• Long 3 menit dibuat dengan beberapa chunk 60 detik.</li><li>• Stitch memakai Fal FFmpeg merge-videos.</li><li>• Jika merge-videos tidak aktif di akun Fal, hasil chunk tetap bisa di-download manual.</li></ul></div>
        </section>
      </main>
    </>
  );
}
