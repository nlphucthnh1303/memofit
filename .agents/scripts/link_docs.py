import json
import re
import sys
from collections import defaultdict
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[2]
DOCS_DIR = ROOT_DIR / "docs"
FEATURES_DB_PATH = DOCS_DIR / "features" / "features-db.json"
RELATED_KEY = "related"
FEATURE_CODE_PATTERN = re.compile(r"\bFEAT-[A-Z]+-\d{3}\b")
SIBLING_DOCS = ("technical-spec", "test-spec", "changelog")
GENERIC_STEMS = {"readme", "index", "changelog", "plan", "technical-spec", "test-spec", "00-router"}
MIN_STEM_LENGTH = 10
HUB_STEMS = {"00-router", "index", "readme", "system-feature-catalog", "system-database-and-feature-matrix", "project-wbs-master-roadmap"}
FLOW_DIRS = (("architecture", "system-flows"), ("summaries",))
LAYER_HUB = 1
LAYER_FLOW = 2
LAYER_FEATURE = 3
LAYER_LEAF = 4


def vaultLink(mdPath):
    return mdPath.relative_to(DOCS_DIR).with_suffix("").as_posix()


def splitFrontmatter(text):
    if text.startswith("---\n"):
        end = text.find("\n---", 4)
        if end != -1:
            closeEnd = text.find("\n", end + 4)
            closeEnd = len(text) if closeEnd == -1 else closeEnd + 1
            return text[4:end].split("\n"), text[closeEnd:]
    return None, text


def stripRelatedBlock(frontmatterLines):
    result = []
    skipping = False
    for line in frontmatterLines:
        if line.startswith(f"{RELATED_KEY}:"):
            skipping = True
            continue
        if skipping and (line.startswith("  ") or line.startswith("- ") or not line.strip()):
            continue
        skipping = False
        result.append(line)
    return result


def renderDocument(frontmatterLines, body, relatedLinks):
    lines = stripRelatedBlock(frontmatterLines or [])
    if relatedLinks:
        lines.append(f"{RELATED_KEY}:")
        lines.extend(f'  - "[[{target}|{alias}]]"' for target, alias in relatedLinks)
    if not lines:
        return body
    return "---\n" + "\n".join(lines) + "\n---\n" + body


def loadFeatures():
    features = json.loads(FEATURES_DB_PATH.read_text(encoding="utf-8")).get("features", [])
    featureByCode = {}
    for feature in features:
        anchor = feature.get("planPath") or feature.get("docPath")
        if not anchor:
            continue
        folder = (ROOT_DIR / anchor).parent
        planPath = folder / "plan.md"
        if not planPath.exists():
            continue
        featureByCode[feature["featureCode"]] = {"folder": folder, "plan": planPath, "data": feature}
    return featureByCode


def resolveLayer(mdPath, codeByFolder):
    stem = mdPath.stem.lower()
    relativeParts = mdPath.relative_to(DOCS_DIR).parts
    if len(relativeParts) == 1 or stem in HUB_STEMS or stem.startswith("master-"):
        return LAYER_HUB
    if any(relativeParts[: len(prefix)] == prefix for prefix in FLOW_DIRS):
        return LAYER_FLOW
    if mdPath.parent in codeByFolder and stem == "plan":
        return LAYER_FEATURE
    return LAYER_LEAF


def findCycle(edges):
    state = {}
    for start in list(edges):
        if start in state:
            continue
        stack = [(start, iter(edges.get(start, ())))]
        state[start] = 1
        while stack:
            node, children = stack[-1]
            child = next(children, None)
            if child is None:
                state[node] = 2
                stack.pop()
                continue
            if state.get(child) == 1:
                return [n for n, _ in stack] + [child]
            if child not in state:
                state[child] = 1
                stack.append((child, iter(edges.get(child, ()))))
    return None


def collectEdges(featureByCode):
    allDocs = sorted(p for p in DOCS_DIR.rglob("*.md") if ".obsidian" not in p.parts)
    codeByFolder = {info["folder"]: code for code, info in featureByCode.items()}
    layerByDoc = {doc: resolveLayer(doc, codeByFolder) for doc in allDocs}
    edges = defaultdict(dict)

    def addEdge(source, target, alias, allowSameLayer=False):
        if source == target or target not in layerByDoc:
            return
        sourceLayer = layerByDoc[source]
        targetLayer = layerByDoc[target]
        if sourceLayer < targetLayer or (allowSameLayer and sourceLayer == targetLayer):
            edges[source].setdefault(vaultLink(target), alias)

    for code, info in featureByCode.items():
        for sibling in SIBLING_DOCS:
            addEdge(info["plan"], info["folder"] / f"{sibling}.md", f"{code} · {sibling}")
        for successor in info["data"].get("successors", []) or []:
            if successor in featureByCode:
                addEdge(info["plan"], featureByCode[successor]["plan"], f"{successor} · plan", True)
        for predecessor in info["data"].get("predecessors", []) or []:
            if predecessor in featureByCode:
                addEdge(featureByCode[predecessor]["plan"], info["plan"], f"{code} · plan", True)

    standaloneDocs = [
        p for p in allDocs
        if p.parent not in codeByFolder
        and p.stem.lower() not in GENERIC_STEMS
        and len(p.stem) >= MIN_STEM_LENGTH
        and ("-" in p.stem or "_" in p.stem)
    ]
    stemPatterns = [(doc, re.compile(rf"(?<![\w-]){re.escape(doc.stem)}(?![\w-])")) for doc in standaloneDocs]

    for doc in allDocs:
        _, body = splitFrontmatter(doc.read_text(encoding="utf-8", errors="ignore"))
        ownCode = codeByFolder.get(doc.parent)
        for code in sorted(set(FEATURE_CODE_PATTERN.findall(body))):
            if code != ownCode and code in featureByCode:
                addEdge(doc, featureByCode[code]["plan"], f"{code} · plan")
        for target, pattern in stemPatterns:
            if pattern.search(body):
                addEdge(doc, target, target.stem)
    return allDocs, edges


def applyLinks(dryRun, removeOnly):
    featureByCode = loadFeatures()
    allDocs, edges = collectEdges(featureByCode)
    graph = {vaultLink(doc): list(targets) for doc, targets in edges.items()}
    cycle = None if removeOnly else findCycle(graph)
    if cycle:
        print("Cycle detected, no files written: " + " -> ".join(cycle))
        sys.exit(1)
    changedFiles = 0
    totalLinks = 0
    for doc in allDocs:
        original = doc.read_text(encoding="utf-8", errors="ignore")
        frontmatterLines, body = splitFrontmatter(original)
        relatedLinks = [] if removeOnly else sorted(edges.get(doc, {}).items())
        totalLinks += len(relatedLinks)
        updated = renderDocument(frontmatterLines, body, relatedLinks)
        if updated != original:
            changedFiles += 1
            if not dryRun:
                doc.write_text(updated, encoding="utf-8")
    action = "remove" if removeOnly else "apply"
    prefix = "[dry-run] " if dryRun else ""
    print(f"{prefix}{action}: {changedFiles} files changed, {totalLinks} related links across {len(allDocs)} docs")


def main():
    args = sys.argv[1:]
    if not args or args[0] not in {"apply", "remove"}:
        print("Usage: python3 .agents/scripts/link_docs.py apply|remove [--dry-run]")
        sys.exit(1)
    applyLinks("--dry-run" in args, args[0] == "remove")


if __name__ == "__main__":
    main()
