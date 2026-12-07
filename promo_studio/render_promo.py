from __future__ import annotations
"""
AI 实战通识馆 · 清透日光液态玻璃 Shotcraft 1080p 宣传片渲染引擎（MIT 零授权限制）
特性：
- 6 大 Shotcraft 电影镜头配方（crane-rise / card-stack / theme-ripple / graze-tour+动态游戏画中画 / 三屏炸场 / 品牌落版）
- 微软神经网络温润知性女声 (edge-tts zh-CN-XiaoxiaoNeural) 反推全片精确毫秒时间轴（Voice-Anchored Beat Sync）
- 广播级 3 轨混音（主解说人声 + Sidechain Ducking BGM 动态闪避 + 精准踩点电影 SFX）
- 自动抽帧供视觉严审，并同步生成 GitHub README 首页轻量高清动态预览图（GIF）与 1080p MP4 成片！
"""
import argparse
import asyncio
import shutil
import time
from pathlib import Path
from typing import Any

import av
import cv2
import edge_tts
import numpy as np
from playwright.sync_api import sync_playwright

WORKSPACE = Path(r"d:\AI学习")
BUILD_DIR = Path(r"C:\Users\Administrator\.gemini\antigravity\brain\c00cc569-f00d-475d-b06f-835ae4555c39\scratch\promo_build")
UI_DIR = BUILD_DIR / "ui_shots"
GAME_FRAMES_DIR = BUILD_DIR / "game_frames"
VOICE_DIR = BUILD_DIR / "voice_clips"
SAMPLE_DIR = BUILD_DIR / "sample_frames"
ASSETS_DIR = Path(r"D:\video_analysis_cache\mimo_studio_data\assets_pool")
STAGE_HTML = WORKSPACE / "promo_studio" / "stage_liquid_glass.html"
DOCS_DEMO_DIR = WORKSPACE / "docs" / "demo"

FPS = 30
W, H = 1920, 1080
SR = 48000

VOICE_PROFILES: dict[str, dict[str, str]] = {
    "female": {
        "model": "zh-CN-XiaoxiaoNeural",
        "rate": "+12%",
        "subdir": "female_v2",
        "tag": "Female",
    },
    "male": {
        "model": "zh-CN-YunyangNeural",
        "rate": "+10%",
        "subdir": "male_v2",
        "tag": "Male",
    },
}

# 6 幕 10 句精炼双轨解说脚本（全片精准控制在 ~58 秒黄金节奏，单行字幕零折行，广播级正音断句）
NARRATION_SCRIPT: list[dict[str, Any]] = [
    {
        "shot": 0,
        "cn": "零基础普通人，如何真正跨入现代 AI 与 Agent 实战？",
        "tts": "零基础普通人，如何真正跨入现代 AI 与 Agent 实战？",
        "en": "How can complete beginners truly master modern AI & Agents?",
        "gap_after": 0.32,
    },
    {
        "shot": 0,
        "cn": "「AI 实战通识馆」—— 五大阶段、十一道关卡，边玩实验台边出真作品。",
        "tts": "AI 实战通识馆，五大阶段、十一道关卡，边玩实验台，边出真作品。",
        "en": "5 stages, 11 interactive levels — learn by building real deliverables.",
        "gap_after": 0.50,
    },
    {
        "shot": 1,
        "cn": "告别碎片教程。从豆包、Antigravity 与 Claude Code 选型，到 API 接线排障。",
        "tts": "从豆包、Antigravity 与 Claude Code 选型，到亲手搞定 A P I 接线排障。",
        "en": "From mainstream AI tool selection to Base URL, API Key & debugging.",
        "gap_after": 0.30,
    },
    {
        "shot": 1,
        "cn": "一路吃透 Context、知识库 RAG、Skill 与 MCP，直抵自主 Agent 核心。",
        "tts": "一路吃透上下文、知识库 R A G、Skill 与 M C P，直抵自主 Agent 核心。",
        "en": "Master Context, personal RAG, reusable SKILL.md, MCP & autonomous Agents.",
        "gap_after": 0.52,
    },
    {
        "shot": 2,
        "cn": "全站采用通透液态玻璃界面，清透日光与黑曜石暗色主题，光波一扫即换。",
        "tts": "通透液态玻璃界面，清透日光与黑曜石暗色主题，光波一扫，即刻焕新。",
        "en": "Liquefy UI Liquid Glass — switch light & dark themes in one ripple.",
        "gap_after": 0.30,
    },
    {
        "shot": 2,
        "cn": "内置四大方向进阶藏经阁，直通李沐深度学习与李博杰 Agent 权威路线。",
        "tts": "内置四大方向进阶藏经阁，直通李沐深度学习，与李博杰 Agent 权威路线。",
        "en": "Advanced tracks: Dive into Deep Learning, AI Agent theory & open ecosystems.",
        "gap_after": 0.52,
    },
    {
        "shot": 3,
        "cn": "融合 Game Anything 玩中学理念，亲手修通 401 报错、化身 Agent 步数指挥官。",
        "tts": "融合 Game Anything 玩中学理念，亲手修通四零一报错，化身 Agent 步数指挥官。",
        "en": "Play to learn: debug HTTP 401 APIs & command an Agent on a 4-step budget.",
        "gap_after": 0.30,
    },
    {
        "shot": 3,
        "cn": "还可在浏览器畅玩《Token 窗口守卫战》，在闯关中吃透底层逻辑。",
        "tts": "还可在浏览器畅玩 Token 窗口守卫战，在真实闯关中，吃透底层逻辑。",
        "en": "Play Token Window Guardian live to grasp context window limits intuitively.",
        "gap_after": 0.55,
    },
    {
        "shot": 4,
        "cn": "一键提交截图、录屏或 Skill 技能包，瞬间触发 Gemini 3 AI 助教体检与多模态初评。",
        "tts": "一键提交截图、录屏，或 Skill 技能包；瞬间触发 Gemini 三代 AI 助教，完成体检与多模态初评。",
        "en": "Submit screenshots, videos or SKILL.md — Gemini 3 auto-reviews in seconds.",
        "gap_after": 1.15,
    },
    {
        "shot": 5,
        "cn": "AI 实战通识馆，现已全面开源并免费上线。欢迎点亮 Star，开启你的第一关！",
        "tts": "AI 实战通识馆，现已全面开源并免费上线。欢迎点亮 Star，开启你的第一关！",
        "en": "AI Learning & Practice · Open-source & free online — Star & start Level 0!",
        "gap_after": 1.65,
    },
]


def decode_audio_48k(path: Path, max_sec: float = 120.0, sr: int = SR) -> np.ndarray | None:
    if not path.exists():
        return None
    resampler = av.AudioResampler(format="fltp", layout="stereo", rate=sr)
    L, R = [], []
    max_n = int(sr * max_sec)
    got = 0
    with av.open(str(path)) as c:
        if not c.streams.audio:
            return None
        for fr in c.decode(c.streams.audio[0]):
            for rf in resampler.resample(fr):
                arr = rf.to_ndarray()
                L.append(arr[0].astype(np.float32))
                R.append(arr[1 if arr.shape[0] > 1 else 0].astype(np.float32))
                got += arr.shape[1]
            if got >= max_n:
                break
    if not L:
        return None
    return np.stack([np.concatenate(L)[:max_n], np.concatenate(R)[:max_n]], axis=0)


def trim_silence(pcm: np.ndarray, sr: int = SR, thr: float = 0.008) -> np.ndarray:
    mono = np.max(np.abs(pcm), axis=0)
    nz = np.where(mono > thr)[0]
    if len(nz) == 0:
        return pcm
    pad = int(0.04 * sr)
    s0 = max(0, int(nz[0]) - pad)
    s1 = min(pcm.shape[1], int(nz[-1]) + pad)
    return pcm[:, s0:s1]


async def _gen_all_tts(voice_model: str, voice_rate: str, out_dir: Path, force: bool = False) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    paths: list[Path] = []
    for idx, line in enumerate(NARRATION_SCRIPT):
        mp3 = out_dir / f"nar_{idx:02d}.mp3"
        if force or not mp3.exists() or mp3.stat().st_size < 3000:
            speak_text = line.get("tts") or line["cn"]
            comm = edge_tts.Communicate(speak_text, voice_model, rate=voice_rate)
            await comm.save(str(mp3))
        paths.append(mp3)
    return paths


def prepare_voice_and_timeline(
    voice_key: str = "female",
    force_tts: bool = False,
) -> tuple[dict[str, Any], list[tuple[float, np.ndarray]]]:
    prof = VOICE_PROFILES[voice_key]
    v_model, v_rate = prof["model"], prof["rate"]
    v_dir = VOICE_DIR / prof["subdir"]
    print(f"Synthesizing Chinese voiceover [{voice_key}] ({v_model}, rate={v_rate})...", flush=True)
    mp3_paths = asyncio.run(_gen_all_tts(v_model, v_rate, v_dir, force=force_tts))

    cursor = 0.45
    subs: list[dict[str, Any]] = []
    voice_events: list[tuple[float, np.ndarray]] = []
    shot_bounds: dict[int, list[float]] = {}

    for line, mp3 in zip(NARRATION_SCRIPT, mp3_paths):
        pcm = decode_audio_48k(mp3, max_sec=25.0, sr=SR)
        if pcm is None:
            raise RuntimeError(f"TTS decode failed: {mp3}")
        pcm = trim_silence(pcm, SR)
        rms = float(np.sqrt(np.mean(pcm ** 2))) + 1e-6
        pcm = np.tanh(pcm * (0.20 / rms)) * 0.94
        dur = pcm.shape[1] / SR

        st = cursor
        ed = st + dur
        voice_events.append((st, pcm))
        subs.append({
            "shot": line["shot"],
            "start": round(st, 3),
            "end": round(ed + 0.14, 3),
            "cn": line["cn"],
            "en": line["en"],
        })
        sh_i = line["shot"]
        if sh_i not in shot_bounds:
            shot_bounds[sh_i] = [st if sh_i > 0 else 0.0, ed + line["gap_after"]]
        else:
            shot_bounds[sh_i][1] = ed + line["gap_after"]
        cursor = ed + line["gap_after"]

    shots = []
    prev_end = 0.0
    for i in range(6):
        end_t = shot_bounds[i][1]
        shots.append({"index": i, "start": round(prev_end, 3), "end": round(end_t, 3)})
        prev_end = end_t

    total_sec = round(prev_end, 2)
    timeline = {"total_sec": total_sec, "shots": shots, "subs": subs}
    print(f"Voice-anchored timeline ready: total={total_sec:.2f}s across 6 shots:", flush=True)
    for s in shots:
        print(f"  Shot {s['index']+1}: {s['start']:.2f}s -> {s['end']:.2f}s ({s['end']-s['start']:.2f}s)", flush=True)
    return timeline, voice_events


def build_voiced_audio_mix(
    bgm_file: Path,
    timeline: dict[str, Any],
    voice_events: list[tuple[float, np.ndarray]],
    sr: int = SR,
) -> np.ndarray:
    """3 轨混音：主解说人声 + Sidechain Ducking 动态闪避 BGM + 精准踩点电影 SFX"""
    total_sec = float(timeline["total_sec"])
    n_samples = int(round(total_sec * sr))
    voice_bus = np.zeros((2, n_samples), dtype=np.float32)
    sfx_bus = np.zeros((2, n_samples), dtype=np.float32)
    bgm_bus = np.zeros((2, n_samples), dtype=np.float32)

    duck_mask = np.ones(n_samples, dtype=np.float32)
    for st_sec, pcm in voice_events:
        pos = int(round(st_sec * sr))
        avail = min(pcm.shape[1], n_samples - pos)
        if avail > 0:
            voice_bus[:, pos : pos + avail] += pcm[:, :avail]
            d0 = max(0, pos - int(0.14 * sr))
            d1 = min(n_samples, pos + avail + int(0.16 * sr))
            duck_mask[d0:d1] = 0.25

    win = max(1, int(0.18 * sr))
    duck_env = np.convolve(duck_mask, np.ones(win, dtype=np.float32) / win, mode="same")

    bgm = decode_audio_48k(bgm_file, max_sec=120.0, sr=sr)
    if bgm is not None and bgm.shape[1] > sr * 2:
        src_len = bgm.shape[1]
        for i in range(0, n_samples, src_len):
            take = min(n_samples - i, src_len)
            bgm_bus[:, i : i + take] = bgm[:, :take]
        rms = float(np.sqrt(np.mean(bgm_bus ** 2))) + 1e-6
        bgm_bus = bgm_bus * (0.20 / rms)

        shots = timeline["shots"]
        s5_start = int(shots[4]["start"] * sr)
        s6_start = int(shots[5]["start"] * sr)
        mood_env = np.ones(n_samples, dtype=np.float32) * 0.85
        mood_env[s5_start:s6_start] = 1.10
        fade_n = max(1, n_samples - int((total_sec - 2.4) * sr))
        mood_env[-fade_n:] *= np.linspace(1.0, 0.03, fade_n, dtype=np.float32) ** 1.5
        mood_env[: int(0.55 * sr)] *= np.linspace(0.0, 1.0, int(0.55 * sr), dtype=np.float32)
        bgm_bus = bgm_bus * (duck_env * mood_env)[None, :]

    def _add_sfx(fname: str, at_sec: float, gain: float) -> None:
        pcm = decode_audio_48k(ASSETS_DIR / "sfx" / fname, max_sec=3.0, sr=sr)
        if pcm is None:
            return
        pk = float(np.max(np.abs(pcm))) + 1e-6
        pcm = pcm * (0.40 / pk)
        pos = int(round(at_sec * sr))
        if pos < 0:
            pcm = pcm[:, -pos:]
            pos = 0
        avail = min(pcm.shape[1], n_samples - pos)
        if avail > 0:
            sfx_bus[:, pos : pos + avail] += pcm[:, :avail] * gain

    sh = timeline["shots"]
    _add_sfx("sfx_hit_01.wav",    0.08, 0.34)
    _add_sfx("sfx_whoosh_01.wav", sh[1]["start"] - 0.12, 0.32)
    _add_sfx("sfx_whoosh_04.wav", sh[1]["start"] + 2.05, 0.36)
    _add_sfx("sfx_whoosh_02.wav", sh[2]["start"] - 0.12, 0.32)
    _add_sfx("sfx_whoosh_03.wav", sh[2]["start"] + (sh[2]["end"] - sh[2]["start"]) * 0.38, 0.36)
    _add_sfx("sfx_whoosh_02.wav", sh[2]["start"] + (sh[2]["end"] - sh[2]["start"]) * 0.72, 0.32)
    _add_sfx("sfx_whoosh_01.wav", sh[3]["start"] - 0.12, 0.32)
    _add_sfx("sfx_click_01.wav",  sh[3]["start"] + (sh[3]["end"] - sh[3]["start"]) * 0.50, 0.34)
    _add_sfx("sfx_riser_01.wav",  sh[4]["start"] - 1.35, 0.44)
    _add_sfx("sfx_hit_02.wav",    sh[4]["start"] - 0.02, 0.62)
    _add_sfx("sfx_whoosh_04.wav", sh[5]["start"] - 0.10, 0.30)

    mix = voice_bus * 1.03 + bgm_bus * 0.90 + sfx_bus * 0.82
    return np.tanh(mix * 1.03) * 0.92


def load_game_frames() -> tuple[list[np.ndarray], float]:
    files = sorted(GAME_FRAMES_DIR.glob("f_*.jpg"))
    frames: list[np.ndarray] = []
    for f in files:
        bgr = cv2.imread(str(f))
        if bgr is not None:
            frames.append(cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB))
    print(f"Loaded live gameplay frames: {len(frames)}", flush=True)
    return frames, 18.0


def paste_rounded_frame(
    canvas_rgb: np.ndarray,
    src_rgb: np.ndarray,
    x: int, y: int, w: int, h: int,
    radius: int, alpha: float,
) -> None:
    if w <= 4 or h <= 4 or alpha <= 0.02:
        return
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(W, x + w), min(H, y + h)
    rw, rh = x1 - x0, y1 - y0
    if rw <= 2 or rh <= 2:
        return
    sh, sw = src_rgb.shape[:2]
    sc = max(w / sw, h / sh)
    nw, nh = int(round(sw * sc)), int(round(sh * sc))
    resized = cv2.resize(src_rgb, (nw, nh), interpolation=cv2.INTER_AREA if sc < 1.0 else cv2.INTER_LINEAR)
    ox, oy = (nw - w) // 2, (nh - h) // 2
    crop = resized[oy : oy + h, ox : ox + w]
    sub = crop[y0 - y : y0 - y + rh, x0 - x : x0 - x + rw]

    mask = np.zeros((rh, rw), dtype=np.float32)
    r = min(radius, rw // 3, rh // 3)
    if r > 1:
        cv2.rectangle(mask, (r, 0), (rw - r, rh), 1.0, -1)
        cv2.rectangle(mask, (0, r), (rw, rh - r), 1.0, -1)
        for cx, cy in ((r, r), (rw - r, r), (r, rh - r), (rw - r, rh - r)):
            cv2.circle(mask, (cx, cy), r, 1.0, -1)
    else:
        mask[:] = 1.0
    mask = (mask * alpha)[..., None]
    roi = canvas_rgb[y0:y1, x0:x1].astype(np.float32)
    canvas_rgb[y0:y1, x0:x1] = np.clip(roi * (1.0 - mask) + sub.astype(np.float32) * mask, 0, 255).astype(np.uint8)


def export_voice_preview_mp3(
    timeline: dict[str, Any],
    voice_events: list[tuple[float, np.ndarray]],
    out_mp3: Path,
    sr: int = SR,
) -> None:
    total_sec = float(timeline["total_sec"])
    n_samples = int(round(total_sec * sr))
    mono = np.zeros(n_samples, dtype=np.float32)
    for st_sec, pcm in voice_events:
        pos = int(round(st_sec * sr))
        avail = min(pcm.shape[1], n_samples - pos)
        if avail > 0:
            mono[pos : pos + avail] += 0.5 * (pcm[0, :avail] + pcm[1, :avail])
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    with av.open(str(out_mp3), mode="w") as c:
        st = c.add_stream("libmp3lame", rate=sr)
        st.layout = "mono"
        st.bit_rate = 128000
        pts = 0
        for s in range(0, len(mono), 1152):
            seg = mono[s : s + 1152]
            if len(seg) < 1152:
                seg = np.pad(seg, (0, 1152 - len(seg)))
            af = av.AudioFrame.from_ndarray(seg[None, :], format="fltp", layout="mono")
            af.sample_rate = sr
            af.pts = pts
            pts += 1152
            for pkt in st.encode(af):
                c.mux(pkt)
        for pkt in st.encode():
            c.mux(pkt)
    print(f"Voice preview exported: {out_mp3} ({total_sec:.2f}s)", flush=True)


def build_readme_preview_gif(mp4_path: Path, timeline: dict[str, Any], out_gif: Path) -> None:
    """从 1080p 成片抽取 6 幕高光片段，合成为体积小巧 (~2.5MB)、画质清晰的 800x450 动态预览 GIF 供 GitHub README 首页即时动起来！"""
    from PIL import Image

    sh = timeline["shots"]
    # 每幕取约 1.3 秒精华区间（8 fps -> 每幕 ~10 帧，共 ~60 帧，约 7.5 秒流畅循环预览）
    windows = [
        (sh[0]["start"] + 1.5, sh[0]["start"] + 2.8),
        (sh[1]["start"] + 2.0, sh[1]["start"] + 3.6),
        (sh[2]["start"] + (sh[2]["end"] - sh[2]["start"]) * 0.36, sh[2]["start"] + (sh[2]["end"] - sh[2]["start"]) * 0.55),
        (sh[3]["start"] + (sh[3]["end"] - sh[3]["start"]) * 0.52, sh[3]["start"] + (sh[3]["end"] - sh[3]["start"]) * 0.72),
        (sh[4]["start"] + 0.4, sh[4]["start"] + 1.9),
        (sh[5]["start"] + 0.6, sh[5]["start"] + 2.1),
    ]
    sample_times: list[float] = []
    for a, b in windows:
        t = a
        while t <= b:
            sample_times.append(round(t, 3))
            t += 0.16  # ~6.25 fps，流畅且体积更轻量

    pil_frames: list[Image.Image] = []
    with av.open(str(mp4_path)) as c:
        vs = c.streams.video[0]
        target_idx = 0
        for fr in c.decode(vs):
            if target_idx >= len(sample_times):
                break
            cur_t = float(fr.pts * fr.time_base) if fr.pts is not None else 0.0
            if cur_t >= sample_times[target_idx] - 0.015:
                rgb = fr.to_ndarray(format="rgb24")
                small = cv2.resize(rgb, (720, 405), interpolation=cv2.INTER_AREA)
                pil_frames.append(Image.fromarray(small).convert("P", palette=Image.ADAPTIVE, colors=128))
                target_idx += 1

    if pil_frames:
        out_gif.parent.mkdir(parents=True, exist_ok=True)
        pil_frames[0].save(
            str(out_gif),
            save_all=True,
            append_images=pil_frames[1:],
            duration=160,
            loop=0,
            optimize=True,
        )
        mb = out_gif.stat().st_size / 1024 / 1024
        print(f"README Preview GIF ready: {out_gif} ({len(pil_frames)}f, {mb:.2f} MB)", flush=True)


def render_promo(
    out_mp4: Path,
    bgm_file: Path,
    timeline: dict[str, Any],
    voice_events: list[tuple[float, np.ndarray]],
    game_frames: tuple[list[np.ndarray], float],
) -> None:
    t0 = time.time()
    total_sec = float(timeline["total_sec"])
    total_frames = int(round(total_sec * FPS))
    print(f"\n=== Rendering Liquid Glass Shotcraft 1080p ({total_sec:.2f}s / {total_frames}f) -> {out_mp4.name} ===", flush=True)

    img_urls = {
        "homeLight": (UI_DIR / "ui_home_light.png").resolve().as_uri(),
        "homeDark":  (UI_DIR / "ui_home_dark.png").resolve().as_uri(),
        "advanced":  (UI_DIR / "ui_advanced_light.png").resolve().as_uri(),
        "gameApi":   (UI_DIR / "ui_level1_api_game.png").resolve().as_uri(),
        "gameAgent": (UI_DIR / "ui_level7_agent_game.png").resolve().as_uri(),
        "showcase":  (UI_DIR / "ui_showcase_light.png").resolve().as_uri(),
        "aiReview":  (UI_DIR / "ui_github_ai_review.png").resolve().as_uri(),
        "guide":     (UI_DIR / "ui_guide_light.png").resolve().as_uri(),
    }

    audio_stereo = build_voiced_audio_mix(bgm_file, timeline, voice_events, sr=SR)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    SAMPLE_DIR.mkdir(parents=True, exist_ok=True)

    container = av.open(str(out_mp4), mode="w")
    vstream = container.add_stream("libx264", rate=FPS)
    vstream.width = W
    vstream.height = H
    vstream.pix_fmt = "yuv420p"
    vstream.options = {"crf": "19", "preset": "veryfast"}

    astream = container.add_stream("aac", rate=SR)
    astream.layout = "stereo"
    astream.bit_rate = 192000

    sh = timeline["shots"]
    sample_marks = [
        (sh[0]["start"] + (sh[0]["end"] - sh[0]["start"]) * 0.62, "s1_crane"),
        (sh[1]["start"] + 4.3, "s2_fan"),
        (sh[2]["start"] + (sh[2]["end"] - sh[2]["start"]) * 0.44, "s3_ripple"),
        (sh[3]["start"] + (sh[3]["end"] - sh[3]["start"]) * 0.72, "s4_game_pip"),
        (sh[4]["start"] + 2.2, "s5_triptych"),
        (sh[5]["start"] + 2.0, "s6_outro"),
    ]
    saved_tags: set[str] = set()
    g_frames, g_fps = game_frames

    with sync_playwright() as p:
        browser = p.chromium.launch(
            channel="msedge",
            headless=True,
            args=["--no-proxy-server", "--disable-gpu-sandbox"],
        )
        page = browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=1.0)
        page.goto(STAGE_HTML.resolve().as_uri(), wait_until="networkidle")
        page.evaluate("([urls, tl]) => window.initLiquidStage(urls, tl)", [img_urls, timeline])
        page.wait_for_timeout(450)

        for fi in range(total_frames):
            t = fi / FPS
            slots = page.evaluate("(t) => window.renderAt(t)", t)
            raw_jpg = page.screenshot(type="jpeg", quality=94)
            bgr = cv2.imdecode(np.frombuffer(raw_jpg, dtype=np.uint8), cv2.IMREAD_COLOR)
            rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)

            for sl in slots:
                if sl["key"] == "token_game" and g_frames:
                    vidx = int(sl["vid_t"] * g_fps) % len(g_frames)
                    paste_rounded_frame(
                        rgb, g_frames[vidx],
                        sl["x"], sl["y"], sl["w"], sl["h"],
                        sl.get("radius", 6), float(sl.get("alpha", 1.0)),
                    )

            for sec_mark, tag in sample_marks:
                if tag not in saved_tags and abs(t - sec_mark) < (0.6 / FPS):
                    saved_tags.add(tag)
                    cv2.imwrite(
                        str(SAMPLE_DIR / f"frame_{tag}.jpg"),
                        cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR),
                        [int(cv2.IMWRITE_JPEG_QUALITY), 92],
                    )

            vf = av.VideoFrame.from_ndarray(rgb, format="rgb24")
            for pkt in vstream.encode(vf):
                container.mux(pkt)

            if fi % 240 == 0 and fi > 0:
                print(f"  Progress: {fi}/{total_frames} ({fi*100//total_frames}%) elapsed={time.time()-t0:.1f}s", flush=True)

        browser.close()

    for pkt in vstream.encode():
        container.mux(pkt)

    chunk_size = 1024
    total_s = audio_stereo.shape[1]
    pts = 0
    for st in range(0, total_s, chunk_size):
        chunk = audio_stereo[:, st : st + chunk_size]
        if chunk.shape[1] < chunk_size:
            chunk = np.concatenate([chunk, np.zeros((2, chunk_size - chunk.shape[1]), dtype=np.float32)], axis=1)
        af = av.AudioFrame.from_ndarray(np.ascontiguousarray(chunk), format="fltp", layout="stereo")
        af.sample_rate = SR
        af.pts = pts
        pts += chunk_size
        for pkt in astream.encode(af):
            container.mux(pkt)
    for pkt in astream.encode():
        container.mux(pkt)

    container.close()
    mb = out_mp4.stat().st_size / 1024 / 1024
    print(f"DONE: {out_mp4} ({mb:.2f} MB) in {time.time()-t0:.1f}s", flush=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="AI Learning Studio Liquid Glass Promo Renderer")
    parser.add_argument("--voice", choices=list(VOICE_PROFILES.keys()), default="female")
    parser.add_argument("--force-tts", action="store_true")
    parser.add_argument("--check-voice-only", action="store_true")
    parser.add_argument("--sync-docs", action="store_true")
    args = parser.parse_args()

    timeline, voice_events = prepare_voice_and_timeline(voice_key=args.voice, force_tts=args.force_tts)
    preview_mp3 = SAMPLE_DIR / f"voice_preview_{args.voice}.mp3"
    export_voice_preview_mp3(timeline, voice_events, preview_mp3)

    if args.check_voice_only:
        print("VOICE_CHECK_READY!", flush=True)
        return

    game_frames = load_game_frames()
    out_mp4 = BUILD_DIR / "AI_Learning_Promo_LiquidGlass_1080p.mp4"
    bgm_file = ASSETS_DIR / "bgm" / "bgm_tech_modern.mp3"
    if not bgm_file.exists():
        bgm_file = ASSETS_DIR / "bgm" / "bgm_edm_travel.mp3"

    render_promo(out_mp4, bgm_file, timeline, voice_events, game_frames)

    if args.sync_docs:
        DOCS_DEMO_DIR.mkdir(parents=True, exist_ok=True)
        target_mp4 = DOCS_DEMO_DIR / "AI_Learning_Promo_LiquidGlass_1080p.mp4"
        shutil.copy2(out_mp4, target_mp4)
        build_readme_preview_gif(out_mp4, timeline, DOCS_DEMO_DIR / "promo-preview.gif")
        print(f"Synced final promo & preview GIF to {DOCS_DEMO_DIR}", flush=True)

    print("ALL_PROMO_DONE!", flush=True)


if __name__ == "__main__":
    main()
