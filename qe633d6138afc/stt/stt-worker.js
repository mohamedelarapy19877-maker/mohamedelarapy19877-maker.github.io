// قلم القاضي — محرك الصوت العربي اللي بيشتغل على الجهاز نفسه من غير نت (Whisper).
// الصوت بيتحوّل لكلام هنا جوه الجهاز، ومفيش ولا حرف صوت بيطلع برّه. الموديل بيتنزّل مرة واحدة ويتحفظ في المتصفح.
import { pipeline, env } from './transformers.min.js';
env.allowLocalModels = false;
env.useBrowserCache = true;
env.backends.onnx.wasm.wasmPaths = new URL('./', import.meta.url).href;
let asr = null, loading = null;
const post = (o) => self.postMessage(o);
async function load(m) {
  if (asr) return asr;
  if (loading) return loading;
  const files = {};
  loading = pipeline('automatic-speech-recognition', m.model, {
    device: m.device, dtype: m.dtype,
    progress_callback: (p) => {
      if (p && p.file && p.total) { files[p.file] = { l: p.loaded || 0, t: p.total }; let l = 0, t = 0; for (const k in files) { l += files[k].l; t += files[k].t; } post({ type: 'progress', pct: t ? Math.floor(100 * l / t) : 0, mb: Math.round(t / 1048576) }); }
    },
  }).then((a) => { asr = a; return a; });
  try { await loading; } finally { loading = null; }
  return asr;
}
// جمل بيطلعها Whisper لوحده لما الصوت فاضي أو فيه دوشة — بنشيلها
const JUNK = /(اشتركوا? في القناة|ترجمة\s+نانسي|شكرا\s+(لكم\s+)?(على|علي)\s+المشاهدة|موسيقى|\[.*?\]|\(.*?\)|subscribe|thank you for watching)/i;
self.onmessage = async (e) => {
  const m = e.data || {};
  try {
    if (m.type === 'load') { await load(m); post({ type: 'ready' }); return; }
    if (m.type === 'run') {
      const a = await load(m);
      const t0 = performance.now();
      const out = await a(m.audio, { language: 'arabic', task: 'transcribe', chunk_length_s: 30, stride_length_s: 0, no_repeat_ngram_size: 3 });
      let text = String((out && out.text) || '').replace(/\s+/g, ' ').trim();
      if (JUNK.test(text) || !/[ء-ي0-9]/.test(text)) text = '';
      post({ type: 'text', id: m.id, text, ms: Math.round(performance.now() - t0) });
    }
  } catch (err) { post({ type: 'error', id: m.id, msg: String((err && err.message) || err).slice(0, 200) }); }
};
