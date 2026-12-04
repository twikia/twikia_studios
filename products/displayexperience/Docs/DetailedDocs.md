# DisplayExperience (v1.0.0) - Detailed API Reference

By **Twikia Studios** · UE 5.5 - 5.8 · Platforms: `Win64`, `Mac` · Local Settings & CommonUI Subsystem

## Dependencies & Module Setup

- **Required Engine Plugins:** `CommonUI`, `EnhancedInput`.
- **Runtime Module:** `DisplayExperienceRuntime` (`PublicDependencyModuleNames.Add("DisplayExperienceRuntime");`)
- **UE Module Dependencies:** `Core`, `CoreUObject`, `Engine`

## Nice to Knows

- **Required GameUserSettings & CommonGameViewportClient** (`DefaultEngine.ini`): DisplayExperience requires `GameUserSettingsClassName=/Script/DisplayExperience.DisplayUserSettings` and `GameViewportClientClassName=/Script/CommonUI.CommonGameViewportClient` in `Config/DefaultEngine.ini` so CommonUI routing and persistent display preferences initialize cleanly.
- **15-Second Video Mode Auto-Revert** (`UDisplayExperienceSubsystem`): Changing resolution or fullscreen mode starts a 15-second safety timer (`OnVideoConfirmRequired` / `OnVideoConfirmTick`). Call `ConfirmVideoModeChanges()` from your confirmation modal or the mode automatically reverts.
- **MaybeOpenWizard vs OpenWizard(true)** (`UDisplayExperienceSubsystem`): Call `MaybeOpenWizard()` on game startup to show the Calibration Wizard only on a player's first launch; pass `bForce=true` to `OpenWizard` from settings menus to re-run calibration anytime.
- **Staged Pending Settings & Named Profiles** (`UDisplayExperienceSubsystem`): UI sliders call `SetPendingValue()` without immediately mutating disk/INI state until `ApplyPending()` runs, and named profiles let players switch between Performance, Quality, or custom presets.

## 1. Architecture & Feature Breakdown

### LocalPlayer Subsystem & Staged Transactions

UDisplayExperienceSubsystem is a ULocalPlayerSubsystem backed by UDisplayUserSettings (UGameUserSettings subclass). Edits are staged via SetPendingValue() and committed atomically through ApplyPending() or discarded with CancelPending().

Video mode changes (resolution, window mode, HDR) trigger a 15-second confirmation countdown (OnVideoConfirmRequired, OnVideoConfirmTick, OnVideoConfirmEnded) that auto-reverts if unconfirmed.

### CommonUI Screens & Calibration Wizard

DisplayExperienceUI provides modular CommonUI widgets for Display Settings, Calibration Wizard, Brightness/Black-Level calibration, Safe Zone editing, and Profile management.

UDisplayHotkeyComponent provides optional Enhanced Input bindings (OpenSettingsAction, OpenWizardAction) so projects can test and ship immediately.

## 2. Classes, Components & Subsystems

| Class | Inherits From | Header | Description |
| --- | --- | --- | --- |
| UDisplayCameraModifier | public UCameraModifier | DisplayCameraModifier.h | Plugin-owned camera modifier applying black-level floor lift (and serving as the 1.1 color-looks hook). |
| UDisplayExperienceBlueprintLibrary | public UBlueprintFunctionLibrary | DisplayExperienceBlueprintLibrary.h | Blueprint convenience helpers for accessing Display Experience subsystems and settings. |
| UDisplayExperienceSettings | public UDeveloperSettings | DisplayExperienceSettings.h | Project Settings for the Display Experience plugin (Edit -> Project Settings -> Plugins -> Display Experience). |
| UDisplayExperienceSubsystem | public ULocalPlayerSubsystem | DisplayExperienceSubsystem.h | LocalPlayer subsystem owning Display Experience state, split persistence, calibration, profiles, and UI orchestration. |
| UDisplayHotkeyComponent | public UActorComponent | DisplayHotkeyComponent.h | Actor component bound on a player Character to open Display Settings or the Setup Wizard via Enhanced Input actions. Movement, Look, and Jump remain on the Character Blueprint. |
| UDisplayPlayerPrefs | public ULocalPlayerSaveGame | DisplayPlayerPrefs.h | Portable player-level display preferences and custom profiles stored in a ULocalPlayerSaveGame slot. Machine-specific settings (resolution, monitor, scalability) are intentionally excluded. |
| UDisplayProfileDefinition | public UPrimaryDataAsset | DisplayProfileDefinition.h | Designer-authored built-in profile template (e.g., Laptop, Desktop, Quality, Cinematic). |
| UDisplaySettingDefinition | public UPrimaryDataAsset | DisplaySettingDefinition.h | Designer-authored custom display setting definition appended to the Display Settings registry. |
| UDisplayUpscalerDefinition | public UDataAsset | DisplayUpscaler.h | Data asset describing an optional vendor upscaler (DLSS, FSR, XeSS) detected at runtime without hard dependencies. |
| UDisplayUserSettings | public UGameUserSettings | DisplayUserSettings.h | Machine-local display and graphics settings persisted to GameUserSettings.ini. Player preferences (looks, colorblind, FOV, profiles) are intentionally excluded and stored in UDisplayPlayerPrefs. |
| UDisplayBlackLevelCalibration | public UDisplayScreenBase | DisplayBlackLevelCalibration.h | Black-level calibration screen with a transparent central aperture revealing the live post-processed 3D scene. |
| UDisplayBrightnessCalibration | public UDisplayScreenBase | DisplayBrightnessCalibration.h | Full-screen SDR Brightness / Gamma calibration screen with a 24-step gray wedge and near-black mark. Adjust via slider, mouse wheel, Left/Right keys, or Gamepad Right Stick Y (Left Stick remains UI navigation). |
| UDisplayConfirmVideoDialog | public UDisplayScreenBase | DisplayDialogs.h | 15-second video mode confirmation dialog (default focus = Revert; Back/Esc = Revert). |
| UDisplayProfileLoadDialog | public UDisplayScreenBase | DisplayDialogs.h | Profile load clamp confirmation dialog ("Apply, adjusted for this PC", "Player settings only", "Cancel"). |
| UDisplayPendingChangesDialog | public UDisplayScreenBase | DisplayDialogs.h | Unsaved changes prompt when leaving the Settings screen with pending edits ("Apply", "Discard", "Cancel"). |
| UDisplaySafeZoneEditor | public UDisplayScreenBase | DisplaySafeZoneEditor.h | UI Margin / Safe Zone and UI Scale editor with live SSafeZone::SetGlobalSafeZoneScale preview. |
| UDisplayScreenBase | public UCommonActivatableWidget | DisplayScreenBase.h | Base CommonActivatableWidget for all Display Experience screens with theme application and menu input routing. |
| UDisplayScreenHost | public UCommonUserWidget | DisplayScreenHost.h | Viewport host widget managing the CommonActivatableWidgetStack and UI scale wrapper for Display Experience screens. |
| UDisplaySettingRowWidget | public UCommonUserWidget | DisplaySettingRows.h | Base row widget for Settings lists (clean, borderless, single-row layout with dirty and impact indicators). |
| UDisplaySettingsScreen | public UDisplayScreenBase | DisplaySettingsScreen.h | Main Display Settings screen with Display, Graphics, Accessibility, and Profiles tabs, minimalist borderless styling, single focused-row description bar, and Apply/Cancel/Reset. |
| UDisplayTheme | public UPrimaryDataAsset | DisplayTheme.h | Single theme data asset controlling colors, CommonUI styles, and typography across all Display Experience screens. |
| UDisplayWizardConfig | public UPrimaryDataAsset | DisplayWizardConfig.h | Data asset defining the ordered steps of the Display Experience first-run setup wizard. |
| UDisplayWizardScreen | public UDisplayScreenBase | DisplayWizardScreen.h | First-run setup wizard screen driving hardware detection, optional benchmark, profile pick, calibration, and accessibility. |
| UDisplayWizardStepBase | public UCommonUserWidget | DisplayWizardStepBase.h | Base widget for custom wizard steps; built-in steps are driven cleanly by UDisplayWizardScreen. |

## 3. Complete Details Panel Configuration & Properties

| Owner | Property | Type | Category | Default | Description |
| --- | --- | --- | --- | --- | --- |
| UDisplayCameraModifier | BlackLevelOffset | float | DisplayExperience\|Calibration | 0.0f | Linear black-level floor offset (0.0 - 0.04). |
| UDisplayExperienceSettings | DefaultTheme | FSoftObjectPath | Theme | - | Default UI theme data asset applied to all Display Experience screens. |
| UDisplayExperienceSettings | HighContrastTheme | FSoftObjectPath | Theme | - | High-contrast theme data asset swapped in when the High Contrast toggle is enabled. |
| UDisplayExperienceSettings | WizardConfig | FSoftObjectPath | Wizard | - | Ordered wizard step configuration data asset. |
| UDisplayExperienceSettings | ProfileTemplates | TArray<TSoftObjectPtr<UDisplayProfileDefinition>> | Profiles | - | Built-in profile templates (Laptop, Desktop, Quality, Cinematic). |
| UDisplayExperienceSettings | UpscalerDefinitions | TArray<TSoftObjectPtr<UDisplayUpscalerDefinition>> | Upscalers | - | Upscaler soft-detection definitions (DLSS, FSR, XeSS). |
| UDisplayExperienceSettings | CustomSettings | TArray<TSoftObjectPtr<UDisplaySettingDefinition>> | Settings | - | Custom project-defined settings appended to the Display Settings registry. |
| UDisplayExperienceSettings | HiddenSettingIds | TArray<FName> | Settings | - | Built-in setting IDs hidden from the UI without modifying widgets. |
| UDisplayExperienceSettings | LockedSettingIds | TArray<FName> | Settings | - | Built-in setting IDs shown as locked/read-only. |
| UDisplayExperienceSettings | bAutoOpenWizardOnFirstMap | bool | Wizard | true | Automatically opens the first-run wizard when entering a map if setup is incomplete. |
| UDisplayExperienceSettings | WizardExcludedMaps | TArray<FString> | Wizard | - | Map names (or partial paths) where the wizard should not auto-open (e.g., Splash/Boot maps). |
| UDisplayExperienceSettings | ConfirmTimeoutSeconds | float | Behavior | 15.0f | Seconds before an unconfirmed video mode change reverts automatically (5 to 30 seconds). |
| UDisplayExperienceSettings | bPauseGameWhileOpen | bool | Behavior | true | Pauses the game world while Display Experience screens are open. |
| UDisplayExperienceSettings | bDriveFOVViaCameraManager | bool | Behavior | true | Falls back to APlayerCameraManager::SetFOV when the pawn/camera does not implement IDisplayCameraSettings. |
| UDisplayExperienceSettings | bExposeSimulateInShipping | bool | Accessibility | false | Allows the developer/QA Colorblind Simulate ("Preview for testing") mode in Shipping builds. |
| UDisplayExperienceSettings | bApplyUIScaleGlobally | bool | Behavior | true | Applies UI scale globally via SlateApplication outside the editor. |
| UDisplayExperienceSettings | bEnableBlackLevelCalibration | bool | Calibration | true | Enables the black-level calibration step and setting. Disable if your menus do not render over a 3D scene. |
| UDisplayExperienceSettings | ScreenHostClass | TSoftClassPtr<UUserWidget> | UI Classes | - | Optional Widget Blueprint class overrides for shipped UI screens. |
| UDisplayExperienceSettings | WizardScreenClass | TSoftClassPtr<UUserWidget> | UI Classes | - | Configures wizard screen class. |
| UDisplayExperienceSettings | SettingsScreenClass | TSoftClassPtr<UUserWidget> | UI Classes | - | Configures settings screen class. |
| UDisplayExperienceSettings | BrightnessCalibrationClass | TSoftClassPtr<UUserWidget> | UI Classes | - | Configures brightness calibration class. |
| UDisplayExperienceSettings | BlackLevelCalibrationClass | TSoftClassPtr<UUserWidget> | UI Classes | - | Configures black level calibration class. |
| UDisplayExperienceSettings | SafeZoneEditorClass | TSoftClassPtr<UUserWidget> | UI Classes | - | Configures safe zone editor class. |
| UDisplayExperienceSettings | ConfirmVideoDialogClass | TSoftClassPtr<UUserWidget> | UI Classes | - | Configures confirm video dialog class. |
| UDisplayExperienceSettings | ProfileLoadDialogClass | TSoftClassPtr<UUserWidget> | UI Classes | - | Configures profile load dialog class. |
| UDisplayExperienceSettings | PendingChangesDialogClass | TSoftClassPtr<UUserWidget> | UI Classes | - | Configures pending changes dialog class. |
| FDisplayWizardLaunchPlan | bShouldOpen | bool | DisplayExperience\|Wizard | false | Configures should open. |
| FDisplayWizardLaunchPlan | bIncludeMachineSteps | bool | DisplayExperience\|Wizard | false | Configures include machine steps. |
| FDisplayWizardLaunchPlan | bIncludePlayerSteps | bool | DisplayExperience\|Wizard | false | Configures include player steps. |
| FDisplayWizardLaunchPlan | bCanResume | bool | DisplayExperience\|Wizard | false | Configures can resume. |
| FDisplayWizardLaunchPlan | ResumeStepId | FName | DisplayExperience\|Wizard | NAME_None | Configures resume step id. |
| UDisplayExperienceSubsystem | PlayerPrefs | TObjectPtr<UDisplayPlayerPrefs> | General | - | Configures player prefs under General. |
| UDisplayExperienceSubsystem | ActiveCameraModifier | TObjectPtr<UDisplayCameraModifier> | General | - | Configures active camera modifier under General. |
| UDisplayHotkeyComponent | OpenSettingsAction | TObjectPtr<UInputAction> | DisplayExperience\|Input | - | Input action assigned in Details to open the Display Settings menu. |
| UDisplayHotkeyComponent | OpenWizardAction | TObjectPtr<UInputAction> | DisplayExperience\|Input | - | Input action assigned in Details to open the Display Setup Wizard. |
| UDisplayPlayerPrefs | FieldOfView | float | DisplayExperience\|Player | 90.0f | Player-preferred field of view in degrees (60 - 120). |
| UDisplayPlayerPrefs | UIScale | float | DisplayExperience\|Player | 1.0f | Player-preferred UI scale (0.75 - 1.5). |
| UDisplayPlayerPrefs | TextScale | float | DisplayExperience\|Player | 1.0f | Player-preferred text scale multiplier (0.85 - 1.35). |
| UDisplayPlayerPrefs | bHighContrast | bool | DisplayExperience\|Accessibility | false | Enables the high-contrast UI theme variant. |
| UDisplayPlayerPrefs | ColorVisionMode | EDisplayColorVisionMode | DisplayExperience\|Accessibility | EDisplayColorVisionMode::Off | Color vision deficiency filter mode. |
| UDisplayPlayerPrefs | ColorVisionSeverity | float | DisplayExperience\|Accessibility | 1.0f | Color vision filter severity (0.0 - 1.0). |
| UDisplayPlayerPrefs | ColorVisionAssist | EDisplayColorVisionAssist | DisplayExperience\|Accessibility | EDisplayColorVisionAssist::Correct | Selects Correct vs Simulate ("Preview for testing") color vision mode. |
| UDisplayPlayerPrefs | bMotionBlurEnabled | bool | DisplayExperience\|Comfort | true | Comfort preference for motion blur. |
| UDisplayPlayerPrefs | bFilmGrainEnabled | bool | DisplayExperience\|Comfort | true | Comfort preference for film grain. |
| UDisplayPlayerPrefs | bChromaticAberrationEnabled | bool | DisplayExperience\|Comfort | true | Comfort preference for chromatic aberration. |
| UDisplayPlayerPrefs | bBloomEnabled | bool | DisplayExperience\|Comfort | true | Comfort preference for bloom. |
| UDisplayPlayerPrefs | bSetupCompletePlayer | bool | DisplayExperience\|Wizard | false | True once this player has completed the accessibility/wizard onboarding. |
| UDisplayPlayerPrefs | LastWizardStepId | FName | DisplayExperience\|Wizard | NAME_None | Last wizard step reached so interrupted sessions can resume cleanly. |
| UDisplayPlayerPrefs | ActiveProfileId | FName | DisplayExperience\|Profiles | TEXT("Auto") | Currently active profile identifier. |
| UDisplayPlayerPrefs | CustomProfiles | TArray<FDisplayProfileSnapshot> | DisplayExperience\|Profiles | - | Player-created custom display profiles. |
| UDisplayPlayerPrefs | Revision | int32 | DisplayExperience\|Sync | 0 | Monotonic save revision for future 1.1 cloud sync. |
| UDisplayPlayerPrefs | LastModifiedUtc | FDateTime | DisplayExperience\|Sync | - | UTC timestamp of last save for future 1.1 cloud sync. |
| UDisplayProfileDefinition | ProfileId | FName | Profile | NAME_None | Unique profile identifier (e.g., Laptop, Desktop, Quality, Cinematic). |
| UDisplayProfileDefinition | DisplayName | FText | Profile | - | Display name shown in the wizard and Profiles tab. |
| UDisplayProfileDefinition | MachineSlice | FDisplayProfileMachineSlice | Profile | - | Machine graphics defaults for this template (leave PreferredResolution at 0,0 to keep current). |
| UDisplayProfileDefinition | PlayerSlice | FDisplayProfilePlayerSlice | Profile | - | Player preference defaults for this template. |
| FDisplayProfileSnapshot | ProfileId | FName | DisplayExperience\|Profiles | NAME_None | Unique profile identifier. |
| FDisplayProfileSnapshot | DisplayName | FText | DisplayExperience\|Profiles | - | Player-facing profile name. |
| FDisplayProfileSnapshot | SchemaVersion | int32 | DisplayExperience\|Profiles | 1 | Snapshot schema version for forward-compatible migrations. |
| FDisplayProfileSnapshot | bBuiltIn | bool | DisplayExperience\|Profiles | false | True for built-in template profiles; false for user-saved profiles. |
| FDisplayProfileSnapshot | MachineSlice | FDisplayProfileMachineSlice | DisplayExperience\|Profiles | - | Machine-facing graphics slice (clamped on load if hardware differs). |
| FDisplayProfileSnapshot | PlayerSlice | FDisplayProfilePlayerSlice | DisplayExperience\|Profiles | - | Player-facing preference slice (portable across machines). |
| FDisplayProfileSnapshot | SourceHardware | FDisplayHardwareFingerprint | DisplayExperience\|Profiles | - | Hardware fingerprint captured when this profile was saved. |
| FDisplayHardwareFingerprint | GPUBrand | FString | DisplayExperience\|Profiles | - | Primary GPU brand string. |
| FDisplayHardwareFingerprint | CPUBrand | FString | DisplayExperience\|Profiles | - | CPU brand string. |
| FDisplayHardwareFingerprint | DesktopWidth | int32 | DisplayExperience\|Profiles | 0 | Desktop width at capture time. |
| FDisplayHardwareFingerprint | DesktopHeight | int32 | DisplayExperience\|Profiles | 0 | Desktop height at capture time. |
| FDisplayHardwareFingerprint | RecommendedOverallLevel | int32 | DisplayExperience\|Profiles | -1 | Recommended overall scalability level (0-4, or -1 if unknown). |
| FDisplayProfileMachineSlice | PreferredResolution | FIntPoint | DisplayExperience\|Profiles | FIntPoint::ZeroValue | Preferred resolution (0,0 means keep current machine resolution). |
| FDisplayProfileMachineSlice | PreferredWindowMode | TEnumAsByte<EWindowMode::Type> | DisplayExperience\|Profiles | EWindowMode::WindowedFullscreen | Preferred window mode. |
| FDisplayProfileMachineSlice | OverallQuality | int32 | DisplayExperience\|Profiles | 2 | Overall scalability level (0-4, or -1 for Custom). |
| FDisplayProfileMachineSlice | GroupQualityLevels | TMap<FName, int32> | DisplayExperience\|Profiles | - | Individual scalability group overrides (used when OverallQuality == -1). |
| FDisplayProfileMachineSlice | bVSync | bool | DisplayExperience\|Profiles | true | VSync enabled state. |
| FDisplayProfileMachineSlice | FrameCap | float | DisplayExperience\|Profiles | 0.0f | Frame rate cap (0 = unlimited). |
| FDisplayProfileMachineSlice | RenderScaleNormalized | float | DisplayExperience\|Profiles | 1.0f | Normalized render resolution scale (0.5 - 1.0). |
| FDisplayProfileMachineSlice | bDynamicRes | bool | DisplayExperience\|Profiles | false | Dynamic resolution toggle. |
| FDisplayProfileMachineSlice | AAMethod | EDisplayAAMethod | DisplayExperience\|Profiles | EDisplayAAMethod::TSR | Anti-aliasing method. |
| FDisplayProfilePlayerSlice | FieldOfView | float | DisplayExperience\|Profiles | 90.0f | Configures field of view. |
| FDisplayProfilePlayerSlice | UIScale | float | DisplayExperience\|Profiles | 1.0f | Configures iscale. |
| FDisplayProfilePlayerSlice | TextScale | float | DisplayExperience\|Profiles | 1.0f | Configures text scale. |
| FDisplayProfilePlayerSlice | bHighContrast | bool | DisplayExperience\|Profiles | false | Configures high contrast. |
| FDisplayProfilePlayerSlice | ColorVisionMode | EDisplayColorVisionMode | DisplayExperience\|Profiles | EDisplayColorVisionMode::Off | Configures color vision mode. |
| FDisplayProfilePlayerSlice | ColorVisionSeverity | float | DisplayExperience\|Profiles | 1.0f | Configures color vision severity. |
| FDisplayProfilePlayerSlice | ColorVisionAssist | EDisplayColorVisionAssist | DisplayExperience\|Profiles | EDisplayColorVisionAssist::Correct | Configures color vision assist. |
| FDisplayProfilePlayerSlice | bMotionBlurEnabled | bool | DisplayExperience\|Profiles | true | Configures motion blur enabled. |
| FDisplayProfilePlayerSlice | bFilmGrainEnabled | bool | DisplayExperience\|Profiles | true | Configures film grain enabled. |
| FDisplayProfilePlayerSlice | bChromaticAberrationEnabled | bool | DisplayExperience\|Profiles | true | Configures chromatic aberration enabled. |
| FDisplayProfilePlayerSlice | bBloomEnabled | bool | DisplayExperience\|Profiles | true | Configures bloom enabled. |
| FDisplayMachineCapabilities | DesktopResolution | FIntPoint | DisplayExperience\|Capabilities | FIntPoint(1920, 1080) | Configures desktop resolution. |
| FDisplayMachineCapabilities | SupportedResolutions | TArray<FIntPoint> | DisplayExperience\|Capabilities | - | Configures supported resolutions. |
| FDisplayMachineCapabilities | bSupportsExclusiveFullscreen | bool | DisplayExperience\|Capabilities | true | Configures supports exclusive fullscreen. |
| FDisplayMachineCapabilities | MonitorCount | int32 | DisplayExperience\|Capabilities | 1 | Configures monitor count. |
| FDisplayMachineCapabilities | RecommendedOverallLevel | int32 | DisplayExperience\|Capabilities | -1 | Configures recommended overall level. |
| FDisplayMachineCapabilities | bSupportsHDR | bool | DisplayExperience\|Capabilities | false | Configures supports hdr. |
| FDisplayMachineCapabilities | Fingerprint | FDisplayHardwareFingerprint | DisplayExperience\|Capabilities | - | Configures fingerprint. |
| FDisplayClampNote | SettingId | FName | DisplayExperience\|Profiles | NAME_None | Configures setting id. |
| FDisplayClampNote | Reason | FText | DisplayExperience\|Profiles | - | Configures reason. |
| FDisplayClampNote | OriginalValue | FString | DisplayExperience\|Profiles | - | Configures original value. |
| FDisplayClampNote | ClampedValue | FString | DisplayExperience\|Profiles | - | Configures clamped value. |
| FDisplayProfileLoadPlan | ResolvedMachineSlice | FDisplayProfileMachineSlice | DisplayExperience\|Profiles | - | Configures resolved machine slice. |
| FDisplayProfileLoadPlan | ResolvedPlayerSlice | FDisplayProfilePlayerSlice | DisplayExperience\|Profiles | - | Configures resolved player slice. |
| FDisplayProfileLoadPlan | ClampNotes | TArray<FDisplayClampNote> | DisplayExperience\|Profiles | - | Configures clamp notes. |
| FDisplayProfileLoadPlan | bHardwareDiffers | bool | DisplayExperience\|Profiles | false | Configures hardware differs. |
| FDisplayProfileLoadPlan | bWasClamped | bool | DisplayExperience\|Profiles | false | Configures was clamped. |
| FDisplayProfileLoadPlan | bRequiresConfirmation | bool | DisplayExperience\|Profiles | false | Configures requires confirmation. |
| FDisplayProfileLoadPlan | bApplyMachineSlice | bool | DisplayExperience\|Profiles | true | Configures apply machine slice. |
| UDisplaySettingDefinition | Descriptor | FDisplaySettingDescriptor | Setting | - | Descriptor for this custom setting row. |
| UDisplaySettingDefinition | TargetCVar | FString | Setting | - | Optional console variable updated when this setting is applied. |
| FDisplaySettingValue | ValueType | EDisplaySettingType | DisplayExperience | EDisplaySettingType::Bool | Active value type stored in this container. |
| FDisplaySettingValue | BoolValue | bool | DisplayExperience | false | Boolean payload when ValueType is Bool. |
| FDisplaySettingValue | IntValue | int32 | DisplayExperience | 0 | Integer payload when ValueType is Int. |
| FDisplaySettingValue | FloatValue | float | DisplayExperience | 0.0f | Float payload when ValueType is Float. |
| FDisplaySettingValue | NameValue | FName | DisplayExperience | NAME_None | Name payload when ValueType is OptionList. |
| FDisplaySettingDescriptor | SettingId | FName | DisplayExperience | NAME_None | Unique setting identifier. |
| FDisplaySettingDescriptor | DisplayName | FText | DisplayExperience | - | Localized display label. |
| FDisplaySettingDescriptor | Description | FText | DisplayExperience | - | Minimal focused-row description shown in the detail bar. |
| FDisplaySettingDescriptor | Tab | EDisplaySettingsTab | DisplayExperience | EDisplaySettingsTab::Display | Tab this setting belongs to. |
| FDisplaySettingDescriptor | Persistence | EDisplayPersistence | DisplayExperience | EDisplayPersistence::Machine | Storage target (Machine INI vs Player SaveGame). |
| FDisplaySettingDescriptor | ApplyKind | EDisplayApplyKind | DisplayExperience | EDisplayApplyKind::OnApply | Apply timing behavior. |
| FDisplaySettingDescriptor | PerfImpact | EDisplayPerfImpact | DisplayExperience | EDisplayPerfImpact::None | Performance impact badge shown on heavy graphics rows. |
| FDisplaySettingDescriptor | ValueType | EDisplaySettingType | DisplayExperience | EDisplaySettingType::Bool | Control widget type. |
| FDisplaySettingDescriptor | DefaultValue | FDisplaySettingValue | DisplayExperience | - | Default value used by Reset to Defaults. |
| FDisplaySettingDescriptor | MinValue | float | DisplayExperience | 0.0f | Minimum numeric value for Float/Int sliders. |
| FDisplaySettingDescriptor | MaxValue | float | DisplayExperience | 1.0f | Maximum numeric value for Float/Int sliders. |
| FDisplaySettingDescriptor | StepSize | float | DisplayExperience | 0.05f | Step increment for sliders. |
| FDisplaySettingDescriptor | OptionIds | TArray<FName> | DisplayExperience | - | Option identifiers for OptionList rows. |
| FDisplaySettingDescriptor | OptionLabels | TArray<FText> | DisplayExperience | - | Option display labels matching OptionIds. |
| FDisplaySettingDescriptor | bRequiresRestart | bool | DisplayExperience | false | Whether changing this setting requires a restart. |
| FDisplaySettingDescriptor | bLocked | bool | DisplayExperience | false | Whether the row is locked (read-only) by project configuration. |
| FDisplaySettingDescriptor | bVisible | bool | DisplayExperience | true | Whether the row is visible in the UI. |
| UDisplayUpscalerDefinition | UpscalerId | FName | Upscaler | NAME_None | Unique upscaler ID (e.g., DLSS, FSR, XeSS). |
| UDisplayUpscalerDefinition | DisplayName | FText | Upscaler | - | Display name shown in the Graphics tab. |
| UDisplayUpscalerDefinition | PluginNameCandidates | TArray<FString> | Upscaler | - | Candidate plugin names checked via IPluginManager::FindEnabledPlugin. |
| UDisplayUpscalerDefinition | EnableCVar | FString | Upscaler | - | Primary console variable that enables/disables this upscaler. |
| UDisplayUpscalerDefinition | QualityCVar | FString | Upscaler | - | Quality preset console variable (optional). |
| UDisplayUpscalerDefinition | QualityLabels | TArray<FText> | Upscaler | - | Labels for each upscaler quality level. |
| UDisplayUpscalerDefinition | QualityCVarValues | TArray<int32> | Upscaler | - | Integer CVar values corresponding to QualityLabels. |
| UDisplayUserSettings | DisplayGamma | float | DisplayExperience\|Calibration | 2.2f | Persisted display gamma applied to GEngine->DisplayGamma (1.0 - 3.0, default 2.2). |
| UDisplayUserSettings | BlackLevel | float | DisplayExperience\|Calibration | 0.0f | Persisted black-level floor offset applied via UDisplayCameraModifier (0.0 - 0.04). |
| UDisplayUserSettings | UIMargin | float | DisplayExperience\|Calibration | 1.0f | Persisted global safe-zone / UI margin scale (0.8 - 1.0). |
| UDisplayUserSettings | AAMethod | int32 | DisplayExperience\|Graphics | 4 | Anti-aliasing method value applied to r.AntiAliasingMethod (0=None, 1=FXAA, 2=TAA, 4=TSR). |
| UDisplayUserSettings | UpscalerId | FName | DisplayExperience\|Graphics | NAME_None | Active vendor upscaler identifier (None if disabled or unavailable). |
| UDisplayUserSettings | UpscalerQuality | int32 | DisplayExperience\|Graphics | 1 | Active vendor upscaler quality preset index. |
| UDisplayUserSettings | SavedDisplayIndex | int32 | DisplayExperience\|Display | 0 | Saved monitor index for UE 5.5-5.7 compatibility fallback. |
| UDisplayUserSettings | LastConfirmedDisplayIndex | int32 | DisplayExperience\|Display | 0 | Last confirmed monitor index for UE 5.5-5.7 revert fallback. |
| UDisplayUserSettings | bSetupCompleteMachine | bool | DisplayExperience\|Wizard | false | True once the first-run wizard has completed machine calibration on this device. |
| UDisplayUserSettings | LastBenchmarkOverallLevel | int32 | DisplayExperience\|Wizard | -1 | Cached overall scalability recommendation from the last hardware benchmark (-1 if not run). |
| UDisplayUserSettings | HardwareFingerprint | FString | DisplayExperience\|Profiles | - | Hardware fingerprint string of this machine for profile clamping comparisons. |
| UDisplayUserSettings | SettingsSchemaVersion | int32 | General | 1 | Internal schema version for machine config migrations. |
| UDisplayBlackLevelCalibration | BlackLevelSlider | TObjectPtr<USlider> | General | - | Configures black level slider under General. |
| UDisplayBlackLevelCalibration | ValueText | TObjectPtr<UCommonTextBlock> | General | - | Configures value text under General. |
| UDisplayBlackLevelCalibration | DoneButton | TObjectPtr<UCommonButtonBase> | General | - | Configures done button under General. |
| UDisplayBlackLevelCalibration | BackButton | TObjectPtr<UCommonButtonBase> | General | - | Configures back button under General. |
| UDisplayBrightnessCalibration | GammaSlider | TObjectPtr<USlider> | General | - | Configures gamma slider under General. |
| UDisplayBrightnessCalibration | ValueText | TObjectPtr<UCommonTextBlock> | General | - | Configures value text under General. |
| UDisplayBrightnessCalibration | DoneButton | TObjectPtr<UCommonButtonBase> | General | - | Configures done button under General. |
| UDisplayBrightnessCalibration | BackButton | TObjectPtr<UCommonButtonBase> | General | - | Configures back button under General. |
| UDisplayConfirmVideoDialog | CountdownText | TObjectPtr<UCommonTextBlock> | General | - | Configures countdown text under General. |
| UDisplayConfirmVideoDialog | KeepButton | TObjectPtr<UCommonButtonBase> | General | - | Configures keep button under General. |
| UDisplayConfirmVideoDialog | RevertButton | TObjectPtr<UCommonButtonBase> | General | - | Configures revert button under General. |
| UDisplayProfileLoadDialog | SummaryText | TObjectPtr<UCommonTextBlock> | General | - | Configures summary text under General. |
| UDisplayProfileLoadDialog | NotesBox | TObjectPtr<UVerticalBox> | General | - | Configures notes box under General. |
| UDisplaySafeZoneEditor | MarginSlider | TObjectPtr<USlider> | General | - | Configures margin slider under General. |
| UDisplaySafeZoneEditor | ScaleSlider | TObjectPtr<USlider> | General | - | Configures scale slider under General. |
| UDisplaySafeZoneEditor | ValueText | TObjectPtr<UCommonTextBlock> | General | - | Configures value text under General. |
| UDisplaySafeZoneEditor | DoneButton | TObjectPtr<UCommonButtonBase> | General | - | Configures done button under General. |
| UDisplaySafeZoneEditor | BackButton | TObjectPtr<UCommonButtonBase> | General | - | Configures back button under General. |
| UDisplayScreenBase | PageBackgroundBorder | TObjectPtr<UBorder> | General | - | Configures page background border. |
| UDisplayScreenHost | UIScaleRoot | TObjectPtr<UScaleBox> | General | - | Configures iscale root. |
| UDisplayScreenHost | ScreenStack | TObjectPtr<UCommonActivatableWidgetStack> | General | - | Configures screen stack. |
| UDisplaySettingRowWidget | LabelText | TObjectPtr<UCommonTextBlock> | General | - | Configures label text under General. |
| UDisplaySettingRowWidget | ValueText | TObjectPtr<UCommonTextBlock> | General | - | Configures value text under General. |
| UDisplaySettingRowWidget | BadgeText | TObjectPtr<UCommonTextBlock> | General | - | Configures badge text under General. |
| UDisplaySettingRowWidget | BoolCheck | TObjectPtr<UCheckBox> | General | - | Configures bool check under General. |
| UDisplaySettingRowWidget | FloatSlider | TObjectPtr<USlider> | General | - | Configures float slider under General. |
| UDisplaySettingRowWidget | CycleOrActionBtn | TObjectPtr<UCommonButtonBase> | General | - | Configures cycle or action btn under General. |
| UDisplaySettingsScreen | RowsContainer | TObjectPtr<UVerticalBox> | General | - | Configures rows container under General. |
| UDisplaySettingsScreen | FocusedDescriptionText | TObjectPtr<UCommonTextBlock> | General | - | Configures focused description text under General. |
| UDisplaySettingsScreen | ConfigWarningText | TObjectPtr<UCommonTextBlock> | General | - | Configures config warning text under General. |
| UDisplaySettingsScreen | SpawnedRows | TArray<TObjectPtr<UDisplaySettingRowWidget>> | General | - | Configures spawned rows under General. |
| UDisplayTheme | TitleTextStyle | TSubclassOf<UCommonTextStyle> | Styles | - | Configures title text style. |
| UDisplayTheme | BodyTextStyle | TSubclassOf<UCommonTextStyle> | Styles | - | Configures body text style. |
| UDisplayTheme | CaptionTextStyle | TSubclassOf<UCommonTextStyle> | Styles | - | Configures caption text style. |
| UDisplayTheme | ButtonTextStyle | TSubclassOf<UCommonTextStyle> | Styles | - | Configures button text style. |
| UDisplayTheme | PrimaryButtonStyle | TSubclassOf<UCommonButtonStyle> | Styles | - | Configures primary button style. |
| UDisplayTheme | SecondaryButtonStyle | TSubclassOf<UCommonButtonStyle> | Styles | - | Configures secondary button style. |
| UDisplayTheme | DangerButtonStyle | TSubclassOf<UCommonButtonStyle> | Styles | - | Configures danger button style. |
| UDisplayTheme | PanelBorderStyle | TSubclassOf<UCommonBorderStyle> | Styles | - | Configures panel border style under Styles. |
| UDisplayTheme | PageColor | FLinearColor | Palette | FLinearColor(0.05f, 0.06f, 0.08f, 1.0f) | Solid background color of menu pages (minimalist, non-busy). |
| UDisplayTheme | SurfaceColor | FLinearColor | Palette | FLinearColor(0.09f, 0.11f, 0.14f, 1.0f) | Configures surface color. |
| UDisplayTheme | TextPrimaryColor | FLinearColor | Palette | FLinearColor(0.93f, 0.95f, 0.98f, 1.0f) | Configures text primary color. |
| UDisplayTheme | TextSecondaryColor | FLinearColor | Palette | FLinearColor(0.68f, 0.73f, 0.80f, 1.0f) | Configures text secondary color. |
| UDisplayTheme | AccentColor | FLinearColor | Palette | FLinearColor(0.18f, 0.56f, 0.95f, 1.0f) | Configures accent color. |
| UDisplayTheme | DangerColor | FLinearColor | Palette | FLinearColor(0.86f, 0.24f, 0.24f, 1.0f) | Configures danger color. |
| UDisplayTheme | FocusColor | FLinearColor | Palette | FLinearColor(0.32f, 0.72f, 1.0f, 1.0f) | Configures focus color. |
| UDisplayTheme | CalibrationBackdropColor | FLinearColor | Palette | FLinearColor(0.0f, 0.0f, 0.0f, 1.0f) | Configures calibration backdrop color. |
| UDisplayTheme | FontScale | float | Typography | 1.0f | Configures font scale. |
| FDisplayWizardStepEntry | StepId | FName | Wizard | NAME_None | Configures step id. |
| FDisplayWizardStepEntry | StepTitle | FText | Wizard | - | Configures step title. |
| FDisplayWizardStepEntry | InstructionLine | FText | Wizard | - | Configures instruction line. |
| FDisplayWizardStepEntry | StepWidgetClass | TSoftClassPtr<UDisplayWizardStepBase> | Wizard | - | Configures step widget class. |
| FDisplayWizardStepEntry | bEnabled | bool | Wizard | true | Configures enabled. |
| FDisplayWizardStepEntry | bMachineStep | bool | Wizard | true | Configures machine step. |
| FDisplayWizardStepEntry | bPlayerStep | bool | Wizard | false | Configures player step. |
| UDisplayWizardConfig | Steps | TArray<FDisplayWizardStepEntry> | Wizard | - | Configures steps. |
| UDisplayWizardScreen | StepTitleText | TObjectPtr<UCommonTextBlock> | General | - | Configures step title text under General. |
| UDisplayWizardScreen | StepInstructionText | TObjectPtr<UCommonTextBlock> | General | - | Configures step instruction text under General. |
| UDisplayWizardScreen | StepBodyBox | TObjectPtr<UVerticalBox> | General | - | Configures step body box under General. |
| UDisplayWizardScreen | BackButton | TObjectPtr<UCommonButtonBase> | General | - | Configures back button under General. |
| UDisplayWizardScreen | SkipButton | TObjectPtr<UCommonButtonBase> | General | - | Configures skip button under General. |
| UDisplayWizardScreen | NextButton | TObjectPtr<UCommonButtonBase> | General | - | Configures next button under General. |

## 4. Complete Methods & Functions Reference

| Owner | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| UDisplayExperienceBlueprintLibrary | GetDisplayExperienceSubsystem | BlueprintPure | In: const UObject* WorldContextObject<br>Return: UDisplayExperienceSubsystem* | Returns the local player's UDisplayExperienceSubsystem. |
| UDisplayExperienceBlueprintLibrary | GetDisplayUserSettings | BlueprintPure | Return: UDisplayUserSettings* | Returns the active UDisplayUserSettings instance. |
| UDisplayExperienceBlueprintLibrary | IsDisplayExperienceConfigured | BlueprintPure | In: const UObject* WorldContextObject<br>Return: bool | Returns true if GameUserSettingsClassName and CommonGameViewportClient are properly configured. |
| UDisplayExperienceSubsystem | DetermineWizardPlan | BlueprintPure | In: bool bMachineComplete<br>In: bool bPlayerComplete<br>In: FName LastStepId<br>In: bool bForceFull = false<br>Return: FDisplayWizardLaunchPlan | Pure wizard launch decision matrix (tested in automation). |
| UDisplayExperienceSubsystem | OpenWizard | BlueprintCallable | In: bool bForceFull = true | Opens the first-run wizard (full flow). |
| UDisplayExperienceSubsystem | MaybeOpenWizard | BlueprintCallable | Return: bool | Opens the wizard only if machine or player setup is incomplete. |
| UDisplayExperienceSubsystem | OpenSettings | BlueprintCallable | In: EDisplaySettingsTab InitialTab = EDisplaySettingsTab::Display | Opens the Display Settings menu on the requested tab. |
| UDisplayExperienceSubsystem | OpenBrightnessCalibration | BlueprintCallable | None | Opens the full-screen Brightness / Gamma calibration editor. |
| UDisplayExperienceSubsystem | OpenBlackLevelCalibration | BlueprintCallable | None | Opens the full-screen Black Level calibration editor (when enabled). |
| UDisplayExperienceSubsystem | OpenSafeZoneEditor | BlueprintCallable | None | Opens the full-screen UI Margin / Safe Zone calibration editor. |
| UDisplayExperienceSubsystem | CloseAllScreens | BlueprintCallable | None | Closes all open Display Experience screens and restores pause state. |
| UDisplayExperienceSubsystem | IsSetupComplete | BlueprintPure | Return: bool | Returns true when both machine and player setup flags are complete. |
| UDisplayExperienceSubsystem | CompleteWizard | BlueprintCallable | None | Marks the wizard completed or skipped and persists both flags. |
| UDisplayExperienceSubsystem | RecordWizardStep | BlueprintCallable | In: FName StepId | Saves the last reached wizard step so an interrupted session can resume. |
| UDisplayExperienceSubsystem | GetDescriptorsForTab | BlueprintCallable | In: EDisplaySettingsTab Tab<br>Return: TArray<FDisplaySettingDescriptor> | Returns all setting descriptors for the specified tab. |
| UDisplayExperienceSubsystem | GetSettingValue | BlueprintPure | In: FName SettingId<br>Return: FDisplaySettingValue | Reads the effective (pending or committed) value of a setting. |
| UDisplayExperienceSubsystem | SetPendingValue | BlueprintCallable | In: FName SettingId<br>In: FDisplaySettingValue NewValue | Stages a pending setting value (live-previews calibration and colorblind settings). |
| UDisplayExperienceSubsystem | HasPendingChanges | BlueprintPure | Return: bool | Returns true if any uncommitted changes exist. |
| UDisplayExperienceSubsystem | IsSettingDirty | BlueprintPure | In: FName SettingId<br>Return: bool | Returns true if a specific setting has uncommitted changes. |
| UDisplayExperienceSubsystem | ApplyPending | BlueprintCallable | None | Applies all pending changes, triggering the 15s confirm prompt if video mode changed. |
| UDisplayExperienceSubsystem | CancelPending | BlueprintCallable | None | Discards all pending changes and restores live-previewed values to committed state. |
| UDisplayExperienceSubsystem | ResetToDefaults | BlueprintCallable | In: bool bSingleTabOnly<br>In: EDisplaySettingsTab Tab = EDisplaySettingsTab::Display | Resets settings to defaults (either for one tab or globally) and applies immediately. |
| UDisplayExperienceSubsystem | ConfirmVideoModeChanges | BlueprintCallable | None | Confirms pending video mode changes and saves them to GameUserSettings.ini. |
| UDisplayExperienceSubsystem | RevertVideoModeChanges | BlueprintCallable | None | Reverts unconfirmed video mode changes to last confirmed resolution/mode/monitor. |
| UDisplayExperienceSubsystem | RunRecommendedBenchmark | BlueprintCallable | Return: int32 | Runs the hardware benchmark (or fallback in PIE) and stages recommended scalability. |
| UDisplayExperienceSubsystem | SaveProfileAs | BlueprintCallable | In: const FString& ProfileName<br>Return: FName | Saves current machine + player settings as a named custom profile. |
| UDisplayExperienceSubsystem | GetAvailableProfiles | BlueprintCallable | Return: TArray<FDisplayProfileSnapshot> | Returns all available profiles (Auto, built-in templates, and player custom profiles). |
| UDisplayExperienceSubsystem | LoadProfile | BlueprintCallable | In: FName ProfileId<br>In: EDisplayProfileLoadPolicy Policy = EDisplayProfileLoadPolicy::ClampedWithPrompt<br>Return: FDisplayProfileLoadPlan | Resolves a profile against current hardware and stages it (or triggers confirmation prompt). |
| UDisplayExperienceSubsystem | ConfirmProfileLoad | BlueprintCallable | In: FName ProfileId<br>In: EDisplayProfileLoadPolicy ChosenPolicy | Commits a previously prompted profile load with the player's chosen policy. |
| UDisplayExperienceSubsystem | DeleteProfile | BlueprintCallable | In: FName ProfileId<br>Return: bool | Deletes a custom profile by ID. |
| UDisplayExperienceSubsystem | RenameProfile | BlueprintCallable | In: FName ProfileId<br>In: const FString& NewName<br>Return: bool | Renames a custom profile by ID. |
| UDisplayExperienceSubsystem | SetColorVision | BlueprintCallable | In: EDisplayColorVisionMode Mode<br>In: float Severity<br>In: EDisplayColorVisionAssist Assist | Applies color vision mode, severity, and assist mode immediately. |
| UDisplayExperienceSubsystem | GetPlayerPrefs | BlueprintPure | Return: UDisplayPlayerPrefs* | Returns the loaded player preferences save object. |
| UDisplayExperienceSubsystem | GetCapabilities | BlueprintPure | Return: const FDisplayMachineCapabilities& | Returns detected machine capabilities. |
| UDisplayExperienceSubsystem | IsConfiguredProperly | BlueprintPure | Return: bool | Returns true when GameUserSettingsClassName and CommonGameViewportClient are configured properly. |
| UDisplayUserSettings | GetDisplayUserSettings | BlueprintPure | Return: UDisplayUserSettings* | Returns the active UDisplayUserSettings instance when configured as GameUserSettingsClassName. |
| UDisplayUserSettings | SetLandscapeQualityCompat | BlueprintCallable | In: int32 Value | Cross-version wrapper for LandscapeQuality across UE 5.5-5.8. |
| UDisplayUserSettings | GetLandscapeQualityCompat | BlueprintPure | Return: int32 | Cross-version getter for LandscapeQuality across UE 5.5-5.8. |
| UDisplayUserSettings | SetTargetMonitorIndexCompat | BlueprintCallable | In: int32 MonitorIndex<br>In: const FString& MonitorId | Cross-version wrapper for setting the target monitor index. |
| UDisplayUserSettings | GetTargetMonitorIndexCompat | BlueprintPure | Return: int32 | Cross-version getter for the target monitor index. |
| UDisplayUserSettings | GetLastConfirmedMonitorIndexCompat | BlueprintPure | Return: int32 | Cross-version getter for the last confirmed monitor index. |
| UDisplayScreenBase | InitializeScreen | BlueprintCallable | In: UDisplayExperienceSubsystem* InSubsystem | Initialize Screen. |
| UDisplayScreenBase | ApplyTheme | BlueprintCallable | In: const UDisplayTheme* Theme | Apply Theme. |
| UDisplayScreenBase | GetDisplaySubsystem | BlueprintPure | Return: UDisplayExperienceSubsystem* | Get Display Subsystem. |
| UDisplayWizardStepBase | OnStepActivated | BlueprintNativeEvent | In: UDisplayExperienceSubsystem* Subsystem<br>In: const FDisplayWizardStepEntry& StepConfig | On Step Activated. |

## 5. Complete Event Delegates & Callbacks

| Owner | Delegate | Signature / Parameters | Description |
| --- | --- | --- | --- |
| UDisplayExperienceSubsystem | OnSettingChanged | FName, SettingId, FDisplaySettingValue, NewValue | Configures on setting changed. |
| UDisplayExperienceSubsystem | OnPrefsLoaded | UDisplayPlayerPrefs*, Prefs | Configures on prefs loaded. |
| UDisplayExperienceSubsystem | OnVideoConfirmRequired | float, TimeoutSeconds | Configures on video confirm required. |
| UDisplayExperienceSubsystem | OnVideoConfirmTick | float, RemainingSeconds | Configures on video confirm tick. |
| UDisplayExperienceSubsystem | OnVideoConfirmEnded | bool, bConfirmed | Configures on video confirm ended. |
| UDisplayExperienceSubsystem | OnProfileLoadNeedsConfirm | FName, ProfileId, FDisplayProfileLoadPlan, LoadPlan | Configures on profile load needs confirm. |
| UDisplayExperienceSubsystem | OnWizardCompleted | void | Configures on wizard completed. |

## Blueprint & C++ Interfaces

| Interface | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| IDisplayCameraSettings | ApplyFieldOfView | BlueprintCallable, BlueprintNativeEvent | In: float NewFOV | Applies the player's preferred field of view in degrees. |

## Structs

| Struct | Header | Description |
| --- | --- | --- |
| FDisplayWizardLaunchPlan | DisplayExperienceSubsystem.h | Pure decision result describing which wizard steps should run based on machine and player setup flags. |
| FDisplayProfileSnapshot | DisplayProfileSnapshot.h | Built-in or custom display profile snapshot that separates machine graphics from player preferences. |
| FDisplayHardwareFingerprint | DisplayProfileTypes.h | Hardware fingerprint recorded when saving a profile so cross-machine loads can detect hardware changes. |
| FDisplayProfileMachineSlice | DisplayProfileTypes.h | Machine-side graphics slice stored inside a profile snapshot (clamped on load if hardware differs). |
| FDisplayProfilePlayerSlice | DisplayProfileTypes.h | Player-side preference slice stored inside a profile snapshot (portable across machines). |
| FDisplayMachineCapabilities | DisplayProfileTypes.h | Detected capabilities of the current machine used to validate and clamp incoming profiles. |
| FDisplayClampNote | DisplayProfileTypes.h | Human-readable note describing a single setting that was clamped during profile resolution. |
| FDisplayProfileLoadPlan | DisplayProfileTypes.h | Resolved profile load plan detailing clamped values and whether player confirmation is required. |
| FDisplaySettingValue | DisplaySettingTypes.h | Tagged value container for reading, staging, and applying any display setting. |
| FDisplaySettingDescriptor | DisplaySettingTypes.h | Metadata describing a single setting row in the Display Settings UI. |
| FDisplayWizardStepEntry | DisplayWizardConfig.h | Single ordered step entry in the first-run setup wizard. |

## Enums

| Enum | Values | Description |
| --- | --- | --- |
| EDisplayProfileLoadPolicy | /**, /**, leaving, /** | Policy controlling how a profile is applied when hardware differs or clamping occurs. |
| EDisplayPersistence | /**, /** | Determines whether a setting belongs to machine-local hardware configuration or portable player preferences. |
| EDisplayApplyKind | Immediate, OnApply, VideoModeConfirm, LivePreview | Controls when a pending setting change takes effect. |
| EDisplayPerfImpact | None, Low, Medium, High | Performance impact indicator displayed on graphics setting rows. |
| EDisplaySettingType | Bool, Int, Float, OptionList, Action | Value data type represented by a setting row. |
| EDisplayColorVisionMode | Off, Deuteranopia, Protanopia, Tritanopia | Color vision deficiency mode mapped to Unreal's built-in color vision accessibility filter. |
| EDisplayColorVisionAssist | /**, /** | Selects whether the color vision filter corrects for the player or previews the deficiency for testing. |
| EDisplayAAMethod | None, FXAA, TAA, TSR | Built-in anti-aliasing method options. |
| EDisplaySettingsTab | Display, Graphics, Accessibility, Profiles | Tabs available in the Display Settings screen. |
| EDisplayVideoConfirmStatus | Idle, Counting, Confirmed, Reverted | State of the 15-second video mode confirmation timer. |
