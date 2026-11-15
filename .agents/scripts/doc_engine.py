import re
import sqlite3
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DOCS_DIR = ROOT / "docs"
DB_PATH = ROOT / ".agents" / "docs_fts.db"
EXCLUDED_NAMES = {"AI_FRAMEWORK_AND_SKILLS_EXPORT.md"}
EXCLUDED_PARTS = {"playwright-report", "test-results", "node_modules"}
HEADING_PATTERN = re.compile(r"^(#{1,3})\s+(.+?)\s*$")
FRONTMATTER_PATTERN = re.compile(r"\A---\n(.*?)\n---\n", re.DOTALL)
TOP_RESULTS = 3
MAX_OUTPUT_CHARS = 3000
CHARS_PER_TOKEN = 4


def parseFrontmatter(text):
    match = FRONTMATTER_PATTERN.match(text)
    if not match:
        return {}, text
    meta = {}
    for line in match.group(1).splitlines():
        pair = re.match(r"^([a-z_]+):\s*(.*)$", line)
        if pair:
            meta[pair.group(1)] = pair.group(2).strip()
    return meta, text[match.end():]


def parseInlineList(value):
    value = (value or "").strip()
    if value.startswith("[") and value.endswith("]"):
        value = value[1:-1]
    return [item.strip().strip("\"'") for item in value.split(",") if item.strip()]


def splitChunks(body, fallbackTitle):
    chunks = []
    currentTitle = fallbackTitle
    currentLines = []
    inFence = False
    for line in body.splitlines():
        if line.lstrip().startswith("```"):
            inFence = not inFence
        heading = None if inFence else HEADING_PATTERN.match(line)
        if heading and len(heading.group(1)) == 1 and not "".join(currentLines).strip():
            currentTitle = heading.group(2)
            currentLines = []
            continue
        if heading and len(heading.group(1)) in (2, 3):
            if "".join(currentLines).strip():
                chunks.append((currentTitle, "\n".join(currentLines).strip()))
            currentTitle = heading.group(2)
            currentLines = []
            continue
        currentLines.append(line)
    if "".join(currentLines).strip():
        chunks.append((currentTitle, "\n".join(currentLines).strip()))
    return chunks


def collectDocs():
    for path in sorted(DOCS_DIR.rglob("*.md")):
        if path.name in EXCLUDED_NAMES:
            continue
        if any(part.startswith(tuple(EXCLUDED_PARTS)) for part in path.parts):
            continue
        yield path


def build():
    started = time.perf_counter()
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    if DB_PATH.exists():
        DB_PATH.unlink()
    connection = sqlite3.connect(DB_PATH)
    connection.execute(
        "CREATE VIRTUAL TABLE docs_index USING fts5("
        "file_path, section_title, keywords, content, "
        "tokenize='unicode61 remove_diacritics 2')"
    )
    fileCount = 0
    rows = []
    for path in collectDocs():
        text = path.read_text(encoding="utf-8")
        meta, body = parseFrontmatter(text)
        keywords = " ".join(parseInlineList(meta.get("keywords")))
        relativePath = str(path.relative_to(ROOT))
        for title, content in splitChunks(body, path.stem):
            rows.append((relativePath, title, keywords, content))
        fileCount += 1
    connection.executemany("INSERT INTO docs_index VALUES (?, ?, ?, ?)", rows)
    connection.commit()
    connection.close()
    elapsed = time.perf_counter() - started
    print(f"Indexed {fileCount} files into {len(rows)} chunks -> {DB_PATH.relative_to(ROOT)} ({elapsed:.3f}s)")


def buildMatchExpression(rawQuery, operator):
    terms = [term for term in re.split(r"\s+", rawQuery.strip()) if term]
    quoted = ['"' + term.replace('"', '""') + '"' for term in terms]
    return f" {operator} ".join(quoted)


def compactContent(content, limit):
    flattened = re.sub(r"\n{2,}", "\n", content).strip()
    if len(flattened) <= limit:
        return flattened
    return flattened[:limit].rsplit("\n", 1)[0] + "\n…"


def search(rawQuery):
    if not DB_PATH.exists():
        build()
    started = time.perf_counter()
    connection = sqlite3.connect(DB_PATH)
    sql = (
        "SELECT file_path, section_title, content, "
        "bm25(docs_index, 1.0, 5.0, 4.0, 1.0) AS score "
        "FROM docs_index WHERE docs_index MATCH ? ORDER BY score LIMIT ?"
    )
    results = []
    for operator in ("AND", "OR"):
        expression = buildMatchExpression(rawQuery, operator)
        if not expression:
            break
        results = connection.execute(sql, (expression, TOP_RESULTS)).fetchall()
        if results:
            break
    connection.close()
    elapsed = time.perf_counter() - started
    if not results:
        print(f"NO_MATCH for \"{rawQuery}\" ({elapsed:.4f}s)")
        return
    budget = MAX_OUTPUT_CHARS // len(results)
    blocks = []
    for filePath, sectionTitle, content, score in results:
        header = f"### {filePath} :: {sectionTitle}  [bm25={score:.2f}]"
        blocks.append(header + "\n" + compactContent(content, max(budget - len(header), 200)))
    output = "\n\n".join(blocks)
    print(output)
    print(f"\n-- {len(results)} chunks | ~{len(output) // CHARS_PER_TOKEN} tokens | {elapsed:.4f}s")


def main():
    if len(sys.argv) >= 2 and sys.argv[1] == "build":
        build()
        return
    if len(sys.argv) >= 3 and sys.argv[1] == "search":
        search(" ".join(sys.argv[2:]))
        return
    print("Usage: python3 .agents/scripts/doc_engine.py build | search \"<keywords>\"")
    sys.exit(1)


if __name__ == "__main__":
    main()
