# GitTree (v2.7.0) - Detailed API Reference

By **Twikia Studios** · UE 5.5 - 5.8 · Editor-Only · Verified editor target: Windows (PlatformAllowList: Win64, Mac, Linux) · Requires `git 2.25+`

## Dependencies & Module Setup

- **Required Engine Plugin:** None (zero required engine plugins).
- **Plugin Modules (Editor-only):** `GitTreeCore`, `GitTreeReview`, `GitTreeUEBridge`, `GitTreeUI` (never packaged into runtime game builds).
- **UE Module Dependencies:** `Core`, `CoreUObject`, `Engine` (Editor targets only).

## Nice to Knows

- **Non-Blocking Async Git CLI** (`FGitProcessRunner`): All status, graph, fetch, pull, and push commands run asynchronously off the game thread via `FGitProcessRunner` with cancelation and configurable network timeouts so Unreal Editor stays responsive.
- **OFPA World Partition Actor Resolution** (`GitTreeUEBridge`): World Partition `__ExternalActors__` paths are automatically mapped to human-readable Actor labels in the Changes and Commit Files panels.
- **Pull & Binary Conflict Safety** (`FGitTreeSafetyHarness`): Pulls fetch first, inspect incoming binary asset conflicts (`.uasset`/`.umap`), avoid forced level saves, and can swap to a blank map before modifying loaded packages.
- **Blueprint Cherry-Pick & Snapshot Scrubber** (`FBlueprintCherryPicker`): Select any historical commit on a Blueprint row to copy variables, functions, or macros into your live Blueprint, or scrub local Blueprint snapshots directly from the Blueprint Editor toolbar.
- **Anchored Blueprint & Asset Reviews** (`FGitTreeReviewService`, `FGitTreeNodeOverlay`): Right-click Blueprint nodes, pins, Details properties, Material expressions, Content Browser assets, Level actors, and inline diff rows to post anchored comments stored in `refs/notes/gittree-review` and mirrored to GitHub pull requests or GitLab merge requests when signed in. Open comments appear as non-destructive node bubbles stripped cleanly before any package save.

## 1. Architecture & Feature Breakdown

### Four-Module Editor Separation

`GitTreeCore` handles non-blocking async git CLI execution (`FGitProcessRunner`), repository state/graph parsing (`FGitRepository`), and commit DAG lane layout (`FGitGraphLayout`) with zero Unreal Editor dependencies.

`GitTreeReview` manages anchored Blueprint/asset review threads across `refs/notes/gittree-review`, optional GitHub and GitLab mirroring, and non-destructive node comment overlays (`FGitTreeReviewService`, `FGitTreeNodeOverlay`).

`GitTreeUEBridge` bridges Unreal Editor workflows: native Blueprint diffs (`FGitTreeDiffService`), safe pull/abort guards (`FGitTreeSafetyHarness`), OFPA actor name resolution, asset timelines (`FGitTreeAssetTimeline`), and Blueprint Cherry-Picking / Snapshot Scrubbing.

### Slate Dockable Workspace & Menus

GitTreeUI registers the GitTreeWorkspace nomad tab (SGitTreeMainWidget), Blueprint Editor toolbar extensions (FGitTreeMenus), and Content Browser asset timeline/compare context actions.

## 2. Classes, Components & Subsystems

| Class | Inherits From | Header | Description |
| --- | --- | --- | --- |
| UGitTreeSettings | public UDeveloperSettings | GitTreeSettings.h | Editor settings for the GitTree Source Control Graph plugin. |

## 3. Complete Details Panel Configuration & Properties

| Owner | Property | Type | Category | Default | Description |
| --- | --- | --- | --- | --- | --- |
| UGitTreeSettings | GitExecutablePath | FFilePath | Git | - | Optional override path to the git executable. Leave empty to auto-detect from PATH. |
| UGitTreeSettings | LfsPollSeconds | int32 | LFS | 30 | Polling interval in seconds for git-lfs locks when the GitTree tab is active. Set to 0 to disable. |
| UGitTreeSettings | SnapshotCapPerBlueprint | int32 | Blueprints | 25 | Maximum number of auto-compile snapshots retained per Blueprint asset. |
| UGitTreeSettings | bSnapshotOnCompile | bool | Blueprints | true | Automatically save a snapshot copy of a Blueprint whenever it compiles cleanly (BS_UpToDate). |
| UGitTreeSettings | DiffCacheMaxMB | int32 | Diff Cache | 2048 | Maximum disk size in megabytes for Saved/GitTreeDiffCache before oldest cached revisions are evicted. |
| UGitTreeSettings | LfsUserNameOverride | FString | LFS | - | Optional override for the Git LFS lock owner name used to mark locks as yours. Leave empty to use git config user.name. |
| UGitTreeSettings | AutoFetchSeconds | int32 | Git | 0 | Interval in seconds between automatic git fetch runs while GitTree is loaded. Set to 0 to disable. Range 0 to 3600. |
| UGitTreeSettings | NetworkTimeoutSeconds | int32 | Git | 1800 | Maximum seconds a network git command (pull, push, fetch, lfs lock/unlock) may run before it is stopped. Set to 0 for no auto-kill. Range 0 to 86400. |
| UGitTreeSettings | WorkingTreeTimeoutSeconds | int32 | Git | 600 | Maximum seconds a local working-tree-mutating git command may run before it is stopped. Set to 0 for no auto-kill. Range 0 to 86400. |
| UGitTreeSettings | PreferredReviewBackend | EGitTreeReviewBackend | Review | Auto | Preferred review storage backend (Auto uses GitHub PRs alongside git notes). |
| UGitTreeSettings | ReviewApiBaseOverride | FString | Review | - | Optional Enterprise API base URL override for GitHub/GitLab. |
| UGitTreeSettings | ReviewPollSeconds | int32 | Review | 60 | Polling interval in seconds for refreshing review threads while the editor is open. |
| UGitTreeSettings | bShowReviewBubblesOnNodes | bool | Review | true | Show non-destructive review comment bubbles on Blueprint and Material graph nodes without modifying .uasset files. |
| UGitTreeSettings | bMirrorToPullRequest | bool | Review | true | Mirror new review comments to the active GitHub Pull Request when an open PR and login are available. |
| UGitTreeSettings | bPushReviewNotes | bool | Review | true | Push local review notes (refs/notes/gittree-review) to origin so teammates see branch comments. |
| UGitTreeSettings | bAllowMergeFromEditor | bool | Review | false | Allow merging pull requests directly from inside Unreal Editor when enabled by studio policy. |
| UGitTreeSettings | LfsExecutablePath | FFilePath | LFS | - | Optional override path to the git-lfs executable. Leave empty to auto-detect from PATH and standard Homebrew locations. |
| UGitTreeSettings | PullMode | EGitTreePullMode | Git | NoRebaseMerge | Strategy passed to git pull (`--ff-only`, `--no-rebase`, or `--rebase`). |

## 4. Complete Methods & Functions Reference

### Editor subsystem

- `FString GetStatusJson() const` Returns current repository status, active branch, ahead/behind counts, staged/unstaged files, and LFS state as JSON.
- `FString ListReposJson() const` Lists all Git repositories discovered under the project and Plugins folders as JSON.
- `bool SelectRepo(const FString& TopLevelPath)` Switches the active GitTree repository to the given top-level folder path.
- `FString GetCommitLogJson(int32 MaxCount = 50) const` Returns recent commits (hash, author, date, subject, refs, parents) as JSON.
- `FString GetCommitFilesJson(const FString& CommitHash) const` Returns the list of files changed in the specified commit hash as JSON.
- `FString GetTextDiff(const FString& CommitHashOrEmpty, bool bStaged, const FString& RepoRelPath) const` Returns unified text diff for a file at a commit (empty hash compares working tree).
- `FString RunDoctorJson() const` Runs the GitTree Setup Doctor checks and returns results as JSON.
- `bool StageFiles(const TArray<FString>& RepoRelPaths)` Stages the given repo-relative file paths.
- `bool UnstageFiles(const TArray<FString>& RepoRelPaths)` Unstages the given repo-relative file paths.
- `bool CommitChanges(const FString& Message)` Commits currently staged changes with the provided commit message.
- `bool UndoLastCommit()` Soft-resets HEAD~1 while keeping changes staged.
- `bool Fetch()` Runs git fetch on the active repository.
- `bool Pull()` Runs git pull using the configured pull mode.
- `bool Push()` Runs git push on the active repository.
- `bool SwitchBranch(const FString& TargetRef)` Checks out the specified branch or revision.
- `bool CherryPickCommit(const FString& CommitHash)` Cherry-picks a full git commit onto the current branch.
- `bool CreateBranch(const FString& BranchName, const FString& StartPoint = TEXT(""))` Creates a new branch at StartPoint (or HEAD when empty).
- `bool StashPush(const FString& Message = TEXT(""))` Stashes working tree changes with an optional message.
- `bool StashPop()` Pops the top stash entry onto the working tree.
- `FString CompareAssetDetailsJson(const FString& OldRevision, const FString& NewRevisionOrEmpty, const FString& RepoRelPath) const` Compares two revisions of any Unreal asset using FGitTreePropertyDiff and returns structured JSON. Pass empty NewRevisionOrEmpty to compare against the working tree.
- `bool OpenNativeAssetDiff(const FString& OldRevision, const FString& NewRevisionOrEmpty, const FString& RepoRelPath) const` Opens Unreal's native asset diff window for two revisions of an asset.
- `bool OpenAssetDetailsDiff(const FString& OldRevision, const FString& NewRevisionOrEmpty, const FString& RepoRelPath) const` Opens GitTree's universal Details/Property diff window for two revisions of any asset.
- `FString InspectBlueprintMembersJson(const FString& CommitHash, const FString& RepoRelPath) const` Inspects diffable Blueprint members (Variables, Functions, Macros) between a historical commit and the live Blueprint.
- `FString CherryPickBlueprintMembersJson( const FString& CommitHash, const FString& RepoRelPath, const TArray<FName>& Variables, const TArray<FName>& Functions, const TArray<FName>& Macros, bool bReplaceExisting = true)` Cherry-picks selected variables, functions, and macros from a Blueprint commit into the live project Blueprint asset.
- `FString ListWorktreesJson() const` Lists all Git worktrees attached to the active repository as JSON.
- `bool AddWorktree(const FString& DirectoryPath, const FString& BranchName, bool bCreateNewBranch = true)` Adds a new Git worktree at DirectoryPath checked out on BranchName.
- `bool RemoveWorktree(const FString& DirectoryPath, bool bForce = false)` Removes an existing non-main Git worktree.
- `FString GetWorktreeDiffFilesJson(const FString& OtherHeadOrBranch) const` Returns files that differ between the current checkout and the specified worktree branch or SHA as JSON.
- `FString GetSourceControlSetupStatusJson() const` Returns standalone Git CLI vs. Unreal built-in Revision Control status as JSON.
- `FString ConnectUnrealGitProvider()` Optional one-click setup to connect Unreal's built-in Git Revision Control provider.
- `FString DisconnectUnrealGitProvider()` Disconnects Unreal's built-in Revision Control provider for faster startup while keeping GitTree fully active.
- `FString InitializeGitRepository(bool bWriteUnrealGitIgnore = true)` Runs git init in the project folder and optionally creates a standard Unreal .gitignore.
- `bool Sync()` Fetches and pulls if behind, or pushes if ahead.
- `bool CancelNetworkOperation()` Cancels any currently running async Git network operation.
- `bool ContinueInProgressOperation()` Continues an in-progress merge, rebase, or cherry-pick operation.
- `bool AbortInProgressOperation()` Aborts an in-progress merge, rebase, or cherry-pick operation.
- `FString ListLfsLocksJson() const` Returns all cached Git LFS locks with ownership metadata as JSON.
- `bool LfsLockFile(const FString& RepoRelPath)` Acquires a Git LFS lock on the specified repo-relative path.
- `bool LfsUnlockFile(const FString& RepoRelPath, bool bForce = false)` Releases a Git LFS lock on the specified repo-relative path.
- `FString ListBlueprintSnapshotsJson(const FString& RepoRelPath) const` Lists recorded compile snapshots for a Blueprint asset as JSON.
- `FString RestoreBlueprintSnapshotJson(const FString& RepoRelPath, const FString& SnapshotFilePath)` Restores a recorded compile snapshot over a Blueprint asset (saving a safety snapshot first).
- `bool OpenAssetInEditor(const FString& RepoRelPath) const` Opens the specified asset in its native Unreal Editor window.
- `bool RevealAssetInContentBrowser(const FString& RepoRelPath) const` Syncs the Content Browser selection to the specified asset.
- `bool ResolveConflictSide(const FString& RepoRelPath, bool bKeepCurrentBranch)` Resolves a conflicted file by keeping the current branch or incoming branch version (rebase-aware and LFS-safe).
- `bool DeleteBranch(const FString& BranchName, bool bForce = false)` Deletes a local Git branch (optionally forcing deletion).
- `FString ListStashesJson() const` Lists all stash entries on the active repository as JSON.
- `bool StashPopIndex(int32 Index)` Pops the stash entry at the given zero-based index.
- `FString SearchCommitsJson(const FString& Query) const` Searches the entire commit history by message substring and returns matching commits as JSON.
- `FString ApplyDoctorFixJson(const FString& FixKindName, const FString& ArgA = TEXT(""), const FString& ArgB = TEXT(""))` Runs a Setup Doctor automated fix action and returns the result as JSON.
- `FString GetPreCommitChecksJson() const` Evaluates pre-commit Unreal guardrails against staged files and returns issues as JSON.
- `FString GetAssetBadgeJson(const FString& LongPackageName) const` Returns the ambient GitTree badge status for a long Unreal package path as JSON.
- `FString GetIncomingSummaryJson() const` Returns grouped incoming changes (by map, actor, Blueprint) as JSON.
- `FString GetLeadOverviewJson() const` Returns lead overview metrics (author activity, unpushed count, unmerged branches) as JSON.
- `bool RestoreAssetToCommit(const FString& CommitHash, const FString& RepoRelPath)` Safely restores a single asset or OFPA actor to a past commit with a backup copy.
- `bool FocusAssetOrActor(const FString& RepoRelPath) const` Shows an asset in the Content Browser or selects and focuses an OFPA actor in the current level.
- `FString ExportTeamPresetJson()` Exports the current GitTree team preset JSON to .gittree-preset.json in the repository root.
- `FString ApplyTeamPresetJson(const FString& PresetJson)` Applies a team preset JSON string to local GitTree settings.
- `FString ListChangelistsJson() const` Lists all local changelist groups as JSON.
- `bool AssignChangelist(const FString& GroupName, const FString& RepoRelPath)` Assigns a repo-relative file path to a named local changelist group.
- `bool SendUnlockRequest(const FString& RepoRelPath, const FString& Note = TEXT(""))` Sends a Discord or Slack webhook ping asking the lock owner to unlock a file.
- `FString GetReviewContextJson() const` Returns current review context (remote host, active PR, auth status, thread counts) as JSON.
- `FString GetReviewAuthStatusJson() const` Returns optional PR login status without blocking local or git-notes workflows as JSON.
- `FString ListReviewThreadsJson() const` Returns all cached review threads (git notes + mirrored PR comments) as JSON.
- `FString PostReviewCommentJson(const FString& AnchorJson, const FString& Body)` Posts a new anchored review comment (always saved to git notes, and mirrored to PR when signed in).
- `FString ReplyReviewThreadJson(const FString& ThreadId, const FString& Body)` Replies to an existing review thread by ThreadId.
- `FString ResolveReviewThreadJson(const FString& ThreadId, bool bResolved = true)` Marks a review thread resolved or reopened.
- `FString SubmitReviewJson(const FString& Verdict, const FString& Body = TEXT(""))` Submits a pull request verdict (comment, approve, request_changes) with an optional summary.
- `FString JumpToReviewAnchorJson(const FString& AnchorJson) const` Opens the target Blueprint, Material, Actor, or diff view referenced by an anchor JSON object.
- `FString PinReviewThreadToGraphJson(const FString& ThreadId)` Converts a review thread into a persistent UEdGraphNode_Comment box in the target Blueprint graph.
- `bool SyncReviewThreads()` Refreshes and syncs review notes and remote PR threads.
- `FString SetReviewTokenJson(const FString& Token)` Stores an optional personal access token in OS-protected storage for the active remote host.

### Repository and asset review

The existing GitTree plugin includes the following editor commands.

- GitTree.Pro.ResolveRepo <AssetPath> logs the deepest discovered repository for a mounted package or absolute filename.
- GitTree.Pro.Submodules opens Repositories and Reviews. Graph selects the repository, while Update pointer commits only the selected gitlink after confirmation.
- GitTree.Pro.MergeReview <relative-path> reads the unmerged index. Missing stage one means add/add. Stage two and three supply the two sides, reversed during rebase. Member picks start from Ours. Whole-side choices also work for maps and other packages.
- Run UnrealEditor-Cmd with the project and -run=GitTreePreSubmit -Repo=<absolute-directory> -Report=<absolute-json-path> -NullRHI -unattended for staged work. The pre-push hook adds -Push -LocalOid=<sha> -RemoteOid=<sha> for each non-deletion ref.
- Set requireLockBeforeCommit in .gittree-preset.json for lockable assets. Stored review credentials use DPAPI on Windows, Keychain on macOS and a private 0600 file on Linux. Linux file contents are unencrypted.
- GitLab mirrors anchored discussions and replies. Approve uses merge request approval. Request Changes posts a note. Listing reads the first 100 discussions.

## 5. Complete Event Delegates & Callbacks

_None defined in this module._


## Pure C++ Editor Architecture (GitTreeCore / GitTreeReview / GitTreeUEBridge / GitTreeUI)

| Class | Module | Role |
| --- | --- | --- |
| `FGitRepository` | `GitTreeCore` | Repository discovery, status, staging, commits, branches, worktrees, LFS locks, and graph queries |
| `FGitProcessRunner` | `GitTreeCore` | Non-blocking async `git` CLI runner with cancelation and timeout support |
| `FGitGraphLayout` | `GitTreeCore` | Commit DAG lane assignment and branch edge layout |
| `FGitTreeReviewService` | `GitTreeReview` | Coordinates anchored review threads across git notes, optional GitHub and GitLab mirroring, Outbox retries, and polling |
| `FGitTreeNodeOverlay` | `GitTreeReview` | Displays in-memory review comment bubbles on open Blueprint and Material graph nodes and strips them before package save |
| `FGitTreeAnchorResolver` | `GitTreeReview` | Builds GUID/property-path anchors and jumps back to live nodes, pins, actors, and diff rows |
| `FGitNotesReviewProvider` | `GitTreeReview` | Stores and syncs anchored comments in `refs/notes/gittree-review` using existing Git origin auth |
| `FGitHubReviewProvider` | `GitTreeReview` | Posts and reads file-level GitHub PR comments (`subject_type: "file"`) with embedded anchor markers and GraphQL thread resolution |
| `FGitTreeDiffService` | `GitTreeUEBridge` | Unreal native Blueprint/asset diff launcher against commits and snapshots |
| `FGitTreeSafetyHarness` | `GitTreeUEBridge` | Pre-pull fetch, binary conflict detection, and safe package reload/blank map swap |
| `FBlueprintCherryPicker` | `GitTreeUEBridge` | Selective Blueprint variable/function/macro cherry-picking from historical commits |
| `FBlueprintSnapshotManager` | `GitTreeUEBridge` | Local Blueprint snapshot scrubber and quick diff comparison |
| `SGitTreeMainWidget` | `GitTreeUI` | Dockable Slate Nomad Tab workspace |
| `SGitReviewPanel` | `GitTreeUI` | Dockable Slate Nomad Tab for anchored review threads, replies, jump-to-target, and PR verdicts |
