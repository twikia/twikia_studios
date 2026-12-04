# Slide Sprint Jump (v1.1.0) - Detailed API Reference

By **Twikia Studios** · UE 5.5 - 5.8 · Tested Platform: `Win64` · Single-Player Only (Not Network Replicated)

## Dependencies & Module Setup

- **Required Engine Plugin:** `EnhancedInput` (declared enabled in `SlideSprintJump.uplugin`; no Niagara or third-party dependencies required).
- **Runtime Module:** `SlideSprintJumpRuntime` (`PublicDependencyModuleNames.Add("SlideSprintJumpRuntime");`)
- **Runtime Module:** `SlideSprintJumpRuntime` (`Core`, `CoreUObject`, `Engine`, `InputCore`, `EnhancedInput`, `UMG`, `Slate`, `SlateCore`).

## Nice to Knows

- **2-Second Enhanced Input Binding Window** (`Sprint / Slide / Jump`): `USprintComponent`, `USlideComponent`, and `UJumpComponent` retry Enhanced Input binding for up to 2 seconds after `BeginPlay` when a pawn is not yet locally possessed. For delayed possession, call `RetryInputBinding()` or trigger `TryEnterSprint`, `TryEnterSlide`, and `TryJump` directly from your Character graph.
- **Stock Gravity vs ArcadeHighGravity Preset** (`UJumpComponent`): Defaults preserve UE stock `GravityScale = 1.0` and restore your initial `JumpZVelocity` cleanly. Call `ApplyPreset(ESlideSprintJumpPreset::ArcadeHighGravity, true)` or switch **Preset** in Details for MovementSuite's snappy `GravityScale = 3.25` feel.
- **Overhead Clearance & Auto-Crouch Exit** (`USlideComponent`): When `bAutoEnableCrouch` is enabled, `NavAgentProps.bCanCrouch` is turned on automatically. If the player exits a slide underneath low geometry, the character stays crouched until headroom clears and broadcasts `OnOverheadClearanceChanged`.
- **Coyote Time, Jump Buffer & Air Jumps** (`UJumpComponent`): Coyote time and jump input buffering work together with counted mid-air jumps (`MaxAirJumps`, `-1` for unlimited), resetting cleanly on `Landed`. If pairing with `Dash`'s `UAirJumpComponent`, set `MaxAirJumps = 0` on one of them.

## 1. Architecture & Feature Breakdown

### Components

USprintComponent, USlideComponent, and UJumpComponent run on their own. There is no manager. Slide ends sprint. Jump reads the sibling that is currently active.

### Camera

USlideSprintJumpCameraFXComponent adds FOV, location, rotation, and spring-arm pull through a camera modifier. Built-in layers are Sprint, Slide, and Jump. Your layers are added on top and tracked separately.

## 2. Classes, Components & Subsystems

| Class | Inherits From | Header | Description |
| --- | --- | --- | --- |
| UJumpComponent | public UActorComponent | JumpComponent.h | Ground, sprint, slide, and counted double/multi-jump component for ACharacter owners with optional coyote time and jump buffering. |
| USlideComponent | public UActorComponent | SlideComponent.h | Ground momentum slide component for ACharacter owners with steering, slope impulse, cooldown, and overhead clearance check. |
| USlideSprintJumpCameraModifier | public UCameraModifier | SlideSprintJumpCameraFXComponent.h | Player-camera modifier applying summed additive offsets from USlideSprintJumpCameraFXComponent. |
| USlideSprintJumpCameraFXComponent | public UActorComponent | SlideSprintJumpCameraFXComponent.h | Additive multi-layer camera FOV, location, rotation, and spring-arm FX without writing the camera. |
| USprintComponent | public UActorComponent | SprintComponent.h | Sprint speed override component for ACharacter owners with optional stamina, input rules, and toggle mode. |

## 3. Complete Details Panel Configuration & Properties

| Owner | Property | Type | Category | Default | Description |
| --- | --- | --- | --- | --- | --- |
| UJumpComponent | bEnabled | bool | SlideSprintJump\|Jump | true | Enables all jump variants handled by this component. |
| UJumpComponent | Preset | ESlideSprintJumpPreset | SlideSprintJump\|Jump | ESlideSprintJumpPreset::Default | Selects stock-gravity Default tuning or Arcade / High-Gravity (GravityScale = 3.25) preset values. |
| UJumpComponent | JumpHeight | float | SlideSprintJump\|Jump | 700.0f | Base ground jump Z velocity in cm/s applied when jumping while walking. |
| UJumpComponent | SprintJumpMultiplier | float | SlideSprintJump\|Jump | 1.5f | Multiplier applied to JumpHeight when jumping out of an active sprint (1.5 for stock gravity, 4.0 for high-gravity arcade). |
| UJumpComponent | SlideJumpMultiplier | float | SlideSprintJump\|Jump | 1.3f | Multiplier applied to JumpHeight when jumping out of an active slide (1.3 for stock gravity, 1.7 for high-gravity arcade). |
| UJumpComponent | SlideHorizontalBoost | float | SlideSprintJump\|Jump | 1000.0f | Additive horizontal launch speed in cm/s along move direction when jumping out of a slide. |
| UJumpComponent | bEnableDoubleJump | bool | SlideSprintJump\|Jump\|AirJump | true | Enables mid-air jumping (set false if delegating air jumps to Dash UAirJumpComponent). |
| UJumpComponent | MaxAirJumps | int32 | SlideSprintJump\|Jump\|AirJump | 1 | Air jumps allowed per landing cycle (1 = double jump, 2+ = multi-jump, 0 = ground only, -1 = unlimited until land). |
| UJumpComponent | DoubleJumpZVelocity | float | SlideSprintJump\|Jump\|AirJump | 800.0f | Upward launch speed in cm/s for mid-air jumps via LaunchCharacter (800 for stock gravity, 4000 with 0.4 dampen for high-gravity arcade). |
| UJumpComponent | DoubleJumpEndZDampen | float | SlideSprintJump\|Jump\|AirJump | 1.0f | Post-delay Z velocity multiplier for snappy apex cutoff (1.0 = no cutoff, 0.4 = high-gravity arcade burst cutoff). |
| UJumpComponent | DoubleJumpDampDelay | float | SlideSprintJump\|Jump\|AirJump | 0.1f | Delay in seconds after air jump launch before DoubleJumpEndZDampen is applied (when < 1.0). |
| UJumpComponent | DoubleJumpCooldown | float | SlideSprintJump\|Jump\|AirJump | 1.0f | Optional cooldown in seconds between mid-air jumps (0 disables timer gating). |
| UJumpComponent | CoyoteTime | float | SlideSprintJump\|Jump\|Assist | 0.0f | Grace period in seconds after walking off a ledge during which a ground/sprint jump still succeeds (0 disables). |
| UJumpComponent | JumpBufferTime | float | SlideSprintJump\|Jump\|Assist | 0.0f | Buffer window in seconds before landing to automatically fire a queued jump upon touching down (0 disables). |
| UJumpComponent | JumpCameraFOV | float | SlideSprintJump\|Jump\|Camera | 6.0f | Additive FOV in degrees pushed to the built-in Jump camera layer on every jump. |
| UJumpComponent | JumpCameraFXDuration | float | SlideSprintJump\|Jump\|Camera | 0.25f | Duration in seconds before the built-in Jump camera FX layer clears back to zero. |
| UJumpComponent | IA_Jump | TObjectPtr<UInputAction> | SlideSprintJump\|Jump\|Input | - | Jump input action. |
| UJumpComponent | InputMappingContext | TObjectPtr<UInputMappingContext> | SlideSprintJump\|Jump\|Input | - | Optional Enhanced Input mapping context registered if the pawn has not already added it. |
| UJumpComponent | InputMappingPriority | int32 | SlideSprintJump\|Jump\|Input | 1 | Mapping context priority (higher wins). |
| UJumpComponent | AirJumpsUsed | int32 | SlideSprintJump\|Jump\|AirJump | 0 | Number of mid-air jumps used since the last landing reset. |
| UJumpComponent | bOnDoubleJumpCooldown | bool | SlideSprintJump\|Jump\|AirJump | false | True while the optional DoubleJumpCooldown timer is active. |
| USlideComponent | bEnabled | bool | SlideSprintJump\|Slide | true | Enables slide entry and active sliding. |
| USlideComponent | InitialBoost | float | SlideSprintJump\|Slide | 800.0f | Speed boost in cm/s added along the entry direction when starting a slide. |
| USlideComponent | MinSlideSpeed | float | SlideSprintJump\|Slide | 700.0f | Minimum speed in cm/s required to sustain an active slide before auto-exiting. |
| USlideComponent | TurnSpeed | float | SlideSprintJump\|Slide | 1.5f | Steering interpolation speed (1/s) toward movement input during a slide. |
| USlideComponent | DecelerationTick | float | SlideSprintJump\|Slide | 0.12f | Fractional horizontal speed decay rate per second while sliding (e.g. 0.12 = ~12%/s). |
| USlideComponent | DownhillImpulse | float | SlideSprintJump\|Slide | 30.0f | Velocity impulse (scaled by DeltaTime * 60) added when sliding downhill. |
| USlideComponent | UphillImpulse | float | SlideSprintJump\|Slide | -20.0f | Velocity impulse (scaled by DeltaTime * 60) added when sliding uphill (negative slows down). |
| USlideComponent | CooldownDuration | float | SlideSprintJump\|Slide | 0.8f | Cooldown duration in seconds after a slide ends before another slide can begin. |
| USlideComponent | bAutoRepeatWhileHeld | bool | SlideSprintJump\|Slide\|Rules | false | When true, holding IA_Slide automatically starts another slide as soon as cooldown clears. |
| USlideComponent | bAutoEnableCrouch | bool | SlideSprintJump\|Slide\|Rules | true | Automatically enables NavAgentProps.bCanCrouch on the owner CharacterMovementComponent so Crouch() succeeds. |
| USlideComponent | bCheckOverheadBeforeStanding | bool | SlideSprintJump\|Slide\|Rules | true | When true, checks for overhead clearance on slide exit and keeps the character crouched until headroom clears. |
| USlideComponent | bRequireMoveInput | bool | SlideSprintJump\|Slide\|Rules | false | When true, TryEnterSlide requires non-zero movement input and rejects with NoMoveInput otherwise. |
| USlideComponent | MinEntrySpeed | float | SlideSprintJump\|Slide\|Rules | 0.0f | Minimum horizontal entry speed in cm/s required before entering a slide (0 allows sliding from standstill). |
| USlideComponent | MaxSlideDuration | float | SlideSprintJump\|Slide\|Rules | 0.0f | Maximum slide duration in seconds before auto-exiting (0 = unlimited until speed drops or input releases). |
| USlideComponent | bAutoSlideOnSlope | bool | SlideSprintJump\|Slide\|Rules | false | When true, automatically enters a slide when grounded on slopes steeper than AutoSlideSlopeAngleDegrees. |
| USlideComponent | AutoSlideSlopeAngleDegrees | float | SlideSprintJump\|Slide\|Rules | 35.0f | Slope angle in degrees (from horizontal) that triggers auto-slide when bAutoSlideOnSlope is enabled. |
| USlideComponent | SlideCameraFOV | float | SlideSprintJump\|Slide\|Camera | 8.0f | Additive FOV in degrees applied to the built-in Slide camera layer. |
| USlideComponent | SlideCameraLocationOffset | FVector | SlideSprintJump\|Slide\|Camera | FVector(0.0f, 0.0f, -35.0f) | Camera-local offset in cm applied to the built-in Slide camera layer. |
| USlideComponent | SlideCameraRollDegrees | float | SlideSprintJump\|Slide\|Camera | 0.0f | Optional camera roll angle in degrees applied when steering left or right during a slide. |
| USlideComponent | IA_Slide | TObjectPtr<UInputAction> | SlideSprintJump\|Slide\|Input | - | Hold slide input action. |
| USlideComponent | InputMappingContext | TObjectPtr<UInputMappingContext> | SlideSprintJump\|Slide\|Input | - | Optional Enhanced Input mapping context registered if the pawn has not already added it. |
| USlideComponent | InputMappingPriority | int32 | SlideSprintJump\|Slide\|Input | 1 | Mapping context priority (higher wins). |
| FSlideSprintJumpCameraFXOffset | FOVDegrees | float | SlideSprintJump\|CameraFX | 0.0f | Additive field of view in degrees. |
| FSlideSprintJumpCameraFXOffset | LocationOffset | FVector | SlideSprintJump\|CameraFX | FVector::ZeroVector | Camera-local location offset in cm. |
| FSlideSprintJumpCameraFXOffset | RotationOffset | FRotator | SlideSprintJump\|CameraFX | FRotator::ZeroRotator | Camera-local rotation offset in degrees. |
| FSlideSprintJumpCameraFXOffset | SpringArmLengthOffset | float | SlideSprintJump\|CameraFX | 0.0f | Spring-arm length pull along view forward in cm. |
| USlideSprintJumpCameraFXComponent | bEnabled | bool | SlideSprintJump\|CameraFX | true | Enables camera FX blending and modifier application. |
| USlideSprintJumpCameraFXComponent | BaseFOV | float | SlideSprintJump\|CameraFX | 90.0f | Reference FOV in degrees; never written to the camera. |
| USlideSprintJumpCameraFXComponent | BlendSpeed | float | SlideSprintJump\|CameraFX | 8.0f | Layer blend speed (1/s). |
| USlideSprintJumpCameraFXComponent | TargetSpringArm | FComponentReference | SlideSprintJump\|CameraFX | - | Optional spring arm for view-target resolution. |
| USlideSprintJumpCameraFXComponent | TargetCamera | FComponentReference | SlideSprintJump\|CameraFX | - | Optional camera for FOV readback. |
| USlideSprintJumpCameraFXComponent | SpringArm | TWeakObjectPtr<USpringArmComponent> | General | - | Configures spring arm. |
| USlideSprintJumpCameraFXComponent | Camera | TWeakObjectPtr<UCameraComponent> | General | - | Configures camera. |
| USprintComponent | bEnabled | bool | SlideSprintJump\|Sprint | true | Enables sprint entry and active sprinting. |
| USprintComponent | SprintSpeed | float | SlideSprintJump\|Sprint | 2000.0f | Sprint max walk speed in cm/s (ClampMin 0). |
| USprintComponent | ExitInterpSpeed | float | SlideSprintJump\|Sprint | 5.0f | Exit blend speed when restoring walk speed (1/s, ClampMin 0.1). |
| USprintComponent | ExitSnapTolerance | float | SlideSprintJump\|Sprint | 25.0f | Snap tolerance in cm/s when exit blend completes (ClampMin 0.1). |
| USprintComponent | bToggleSprint | bool | SlideSprintJump\|Sprint\|Rules | false | When true, pressing IA_Sprint toggles sprint on/off instead of requiring hold. |
| USprintComponent | bRequireMoveInput | bool | SlideSprintJump\|Sprint\|Rules | false | When true, sprinting requires non-zero movement input and stops when input is released. |
| USprintComponent | bRequireForwardInput | bool | SlideSprintJump\|Sprint\|Rules | false | When true, sprinting requires forward input above ForwardInputThreshold. |
| USprintComponent | ForwardInputThreshold | float | SlideSprintJump\|Sprint\|Rules | 0.1f | Minimum forward move input axis value required when bRequireForwardInput is enabled. |
| USprintComponent | bUseStamina | bool | SlideSprintJump\|Sprint\|Stamina | false | Enables stamina consumption while sprinting and automatic regeneration afterward. |
| USprintComponent | MaxStamina | float | SlideSprintJump\|Sprint\|Stamina | 100.0f | Maximum stamina pool when bUseStamina is enabled. |
| USprintComponent | StaminaDrainRate | float | SlideSprintJump\|Sprint\|Stamina | 25.0f | Stamina drained per second while sprinting. |
| USprintComponent | StaminaRegenRate | float | SlideSprintJump\|Sprint\|Stamina | 20.0f | Stamina regenerated per second after stopping sprint and clearing StaminaRegenDelay. |
| USprintComponent | StaminaRegenDelay | float | SlideSprintJump\|Sprint\|Stamina | 0.75f | Delay in seconds after sprint ends before stamina begins regenerating. |
| USprintComponent | MinStaminaToStart | float | SlideSprintJump\|Sprint\|Stamina | 10.0f | Minimum stamina required to start a sprint when bUseStamina is enabled. |
| USprintComponent | SprintCameraFOV | float | SlideSprintJump\|Sprint\|Camera | 12.0f | Additive FOV in degrees applied to the built-in Sprint camera layer. |
| USprintComponent | bScaleCameraFXBySpeed | bool | SlideSprintJump\|Sprint\|Camera | false | When true, SprintCameraFOV scales proportionally with actual horizontal speed between walk and sprint speed. |
| USprintComponent | IA_Sprint | TObjectPtr<UInputAction> | SlideSprintJump\|Sprint\|Input | - | Sprint input action (hold by default, or press to toggle when bToggleSprint is true). |
| USprintComponent | InputMappingContext | TObjectPtr<UInputMappingContext> | SlideSprintJump\|Sprint\|Input | - | Optional Enhanced Input mapping context registered if the pawn has not already added it. |
| USprintComponent | InputMappingPriority | int32 | SlideSprintJump\|Sprint\|Input | 1 | Mapping context priority (higher wins). |

## 4. Complete Methods & Functions Reference

| Owner | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| UJumpComponent | TryJump | BlueprintCallable | Return: bool | Resolves and executes Ground, Sprint, Slide, or Double jump based on current movement state. |
| UJumpComponent | StopJump | BlueprintCallable | None | Forwards StopJumping to the owning ACharacter for variable-height jumps. |
| UJumpComponent | SetJumpEnabled | BlueprintCallable | In: bool bNewEnabled | Enables or disables jumping via this component. |
| UJumpComponent | ApplyPreset | BlueprintCallable | In: ESlideSprintJumpPreset InPreset<br>In: bool bAlsoApplyCharacterGravity = true | Applies Default (stock gravity) or ArcadeHighGravity tuning preset and optionally updates CharacterMovement GravityScale. |
| UJumpComponent | ResetAirJumps | BlueprintCallable | None | Resets AirJumpsUsed to zero and broadcasts OnAirJumpCountChanged. |
| UJumpComponent | GetAirJumpsUsed | BlueprintPure | Return: int32 | Returns the number of mid-air jumps consumed since the last landing reset. |
| UJumpComponent | GetAirJumpsRemaining | BlueprintPure | Return: int32 | Returns remaining mid-air jumps (-1 when MaxAirJumps is unlimited). |
| UJumpComponent | SetMaxAirJumps | BlueprintCallable | In: int32 InMax | Updates MaxAirJumps and broadcasts OnAirJumpCountChanged. |
| UJumpComponent | GetLastJumpVariant | BlueprintPure | Return: EJumpVariant | Returns the variant of the most recent successful jump. |
| UJumpComponent | GetLastRejectReason | BlueprintPure | Return: FName | Last TryJump rejection reason (cleared on success). |
| UJumpComponent | IsWithinCoyoteTime | BlueprintPure | Return: bool | True when airborne within the post-ledge CoyoteTime grace window. |
| UJumpComponent | HasBufferedJump | BlueprintPure | Return: bool | True when a jump input is currently buffered for landing. |
| UJumpComponent | SetMoveInputOverride | BlueprintCallable | In: FVector2D Input | Overrides planar move input for tests or AI (X right, Y forward). |
| UJumpComponent | ClearMoveInputOverride | BlueprintCallable | None | Clears move input override. |
| UJumpComponent | BindCameraFX | BlueprintCallable | In: USlideSprintJumpCameraFXComponent* InCameraFX | Links camera FX for built-in Jump layer. |
| USlideComponent | TryEnterSlide | BlueprintCallable | Return: bool | Attempts to enter a slide, ending an active sprint if needed. |
| USlideComponent | ExitSlide | BlueprintCallable | None | Exits the active slide, restores movement friction, and starts cooldown. |
| USlideComponent | IsSliding | BlueprintPure | Return: bool | True while actively sliding. |
| USlideComponent | StepSlide | BlueprintCallable | In: float DeltaTime | Advances slide steering, deceleration, slope impulse, and exit checks by DeltaTime. |
| USlideComponent | SetMoveInputOverride | BlueprintCallable | In: FVector2D Input | Overrides planar move input for tests or AI (X right, Y forward). |
| USlideComponent | ClearMoveInputOverride | BlueprintCallable | None | Clears move input override. |
| USlideComponent | SetSlideEnabled | BlueprintCallable | In: bool bNewEnabled | Enables or disables sliding; exits immediately if disabled mid-slide. |
| USlideComponent | SetAutoSlideOnSlope | BlueprintCallable | In: bool bNewEnabled | Enables or disables automatic slope sliding and refreshes component tick state. |
| USlideComponent | ClearCooldown | BlueprintCallable | None | Clears active slide cooldown immediately and broadcasts OnCooldownChanged. |
| USlideComponent | BindCameraFX | BlueprintCallable | In: USlideSprintJumpCameraFXComponent* InCameraFX | Links camera FX for built-in Slide layer. |
| USlideComponent | IsOnCooldown | BlueprintPure | Return: bool | True while post-slide cooldown is active. |
| USlideComponent | GetLastRejectReason | BlueprintPure | Return: FName | Last TryEnterSlide rejection reason (cleared on success). |
| USlideComponent | HasHeadroomToStand | BlueprintPure | Return: bool | Checks whether there is enough vertical capsule clearance above the character to stand up. |
| USlideComponent | IsCrouchedBlockedByOverhead | BlueprintPure | Return: bool | True when a slide exited under a low ceiling and the character remains crouched waiting for headroom. |
| USlideSprintJumpCameraFXComponent | BindCameraTargets | BlueprintCallable | In: USpringArmComponent* InSpringArm<br>In: UCameraComponent* InCamera | Binds spring arm and camera references. |
| USlideSprintJumpCameraFXComponent | SetBuiltInCameraFX | BlueprintCallable | In: FName LayerId<br>In: const FSlideSprintJumpCameraFXOffset& TargetOffset | Sets Sprint, Slide, or Jump built-in layer targets. |
| USlideSprintJumpCameraFXComponent | SetCameraFXLayer | BlueprintCallable | In: FName LayerId<br>In: const FSlideSprintJumpCameraFXOffset& TargetOffset | Adds or updates a custom user layer (not Sprint/Slide/Jump). |
| USlideSprintJumpCameraFXComponent | RemoveCameraFXLayer | BlueprintCallable | In: FName LayerId | Blends a user layer to zero and removes when settled. |
| USlideSprintJumpCameraFXComponent | ResetCameraFX | BlueprintCallable | None | Zeroes all layer targets; user layers are marked for removal. |
| USlideSprintJumpCameraFXComponent | GetCameraFXLayerOffset | BlueprintPure | In: FName LayerId<br>Return: FSlideSprintJumpCameraFXOffset | Current blended offset for a layer (zero if missing). |
| USlideSprintJumpCameraFXComponent | GetTotalCameraFXOffset | BlueprintPure | Return: FSlideSprintJumpCameraFXOffset | Sum of all layers' current offsets. |
| USlideSprintJumpCameraFXComponent | GetCurrentFOV | BlueprintPure | Return: float | Live camera FOV plus total additive FOV degrees. |
| USlideSprintJumpCameraFXComponent | GetCurrentRollDegrees | BlueprintPure | Return: float | Total additive roll in degrees across layers. |
| USprintComponent | TryEnterSprint | BlueprintCallable | Return: bool | Attempts to enter sprint. |
| USprintComponent | ExitSprint | BlueprintCallable | None | Exits sprint and blends walk speed back. |
| USprintComponent | IsSprinting | BlueprintPure | Return: bool | True while sprint speed is applied (false during exit blend). |
| USprintComponent | SetMoveInputOverride | BlueprintCallable | In: FVector2D Input | Overrides planar move input for tests or AI (X right, Y forward). |
| USprintComponent | ClearMoveInputOverride | BlueprintCallable | None | Clears move input override. |
| USprintComponent | SetSprintSpeed | BlueprintCallable | In: float NewSpeed | Updates SprintSpeed (clamped >= 0) and applies it immediately if currently sprinting. |
| USprintComponent | SetExitInterpSpeed | BlueprintCallable | In: float NewSpeed | Updates ExitInterpSpeed (clamped >= 0.1). |
| USprintComponent | SetExitSnapTolerance | BlueprintCallable | In: float NewTolerance | Updates ExitSnapTolerance (clamped >= 0.1). |
| USprintComponent | SetSprintEnabled | BlueprintCallable | In: bool bNewEnabled | Enables or disables sprinting; exits immediately if disabled mid-sprint. |
| USprintComponent | GetCurrentStamina | BlueprintPure | Return: float | Returns current stamina value. |
| USprintComponent | GetMaxStamina | BlueprintPure | Return: float | Returns maximum stamina capacity. |
| USprintComponent | GetStaminaNormalized | BlueprintPure | Return: float | Returns current stamina normalized in [0, 1]. |
| USprintComponent | SetCurrentStamina | BlueprintCallable | In: float NewStamina | Sets current stamina clamped to [0, MaxStamina] and broadcasts OnStaminaChanged. |
| USprintComponent | RestoreStamina | BlueprintCallable | In: float Amount | Adds Amount to current stamina clamped to [0, MaxStamina]. |
| USprintComponent | BindCameraFX | BlueprintCallable | In: USlideSprintJumpCameraFXComponent* InCameraFX | Links camera FX for built-in Sprint layer. |
| USprintComponent | GetLastRejectReason | BlueprintPure | Return: FName | Last TryEnterSprint rejection reason (cleared on success). |

## 5. Complete Event Delegates & Callbacks

| Owner | Delegate | Signature / Parameters | Description |
| --- | --- | --- | --- |
| UJumpComponent | OnJumpPerformed | EJumpVariant, Variant | Broadcast after any jump variant executes. |
| UJumpComponent | OnJumpRejected | FName, Reason | Broadcast when TryJump fails, providing Reason. |
| UJumpComponent | OnAirJumpCountChanged | int32, Used, int32, Max | Broadcast whenever AirJumpsUsed or MaxAirJumps changes (air jump, landing reset, or SetMaxAirJumps). |
| UJumpComponent | OnDoubleJumpCooldownChanged | bool, bIsOnCooldown, float, Remaining, float, Total | Broadcast when mid-air jump cooldown starts or expires. |
| USlideComponent | OnSlideStarted | void | Broadcast when a slide begins. |
| USlideComponent | OnSlideStopped | void | Broadcast when a slide ends. |
| USlideComponent | OnSlideRejected | FName, Reason | Broadcast when TryEnterSlide fails, providing Reason. |
| USlideComponent | OnCooldownChanged | bool, bIsOnCooldown, float, Remaining, float, Total | Broadcast when slide cooldown starts or expires. |
| USlideComponent | OnSlideSpeedChanged | float, CurrentSpeed | Broadcast during StepSlide as horizontal slide speed changes (for audio, VFX, or HUD). |
| USlideComponent | OnOverheadClearanceChanged | bool, bBlockedByOverhead | Broadcast when post-slide crouch enters or clears an overhead ceiling block. |
| USlideSprintJumpCameraFXComponent | OnCameraFXLayerChanged | FName, LayerId, FSlideSprintJumpCameraFXOffset, TargetOffset | Broadcast when a layer target changes. |
| USlideSprintJumpCameraFXComponent | OnCameraFXReset | void | Broadcast when ResetCameraFX zeroes all layers. |
| USprintComponent | OnSprintStarted | void | Broadcast when sprinting starts. |
| USprintComponent | OnSprintStopped | void | Broadcast when sprinting stops and the exit speed blend begins. |
| USprintComponent | OnSprintRejected | FName, Reason | Broadcast when TryEnterSprint is rejected, providing Reason. |
| USprintComponent | OnStaminaChanged | float, CurrentStamina, float, MaxStamina | Broadcast whenever stamina changes while bUseStamina is active or modified via setters. |

## Blueprint & C++ Interfaces

| Interface | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| ISlideSprintJumpCharacterContract | GetMoveInput2D | BlueprintCallable, BlueprintNativeEvent | Return: FVector2D | Returns horizontal movement input (X = right, Y = forward). |
| ISlideSprintJumpListener | OnSprintStarted | BlueprintCallable, BlueprintNativeEvent | None | Called when sprint begins. |
| ISlideSprintJumpListener | OnSprintStopped | BlueprintCallable, BlueprintNativeEvent | None | Called when sprint ends. |
| ISlideSprintJumpListener | OnSlideStarted | BlueprintCallable, BlueprintNativeEvent | None | Called when slide begins. |
| ISlideSprintJumpListener | OnSlideStopped | BlueprintCallable, BlueprintNativeEvent | None | Called when slide ends. |
| ISlideSprintJumpListener | OnJumpPerformed | BlueprintCallable, BlueprintNativeEvent | In: EJumpVariant Variant | Called after a jump with the resolved variant. |

## Structs

| Struct | Header | Description |
| --- | --- | --- |
| FSlideSprintJumpCameraFXOffset | SlideSprintJumpCameraFXComponent.h | Additive camera offset (FOV degrees, camera-local cm location/rotation, spring-arm pull cm). |

## Enums

| Enum | Values | Description |
| --- | --- | --- |
| ESlideSprintJumpPreset | /**, /**, explosive | Tuning preset for jump height and air-control feel relative to character gravity. |
| EJumpVariant | /**, /**, /**, /** | Resolved jump variant selected by UJumpComponent::TryJump based on movement state. |
