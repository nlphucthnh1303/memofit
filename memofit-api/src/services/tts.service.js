const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");

const DEFAULT_VOICE = process.env.EDGE_TTS_VOICE || "en-US-JennyNeural";
const TTS_UPLOAD_DIR = path.join(__dirname, "../../uploads/tts");
const inFlightSyntheses = new Map();

function resolveEdgeTtsBinary() {
  const candidates = [
    process.env.EDGE_TTS_BIN,
    "/home/thnh/.local/bin/edge-tts",
    "/usr/local/bin/edge-tts",
    "/usr/bin/edge-tts"
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return "edge-tts";
}

function buildAudioFilename(text, voice) {
  const hash = crypto
    .createHash("sha1")
    .update(`${voice}:${text}`)
    .digest("hex");
  return `${hash}.mp3`;
}

function runEdgeTts(binary, voice, text, tmpPath) {
  return new Promise((resolve, reject) => {
    execFile(
      binary,
      ["--voice", voice, "--text", text, "--write-media", tmpPath],
      { timeout: 25000 },
      (error, stdout, stderr) => {
        if (error) {
          const message = (stderr && stderr.trim()) || error.message || "Edge TTS execution failed";
          reject(new Error(message));
          return;
        }
        resolve(stdout);
      }
    );
  });
}

async function synthesizeText(rawText, options = {}) {
  const cleanText = String(rawText || "").replace(/\s+/g, " ").trim();
  if (!cleanText) {
    throw new Error("Text for speech synthesis must not be empty");
  }

  const voice = options.voice || DEFAULT_VOICE;
  fs.mkdirSync(TTS_UPLOAD_DIR, { recursive: true });

  const fileName = buildAudioFilename(cleanText, voice);
  const outPath = path.join(TTS_UPLOAD_DIR, fileName);
  const url = `/uploads/tts/${fileName}`;

  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 0) {
    return { url, voice, cached: true };
  }

  const key = `${voice}:${fileName}`;
  if (inFlightSyntheses.has(key)) {
    await inFlightSyntheses.get(key);
    return { url, voice, cached: true };
  }

  const promise = (async () => {
    const tmpPath = path.join(
      TTS_UPLOAD_DIR,
      `${fileName}.${process.pid}.${Date.now()}.tmp.mp3`
    );
    const binary = resolveEdgeTtsBinary();
    try {
      await runEdgeTts(binary, voice, cleanText, tmpPath);
      if (!fs.existsSync(tmpPath) || fs.statSync(tmpPath).size === 0) {
        throw new Error("Generated audio file is empty");
      }
      fs.renameSync(tmpPath, outPath);
    } catch (error) {
      if (fs.existsSync(tmpPath)) {
        try {
          fs.unlinkSync(tmpPath);
        } catch (_unlinkErr) {
        }
      }
      throw error;
    } finally {
      inFlightSyntheses.delete(key);
    }
  })();

  inFlightSyntheses.set(key, promise);
  await promise;

  return { url, voice, cached: false };
}

module.exports = {
  DEFAULT_VOICE,
  TTS_UPLOAD_DIR,
  synthesizeText
};
