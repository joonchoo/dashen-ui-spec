---
name: skill-installer
description: This skill should be used when the user asks to "install a skill", "add a new skill", "安装 skill", "添加 skill", "全局安装", "install skill globally", or mentions installing/managing Trae skills. It handles installing skills both locally (.codemaker/skills/) and globally (syncing to all project folders under the shared trae directory).
version: 1.0.0
---

# Trae Skill 全局安装管理器

This skill manages the installation and global distribution of Trae skills. When the user wants to install a new skill, follow this workflow to ensure it works in both the current project AND all other project folders.

## Key Paths (CRITICAL)

```
SHARED_SKILLS_DIR: /Users/n25821/Documents/Joon/01_项目 Project/trae/_shared-trae-skills
PROJECTS_ROOT:     /Users/n25821/Documents/Joon/01_项目 Project/trae
SKILL_INSTALL_DIR: .codemaker/skills/   (Trae reads skills from this path, NOT .trae/skills/)
```

> ⚠️ **IMPORTANT**: Trae reads skills from `.codemaker/skills/`, NOT `.trae/skills/`. Always install to `.codemaker/skills/`.

## Installation Workflow

When the user asks to install a skill, follow these steps **in order**:

### Step 1: Identify the Skill Source

Determine where the skill comes from:

| Source Type | How to Identify | Action |
|-------------|----------------|--------|
| **ZIP file** | User provides a `.zip` file path | Unzip first, then locate skill files |
| **Directory** | User provides a folder path | Directly locate skill files |
| **npm/CLI** | User mentions `uipro-cli`, `npx`, or similar | Run the CLI, then **move files from `.trae/skills/` to `.codemaker/skills/`** |
| **GitHub** | User provides a repo URL | Clone/download, then locate skill files |

### Step 2: Locate the Skill Files

A valid skill must have this structure:
```
<skill-name>/
├── SKILL.md          (REQUIRED - must have YAML frontmatter with name & description)
├── data/             (optional)
├── scripts/          (optional)
├── references/       (optional)
└── assets/           (optional)
```

**Validation checklist:**
1. `SKILL.md` exists and has valid frontmatter:
   ```yaml
   ---
   name: <skill-name>
   description: <what triggers this skill>
   ---
   ```
2. No broken symbolic links
3. All referenced files exist

### Step 3: Install to Current Project

```bash
# Copy skill to current project's .codemaker/skills/
cp -R "<skill-source>/<skill-name>" "<current-project>/.codemaker/skills/<skill-name>"
```

### Step 4: Install to Shared Skills Directory (Global Source of Truth)

```bash
# Copy to shared directory
SHARED="/Users/n25821/Documents/Joon/01_项目 Project/trae/_shared-trae-skills/.codemaker/skills"
rm -rf "$SHARED/<skill-name>"
cp -R "<skill-source>/<skill-name>" "$SHARED/<skill-name>"
```

### Step 5: Sync to ALL Project Folders (Global Distribution)

```bash
# Find all project folders under the trae root and install the skill
PROJECTS_ROOT="/Users/n25821/Documents/Joon/01_项目 Project/trae"

for dir in "$PROJECTS_ROOT"/*/; do
  dir_name=$(basename "$dir")
  # Skip the shared skills directory itself
  if [ "$dir_name" = "_shared-trae-skills" ]; then
    continue
  fi
  
  mkdir -p "$dir/.codemaker/skills"
  rm -rf "$dir/.codemaker/skills/<skill-name>"
  cp -R "$SHARED/<skill-name>" "$dir/.codemaker/skills/<skill-name>"
  echo "✅ Installed to: $dir_name"
done
```

### Step 6: Verify & Report

After installation, verify and report:

```bash
# List all projects and their installed skills
for dir in "$PROJECTS_ROOT"/*/; do
  dir_name=$(basename "$dir")
  if [ "$dir_name" = "_shared-trae-skills" ]; then continue; fi
  echo "📁 $dir_name: $(ls "$dir/.codemaker/skills/" 2>/dev/null | tr '\n' ', ')"
done
```

**Report format:**
```
✅ Skill "<skill-name>" 安装完成！

已安装到以下项目:
  ✅ 项目A: dashen-ui-spec, ui-ux-pro-max, <new-skill>
  ✅ 项目B: dashen-ui-spec, ui-ux-pro-max, <new-skill>
  ✅ 项目C: dashen-ui-spec, ui-ux-pro-max, <new-skill>

💡 请重启 Trae 以加载新 skill
```

## Special Cases

### Case: npm/CLI Tool Installation (e.g. uipro-cli)

When using CLI tools like `uipro-cli`:

1. Run the CLI install command (e.g., `npx uipro-cli init --ai trae`)
2. **The CLI installs to `.trae/skills/` but Trae reads from `.codemaker/skills/`**
3. After CLI finishes, **move** the files:
   ```bash
   mv .trae/skills/<skill-name> .codemaker/skills/<skill-name>
   ```
4. Then proceed with Step 4-6 (global sync)

### Case: Skill Already Exists

If the skill already exists:
1. Ask the user: "该 skill 已存在，是否覆盖更新？"
2. If yes, remove old version first, then install new version
3. Sync to all projects

### Case: New Project Created

When a new project folder is created under `PROJECTS_ROOT`:
```bash
# Run the global sync script
"/Users/n25821/Documents/Joon/01_项目 Project/trae/_shared-trae-skills/link-to-project.sh" "<new-project-path>"
```

## Global Sync Script

A convenience script exists at:
```
/Users/n25821/Documents/Joon/01_项目 Project/trae/_shared-trae-skills/link-to-project.sh
```

Usage:
```bash
# Install all shared skills to a new project
"/Users/n25821/Documents/Joon/01_项目 Project/trae/_shared-trae-skills/link-to-project.sh" "<project-path>"
```

## Quick Checklist for AI Agent

Before finishing any skill installation, verify:

- [ ] Skill has valid `SKILL.md` with frontmatter (name + description)
- [ ] No broken symbolic links in skill directory
- [ ] Installed to current project: `.codemaker/skills/<name>/`
- [ ] Installed to shared directory: `_shared-trae-skills/.codemaker/skills/<name>/`
- [ ] Synced to ALL project folders under `PROJECTS_ROOT`
- [ ] Told user to restart Trae
