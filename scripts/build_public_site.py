"""Copy only public website assets into a GitHub Pages artifact."""

from pathlib import Path
import shutil


ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "_site"

FILES = (
    "index.html", "app.js", "data.js", "map.js", "styles.css",
    "favicon.svg", "icon-180.png", "og-image.png",
    "case-timeline/labels.js",
    "coverage/stats.js", "coverage/timeline.js", "coverage/coverage.js", "coverage/coverage.css",
    "feedback/feedback.js", "feedback/feedback.css",
    "on-this-month/on-this-month.js", "on-this-month/on-this-month.css",
    "reading-choice/reading-choice.js", "reading-choice/reading-choice.css",
    "helvetica-neue-5/HelveticaNeueRoman.otf",
    "helvetica-neue-5/HelveticaNeueMedium.otf",
)


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    for name in FILES:
        source = ROOT / name
        if not source.is_file():
            raise FileNotFoundError(source)
        destination = OUT / name
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, destination)
    for source in (ROOT / "photos").rglob("*"):
        if source.is_file() and source.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}:
            destination = OUT / source.relative_to(ROOT)
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, destination)
    (OUT / ".nojekyll").touch()


if __name__ == "__main__":
    main()
