from __future__ import annotations

import asyncio
import importlib.util
import json
import os
import sys
import wave


def write_wav_float32(out_path: str, samples, sample_rate: int):
    import numpy as np

    arr = np.asarray(samples, dtype=np.float32)
    if arr.ndim > 1:
        # Collapse batch/channel dimensions cleanly to mono
        arr = np.squeeze(arr)
        if arr.ndim > 1:
            arr = arr.mean(axis=0 if arr.shape[0] <= 4 else -1)
    arr = np.clip(arr, -1.0, 1.0)
    pcm = (arr * 32767.0).astype(np.int16)
    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(int(sample_rate))
        wf.writeframes(pcm.tobytes())


def has_module(name: str) -> bool:
    try:
        return importlib.util.find_spec(name) is not None
    except Exception:
        return False


def detect_check_info(probe_torch: bool = True) -> dict:
    module_names = (
        "kokoro_onnx",
        "piper",
        "edge_tts",
        "torch",
        "transformers",
        "huggingface_hub",
        "soundfile",
        "onnxruntime",
        "scipy",
        "accelerate",
        "numpy",
        "parler_tts",
        "chatterbox",
        "f5_tts",
        "kittentts",
        "qwen_tts",
    )
    mods = {m: has_module(m) for m in module_names}
    # Normalize alias for KittenTTS if installed under kitten_tts
    if not mods["kittentts"] and has_module("kitten_tts"):
        mods["kittentts"] = True

    cuda_available = False
    rocm_available = False
    hip_version = None
    xpu_available = False
    cuda_device_name = None
    cuda_vram_gb = None
    mps_available = False
    torch_version = None

    if probe_torch and mods["torch"]:
        try:
            import torch

            torch_version = getattr(torch, "__version__", None)
            hip_version = getattr(getattr(torch, "version", None), "hip", None)
            if torch.cuda.is_available():
                cuda_available = True
                rocm_available = bool(hip_version)
                try:
                    cuda_device_name = torch.cuda.get_device_name(0)
                    props = torch.cuda.get_device_properties(0)
                    cuda_vram_gb = round(props.total_memory / (1024**3), 2)
                except Exception:
                    pass
            try:
                xpu_backend = getattr(torch, "xpu", None)
                if xpu_backend is not None and xpu_backend.is_available():
                    xpu_available = True
                    if not cuda_device_name:
                        try:
                            cuda_device_name = xpu_backend.get_device_name(0)
                            props = xpu_backend.get_device_properties(0)
                            cuda_vram_gb = round(props.total_memory / (1024**3), 2)
                        except Exception:
                            pass
            except Exception:
                pass
            try:
                mps_backend = getattr(torch.backends, "mps", None)
                if mps_backend is not None and mps_backend.is_available():
                    mps_available = True
            except Exception:
                pass
        except Exception:
            pass

    return {
        "ok": True,
        "pythonVersion": f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}",
        "torchVersion": torch_version,
        "cudaAvailable": cuda_available,
        "rocmAvailable": rocm_available,
        "hipVersion": hip_version,
        "xpuAvailable": xpu_available,
        "cudaDeviceName": cuda_device_name,
        "cudaVramGb": cuda_vram_gb,
        "mpsAvailable": mps_available,
        "modules": mods,
    }


def synth_kokoro(text: str, voice: str, speed: float, lang: str, model_dir: str, out_path: str):
    if sys.platform == "win32":
        espeak_dir = r"C:\Program Files\eSpeak NG"
        if os.path.isdir(espeak_dir) and espeak_dir.lower() not in os.environ.get("PATH", "").lower():
            os.environ["PATH"] = espeak_dir + os.pathsep + os.environ.get("PATH", "")

    try:
        from kokoro_onnx import Kokoro
    except ImportError:
        print(
            json.dumps(
                {
                    "error": "El paquete Python 'kokoro-onnx' no está instalado. Instálalo con: pip install kokoro-onnx soundfile"
                },
                ensure_ascii=False,
            )
        )
        sys.exit(1)

    model_path = os.path.join(model_dir, "kokoro-v1.0.onnx")
    voices_path = os.path.join(model_dir, "voices-v1.0.bin")
    if not (os.path.exists(model_path) and os.path.exists(voices_path)):
        print(
            json.dumps(
                {
                    "error": "Modelo Kokoro-82M ONNX no descargado aún. Pulsa 'Descargar modelo' en el panel TTS."
                },
                ensure_ascii=False,
            )
        )
        sys.exit(1)

    kokoro = Kokoro(model_path, voices_path)
    lang_map = {
        "es": "es",
        "en": "en-us",
        "en-us": "en-us",
        "en-gb": "en-gb",
        "fr": "fr-fr",
        "it": "it",
        "pt": "pt-br",
        "ja": "ja",
        "zh": "cmn",
    }
    effective_lang = lang_map.get((lang or "es").lower(), "es")
    samples, sr = kokoro.create(text, voice=voice or "ef_dora", speed=float(speed or 1.0), lang=effective_lang)
    write_wav_float32(out_path, samples, sr)
    print(json.dumps({"ok": True, "sampleRate": int(sr), "outPath": out_path}))


def normalize_piper_config_file(model_onnx: str) -> str | None:
    """
    Some upstream HuggingFace Piper `.onnx.json` configs (e.g. `es_MX-ald-medium`)
    contain Python 3.11+ enum repr strings like `"PhonemeType.ESPEAK"` instead of `"espeak"`.
    Normalize them before calling `PiperVoice.load()` so `piper-tts >= 1.3` never throws ValueError.
    """
    cfg_path = f"{model_onnx}.json"
    if not os.path.exists(cfg_path):
        return None
    try:
        with open(cfg_path, "r", encoding="utf-8") as f:
            data = json.load(f)
    except Exception:
        return None

    if not isinstance(data, dict):
        return None

    raw_pt = data.get("phoneme_type")
    if isinstance(raw_pt, str) and raw_pt.lower().startswith("phonemetype."):
        normalized = raw_pt.split(".", 1)[1].strip().lower()
        if normalized in ("espeak", "text"):
            data["phoneme_type"] = normalized
            try:
                with open(cfg_path, "w", encoding="utf-8") as f:
                    json.dump(data, f, ensure_ascii=False, indent=2)
                return cfg_path
            except Exception:
                import tempfile

                tmp = tempfile.NamedTemporaryFile(mode="w", suffix=".json", encoding="utf-8", delete=False)
                json.dump(data, tmp, ensure_ascii=False, indent=2)
                tmp.close()
                return tmp.name
    return cfg_path


def synth_piper(text: str, model_onnx: str, speed: float, out_path: str):
    if not os.path.exists(model_onnx):
        print(
            json.dumps(
                {"error": f"Archivo de voz Piper no encontrado: {model_onnx}"},
                ensure_ascii=False,
            )
        )
        sys.exit(1)

    try:
        from piper.voice import PiperVoice
    except ImportError:
        print(
            json.dumps(
                {
                    "error": "El paquete Python 'piper-tts' no está instalado. Instálalo con: pip install piper-tts"
                },
                ensure_ascii=False,
            )
        )
        sys.exit(1)

    orig_cfg = f"{model_onnx}.json"
    resolved_cfg = normalize_piper_config_file(model_onnx)
    temp_cfg = resolved_cfg if resolved_cfg and resolved_cfg != orig_cfg else None
    try:
        voice = PiperVoice.load(model_onnx, config_path=resolved_cfg) if resolved_cfg else PiperVoice.load(model_onnx)
        length_scale = 1.0 / max(0.4, min(2.2, float(speed or 1.0)))
        with wave.open(out_path, "wb") as wf:
            if hasattr(voice, "synthesize_wav"):
                from piper.config import SynthesisConfig

                cfg = SynthesisConfig(length_scale=length_scale)
                voice.synthesize_wav(text, wf, syn_config=cfg)
            else:
                voice.synthesize(text, wf, length_scale=length_scale)
    finally:
        if temp_cfg and os.path.exists(temp_cfg):
            try:
                os.remove(temp_cfg)
            except Exception:
                pass
    print(json.dumps({"ok": True, "outPath": out_path}))


def synth_edge_tts(text: str, voice: str, speed: float, pitch_hz: int, out_path: str):
    try:
        import edge_tts
    except ImportError:
        print(
            json.dumps(
                {
                    "error": "El paquete Python 'edge-tts' no está instalado. Instálalo en 1 clic desde el Hub TTS o con: pip install edge-tts"
                },
                ensure_ascii=False,
            )
        )
        sys.exit(1)

    rate_pct = int(round((float(speed or 1.0) - 1.0) * 100))
    rate_pct = max(-50, min(100, rate_pct))
    rate_str = f"{rate_pct:+d}%"
    pitch_clamped = max(-50, min(50, int(pitch_hz or 0)))
    pitch_str = f"{pitch_clamped:+d}Hz"

    async def _run():
        communicate = edge_tts.Communicate(
            text=text,
            voice=voice or "es-MX-DaliaNeural",
            rate=rate_str,
            pitch=pitch_str,
        )
        await communicate.save(out_path)

    asyncio.run(_run())
    print(json.dumps({"ok": True, "outPath": out_path}))


def list_edge_tts_voices():
    try:
        import edge_tts
    except ImportError:
        print(json.dumps({"ok": False, "voices": [], "error": "edge-tts no instalado"}))
        return

    async def _list():
        voices = await edge_tts.list_voices()
        out = []
        for v in voices:
            out.append(
                {
                    "id": v.get("ShortName") or v.get("Name") or "",
                    "name": v.get("FriendlyName") or v.get("ShortName") or "",
                    "language": v.get("Locale") or "multi",
                    "gender": v.get("Gender") or "Neutral",
                }
            )
        return out

    voices = asyncio.run(_list())
    print(json.dumps({"ok": True, "voices": voices}, ensure_ascii=False))


def _resolve_torch_device():
    try:
        import torch

        if torch.cuda.is_available():
            return "cuda", 0
        mps = getattr(torch.backends, "mps", None)
        if mps is not None and mps.is_available():
            return "mps", "mps"
    except Exception:
        pass
    return "cpu", -1


def _disable_incompatible_hf_kernels():
    """
    Workaround for transformers 5.x + kernels >= 0.19 incompatibility where
    `transformers.integrations.hub_kernels` instantiates `LayerRepository(...)`
    without `revision`/`version` and raises:
    `ValueError: Either a revision or a version must be specified.`
    """
    os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")
    if "kernels" not in sys.modules:
        sys.modules["kernels"] = None


def _ensure_chatterbox_watermarker():
    """
    On Python 3.13/3.14 Windows builds, `resemble-perth` may set
    `perth.PerthImplicitWatermarker = None` when native watermarker weights/deps
    aren't loaded, causing Chatterbox.__init__ to raise `TypeError: 'NoneType' object is not callable`.
    Fall back cleanly to `perth.DummyWatermarker` (or a passthrough stub).
    """
    try:
        import perth

        if getattr(perth, "PerthImplicitWatermarker", None) is None:
            dummy = getattr(perth, "DummyWatermarker", None)
            if dummy is not None:
                perth.PerthImplicitWatermarker = dummy
            else:
                class _PassthroughWatermarker:
                    def apply_watermark(self, wav, sample_rate=24000):
                        return wav

                perth.PerthImplicitWatermarker = _PassthroughWatermarker
    except Exception:
        pass


def _load_state_dict_flex(ckpt_dir, base_name: str, map_location):
    import torch
    from safetensors.torch import load_file as load_safetensors

    st_path = ckpt_dir / f"{base_name}.safetensors"
    pt_path = ckpt_dir / f"{base_name}.pt"
    if st_path.exists():
        return load_safetensors(str(st_path))
    if pt_path.exists():
        return torch.load(str(pt_path), map_location=map_location, weights_only=True)
    raise FileNotFoundError(f"No se encontró ni '{st_path.name}' ni '{pt_path.name}' en {ckpt_dir}")


def synth_huggingface(req: dict):
    _disable_incompatible_hf_kernels()
    text = (req.get("text") or "").strip()
    out_path = req.get("outPath") or ""
    model_dir = (req.get("modelDir") or "").strip()
    repo_id = (req.get("repoId") or "").strip()
    runtime = (req.get("runtime") or "auto").strip().lower()
    voice = (req.get("voice") or "").strip()
    language = (req.get("language") or "es").strip()
    speed = float(req.get("speed") or 1.0)
    style_prompt = (req.get("stylePrompt") or "").strip()

    model_source = model_dir if (model_dir and os.path.isdir(model_dir)) else repo_id
    if not model_source:
        print(json.dumps({"error": "No se especificó el modelo de Hugging Face (modelDir o repoId)."}, ensure_ascii=False))
        sys.exit(1)

    local_only = bool(model_dir and os.path.isdir(model_dir))

    # 1. Kokoro ONNX inside local dir
    if runtime == "kokoro_onnx" or (
        local_only
        and os.path.exists(os.path.join(model_dir, "kokoro-v1.0.onnx"))
        and os.path.exists(os.path.join(model_dir, "voices-v1.0.bin"))
    ):
        synth_kokoro(text, voice or "ef_dora", speed, language, model_dir, out_path)
        return

    # 2. Piper ONNX inside local dir
    if runtime == "piper_onnx" or (local_only and any(f.endswith(".onnx") and os.path.exists(os.path.join(model_dir, f + ".json")) for f in os.listdir(model_dir))):
        onnx_files = [f for f in os.listdir(model_dir) if f.endswith(".onnx")]
        if onnx_files:
            synth_piper(text, os.path.join(model_dir, onnx_files[0]), speed, out_path)
            return

    # 3. KittenTTS ONNX runtime
    if runtime == "kitten_tts" or "kitten-tts" in repo_id.lower():
        try:
            from kittentts import KittenTTS

            k_model = KittenTTS(model_source)
            audio = k_model.generate(text, voice=voice or "expr-voice-2-f", speed=speed)
            write_wav_float32(out_path, audio, 24000)
            print(json.dumps({"ok": True, "sampleRate": 24000, "outPath": out_path}))
            return
        except ImportError:
            print(
                json.dumps(
                    {
                        "error": "Falta el runtime de KittenTTS. Instálalo con: pip install https://github.com/KittenML/KittenTTS/releases/download/0.8/kittentts-0.8.0-py3-none-any.whl o pip install kittentts"
                    },
                    ensure_ascii=False,
                )
            )
            sys.exit(1)

    # 4. Chatterbox TTS (Multilingual v2 local checkpoint or standard English)
    if runtime == "chatterbox" or "chatterbox" in repo_id.lower():
        try:
            from pathlib import Path
            import torch
            from safetensors.torch import load_file as load_safetensors

            _ensure_chatterbox_watermarker()
            dev_str, _ = _resolve_torch_device()
            map_location = torch.device("cpu") if dev_str in ("cpu", "mps") else None
            has_mtl = local_only and os.path.exists(os.path.join(model_dir, "t3_mtl23ls_v2.safetensors"))
            if has_mtl:
                from chatterbox.mtl_tts import (
                    ChatterboxMultilingualTTS,
                    Conditionals,
                    MTLTokenizer,
                    S3Gen,
                    SUPPORTED_LANGUAGES,
                    T3,
                    T3Config,
                    VoiceEncoder,
                )

                ckpt_dir = Path(model_dir)
                ve = VoiceEncoder()
                ve.load_state_dict(_load_state_dict_flex(ckpt_dir, "ve", map_location))
                ve.to(dev_str).eval()

                t3 = T3(T3Config.multilingual())
                t3_state = load_safetensors(str(ckpt_dir / "t3_mtl23ls_v2.safetensors"))
                if "model" in t3_state:
                    t3_state = t3_state["model"][0]
                t3.load_state_dict(t3_state)
                t3.to(dev_str).eval()

                s3gen = S3Gen()
                s3gen.load_state_dict(_load_state_dict_flex(ckpt_dir, "s3gen", map_location), strict=False)
                s3gen.to(dev_str).eval()

                tokenizer = MTLTokenizer(str(ckpt_dir / "grapheme_mtl_merged_expanded_v1.json"))
                conds = None
                builtin_voice = ckpt_dir / "conds.pt"
                if builtin_voice.exists():
                    conds = Conditionals.load(builtin_voice, map_location=map_location).to(dev_str)

                model = ChatterboxMultilingualTTS(t3, s3gen, ve, tokenizer, dev_str, conds=conds)
                lang_code = (language or "es").lower().split("-")[0][:2]
                if lang_code not in SUPPORTED_LANGUAGES:
                    lang_code = "es" if "es" in SUPPORTED_LANGUAGES else "en"
                wav = model.generate(text, language_id=lang_code)
            else:
                from chatterbox.tts import ChatterboxTTS

                if local_only and os.path.exists(os.path.join(model_dir, "t3_cfg.safetensors")):
                    model = ChatterboxTTS.from_local(model_dir, device=dev_str)
                else:
                    model = ChatterboxTTS.from_pretrained(device=dev_str)
                wav = model.generate(text)
            arr = wav.squeeze().detach().cpu().numpy() if hasattr(wav, "detach") else wav
            sr = getattr(model, "sr", 24000)
            write_wav_float32(out_path, arr, int(sr))
            print(json.dumps({"ok": True, "sampleRate": int(sr), "outPath": out_path}))
            return
        except ImportError:
            print(
                json.dumps(
                    {"error": "El paquete Python 'chatterbox-tts' no está instalado. Instálalo con: pip install chatterbox-tts"},
                    ensure_ascii=False,
                )
            )
            sys.exit(1)

    # 5. Parler-TTS (prompt-guided style)
    if runtime == "parler_tts" or "parler-tts" in repo_id.lower():
        try:
            import torch
            from parler_tts import ParlerTTSForConditionalGeneration
            from transformers import AutoTokenizer

            dev_str, _ = _resolve_torch_device()
            model = ParlerTTSForConditionalGeneration.from_pretrained(
                model_source, local_files_only=local_only
            ).to(dev_str)
            tokenizer = AutoTokenizer.from_pretrained(model_source, local_files_only=local_only)
            desc_tokenizer = AutoTokenizer.from_pretrained(
                getattr(model.config, "text_encoder", None) and getattr(model.config.text_encoder, "_name_or_path", None)
                or model_source,
                local_files_only=False,
            )
            desc = style_prompt or (
                f"{voice} speaks clearly in {language} with natural studio quality and warm narration."
                if voice
                else f"A clear, expressive narrator speaks in {language} with studio recording quality."
            )
            input_ids = desc_tokenizer(desc, return_tensors="pt").input_ids.to(dev_str)
            prompt_input_ids = tokenizer(text, return_tensors="pt").input_ids.to(dev_str)
            with torch.no_grad():
                generation = model.generate(input_ids=input_ids, prompt_input_ids=prompt_input_ids)
            audio_arr = generation.cpu().numpy().squeeze()
            sr = int(getattr(model.config, "sampling_rate", 44100))
            write_wav_float32(out_path, audio_arr, sr)
            print(json.dumps({"ok": True, "sampleRate": sr, "outPath": out_path}))
            return
        except ImportError:
            print(
                json.dumps(
                    {
                        "error": "Falta el paquete 'parler-tts'. Instálalo con: pip install git+https://github.com/huggingface/parler-tts.git"
                    },
                    ensure_ascii=False,
                )
            )
            sys.exit(1)

    # 6. Qwen3-TTS (dedicated qwen-tts package when installed)
    if runtime == "qwen3_tts" or "qwen3-tts" in repo_id.lower():
        if has_module("qwen_tts"):
            import torch
            from qwen_tts import Qwen3TTSModel

            dev_str, _ = _resolve_torch_device()
            if dev_str == "cuda":
                bf16_ok = False
                try:
                    bf16_ok = bool(getattr(torch.cuda, "is_bf16_supported", lambda: False)())
                except Exception:
                    bf16_ok = False
                dtype = torch.bfloat16 if bf16_ok else torch.float16
            else:
                dtype = torch.float32
            model = Qwen3TTSModel.from_pretrained(model_source, device_map=dev_str, dtype=dtype)
            lang_names = {
                "es": "Spanish",
                "en": "English",
                "pt": "Portuguese",
                "fr": "French",
                "ja": "Japanese",
                "zh": "Chinese",
                "ko": "Korean",
                "de": "German",
                "it": "Italian",
            }
            q_lang = lang_names.get(language.lower()[:2], "Auto")
            wavs, sr = model.generate_custom_voice(
                text=text,
                language=q_lang,
                speaker=voice or "Vivian",
                instruct=style_prompt or "",
            )
            write_wav_float32(out_path, wavs[0], int(sr))
            print(json.dumps({"ok": True, "sampleRate": int(sr), "outPath": out_path}))
            return

    # 7. Generic Hugging Face Transformers TTS pipeline (MMS-TTS, Bark, SpeechT5, Dia, CSM, VITS, etc.)
    if local_only and not os.path.exists(os.path.join(model_dir, "config.json")):
        entries = os.listdir(model_dir) if os.path.isdir(model_dir) else []
        is_gguf_pack = "gguf" in repo_id.lower() or any("gguf" in e.lower() for e in entries)
        if is_gguf_pack:
            err_msg = (
                f"El repositorio '{repo_id or os.path.basename(model_dir)}' es un paquete GGUF para motores C++ externos (como audio.cpp) "
                "y no contiene un modelo Hugging Face Transformers (falta 'config.json' en la raíz). "
                "Desinstálalo e instala un modelo compatible del Hub como 'hexgrad/Kokoro-82M', 'facebook/mms-tts-spa', "
                "'Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice' o 'suno/bark-small'."
            )
        else:
            err_msg = (
                f"La carpeta local del modelo '{repo_id or os.path.basename(model_dir)}' no contiene 'config.json' en la raíz. "
                "Este repositorio no es un modelo Hugging Face Transformers TTS estándar ejecutable directamente."
            )
        print(json.dumps({"error": err_msg}, ensure_ascii=False))
        sys.exit(1)

    if local_only:
        # Enforce offline loading safely without duplicating `local_files_only` inside `pipeline(..., model_kwargs=...)`
        # (transformers >= 4.46 / 5.x passes `local_files_only` in hub_kwargs to AutoConfig.from_pretrained).
        os.environ["HF_HUB_OFFLINE"] = "1"
        os.environ["TRANSFORMERS_OFFLINE"] = "1"

    try:
        import numpy as np
        import torch
        from transformers import pipeline
    except ImportError:
        print(
            json.dumps(
                {
                    "error": "Faltan paquetes de Hugging Face Transformers ('torch' y 'transformers'). Instálalos desde el Hub TTS o con: pip install torch transformers huggingface-hub soundfile scipy"
                },
                ensure_ascii=False,
            )
        )
        sys.exit(1)

    dev_str, pipe_device = _resolve_torch_device()
    token = os.environ.get("HF_TOKEN") or None

    # Special handling for Microsoft SpeechT5 which needs a 512-dim speaker embedding
    if "speecht5" in model_source.lower():
        from transformers import SpeechT5ForTextToSpeech, SpeechT5HifiGan, SpeechT5Processor

        processor = SpeechT5Processor.from_pretrained(model_source, local_files_only=local_only, token=token)
        model = SpeechT5ForTextToSpeech.from_pretrained(model_source, local_files_only=local_only, token=token).to(dev_str)
        vocoder = SpeechT5HifiGan.from_pretrained("microsoft/speecht5_hifigan", token=token).to(dev_str)
        inputs = processor(text=text, return_tensors="pt").to(dev_str)
        # Deterministic synthetic speaker vector if no dataset speaker is loaded
        rng = np.random.default_rng(abs(hash(voice or "default")) % (2**32))
        spk = torch.tensor(rng.normal(0.0, 0.08, size=(1, 512)), dtype=torch.float32, device=dev_str)
        with torch.no_grad():
            speech = model.generate_speech(inputs["input_ids"], spk, vocoder=vocoder)
        write_wav_float32(out_path, speech.cpu().numpy(), 16000)
        print(json.dumps({"ok": True, "sampleRate": 16000, "outPath": out_path}))
        return

    pipe_kwargs = {
        "model": model_source,
        "device": pipe_device,
    }
    if token and not local_only:
        pipe_kwargs["token"] = token

    tts_pipe = pipeline("text-to-speech", **pipe_kwargs)
    result = tts_pipe(text)
    if isinstance(result, list) and len(result) > 0:
        result = result[0]
    audio = result.get("audio")
    sr = int(result.get("sampling_rate") or 24000)
    if audio is None:
        print(json.dumps({"error": "El modelo de Hugging Face no devolvió audio."}, ensure_ascii=False))
        sys.exit(1)
    write_wav_float32(out_path, audio, sr)
    print(json.dumps({"ok": True, "sampleRate": sr, "outPath": out_path}))


def main():
    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(encoding="utf-8")
        except Exception:
            pass
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Missing payload JSON path"}))
        sys.exit(2)

    with open(sys.argv[1], "r", encoding="utf-8-sig") as f:
        req = json.load(f)

    engine = req.get("engine")
    if engine == "check":
        probe_torch = bool(req.get("probeTorch", True))
        print(json.dumps(detect_check_info(probe_torch=probe_torch), ensure_ascii=False))
        return

    if engine == "edge_tts_voices":
        list_edge_tts_voices()
        return

    text = (req.get("text") or "").strip()
    out_path = req.get("outPath")
    if not text or not out_path:
        print(json.dumps({"error": "Missing text or outPath"}))
        sys.exit(2)

    if engine == "kokoro":
        synth_kokoro(
            text=text,
            voice=req.get("voice") or "ef_dora",
            speed=float(req.get("speed") or 1.0),
            lang=req.get("language") or "es",
            model_dir=req.get("modelDir") or "",
            out_path=out_path,
        )
    elif engine == "piper":
        synth_piper(
            text=text,
            model_onnx=req.get("modelPath") or "",
            speed=float(req.get("speed") or 1.0),
            out_path=out_path,
        )
    elif engine == "edge_tts":
        synth_edge_tts(
            text=text,
            voice=req.get("voice") or "es-MX-DaliaNeural",
            speed=float(req.get("speed") or 1.0),
            pitch_hz=int(req.get("pitchHz") or 0),
            out_path=out_path,
        )
    elif engine == "huggingface":
        synth_huggingface(req)
    else:
        print(json.dumps({"error": f"Unknown local TTS engine: {engine}"}))
        sys.exit(2)


if __name__ == "__main__":
    try:
        main()
    except SystemExit:
        raise
    except Exception as exc:
        print(json.dumps({"error": f"Error en motor TTS local: {type(exc).__name__}: {exc}"}, ensure_ascii=False))
        sys.exit(1)
