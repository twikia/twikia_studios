# GitTree (v1.1.1) - Detailed API Reference

By **Twikia Studios** · UE 5.5 - 5.8 · Editor-Only Plugin · Verified editor platforms: Windows, Mac, and Linux · Requires `git 2.25+`

## Dependencies & Module Setup

- **External tools:** Git 2.25 or later. Install Git LFS to work with asset locks.
- **GitTreeCore:** Core, CoreUObject, DirectoryWatcher, Projects, and Json.
- **GitTreeUEBridge:** Core, CoreUObject, GitTreeCore, Engine, UnrealEd, AssetTools, AssetDefinition, AssetRegistry, Kismet, KismetCompiler, BlueprintGraph, SourceControl, Slate, SlateCore, DeveloperSettings, and Json.
- **GitTreeUI:** Core, CoreUObject, ApplicationCore, Engine, Slate, SlateCore, InputCore, EditorStyle, ToolMenus, WorkspaceMenuStructure, ContentBrowser, AssetTools, UnrealEd, GitTreeCore, and GitTreeUEBridge.

## Nice to Knows

- **Non-Blocking Async Git CLI** (`FGitProcessRunner`): All status, graph, fetch, pull, and push commands run asynchronously off the game thread via `FGitProcessRunner` with cancelation and configurable network timeouts so Unreal Editor stays responsive.
- **OFPA World Partition Actor Resolution** (`GitTreeUEBridge`): World Partition `__ExternalActors__` paths are automatically mapped to human-readable Actor labels in the Changes and Commit Files panels.
- **Pull & Binary Conflict Safety** (`FGitTreeSafetyHarness`): Pulls fetch first, inspect incoming binary asset conflicts (`.uasset`/`.umap`), avoid forced level saves, and can swap to a blank map before modifying loaded packages.
- **Blueprint Cherry-Pick & Snapshot Scrubber** (`FBlueprintCherryPicker`): Select any historical commit on a Blueprint row to copy variables, functions, or macros into your live Blueprint, or scrub local Blueprint snapshots directly from the Blueprint Editor toolbar.

## 1. Architecture & Feature Breakdown

### Three-Module Editor Separation

GitTreeCore handles non-blocking async git CLI execution (FGitProcessRunner), repository state/graph parsing (FGitRepository), and commit DAG lane layout (FGitLaneAssigner) with zero Unreal Editor dependencies.

GitTreeUEBridge bridges Unreal Editor workflows: native Blueprint diffs (FGitTreeDiffService), safe pull/abort guards (FGitTreeSafetyHarness), OFPA actor name resolution, asset timelines (FGitTreeAssetTimeline), and Blueprint Cherry-Picking / Snapshot Scrubbing.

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
| UGitTreeSettings | NetworkTimeoutSeconds | int32 | Git | 1800 | Maximum seconds a network git command (pull, push, fetch, lfs lock/unlock) may run before it is stopped. Range 60 to 86400. |

## 4. FGitRepository C++ API

Access the editor module's repository or create an instance with `MakeShared<FGitRepository>()` and pair `Initialize()` with `Shutdown()`. Use the editor game thread for calls and callbacks. The cache may refresh between calls, so copy values you need to retain.

| Task | Methods |
| --- | --- |
| Repository selection and configuration | `GetDiscoveredRepos`, `GetActiveRepo`, `SelectRepo`, `ApplyConfig`, `IsGitAvailable`, `GetGitExecutable`, `GetGitVersionString` |
| Cached state and history | `GetStatus`, `GetCommits`, `HasMoreCommits`, `LoadNextCommitPage`, `GetWorktrees`, `GetIncomingCommits`, `GetOutgoingCommits`, `GetBinaryConflictPaths`, `GetInProgressOperation`, `RefreshAll` |
| Read-only Git queries | `FetchCommitFiles`, `FetchUnifiedDiff`, `ExtractBlobToMemory`, `RunReadOnlySync`, `IsHeadPushed` |
| Index and commit operations | `StageFiles`, `UnstageFiles`, `DiscardFiles`, `Commit`, `UndoLastCommit` |
| Network and revision operations | `Fetch`, `Pull`, `Push`, `Sync`, `CancelNetworkOperation`, `SwitchBranchOrCheckout`, `CherryPickCommit`, `StashPop`, `AbortInProgressOperation` |
| LFS operations | `SetLfsPollingActive`, `GetLfsLockCache`, `GetEffectiveLocalUserName`, `LfsLock`, `LfsUnlock` |

Use `FGitTreeSafetyHarness` for editor actions that modify files potentially open in Unreal. The repository queues raw Git operations and reports completion through callbacks. Use the asynchronous queries for UI work.

## 5. Repository events

- `OnUpdated()` signals a repository cache refresh.
- `OnError()` delivers an error message.
- `OnNetworkOperationChanged()` provides the running state and label. Read `IsNetworkOperationRunning()` and `GetNetworkOperationLabel()` for the current state.


## Pure C++ Editor Architecture (GitTreeCore / GitTreeUEBridge / GitTreeUI)

| Class | Module | Role |
| --- | --- | --- |
| `FGitRepository` | `GitTreeCore` | Repository discovery, status, staging, commits, branches, worktrees, LFS locks, and graph queries |
| `FGitProcessRunner` | `GitTreeCore` | Non-blocking async `git` CLI runner with cancelation and timeout support |
| `FGitLaneAssigner` | `GitTreeCore` | Commit DAG lane assignment and branch edge layout |
| `FGitTreeDiffService` | `GitTreeUEBridge` | Unreal native Blueprint/asset diff launcher against commits and snapshots |
| `FGitTreeSafetyHarness` | `GitTreeUEBridge` | Pre-pull fetch, binary conflict detection, and safe package reload/blank map swap |
| `FBlueprintCherryPicker` | `GitTreeUEBridge` | Selective Blueprint variable/function/macro cherry-picking from historical commits |
| `FBlueprintSnapshotManager` | `GitTreeUEBridge` | Local Blueprint snapshot scrubber and quick diff comparison |
| `SGitTreeMainWidget` | `GitTreeUI` | Dockable Slate Nomad Tab workspace |
