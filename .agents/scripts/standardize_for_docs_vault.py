import os
import glob
import re

vault_root = "docs"
md_files = glob.glob(os.path.join(vault_root, "**/*.md"), recursive=True)

# Build a map of all files relative to vault_root without .md extension
# e.g. "features/auth/feat-auth-001-.../plan": "docs/features/auth/feat-auth-001-.../plan.md"
vault_map = {}
for f in md_files:
    rel_path = os.path.relpath(f, vault_root)
    clean_key = os.path.splitext(rel_path)[0]
    vault_map[clean_key] = f

print(f"Total vault documents: {len(vault_map)}")

# 1. First, strip leading "docs/" from any wikilink in all markdown files
modified_files = 0
for f in md_files:
    content = open(f, "r", encoding="utf-8").read()
    orig = content
    
    # Replace [[docs/something|label]] -> [[something|label]]
    # and [[docs/something]] -> [[something]]
    def fix_docs_prefix(match):
        target = match.group(1)
        rest = match.group(2) if match.group(2) else ""
        if target.startswith("docs/"):
            target = target[5:]
        return f"[[{target}{rest}]]"
        
    content = re.sub(r"\[\[(docs/[^|\]\n]+)(\|[^\]\n]+)?\]\]", fix_docs_prefix, content)
    
    if content != orig:
        with open(f, "w", encoding="utf-8") as out:
            out.write(content)
        modified_files += 1

print(f"Stripped 'docs/' prefix from links in {modified_files} files.")

# 2. For every feature directory, replace ambiguous short links [[plan]], [[technical-spec]], [[test-spec]], [[changelog]]
# with full vault-relative paths e.g. [[features/module/slug/plan|Label]]
feat_dirs = glob.glob(os.path.join(vault_root, "features/*/*"))
fixed_features = 0

for fdir in feat_dirs:
    if not os.path.isdir(fdir):
        continue
    rel_dir = os.path.relpath(fdir, vault_root) # e.g. "features/auth/feat-auth-001-..."
    plan_key = f"{rel_dir}/plan"
    spec_key = f"{rel_dir}/technical-spec"
    test_key = f"{rel_dir}/test-spec"
    log_key = f"{rel_dir}/changelog"
    
    # Check each file in fdir
    for doc_name in ["plan.md", "technical-spec.md", "test-spec.md", "changelog.md", "email-tab-redesign-plan.md"]:
        doc_path = os.path.join(fdir, doc_name)
        if not os.path.exists(doc_path):
            continue
        content = open(doc_path, "r", encoding="utf-8").read()
        orig = content
        
        # Replace exact ambiguous links
        # [[plan|...]] or [[plan]]
        content = re.sub(r"\[\[plan(\|[^\]\n]+)?\]\]", lambda m: f"[[{plan_key}{m.group(1) if m.group(1) else ''}]]", content)
        content = re.sub(r"\[\[technical-spec(\|[^\]\n]+)?\]\]", lambda m: f"[[{spec_key}{m.group(1) if m.group(1) else ''}]]", content)
        content = re.sub(r"\[\[test-spec(\|[^\]\n]+)?\]\]", lambda m: f"[[{test_key}{m.group(1) if m.group(1) else ''}]]", content)
        content = re.sub(r"\[\[changelog(\|[^\]\n]+)?\]\]", lambda m: f"[[{log_key}{m.group(1) if m.group(1) else ''}]]", content)
        
        if content != orig:
            with open(doc_path, "w", encoding="utf-8") as out:
                out.write(content)
            fixed_features += 1

print(f"Disambiguated short links in {fixed_features} feature documents.")
