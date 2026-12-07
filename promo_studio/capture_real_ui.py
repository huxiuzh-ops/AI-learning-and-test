from __future__ import annotations
"""
AI 实战通识馆 · 真机高清素材采集器
使用 Playwright 复用本机原生 Microsoft Edge，访问本地开发服 http://localhost:5173/AI-learning-and-test/，
抓取 1440x810 (16:9 @1.5x) 高清无压缩 PNG 真实页面画面，以及《Token 窗口守卫战》真实小游戏动态实录帧，
同时抓取 GitHub Issue #1 真实 gemini-3.6-flash AI 助教完整点评画面。
"""
import json
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE_URL = "http://localhost:5173/AI-learning-and-test/"
GAME_URL = Path(r"d:\AI学习\public\showcase\games\token-guardian.html").resolve().as_uri()
ISSUE_URL = "https://github.com/huxiuzh-ops/AI-learning-and-test/issues/1"
ISSUE_API_URL = "https://api.github.com/repos/huxiuzh-ops/AI-learning-and-test/issues/1/comments"

OUT_DIR = Path(r"C:\Users\Administrator\.gemini\antigravity\brain\c00cc569-f00d-475d-b06f-835ae4555c39\scratch\promo_build")
UI_DIR = OUT_DIR / "ui_shots"
GAME_FRAMES_DIR = OUT_DIR / "game_frames"
UI_DIR.mkdir(parents=True, exist_ok=True)
GAME_FRAMES_DIR.mkdir(parents=True, exist_ok=True)

# 预置真实学习演示进度，让首页液球与进度条展示自然饱满的闯关状态
DEMO_PROGRESS = {
    "theme": "light",
    "levels": {
        "0": {"sandboxTried": True, "quizScore": 100, "quizPassed": True, "submitted": True, "xp": 100, "draft": {"nickname": "", "scene": "", "before": "", "after": "", "reflection": ""}},
        "1": {"sandboxTried": True, "quizScore": 100, "quizPassed": True, "submitted": True, "xp": 100, "draft": {"nickname": "", "scene": "", "before": "", "after": "", "reflection": ""}},
        "2": {"sandboxTried": True, "quizScore": 100, "quizPassed": True, "submitted": True, "xp": 100, "draft": {"nickname": "", "scene": "", "before": "", "after": "", "reflection": ""}},
        "3": {"sandboxTried": True, "quizScore": 100, "quizPassed": True, "submitted": False, "xp": 60, "draft": {"nickname": "", "scene": "", "before": "", "after": "", "reflection": ""}},
        "4": {"sandboxTried": True, "quizScore": 100, "quizPassed": True, "submitted": True, "xp": 100, "draft": {"nickname": "", "scene": "", "before": "", "after": "", "reflection": ""}},
        "5": {"sandboxTried": True, "quizScore": 100, "quizPassed": True, "submitted": True, "xp": 100, "draft": {"nickname": "", "scene": "", "before": "", "after": "", "reflection": ""}},
        "6": {"sandboxTried": True, "quizScore": 67, "quizPassed": True, "submitted": False, "xp": 60, "draft": {"nickname": "", "scene": "", "before": "", "after": "", "reflection": ""}},
        "7": {"sandboxTried": True, "quizScore": 100, "quizPassed": True, "submitted": True, "xp": 100, "draft": {"nickname": "", "scene": "", "before": "", "after": "", "reflection": ""}},
    },
}


def fetch_issue1_comment_markdown() -> str:
    try:
        req = urllib.request.Request(
            ISSUE_API_URL,
            headers={"User-Agent": "ai-learning-promo/1.0", "Accept": "application/vnd.github+json"},
        )
        with urllib.request.urlopen(req, timeout=8) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            if isinstance(data, list) and data:
                return str(data[0].get("body", ""))
    except Exception as e:
        print("Warn: fetch issue API failed:", e)
    return ""


def capture_github_ai_review(browser) -> None:
    """优先直接实拍真实 GitHub Issue #1 的 AI 助教点评；若无网或超时则用真实 API 数据离线渲染同款高保真 GitHub 卡片"""
    out_path = UI_DIR / "ui_github_ai_review.png"
    try:
        ctx = browser.new_context(viewport={"width": 1280, "height": 840}, device_scale_factor=1.5)
        page = ctx.new_page()
        page.goto(ISSUE_URL, wait_until="domcontentloaded", timeout=18000)
        page.wait_for_timeout(3200)

        # 定位包含「AI 助教自动初评」的真实评论卡片
        bot_comment = page.locator("text=AI 助教自动初评").first
        if bot_comment.is_visible(timeout=4000):
            # 隐藏 GitHub 顶部吸顶栏，避免滚动截图时遮挡 Skill 体检前几项
            page.evaluate("""() => {
                document.querySelectorAll('header, .gh-header-sticky, [data-testid="issue-sticky-header"], [class*="StickyHeader"], [class*="sticky"]').forEach(el => {
                    const st = window.getComputedStyle(el);
                    if (st.position === 'fixed' || st.position === 'sticky') {
                        el.style.display = 'none';
                    }
                });
            }""")
            card = bot_comment.locator("xpath=ancestor::*[contains(@class,'timeline-comment') or contains(@class,'react-issue-comment') or contains(@data-testid,'comment-viewer')][1]")
            if card.count() > 0:
                card.first.scroll_into_view_if_needed()
                page.wait_for_timeout(500)
                card.first.screenshot(path=str(out_path))
                print("OK ui_github_ai_review.png (live GitHub Issue #1 clean element)")
                ctx.close()
                return
            else:
                bot_comment.scroll_into_view_if_needed()
                page.wait_for_timeout(500)
                page.screenshot(path=str(out_path))
                print("OK ui_github_ai_review.png (live GitHub Issue #1 viewport)")
                ctx.close()
                return
        ctx.close()
    except Exception as e:
        print("Live GitHub capture fallback triggered:", e)

    # 离线高保真 GitHub 评论卡片渲染（100% 源自 GitHub API 拉取的真实 #1 评语）
    md = fetch_issue1_comment_markdown()
    lines_html = []
    for raw in md.splitlines():
        line = raw.strip()
        if not line or line.startswith("<!--"):
            continue
        if line.startswith("> "):
            lines_html.append(f"<div class='q'>{line[2:]}</div>")
        elif line == "---":
            lines_html.append("<hr/>")
        else:
            lines_html.append(f"<p>{line}</p>")
    html_body = "\n".join(lines_html)
    # 简易粗体与行内代码替换
    import re
    html_body = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", html_body)
    html_body = re.sub(r"`([^`]+)`", r"<code>\1</code>", html_body)

    ctx = browser.new_context(viewport={"width": 1120, "height": 780}, device_scale_factor=1.5)
    page = ctx.new_page()
    page.set_content(f"""
    <!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
      *{{box-sizing:border-box;margin:0;padding:0;}}
      body{{background:#f6f8fa;font-family:"Microsoft YaHei","Segoe UI",sans-serif;padding:22px;color:#1f2328;}}
      .card{{background:#fff;border:1px solid #d0d7de;border-radius:12px;overflow:hidden;box-shadow:0 6px 24px rgba(31,35,40,0.08);}}
      .hdr{{background:#ddf4ff;border-bottom:1px solid #b6e3ff;padding:12px 18px;display:flex;align-items:center;gap:10px;font-size:14px;}}
      .bot{{background:#0969da;color:#fff;font-size:11px;font-weight:700;padding:2px 8px;border-radius:99px;}}
      .body{{padding:18px 22px;font-size:14.5px;line-height:1.62;}}
      .q{{border-left:3.5px solid #0969da;padding:3px 12px;color:#334155;background:#f8fafc;margin:2px 0;}}
      p{{margin:7px 0;}}
      code{{background:#eff1f3;padding:2px 6px;border-radius:6px;font-family:Consolas,monospace;font-size:13px;color:#0550ae;}}
      hr{{border:none;border-top:1px solid #d8dee4;margin:12px 0;}}
    </style></head><body>
      <div class="card">
        <div class="hdr"><strong>github-actions</strong><span class="bot">Bot</span><span style="color:#57606a;">commented on Issue #1 · via GitHub Actions</span></div>
        <div class="body">{html_body}</div>
      </div>
    </body></html>
    """)
    page.wait_for_timeout(300)
    page.screenshot(path=str(out_path))
    ctx.close()
    print("OK ui_github_ai_review.png (API-verified high-fidelity render)")


def capture_token_game_frames(browser) -> None:
    """录制《Token 窗口守卫战》真实可玩小游戏动态帧序列（用于嵌入宣传片动态窗口！）"""
    ctx = browser.new_context(viewport={"width": 780, "height": 520}, device_scale_factor=1.0)
    page = ctx.new_page()
    page.goto(GAME_URL, wait_until="networkidle")
    page.wait_for_timeout(500)

    # 连续捕获 90 帧（3 秒 @30fps 等效），中途自动点击操作按钮让 Token 进度条、卡片和反馈真实运转起来！
    btn_cycle = [0, 1, 2, 0, 1, 2]
    click_step = 0
    for i in range(90):
        if i in (14, 34, 54, 74):
            acts = page.locator("button.act:not(:disabled)")
            if acts.count() >= 3:
                try:
                    acts.nth(btn_cycle[click_step % len(btn_cycle)]).click(timeout=200)
                    click_step += 1
                except Exception:
                    pass
        elif i in (24, 44, 64, 84):
            next_btn = page.locator("button:has-text('下一'), button:has-text('继续'), button:has-text('再玩')")
            if next_btn.count() > 0:
                try:
                    next_btn.first.click(timeout=200)
                except Exception:
                    pass
        page.wait_for_timeout(55)
        page.screenshot(path=str(GAME_FRAMES_DIR / f"f_{i:03d}.jpg"), type="jpeg", quality=92)

    ctx.close()
    print("OK token_guardian game frames: 90 frames")


def main() -> None:
    console_errors: list[str] = []
    with sync_playwright() as p:
        # 1. 本地站实拍禁用代理，直连 localhost:5173
        browser = p.chromium.launch(
            channel="msedge",
            headless=True,
            args=["--no-proxy-server", "--disable-gpu-sandbox"],
        )
        ctx = browser.new_context(viewport={"width": 1440, "height": 810}, device_scale_factor=1.5)
        page = ctx.new_page()
        page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
        page.on("pageerror", lambda err: console_errors.append(str(err)))

        page.goto(BASE_URL, wait_until="networkidle")
        page.evaluate(
            "(data) => localStorage.setItem('ai-learning-and-test:progress:v4', JSON.stringify(data))",
            DEMO_PROGRESS,
        )
        page.reload(wait_until="networkidle")
        page.wait_for_timeout(1200)

        # 1. 清透日光液态玻璃首页
        page.screenshot(path=str(UI_DIR / "ui_home_light.png"))
        print("OK ui_home_light.png")

        # 2. 切换黑曜石暗色首页（供 Shot 3 光波横扫无缝换肤）
        page.get_by_role("button", name="切换到黑曜石暗色模式").click()
        page.wait_for_timeout(900)
        page.screenshot(path=str(UI_DIR / "ui_home_dark.png"))
        print("OK ui_home_dark.png")

        # 切回清透日光浅色主题（全片主视觉统一）
        page.get_by_role("button", name="切换到清透浅色模式").click()
        page.wait_for_timeout(700)

        # 3. 进阶藏经阁（4 大权威路线：李沐 / 李博杰 / Game-Anything / WaytoAGI）
        page.get_by_role("button", name="进阶藏经阁").first.click()
        page.wait_for_timeout(900)
        page.screenshot(path=str(UI_DIR / "ui_advanced_light.png"))
        print("OK ui_advanced_light.png")

        # 4. 学员作品展厅（001 号单文件网页游戏 + 示范 Skill）
        page.get_by_role("button", name="作品展厅").first.click()
        page.wait_for_timeout(1000)
        page.screenshot(path=str(UI_DIR / "ui_showcase_light.png"))
        print("OK ui_showcase_light.png")

        # 5. 回首页 -> 交作业指南
        page.locator("header button").first.click()
        page.wait_for_timeout(700)
        page.get_by_role("button", name="交作业指南").first.click()
        page.wait_for_timeout(900)
        page.screenshot(path=str(UI_DIR / "ui_guide_light.png"))
        print("OK ui_guide_light.png")

        # 6. 回首页 -> 第 1 关《玩转 API》 -> 切到第 2 步《API 接线排障官》小游戏
        page.locator("header button").first.click()
        page.wait_for_timeout(700)
        page.locator("text=玩转 API").first.click()
        page.wait_for_timeout(800)
        page.locator("text=2. 动手沙盒").first.click()
        page.wait_for_timeout(900)
        # 隐藏顶部导航的上一卡片残边，滚到游戏操作面板顶部实现零压边构图
        page.evaluate("""() => {
            const hdr = document.querySelector('header');
            if (hdr) hdr.style.display = 'none';
            window.scrollTo(0, 235);
        }""")
        page.wait_for_timeout(350)
        page.screenshot(path=str(UI_DIR / "ui_level1_api_game.png"))
        page.evaluate("() => { const hdr = document.querySelector('header'); if (hdr) hdr.style.display = ''; window.scrollTo(0, 0); }")
        print("OK ui_level1_api_game.png")

        # 7. 回首页 -> 第 7 关《深入理解 Agent》 -> 切到第 2 步《Agent 步数指挥官》并走出 2 步让轨迹与分数液球亮起！
        page.locator("header button").first.click()
        page.wait_for_timeout(700)
        page.locator("text=深入理解 Agent").first.click()
        page.wait_for_timeout(800)
        page.locator("text=2. 动手沙盒").first.click()
        page.wait_for_timeout(900)
        for step_txt in ["锁定预算与养猫红线", "调搜索工具"]:
            b = page.locator(f"text={step_txt}").first
            if b.count() > 0:
                try:
                    b.click(timeout=500)
                    page.wait_for_timeout(350)
                except Exception:
                    pass
        page.evaluate("""() => {
            const hdr = document.querySelector('header');
            if (hdr) hdr.style.display = 'none';
            window.scrollTo(0, 175);
        }""")
        page.wait_for_timeout(350)
        page.screenshot(path=str(UI_DIR / "ui_level7_agent_game.png"))
        page.evaluate("() => { const hdr = document.querySelector('header'); if (hdr) hdr.style.display = ''; window.scrollTo(0, 0); }")
        print("OK ui_level7_agent_game.png")

        # 8. 回首页 -> 第 0 关《主流工具全景》 -> 第 2 步 30 秒工具选型器
        page.locator("header button").first.click()
        page.wait_for_timeout(700)
        page.locator("text=主流 AI 与 Agent 工具全景").first.click()
        page.wait_for_timeout(800)
        page.locator("text=2. 动手沙盒").first.click()
        page.wait_for_timeout(900)
        page.evaluate("window.scrollTo(0, 145)")
        page.wait_for_timeout(400)
        page.screenshot(path=str(UI_DIR / "ui_level0_tool_picker.png"))
        print("OK ui_level0_tool_picker.png")

        # 9. 录制《Token 窗口守卫战》真实小游戏动态帧
        capture_token_game_frames(browser)
        browser.close()

        # 10. 带系统默认代理启动一个实例实拍 GitHub Issue #1 真实 AI 助教完整点评
        gh_browser = p.chromium.launch(
            channel="msedge",
            headless=True,
            args=["--disable-gpu-sandbox"],
        )
        capture_github_ai_review(gh_browser)
        gh_browser.close()

    print("CONSOLE_ERRORS:", len(console_errors), console_errors)


if __name__ == "__main__":
    main()
