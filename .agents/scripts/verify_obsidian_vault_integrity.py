import os
import glob
import re

VAULT_DIR = os.path.abspath("docs")

all_md_files = glob.glob(os.path.join(VAULT_DIR, "**/*.md"), recursive=True)
print(f"Total markdown files in Obsidian vault: {len(all_md_files)}")

# Map valid relative paths (both with .md and without .md, and basenames)
file_set = set()
basename_set = set()
for f in all_md_files:
    rel = os.path.relpath(f, VAULT_DIR)
    file_set.add(rel)
    file_set.add(rel.replace(".md", ""))
    basename = os.path.basename(f)
    basename_set.add(basename)
    basename_set.add(basename.replace(".md", ""))

# Parse all wikilinks outside code blocks
wikilink_pattern = re.compile(r'\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|[^\]]+)?\]\]')
backtick_link_pattern = re.compile(r'`\[\[[^`]+\]\]`')

def remove_code_fences(text):
    # Remove code fences
    return re.sub(r'```.*?```', '', text, flags=re.DOTALL)

broken_links = []
backticked_links = []
docs_prefixed_links = []

in_degree = {os.path.relpath(f, VAULT_DIR): 0 for f in all_md_files}
out_degree = {os.path.relpath(f, VAULT_DIR): 0 for f in all_md_files}

for f in all_md_files:
    rel_source = os.path.relpath(f, VAULT_DIR)
    source_dir = os.path.dirname(f)
    content = open(f, "r", encoding="utf-8").read()
    
    # Check backticks in raw content
    bts = backtick_link_pattern.findall(content)
    if bts:
        backticked_links.append((rel_source, len(bts)))
        
    # Strip code fences before extracting wikilinks
    clean_content = remove_code_fences(content)
    
    # Check links
    links = wikilink_pattern.findall(clean_content)
    for target in links:
        target = target.strip()
        if not target:
            continue
            
        if target.startswith("docs/"):
            docs_prefixed_links.append((rel_source, target))
            
        # Resolution logic in Obsidian:
        # 1. Exact match relative to vault root
        # 2. Match relative to current file's folder
        # 3. Match by basename anywhere in vault
        resolved_file = None
        
        # Test 1: Relative to vault root
        t1 = target
        t1_md = target + ".md" if not target.endswith(".md") else target
        if t1 in file_set or t1_md in file_set:
            resolved_file = t1_md if t1_md in in_degree else t1
            
        # Test 2: Relative to current dir
        if not resolved_file:
            cand = os.path.normpath(os.path.join(os.path.relpath(source_dir, VAULT_DIR), target))
            cand_md = cand + ".md" if not cand.endswith(".md") else cand
            if cand in file_set or cand_md in file_set:
                resolved_file = cand_md if cand_md in in_degree else cand
                
        # Test 3: Basename match
        if not resolved_file and target in basename_set:
            for f_cand in all_md_files:
                b = os.path.basename(f_cand)
                if b == target or b.replace(".md", "") == target:
                    resolved_file = os.path.relpath(f_cand, VAULT_DIR)
                    break
                    
        if resolved_file and resolved_file in in_degree:
            out_degree[rel_source] += 1
            in_degree[resolved_file] += 1
        else:
            broken_links.append((rel_source, target))

print(f"\n--- VERIFICATION REPORT ---")
print(f"Total Markdown Files: {len(all_md_files)}")
print(f"Broken Links: {len(broken_links)}")
if broken_links:
    for src, tgt in broken_links[:10]:
        print(f"  ❌ In {src} -> '{tgt}'")
        
print(f"Backticked Links: {len(backticked_links)}")
if backticked_links:
    for src, count in backticked_links:
        print(f"  ⚠️ In {src}: {count} backticked links")
        
print(f"Docs-prefixed Links: {len(docs_prefixed_links)}")
if docs_prefixed_links:
    for src, tgt in docs_prefixed_links[:10]:
        print(f"  ⚠️ In {src}: '{tgt}'")

orphans_no_in = [f for f, count in in_degree.items() if count == 0]
orphans_no_out = [f for f, count in out_degree.items() if count == 0]

print(f"Nodes with NO inbound links: {len(orphans_no_in)}")
if orphans_no_in:
    for f in orphans_no_in:
        print(f"  ❌ No incoming: {f}")

print(f"Nodes with NO outbound links: {len(orphans_no_out)}")
if orphans_no_out:
    for f in orphans_no_out:
        print(f"  ❌ No outgoing: {f}")

if not broken_links and not backticked_links and not docs_prefixed_links and not orphans_no_in and not orphans_no_out:
    print("\n✅ PERFECT: 100% GRAPH CONNECTIVITY, ZERO ORPHANS, ZERO BROKEN LINKS!")
else:
    print("\n⚠️ Issues found, needs fixing.")
