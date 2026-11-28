import json
import re
import sqlite3
import sys
import time
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[2]
DB_PATH = ROOT_DIR / ".agents" / "docs_fts.db"
DOCS_DIR = ROOT_DIR / "docs"
FEATURES_DB_PATH = DOCS_DIR / "features" / "features-db.json"
BLACKLIST_FILES = {"AI_FRAMEWORK_AND_SKILLS_EXPORT.md"}
ARCHIVE_DIRS = {"summaries"}
RESULT_LIMIT = 3
MAX_CHUNK_CHARS = 1000
MAX_OUTPUT_CHARS = 3200
BM25_WEIGHTS = "1.0, 5.0, 4.0, 1.0"
HEADING_PATTERN = re.compile(r"^(#{2,3})\s+(.+)$")


def normalizeText(text):
    return text.replace("đ", "d").replace("Đ", "D")


def extractFrontmatter(content):
    keywords = ""
    body = content
    if content.startswith("---"):
        parts = content.split("---", 2)
        if len(parts) >= 3:
            frontmatterText = parts[1]
            body = parts[2]
            listMatch = re.search(r"keywords:\s*\[(.*?)\]", frontmatterText, re.DOTALL)
            if listMatch:
                items = [k.strip().strip("'\"") for k in listMatch.group(1).split(",")]
                keywords = " ".join(k for k in items if k)
            else:
                lineMatch = re.search(r"keywords:\s*(.+)", frontmatterText)
                if lineMatch:
                    keywords = lineMatch.group(1).strip()
    return keywords, body


def loadFeatureKeywords():
    if not FEATURES_DB_PATH.exists():
        return {}
    try:
        features = json.loads(FEATURES_DB_PATH.read_text(encoding="utf-8")).get("features", [])
    except Exception:
        return {}
    keywordsByDir = {}
    for feature in features:
        anchorPath = feature.get("planPath") or feature.get("docPath") or ""
        if not anchorPath:
            continue
        featureDir = (ROOT_DIR / anchorPath).parent.resolve()
        parts = [
            feature.get("featureCode", ""),
            feature.get("title", ""),
            feature.get("module", ""),
            feature.get("repository", ""),
            feature.get("status", ""),
            feature.get("cluster", ""),
            " ".join(feature.get("contracts", []) or []),
        ]
        keywordsByDir[featureDir] = " ".join(p for p in parts if p)
    return keywordsByDir


def chunkMarkdown(content, fallbackTitle):
    chunks = []
    currentTitle = fallbackTitle
    currentLines = []
    for line in content.split("\n"):
        match = HEADING_PATTERN.match(line)
        if match:
            text = "\n".join(currentLines).strip()
            if text:
                chunks.append((currentTitle, text))
            currentLines = []
            currentTitle = match.group(2).strip()
        else:
            currentLines.append(line)
    text = "\n".join(currentLines).strip()
    if text:
        chunks.append((currentTitle, text))
    if not chunks and content.strip():
        chunks.append((fallbackTitle, content.strip()))
    return chunks


def resolveKind(mdPath):
    relativeParts = mdPath.relative_to(DOCS_DIR).parts
    return "archive" if relativeParts and relativeParts[0] in ARCHIVE_DIRS else "doc"


def buildIndex():
    startTime = time.perf_counter()
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    if DB_PATH.exists():
        DB_PATH.unlink()
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute(
        "CREATE TABLE chunks (id INTEGER PRIMARY KEY, file_path TEXT, section_title TEXT, keywords TEXT, kind TEXT, content TEXT)"
    )
    cur.execute(
        "CREATE VIRTUAL TABLE docs_index USING fts5(file_path, section_title, keywords, content, tokenize='unicode61 remove_diacritics 2')"
    )
    featureKeywords = loadFeatureKeywords()
    fileCount = 0
    chunkCount = 0
    for mdPath in sorted(DOCS_DIR.rglob("*.md")):
        if mdPath.name in BLACKLIST_FILES or ".obsidian" in mdPath.parts:
            continue
        try:
            rawText = mdPath.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            continue
        frontmatterKeywords, body = extractFrontmatter(rawText)
        keywords = " ".join(
            k for k in (frontmatterKeywords, featureKeywords.get(mdPath.parent.resolve(), "")) if k
        )
        relativePath = str(mdPath.relative_to(ROOT_DIR))
        kind = resolveKind(mdPath)
        for sectionTitle, chunkText in chunkMarkdown(body, mdPath.stem):
            cur.execute(
                "INSERT INTO chunks (file_path, section_title, keywords, kind, content) VALUES (?, ?, ?, ?, ?)",
                (relativePath, sectionTitle, keywords, kind, chunkText),
            )
            cur.execute(
                "INSERT INTO docs_index (rowid, file_path, section_title, keywords, content) VALUES (?, ?, ?, ?, ?)",
                (
                    cur.lastrowid,
                    normalizeText(relativePath),
                    normalizeText(sectionTitle),
                    normalizeText(keywords),
                    normalizeText(chunkText),
                ),
            )
            chunkCount += 1
        fileCount += 1
    conn.commit()
    conn.close()
    elapsed = time.perf_counter() - startTime
    print(f"Indexed {fileCount} files ({chunkCount} chunks) in {elapsed:.3f}s -> {DB_PATH.relative_to(ROOT_DIR)}")


def tokenizeQuery(queryText):
    tokens = [re.sub(r"[^\w\s-]", "", normalizeText(word)).strip("-").strip() for word in queryText.split()]
    return [t for t in tokens if t]


def runQuery(cur, ftsQuery, includeArchive):
    kindFilter = "" if includeArchive else "AND c.kind = 'doc'"
    cur.execute(
        f"""
        SELECT c.file_path, c.section_title, c.keywords, c.content, bm25(docs_index, {BM25_WEIGHTS}) AS rank
        FROM docs_index
        JOIN chunks c ON c.id = docs_index.rowid
        WHERE docs_index MATCH ? {kindFilter}
        ORDER BY rank
        LIMIT {RESULT_LIMIT}
        """,
        (ftsQuery,),
    )
    return cur.fetchall()


def isIndexStale():
    if not DB_PATH.exists():
        return True
    indexTime = DB_PATH.stat().st_mtime
    if FEATURES_DB_PATH.exists() and FEATURES_DB_PATH.stat().st_mtime > indexTime:
        return True
    return any(p.stat().st_mtime > indexTime for p in DOCS_DIR.rglob("*.md"))


def searchIndex(queryText, includeArchive):
    if isIndexStale():
        buildIndex()
    startTime = time.perf_counter()
    tokens = tokenizeQuery(queryText)
    if not tokens:
        print("Empty search query.")
        return
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    strictQuery = " ".join(f'"{t}"' for t in tokens)
    looseQuery = " OR ".join(f'"{t}"*' for t in tokens)
    mode = "AND"
    try:
        rows = runQuery(cur, strictQuery, includeArchive)
    except sqlite3.OperationalError:
        rows = []
    if not rows:
        mode = "OR"
        rows = runQuery(cur, looseQuery, includeArchive)
    conn.close()
    elapsed = time.perf_counter() - startTime
    print(f"--- doc search: '{queryText}' ({elapsed:.4f}s, {len(rows)} results, match={mode}) ---")
    totalChars = 0
    for index, (filePath, sectionTitle, keywords, body, rank) in enumerate(rows, 1):
        if totalChars >= MAX_OUTPUT_CHARS:
            break
        cleanBody = re.sub(r"\n{3,}", "\n\n", body).strip()
        budget = min(MAX_CHUNK_CHARS, MAX_OUTPUT_CHARS - totalChars)
        if len(cleanBody) > budget:
            cleanBody = cleanBody[:budget] + "..."
        totalChars += len(cleanBody)
        print(f"\n[{index}] {filePath} # {sectionTitle} (rank: {rank:.2f})")
        if keywords:
            print(f"Keywords: {keywords[:200]}")
        print(cleanBody)


def main():
    args = sys.argv[1:]
    if not args or args[0] not in {"build", "search"}:
        print("Usage: python3 .agents/scripts/doc_engine.py build | search <query> [--all]")
        sys.exit(1)
    if args[0] == "build":
        buildIndex()
        return
    includeArchive = "--all" in args
    queryParts = [a for a in args[1:] if a != "--all"]
    if not queryParts:
        print("Provide query for search.")
        sys.exit(1)
    searchIndex(" ".join(queryParts), includeArchive)


if __name__ == "__main__":
    main()
