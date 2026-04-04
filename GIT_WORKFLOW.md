# Git Workflow Commands - Vi-Notes

Complete reference guide for clone → branch → code → commit → push workflow.

---

## Table of Contents

1. [Initial Setup](#initial-setup)
2. [Feature Branch Workflow](#feature-branch-workflow)
3. [Stage & Commit](#stage--commit)
4. [Push to GitHub](#push-to-github)
5. [Pull Request (GitHub UI)](#pull-request-github-ui)
6. [Merge & Cleanup](#merge--cleanup)
7. [Common Git Commands](#common-git-commands)
8. [Troubleshooting](#troubleshooting)

---

## Initial Setup

### Clone the Repository
```powershell
cd "c:\Users\karthikeya_desktop\Documents\IIT Ropar\Project"
git clone https://github.com/karthikeyabommireddy/vi-notes.git vi-notes-repo
```

### Configure Git User
```powershell
cd "c:\Users\karthikeya_desktop\Documents\IIT Ropar\Project\vi-notes-repo"
git config --local user.name "Karthikeya Bommireddy"
git config --local user.email "karthikeya@example.com"
```

### View Current Branches
```powershell
git branch -a
```

Expected output:
```
* main
  remotes/origin/HEAD -> origin/main
  remotes/origin/main
```

---

## Feature Branch Workflow

### Create and Checkout Feature Branch
```powershell
git checkout -b feature/enhance-ui-and-delete
```

Or use main as base:
```powershell
git checkout main
git pull origin main
git checkout -b feature/your-feature-name
```

### View Current Branch
```powershell
git branch
```

### Switch Between Branches
```powershell
git checkout main
git checkout feature/enhance-ui-and-delete
```

---

## Stage & Commit

### Check Git Status
```powershell
cd "c:\Users\karthikeya_desktop\Documents\IIT Ropar\Project\vi-notes-repo"
git status
```

### Stage All Changes
```powershell
git add .
```

### Stage Specific Files/Folders
```powershell
git add backend/
git add frontend/
git add README.md
```

### View Changes Before Committing
```powershell
git diff
git diff --staged
```

### Create Commit
```powershell
git commit -m "feat: implement full-stack MERN vi-notes system with authenticity scoring

## Features Implemented

### Backend (Node.js + Express + MongoDB)
- User authentication with JWT (signup/login)
- Writing session management with keystroke telemetry capture
- Dynamic authenticity scoring based on typing behavior
- Session deletion (individual and bulk delete)
- Real-time paste detection and logging
- Keystroke timing analysis (hold duration, inter-key delays)
- Comprehensive scoring engine with debug logging

### Frontend (React + TypeScript + Vite)
- Clean professional UI with card-based design
- Color-coded authenticity badges (green/orange/red)
- Real-time keyboard and paste event telemetry
- Paste warning alerts with auto-dismiss
- Session history with delete functionality
- Confirmation modals for destructive actions
- Toast notification system (success/error/info)
- Responsive design (mobile/tablet/desktop)

### Database (MongoDB Atlas)
- User schema with bcrypt password hashing
- WritingSession schema with keystroke and paste metadata
- Analysis results with score and classification
- Indexing for efficient queries

### Security & Privacy
- JWT-based authentication
- No storage of actual key values (timing metadata only)
- User ownership validation on delete operations
- Password hashing with 12-round bcrypt salt

### Code Quality
- Full TypeScript type safety
- Clean modular architecture (controllers, services, routes)
- Error handling throughout API layer
- Production-ready styling with animations
- Accessibility features (ARIA labels, semantic HTML)"
```

### View Commit History
```powershell
git log --oneline -5
git log --oneline -10
git log --graph --oneline --all
```

### Verify Last Commit
```powershell
git log --oneline -1
git show HEAD
```

---

## Push to GitHub

### Push Feature Branch (First Time)
```powershell
git push -u origin feature/enhance-ui-and-delete
```

### Push Subsequent Changes
```powershell
git push
```

### Push to Specific Branch
```powershell
git push origin feature/your-branch-name
```

### View Remote Configuration
```powershell
git remote -v
```

---

## Pull Request (GitHub UI)

### Steps to Create PR on GitHub

1. **Go to Your Fork:**
   ```
   https://github.com/karthikeyabommireddy/vi-notes
   ```

2. **Look for Yellow Banner:**
   - After pushing, GitHub shows "Compare & pull request" button
   - Click it, or manually go to **Pull requests** tab

3. **Create New PR (Manual):**
   - Click **Pull requests** tab
   - Click **New pull request** button

4. **Configure PR:**
   - **Base repository:** `karthikeyabommireddy/vi-notes`
   - **Base branch:** `main`
   - **Head repository:** `karthikeyabommireddy/vi-notes`
   - **Compare branch:** `feature/enhance-ui-and-delete`

5. **Set PR Title:**
   ```
   Add UI improvements, delete sessions, and dynamic scoring
   ```

6. **Set PR Description:**
   - Copy from commit message or add summary of changes
   - Include what features/fixes are included

7. **Review Changes:**
   - GitHub will show all diffs automatically
   - Review and ensure everything looks correct

8. **Create PR:**
   - Click **Create pull request** button
   - Wait for CI/CD checks to pass (if any)

---

## Merge & Cleanup

### After PR is Merged on GitHub

### Switch to Main Branch
```powershell
git checkout main
```

### Pull Latest Changes from Main
```powershell
git pull origin main
```

### Delete Feature Branch Locally (After Merge)
```powershell
git branch -d feature/enhance-ui-and-delete
```

### Delete Feature Branch on Remote (After Merge)
```powershell
git push origin --delete feature/enhance-ui-and-delete
```

### Delete Multiple Branches
```powershell
git branch -d feature/branch1 feature/branch2
```

### View Deleted Branches
```powershell
git branch -a
```

---

## Common Git Commands

### View All Branches
```powershell
git branch                    # Local branches
git branch -a                 # All branches (local + remote)
git branch -r                 # Remote branches only
```

### View Commit History
```powershell
git log                       # Full log with details
git log --oneline             # One line per commit
git log --oneline -5          # Last 5 commits
git log --graph --all         # Visual branch graph
git log --author="Name"       # Commits by author
```

### View Current Status
```powershell
git status                    # Current branch and changes
git status -s                 # Short status format
```

### Compare Changes
```powershell
git diff                      # Unstaged changes
git diff --staged             # Staged changes
git diff HEAD                 # All changes since last commit
git diff branch1 branch2      # Changes between branches
```

### Undo Changes (Before Commit)
```powershell
git checkout -- filename      # Discard changes in file
git checkout -- .             # Discard all unstaged changes
git reset HEAD filename       # Unstage file
git reset HEAD .              # Unstage all files
```

### Undo Changes (After Commit)
```powershell
git reset --soft HEAD~1       # Undo last commit, keep changes staged
git reset --mixed HEAD~1      # Undo last commit, keep changes unstaged
git reset --hard HEAD~1       # Undo last commit, discard changes
git revert HEAD               # Create new commit that undoes last commit
```

### Update Branch with Main
```powershell
git fetch origin              # Fetch latest from remote
git rebase origin/main        # Rebase current branch on main
git merge origin/main         # Merge main into current branch
```

### Stash Changes (Save Work Temporarily)
```powershell
git stash                     # Stash current changes
git stash list                # View all stashes
git stash pop                 # Apply last stash and remove it
git stash apply               # Apply last stash (keep it)
git stash drop                # Delete last stash
```

### Tag Releases
```powershell
git tag v1.0.0                # Create lightweight tag
git tag -a v1.0.0 -m "Release 1.0.0"  # Create annotated tag
git push origin v1.0.0        # Push tag to remote
git push origin --tags        # Push all tags
```

---

## Troubleshooting

### Issue: "fatal: not a git repository"

**Solution:** Make sure you're in the correct directory
```powershell
cd "c:\Users\karthikeya_desktop\Documents\IIT Ropar\Project\vi-notes-repo"
git status
```

---

### Issue: "Permission denied (publickey)"

**Solution:** Add SSH key or use HTTPS with Personal Access Token
```powershell
# Option 1: Generate SSH key
ssh-keygen -t rsa -b 4096 -C "your_email@example.com"

# Option 2: Use HTTPS token (generate at GitHub Settings → Developer settings → Personal access tokens)
git remote set-url origin https://TOKEN@github.com/karthikeyabommireddy/vi-notes.git
```

---

### Issue: "Your branch is ahead of 'origin/main' by X commits"

**Explanation:** You have commits on your local branch not yet pushed

**Solution:** Push to remote
```powershell
git push origin feature/your-branch-name
```

---

### Issue: "Your branch has diverged"

**Explanation:** Remote branch has new commits not on your local branch

**Solution:** Fetch and merge/rebase
```powershell
git fetch origin
git rebase origin/main          # OR
git merge origin/main
```

---

### Issue: "Commit made to wrong branch"

**Solution:** Move commits to correct branch
```powershell
# Get commit hash
git log --oneline -3

# Create correct branch and cherry-pick commit
git checkout -b correct-branch
git cherry-pick COMMIT_HASH

# Go back to wrong branch and reset
git checkout wrong-branch
git reset --hard HEAD~1
```

---

### Issue: "Cannot delete branch, it's not fully merged"

**Solution:** Force delete (be careful!)
```powershell
git branch -D feature/branch-name
```

---

### Issue: "Merge conflict"

**Solution:** Manual resolution
```powershell
# View conflicting files
git status

# Edit conflicted file manually and resolve markers

# After resolving all conflicts:
git add .
git commit -m "Resolve merge conflicts"
git push
```

---

## Quick Reference Cheat Sheet

```powershell
# Clone
git clone https://github.com/karthikeyabommireddy/vi-notes.git vi-notes-repo

# Setup
cd vi-notes-repo
git config --local user.name "Your Name"
git config --local user.email "your@email.com"

# Branch
git checkout -b feature/name
git checkout main

# Code (copy files here)

# Commit
git status
git add .
git commit -m "feat: description"

# Push
git push -u origin feature/name

# PR on GitHub (manual UI steps)

# Cleanup
git checkout main
git pull origin main
git branch -d feature/name
git push origin --delete feature/name
```

---

## Workflow Summary

| Step | Commands |
|------|----------|
| **Clone** | `git clone ...` |
| **Configure** | `git config --local user.name/email` |
| **Branch** | `git checkout -b feature/name` |
| **Code** | Copy files to repo |
| **Commit** | `git add .` → `git commit -m "..."` |
| **Push** | `git push -u origin branch-name` |
| **PR** | Create on GitHub UI |
| **Merge** | Merge on GitHub UI |
| **Cleanup** | `git checkout main` → `git pull` → `git branch -d` → `git push origin --delete` |

---

## Resources

- **GitHub Docs:** https://docs.github.com/en
- **Git Official Docs:** https://git-scm.com/doc
- **Interactive Git Tutorial:** https://learngitbranching.js.org/

---

**Last Updated:** April 4, 2026  
**Project:** Vi-Notes (MERN Stack)
