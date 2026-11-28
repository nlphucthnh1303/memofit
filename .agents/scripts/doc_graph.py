import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs"
ROUTER_REL = "00-ROUTER.md"
NAV_PREFIX = "## Smart Links · "
FRONTMATTER_PATTERN = re.compile(r"\A---\n.*?\n---\n\n?", re.DOTALL)
FEATURE_CODE_PATTERN = re.compile(r"FEAT-[A-Z]+-\d{3}")
HEADING_PATTERN = re.compile(r"^(#{2,3})\s+(.+?)\s*$")
WIKILINK_PATTERN = re.compile(r"\[\[([^\]|\\]+)(?:\\?\|[^\]]*)?\]\]")
LABEL_PATTERN = re.compile(r"\[(AUTO-SKIP|READ-IF: [^\]]+)\] $")
CODE_PATH_PATTERN = re.compile(r"`((?:memofit-web|memofit-admin|memofit-api)/[\w./\-\[\]]+)`")
ENDPOINT_PATTERN = re.compile(r"\b(GET|POST|PUT|PATCH|DELETE)\s+(/api/[\w\-/{}:.]+)")
TABLE_ROW_PATTERN = re.compile(r"^\|\s*`(FEAT-[A-Z]+-\d{3})`\s*\|(.*)\|\s*$")
MAX_SECTION_LINES = 60

DB_SPEC = "architecture/enterprise-crm-billing-database-spec.md"
API_STANDARDS = "architecture/api-standards.md"
ENV_DICTIONARY = "architecture/environment-variables-dictionary.md"
ACTIVE_RULES = "rules/active-rules.md"
DATA_FLOWS = "architecture/system-flows/system-architecture-and-data-flows.md"
SRS_FLOW = "architecture/system-flows/unit-progress-and-srs-flow.md"
ECOSYSTEM_SPEC = "architecture/multi-project-ecosystem-specification.md"
TOEIC_ARCH = "architecture/toeic-4skills-system-architecture.md"
TABS_MAP = "architecture/project-tabs-and-features-map.md"
MASTER_INDEX = "features/master-feature-index.md"
FEATURE_MATRIX = "features/system-database-and-feature-matrix.md"
DB_OPTIMIZATION = "architecture/database-optimization-analysis.md"
AUTH_DIR = "02-features/feat-auth-001-xac-thuc-nguoi-dung"

LEAF_FILES = {
    ACTIVE_RULES,
    "03-rules/custom-agent-rules.md",
    API_STANDARDS,
    ENV_DICTIONARY,
    DB_SPEC,
    "architecture/enterprise-database-schema-specification.md",
    "architecture/clean-learning-database-specification.md",
    DB_OPTIMIZATION,
    "CONVERSATION_SUMMARY.md",
    "ai/framework-migration/MULTI-REPO-SETUP-REPORT.md",
}
LEAF_NAMES = {"test-spec.md", "changelog.md", "03-changelog.md"}

SUMMARY_API = "endpoint `/api/v1/` kebab-case danh từ số nhiều, response envelope `{success, data, timestamp}`, lỗi RFC 7807 `application/problem+json`"
SUMMARY_ENV = "mọi secret và ngưỡng nghiệp vụ lấy từ `.env` (fail-fast khi thiếu) hoặc bảng `system_configurations`, cấm hardcode"
SUMMARY_RULES = "Zero-Comment, camelCase/PascalCase/kebab-case, cấm mock/hardcode/fallback giả, không tự thêm `helperText`, mọi endpoint có Swagger `/api-docs`"
SUMMARY_DB = "28 bảng Prisma chia 7 phân hệ (RBAC & AI, CRM, thuê bao PayOS, lộ trình, từ vựng, đề thi, tiến trình SM-2)"

STANDALONE = {
    "CONVERSATION_SUMMARY.md": ("Session Summary Multi-Repo", []),
    "01-architecture/system-flow-overview.md": ("System Flow Overview", [
        (DATA_FLOWS, "READ-IF: sửa luồng OTP→JWT, phiên học 3 bước hoặc thanh toán PayOS", "Luồng chi tiết 6 tầng: OTP Email → JWT stateless, Unit Session 3 bước, VietQR PayOS + thu hồi tự động"),
        (SRS_FLOW, "READ-IF: sửa thuật toán SM-2 hoặc lưu tiến độ unit", "SM-2 cập nhật `ease_factor`, `interval_days`, `next_review_date` theo công thức EF' = EF + (0.1 - (5 - q)(0.08 + (5 - q)0.02))"),
        (API_STANDARDS, "AUTO-SKIP", "Quy ước API: " + SUMMARY_API),
    ]),
    "01-architecture/multi-project-ecosystem-specification.md": ("Ecosystem Stub", [
        (ECOSYSTEM_SPEC, "READ-IF: cần cây thư mục chi tiết hoặc ma trận tính năng của 3 repo", "Bản đầy đủ: `memofit-web` (React + Vite), `memofit-admin` (Angular 21 SSR), `memofit-api` (Express 5 + Prisma + PostgreSQL)"),
    ]),
    DB_SPEC: ("DB 28 Bảng", []),
    ENV_DICTIONARY: ("Env Dictionary", []),
    "architecture/project-wbs-master-roadmap.md": ("WBS Roadmap", [
        (MASTER_INDEX, "READ-IF: cần bảng tra toàn bộ 111 mã FEAT theo phân hệ và `feature_db.py search` không trả kết quả", "111 tính năng chia 4 phần: 28 màn hình web, 25 màn hình admin, 8 nền tảng UI, 50 dịch vụ backend"),
    ]),
    ECOSYSTEM_SPEC: ("Ecosystem Spec", [
        (DB_SPEC, "READ-IF: thay đổi cột, quan hệ hoặc migration Prisma", "Schema chuẩn: " + SUMMARY_DB),
        (ENV_DICTIONARY, "AUTO-SKIP", "Cấu hình: " + SUMMARY_ENV),
    ]),
    TOEIC_ARCH: ("TOEIC 4-Skills Architecture", [
        (TABS_MAP, "READ-IF: cần bảng đối chiếu toàn bộ tab Web, Admin và endpoint API", "Bản đồ tab & màn hình 3 project: 9 tab `memofit-web`, 18 route `memofit-admin`, endpoint `/api/v1/toeic/*`"),
        (DB_SPEC, "READ-IF: thay đổi cột, quan hệ hoặc migration Prisma", "Schema chuẩn: " + SUMMARY_DB),
        (API_STANDARDS, "AUTO-SKIP", "Chuẩn API: " + SUMMARY_API),
        (ACTIVE_RULES, "AUTO-SKIP", "Quy tắc lõi: " + SUMMARY_RULES),
    ]),
    TABS_MAP: ("3-Repo Tabs & Features Map", [
        (DB_SPEC, "AUTO-SKIP", "Schema chuẩn: " + SUMMARY_DB),
        (API_STANDARDS, "AUTO-SKIP", "Chuẩn API: " + SUMMARY_API),
        (ACTIVE_RULES, "AUTO-SKIP", "Quy tắc lõi: " + SUMMARY_RULES),
    ]),
    "architecture/clean-learning-database-specification.md": ("Clean DB 18 Bảng", []),
    "architecture/system-architecture-and-api-spec.md": ("System API Spec", [
        (API_STANDARDS, "AUTO-SKIP", "Chuẩn API: " + SUMMARY_API),
        (DB_SPEC, "READ-IF: thay đổi cột, quan hệ hoặc migration Prisma", "Schema chuẩn: " + SUMMARY_DB),
        (ENV_DICTIONARY, "AUTO-SKIP", "Cấu hình: " + SUMMARY_ENV),
    ]),
    API_STANDARDS: ("API Standards", []),
    "architecture/enterprise-database-schema-specification.md": ("Enterprise DB Schema", []),
    DB_OPTIMIZATION: ("DB Optimization 26 Bảng", []),
    "03-rules/custom-agent-rules.md": ("Custom Agent Rules", []),
    "00-index/feature-registry.md": ("Feature Registry", [
        (f"{AUTH_DIR}/01-plan.md", "READ-IF: task chạm FEAT-AUTH-001 (đăng ký, OTP, đăng nhập JWT)", "FEAT-AUTH-001 `COMPLETED`: đăng ký, OTP 6 số qua email, JWT access + refresh, đổi và khôi phục mật khẩu"),
    ]),
    ACTIVE_RULES: ("Active Rules", []),
    MASTER_INDEX: ("Master Feature Index", [
        (DB_SPEC, "AUTO-SKIP", "Schema chuẩn: " + SUMMARY_DB),
    ]),
    "features/system-feature-catalog.md": ("Feature Catalog", [
        (FEATURE_MATRIX, "READ-IF: cần ánh xạ chức năng ↔ bảng dữ liệu", "Ma trận 28 bảng × chức năng: 19 chức năng web, 20 chức năng admin, 11 dịch vụ API"),
        (DB_SPEC, "AUTO-SKIP", "Schema chuẩn: " + SUMMARY_DB),
    ]),
    FEATURE_MATRIX: ("Feature DB Matrix", [
        (DB_SPEC, "READ-IF: cần định nghĩa cột chi tiết của một bảng", "Schema chuẩn: " + SUMMARY_DB),
    ]),
    "features/system-expansion-analysis.md": ("Expansion Analysis", [
        (DB_OPTIMIZATION, "AUTO-SKIP", "Phân tích lịch sử rút gọn 42 → 26 bảng, gộp bảng lookup thành ENUM/cấu hình"),
        (DB_SPEC, "AUTO-SKIP", "Schema chuẩn hiện hành: " + SUMMARY_DB),
    ]),
    DATA_FLOWS: ("System Data Flows", [
        (SRS_FLOW, "READ-IF: sửa thuật toán SM-2 hoặc lưu tiến độ unit", "SM-2 cập nhật `ease_factor`, `interval_days`, `next_review_date`; unit 3 bước nạp từ mới vào hàng đợi SRS"),
        (API_STANDARDS, "AUTO-SKIP", "Chuẩn API: " + SUMMARY_API),
        (DB_SPEC, "AUTO-SKIP", "Schema chuẩn: " + SUMMARY_DB),
    ]),
    SRS_FLOW: ("SM-2 SRS Flow", [
        (DB_SPEC, "AUTO-SKIP", "Bảng tiến trình: `user_vocabulary_progress`, `user_path_progress`, `quiz_sessions` thuộc phân hệ 7"),
    ]),
    "ai/framework-migration/MULTI-REPO-SETUP-REPORT.md": ("Multi-Repo Setup Report", []),
}


def wikilink(rel, alias=None):
    target = rel[:-3] if rel.endswith(".md") else rel
    return f"[[{target}|{alias}]]" if alias else f"[[{target}]]"


def labeled(label, rel, alias=None):
    return f"[{label}] {wikilink(rel, alias)}"


def layerOf(rel):
    if rel == ROUTER_REL:
        return "1-hub"
    if rel in LEAF_FILES or Path(rel).name in LEAF_NAMES:
        return "3-leaf"
    return "2-spoke"


def readText(rel):
    path = DOCS / rel
    return path.read_text(encoding="utf-8") if path.exists() else ""


def stripManaged(text):
    text = FRONTMATTER_PATTERN.sub("", text, count=1)
    index = text.find("\n" + NAV_PREFIX)
    if index != -1:
        text = text[:index].rstrip()
        while text.endswith("---"):
            text = text[:-3].rstrip()
        text += "\n"
    return text


def loadKnownTables():
    tables = set()
    tables.update(re.findall(r"`([a-z]+(?:_[a-z]+)*)`", "\n".join(readText(DB_SPEC).splitlines()[:24])))
    schema = ROOT / "memofit-api" / "prisma" / "schema.prisma"
    if schema.exists():
        tables.update(re.findall(r"^model\s+(\w+)", schema.read_text(encoding="utf-8"), re.MULTILINE))
    return {table for table in tables if len(table) > 3}


def unique(items, limit):
    seen = []
    for item in items:
        if item and item not in seen:
            seen.append(item)
    return seen[:limit]


def fieldValue(text, label):
    match = re.search(rf"\*\*{label}\*\*:\s*`([^`]+)`", text)
    return match.group(1) if match else ""


def featureTitle(text, code):
    match = re.search(r"^#\s+.*?\]\s*-\s*(.+)$", text, re.MULTILINE)
    if match:
        return match.group(1).strip()
    match = re.search(r"^#\s+.*?:\s*(.+)$", text, re.MULTILINE)
    return match.group(1).strip() if match else code


def shortTitle(title):
    words = re.sub(r"\(.*?\)", "", title).split()
    return " ".join(words[:8])


def collectFeatures(knownTables):
    features = {}
    directories = sorted(DOCS.glob("features/*/FEAT-*")) + sorted(DOCS.glob("02-features/feat-*"))
    for directory in directories:
        if not directory.is_dir():
            continue
        codeMatch = FEATURE_CODE_PATTERN.search(directory.name.upper())
        if not codeMatch:
            continue
        rel = str(directory.relative_to(DOCS))
        isLegacy = rel.startswith("02-features/")
        names = {
            "plan": "01-plan.md" if isLegacy else "plan.md",
            "spec": "02-flow.md" if isLegacy else "technical-spec.md",
            "test": "test-spec.md",
            "log": "03-changelog.md" if isLegacy else "changelog.md",
        }
        texts = {key: readText(f"{rel}/{name}") for key, name in names.items()}
        combined = stripManaged(texts["plan"]) + "\n" + stripManaged(texts["spec"])
        code = codeMatch.group(0)
        lowered = combined.lower()
        endpoints = unique([f"{method} {path}" for method, path in ENDPOINT_PATTERN.findall(combined)], 4)
        tables = unique([table for table in sorted(knownTables) if re.search(rf"(?<![\w/]){table}(?![\w/])", lowered)], 6)
        statusMatch = re.search(r"\*\*Trạng thái:?\*\*:?\s*`?([A-Za-z_]+)`?", texts["plan"])
        logDates = re.findall(r"^## \[(\d{4}-\d{2}-\d{2})\]", texts["log"], re.MULTILINE)
        features[code] = {
            "code": code,
            "dir": rel,
            "names": names,
            "title": featureTitle(texts["plan"] or texts["spec"], code),
            "taskId": fieldValue(texts["plan"], "Task ID"),
            "subproject": fieldValue(texts["plan"], "Phân hệ mục tiêu") or fieldValue(texts["spec"], "Phân hệ"),
            "status": statusMatch.group(1) if statusMatch else "Planned",
            "latestLog": max(logDates) if logDates else "",
            "files": unique(CODE_PATH_PATTERN.findall(combined), 8),
            "endpoints": endpoints,
            "tables": tables,
            "testCases": len(set(re.findall(rf"TC-{code}-\d+", texts["test"]))),
        }
    return features


def featureKeywords(feature):
    titleWords = [word.lower() for word in re.findall(r"[A-Za-z0-9]{3,}", feature["title"])]
    paths = [endpoint.split(" ", 1)[1] for endpoint in feature["endpoints"]]
    return unique([feature["code"], feature["taskId"], feature["subproject"]] + feature["tables"] + paths + titleWords, 20)


def codeList(items, limit=3):
    return ", ".join(f"`{item}`" for item in items[:limit])


def specSummary(feature):
    parts = []
    if feature["endpoints"]:
        parts.append("endpoint " + codeList(feature["endpoints"], 2))
    if feature["tables"]:
        parts.append("bảng " + codeList(feature["tables"]))
    if feature["files"]:
        parts.append("file chính " + codeList(feature["files"], 2))
    return "; ".join(parts) if parts else "DTO, luồng sequence và biến cấu hình riêng của tính năng"


def testSummary(feature):
    count = feature["testCases"]
    scope = "Happy Path, Boundary, Negative/Security, Concurrency, Anti-Cheat"
    if count:
        return f"{count} test case `TC-{feature['code']}-01`…`TC-{feature['code']}-{count:02d}` ({scope})"
    return f"kịch bản kiểm thử {scope}"


def logSummary(feature):
    latest = f", cập nhật gần nhất {feature['latestLog']}" if feature["latestLog"] else ""
    return f"trạng thái `{feature['status']}`{latest}"


def featureLinks(feature, kind):
    base = feature["dir"]
    names = feature["names"]
    code = feature["code"]
    testLink = (f"{base}/{names['test']}", f"READ-IF: viết hoặc chạy test cho {code}", f"Kiểm thử {code}: {testSummary(feature)}")
    logLink = (f"{base}/{names['log']}", "AUTO-SKIP", f"Lịch sử {code}: {logSummary(feature)}")
    if kind == "plan":
        links = [
            (f"{base}/{names['spec']}", f"READ-IF: viết hoặc sửa code, API, DTO, DB của {code}", f"Đặc tả kỹ thuật {code}: {specSummary(feature)}"),
            testLink,
            logLink,
            (ACTIVE_RULES, "AUTO-SKIP", "Quy tắc lõi: " + SUMMARY_RULES),
        ]
        return links
    links = [(testLink[0], "AUTO-SKIP", testLink[2]), logLink]
    if feature["tables"]:
        tables = codeList(feature["tables"], 6)
        links.append((DB_SPEC, "AUTO-SKIP", f"Bảng dữ liệu {code}: {tables} thuộc schema 28 bảng"))
    if feature["endpoints"] or feature["subproject"] == "memofit-api":
        links.append((API_STANDARDS, "AUTO-SKIP", "Chuẩn API: " + SUMMARY_API))
    links.append((ENV_DICTIONARY, "AUTO-SKIP", "Cấu hình: " + SUMMARY_ENV))
    return links


def renderNav(tag, links):
    lines = [f"{NAV_PREFIX}{tag}", ""]
    for rel, label, sentence in links:
        alias = Path(rel).stem if "/FEAT-" not in rel and "/feat-" not in rel else f"{FEATURE_CODE_PATTERN.search(rel.upper()).group(0)} · {Path(rel).stem}"
        lines.append(f"- {sentence} ({labeled(label, rel, alias)}).")
    return "\n".join(lines) + "\n"


def suffixHeadings(body, tag):
    output = []
    inFence = False
    suffix = f" · {tag}"
    for line in body.splitlines():
        if line.lstrip().startswith("```"):
            inFence = not inFence
        match = None if inFence else HEADING_PATTERN.match(line)
        if match and not line.startswith(NAV_PREFIX) and not match.group(2).endswith(suffix) and tag not in match.group(2):
            line = f"{match.group(1)} {match.group(2)}{suffix}"
        output.append(line)
    return "\n".join(output) + "\n"


def linkMasterIndexRows(body, features):
    output = []
    for line in body.splitlines():
        match = TABLE_ROW_PATTERN.match(line)
        if match and match.group(1) in features:
            feature = features[match.group(1)]
            cells = match.group(2).split("|")
            planRel = f"{feature['dir']}/{feature['names']['plan']}"
            cells[-1] = f" {labeled('AUTO-SKIP', planRel)} "
            line = f"| `{feature['code']}` |" + "|".join(cells) + "|"
        output.append(line)
    return "\n".join(output) + "\n"


def yamlString(value):
    return json.dumps(value, ensure_ascii=False)


def renderFrontmatter(docId, layer, keywords, relatedCode, links):
    readIfLinks = [(rel, label) for rel, label, _ in links if label.startswith("READ-IF")]
    lines = [
        "---",
        f"id: {docId}",
        f"layer: {layer}",
        "keywords: [" + ", ".join(yamlString(keyword) for keyword in keywords) + "]",
        "related_code: [" + ", ".join(yamlString(path) for path in relatedCode) + "]",
    ]
    if readIfLinks:
        lines.append("ai_links:")
        for rel, label in readIfLinks:
            lines.append(f"  - target: {yamlString(wikilink(rel))}")
            lines.append(f"    when: {yamlString(label[len('READ-IF: '):])}")
    else:
        lines.append("ai_links: []")
    lines.append("---")
    return "\n".join(lines) + "\n\n"


def docIdOf(rel):
    return re.sub(r"[^a-z0-9]+", "-", rel[:-3].lower()).strip("-")


def standaloneKeywords(rel, body, tag, knownTables):
    lowered = body.lower()
    tables = [table for table in sorted(knownTables) if re.search(rf"(?<![\w/]){table}(?![\w/])", lowered)]
    routes = unique(re.findall(r"`(/api/[\w\-/{}]+)`", body), 6)
    tagWords = [word.lower() for word in re.findall(r"[A-Za-z0-9\-]{3,}", tag)]
    return unique(tagWords + [Path(rel).stem] + routes + tables, 20)


def standaloneCode(body):
    paths = CODE_PATH_PATTERN.findall(body)
    if paths:
        return unique(paths, 10)
    return unique([name for name in ("memofit-api", "memofit-web", "memofit-admin") if f"`{name}`" in body], 3)


def normalizeFile(rel, features, featureByFile, knownTables):
    path = DOCS / rel
    original = path.read_text(encoding="utf-8")
    body = stripManaged(original)
    layer = layerOf(rel)
    if rel in featureByFile:
        feature, kind = featureByFile[rel]
        tag = f"{feature['code']} {shortTitle(feature['title'])}"
        links = featureLinks(feature, kind) if kind in ("plan", "spec") else []
        keywords = featureKeywords(feature)
        relatedCode = feature["files"] or ([feature["subproject"]] if feature["subproject"] else [])
    elif rel in STANDALONE:
        tag, links = STANDALONE[rel]
        keywords = standaloneKeywords(rel, body, tag, knownTables)
        relatedCode = standaloneCode(body)
    else:
        return None
    if layer == "3-leaf":
        links = []
    body = suffixHeadings(body, tag)
    if rel == MASTER_INDEX:
        body = linkMasterIndexRows(body, features)
    if links:
        body = body.rstrip() + "\n\n---\n\n" + renderNav(tag, links)
    content = renderFrontmatter(docIdOf(rel), layer, keywords, relatedCode, links) + body
    if content != original:
        path.write_text(content, encoding="utf-8")
        return True
    return False


def buildFeatureIndex(features):
    featureByFile = {}
    for feature in features.values():
        for kind, name in feature["names"].items():
            featureByFile[f"{feature['dir']}/{name}"] = (feature, kind)
    return featureByFile


def allDocs():
    return sorted(str(path.relative_to(DOCS)) for path in DOCS.rglob("*.md"))


def apply():
    knownTables = loadKnownTables()
    features = collectFeatures(knownTables)
    featureByFile = buildFeatureIndex(features)
    changed = unchanged = skipped = 0
    skippedFiles = []
    for rel in allDocs():
        if rel == ROUTER_REL:
            continue
        result = normalizeFile(rel, features, featureByFile, knownTables)
        if result is None:
            skipped += 1
            skippedFiles.append(rel)
        elif result:
            changed += 1
        else:
            unchanged += 1
    print(f"Features: {len(features)} | changed: {changed} | unchanged: {unchanged} | skipped: {skipped}")
    for rel in skippedFiles:
        print(f"  SKIPPED (chưa phân loại): {rel}")


def bodyOf(text):
    return FRONTMATTER_PATTERN.sub("", text, count=1)


def findCycle(graph):
    state = {}
    stack = []

    def visit(node):
        state[node] = 1
        stack.append(node)
        for target in graph.get(node, []):
            if state.get(target) == 1:
                return stack[stack.index(target):] + [target]
            if state.get(target) is None:
                cycle = visit(target)
                if cycle:
                    return cycle
        stack.pop()
        state[node] = 2
        return None

    for node in list(graph):
        if state.get(node) is None:
            cycle = visit(node)
            if cycle:
                return cycle
    return None


def check():
    errors = []
    graph = {}
    layers = {}
    linkCount = autoSkip = readIf = 0
    longSections = []
    existing = {rel[:-3] for rel in allDocs()}
    for rel in allDocs():
        text = readText(rel)
        layers[rel[:-3]] = layerOf(rel)
        if not text.startswith("---\n"):
            errors.append(f"MISSING_FRONTMATTER {rel}")
        body = bodyOf(text)
        targets = []
        for match in WIKILINK_PATTERN.finditer(body):
            linkCount += 1
            target = match.group(1)
            targets.append(target)
            prefix = LABEL_PATTERN.search(body[:match.start()][-200:])
            if not prefix:
                errors.append(f"UNLABELED_LINK {rel} -> {target}")
            elif prefix.group(1) == "AUTO-SKIP":
                autoSkip += 1
            else:
                readIf += 1
                if layerOf(rel) == "3-leaf":
                    errors.append(f"LEAF_READ_IF {rel} -> {target}")
            if target not in existing:
                errors.append(f"BROKEN_LINK {rel} -> {target}")
        graph[rel[:-3]] = targets
        sectionStart, sectionTitle = 0, None
        lines = body.splitlines()
        for index, line in enumerate(lines + ["## END"]):
            if HEADING_PATTERN.match(line):
                if sectionTitle and index - sectionStart > MAX_SECTION_LINES:
                    longSections.append(f"{rel} :: {sectionTitle[:70]} ({index - sectionStart} dòng)")
                sectionStart, sectionTitle = index, line
    for source, targets in graph.items():
        for target in targets:
            if layers.get(target, "9") < layers.get(source, "0"):
                errors.append(f"UPWARD_LINK {source} ({layers[source]}) -> {target} ({layers[target]})")
    cycle = findCycle(graph)
    if cycle:
        errors.append("CYCLE " + " -> ".join(cycle))
    tierCounts = {}
    for layer in layers.values():
        tierCounts[layer] = tierCounts.get(layer, 0) + 1
    print(f"Files: {len(layers)} | tiers: {dict(sorted(tierCounts.items()))}")
    print(f"Wikilinks: {linkCount} | AUTO-SKIP: {autoSkip} | READ-IF: {readIf}")
    print(f"Sections > {MAX_SECTION_LINES} dòng: {len(longSections)}")
    for item in longSections:
        print(f"  LONG {item}")
    print(f"Errors: {len(errors)}")
    for error in errors[:50]:
        print(f"  {error}")
    if errors:
        sys.exit(1)


def main():
    command = sys.argv[1] if len(sys.argv) > 1 else ""
    if command == "apply":
        apply()
    elif command == "check":
        check()
    else:
        print("Usage: python3 .agents/scripts/doc_graph.py apply | check")
        sys.exit(1)


if __name__ == "__main__":
    main()
