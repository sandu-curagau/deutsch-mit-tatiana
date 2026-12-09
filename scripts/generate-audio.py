"""Generate original de-DE MP3 clips with local Piper models and FFmpeg."""
import argparse
import concurrent.futures
import json
import os
import subprocess
import threading
import unicodedata
from pathlib import Path

import onnxruntime as ort
from piper_tts import PiperVoice


def normalise_legacy_phonemes(voice):
    if "\u0327" in voice.config.phoneme_id_map:
        return
    phonemize = voice.phonemize

    def composed(text):
        return [list(unicodedata.normalize("NFC", "".join(sentence))) for sentence in phonemize(text)]

    voice.phonemize = composed

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("plan", type=Path)
parser.add_argument("output", type=Path)
parser.add_argument("--anna", type=Path, required=True)
parser.add_argument("--gast", type=Path, required=True)
parser.add_argument("--ffmpeg", required=True)
parser.add_argument("--jobs", type=int, default=3)
parser.add_argument("--refresh-voice", choices=["anna", "gast"])
args = parser.parse_args()
voices = {"anna": args.anna, "gast": args.gast}
args.output.mkdir(parents=True, exist_ok=True)
clips = json.loads(args.plan.read_text(encoding="utf-8"))
thread_local = threading.local()


def voice_for(name):
    models = getattr(thread_local, "models", {})
    if name not in models:
        model = voices[name]
        options = ort.SessionOptions()
        options.intra_op_num_threads = 1
        options.inter_op_num_threads = 1
        # Use the model's packaged Piper config and replace the parallel inference session.
        voice = PiperVoice.load(model)
        voice.session = ort.InferenceSession(str(model), sess_options=options, providers=["CPUExecutionProvider"])
        normalise_legacy_phonemes(voice)
        models[name] = voice
        thread_local.models = models
    return models[name]


def generate(clip):
    key = clip["key"]
    path = args.output / f"{key}.mp3"
    if path.exists() and path.stat().st_size > 256 and clip["voice"] != args.refresh_voice:
        return key
    voice = voice_for(clip["voice"])
    chunks = list(voice.synthesize(clip["spoken"]))
    if not chunks or not any(chunk.audio_int16_bytes for chunk in chunks):
        raise ValueError(f"No speech generated for {clip['text']!r}")
    sample_rate = chunks[0].sample_rate
    audio = b"".join(chunk.audio_int16_bytes for chunk in chunks)
    encoded = subprocess.run(
        [args.ffmpeg, "-hide_banner", "-loglevel", "error", "-f", "s16le", "-ar",
         str(sample_rate), "-ac", "1", "-i", "pipe:0", "-codec:a", "libmp3lame",
         "-b:a", "40k", "-f", "mp3", "pipe:1"],
        input=audio, capture_output=True, check=True,
        creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
    )
    pending = path.with_suffix(".tmp")
    pending.write_bytes(encoded.stdout)
    os.replace(pending, path)
    return key


keys = []
errors = []
with concurrent.futures.ThreadPoolExecutor(max_workers=args.jobs) as executor:
    futures = {executor.submit(generate, clip): clip for clip in clips}
    for task in concurrent.futures.as_completed(futures):
        try:
            keys.append(task.result())
        except Exception as error:
            errors.append((futures[task]["text"], str(error)))
        if (len(keys) + len(errors)) % 100 == 0:
            print(f"{len(keys)} / {len(clips)} clips", flush=True)

index = args.output / "index.json"
index.write_text(json.dumps(sorted(keys)), encoding="utf-8")
if errors:
    print(errors[:20], flush=True)
    raise SystemExit(f"{len(errors)} clips failed")
print(f"{len(keys)} MP3 clips in {args.output}", flush=True)
