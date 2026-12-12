# Dash (v1.3.0) - Detailed API Reference

By **Twikia Studios** · UE 5.5 - 5.8 · Development: Windows, Mac, Linux · Target: Windows, Mac, Linux, iOS, Android · Single-Player Only (Not Network Replicated)

## Dependencies & Module Setup

- **Required Engine Plugin:** `EnhancedInput` (declared enabled in `Dash.uplugin`; no Niagara, MovementSuite, or third-party dependencies required).
- **Runtime Module:** `DashRuntime` (`PublicDependencyModuleNames.Add("DashRuntime");`)
- **Runtime Module:** `DashRuntime` (`Core`, `CoreUObject`, `Engine`, `InputCore`, `EnhancedInput`, `UMG`, `Slate`, `SlateCore`).

## Nice to Knows

- **2-Second Enhanced Input Binding Window** (`UDashBaseComponent`): `UDashBaseComponent` and `UAirJumpComponent` retry Enhanced Input binding for `InputBindingRetrySeconds` (default 2) after `BeginPlay` when a pawn is not yet locally possessed, and broadcast `OnInputBindingTimedOut` once if that window expires. Call `RetryInputBinding()` after late possession or controller swaps, or trigger `TryAirDash`, `TryForwardDash`, `TryBackDash`, and `TryJump` directly.
- **Ground Dodge & Velocity Override** (`UAirDashComponent`): Set `bAllowOnGround = true` in Details to turn `UAirDashComponent` into an 8-way ground dodge. `bOverrideVelocity` (default `true`) snaps horizontal velocity onto the dash vector instead of fighting existing momentum.
- **Dash I-Frames & Direction Overrides** (`UDashBaseComponent`): Enable `bInvulnerableDuringDash` and query `IsInvulnerable()` in your damage handler to grant dash i-frames cleanly. Always pair `SetMoveInputOverride` / `SetViewDirectionOverride` with `ClearMoveInputOverride()` / `ClearViewDirectionOverride()` when AI or custom controllers release control.
- **Knockback Filtering & Optional Damage** (`UForwardDashComponent`): Use `bKnockbackPawnsOnly`, `KnockbackIgnoreTag`, and `KnockbackIgnoreClasses` to prevent pushing allies or destructible props, and bind `OnForwardDashHit` for impact audio/VFX or `KnockbackDamage`.
- **Ground vs Air Jump Events & Assists** (`UAirJumpComponent`): `OnGroundJumpPerformed` fires separately from `OnAirJumpPerformed` so footstep/landing audio never mixes with double-jump VFX. `CoyoteTime` and `JumpBufferTime` make edge jumps forgiving.

## 1. Architecture & Feature Breakdown

### Architecture & Self-Sustaining Components

Dash is built from five standalone, self-sustaining UActorComponents with zero central manager and no MovementSuite selector: UAirDashComponent (airborne directional burst with landing-reset cap), UForwardDashComponent (ground/air forward dash with optional Pawn and PhysicsBody knockback overlap), UBackDashComponent (ground/air inverse-view evade), UAirJumpComponent (ground jump plus tunable double/multi-jump), and UDashCameraFXComponent (additive camera FX).

UAirDashComponent, UForwardDashComponent, and UBackDashComponent share UDashBaseComponent for cooldown timers, deferred Enhanced Input registration (FDashInputBinding), direction resolution, and Camera FX dispatch. Assign InputAction in Details for zero-graph dash binding, or leave InputAction unset and call TryAirDash / TryForwardDash / TryBackDash directly; UAirJumpComponent supports the same optional InputAction / InputMappingContext auto-binding or direct Character IA_Jump calls to TryJump and StopJump.

### Additive Camera FX & Contracts

UDashCameraFXComponent registers a transient UDashCameraModifier on the player's APlayerCameraManager so built-in AirDash, ForwardDash, BackDash, and AirJump layers plus custom SetCameraFXLayer offsets blend smoothly in FOV, camera-local location, rotation, and spring-arm length without mutating the CameraComponent.

Custom pawns, vehicles, and AI can implement IDashCharacterContract (GetDashMoveInput, GetDashViewDirection) and IDashListener (OnDashStarted, OnDashEnded), or call SetMoveInputOverride / SetViewDirectionOverride without subclassing.

## 2. Classes, Components & Subsystems

| Class | Inherits From | Header | Description |
| --- | --- | --- | --- |
| UAirDashComponent | public UDashBaseComponent | AirDashComponent.h | Standalone directional dash component that launches along 2D move input with upward lift, optional velocity override, optional ground-dodge mode, ending dampen, and a landing-reset air dash cap. |
| UAirJumpComponent | public UActorComponent | AirJumpComponent.h | Standalone ground jump and mid-air multi-jump component supporting double jump, N-jump caps, unlimited jumps (-1), coyote time, jump buffering, optional Enhanced Input binding, Camera FX, IDashListener dispatch, and automatic landing resets. |
| UBackDashComponent | public UDashBaseComponent | BackDashComponent.h | Standalone ground-and-air back dash component that evades opposite the character's view direction with ground lift and optional 3D airborne pitch. |
| UDashBaseComponent | public UActorComponent | DashBaseComponent.h | Abstract base actor component shared by AirDash, ForwardDash, BackDash, and custom Blueprint dashes providing cooldowns, Enhanced Input binding, additive Camera FX, optional audio/shake, invulnerability window, and move/view direction resolution. |
| UDashCameraModifier | public UCameraModifier | DashCameraFXComponent.h | Transient UCameraModifier that applies summed additive dash camera FX to the active view target. |
| UDashCameraFXComponent | public UActorComponent | DashCameraFXComponent.h | Standalone additive multi-layer camera FX component for AirDash, ForwardDash, BackDash, and custom Blueprint FX layers. |
| UForwardDashComponent | public UDashBaseComponent | ForwardDashComponent.h | Standalone ground-and-air forward dash component that launches along the view direction and optionally knocks back and damages nearby pawns and simulating physics bodies in a forward overlap sphere. |

## 3. Complete Details Panel Configuration & Properties

| Owner | Property | Type | Category | Default | Description |
| --- | --- | --- | --- | --- | --- |
| UAirDashComponent | DashSpeed | float | Dash\|AirDash | 1200.0f | Horizontal launch speed in cm/s along the resolved 2D move input direction (default 1200 cm/s). |
| UAirDashComponent | AirDashUpwardImpulse | float | Dash\|AirDash | 400.0f | Upward Z impulse in cm/s added to any positive existing vertical velocity during an air dash (default 400 cm/s). |
| UAirDashComponent | GroundLiftVelocity | float | Dash\|AirDash | 150.0f | Upward Z lift in cm/s applied when bAllowOnGround is true and dashing on the ground (default 150 cm/s). |
| UAirDashComponent | EndingDampen | float | Dash\|AirDash | 0.7f | Horizontal XY velocity multiplier applied when the air dash finishes (0.0 = full stop, 1.0 = preserve full speed, default 0.7). |
| UAirDashComponent | bOverrideVelocity | bool | Dash\|AirDash | true | When true, replaces existing horizontal XY velocity with DashSpeed so you can cleanly reverse direction mid-air; when false, adds to existing XY velocity. |
| UAirDashComponent | bAllowOnGround | bool | Dash\|AirDash | false | When true, allows dashing along 2D move input while grounded (8-way ground dodge) without consuming air dash charges. |
| UAirDashComponent | MaxAirDashes | int32 | Dash\|AirDash | 2 | Maximum air dashes allowed before landing resets the counter when bLimitAirDashes is true (>= 0, default 2). |
| UAirDashComponent | bLimitAirDashes | bool | Dash\|AirDash | true | When true, air dashes are capped at MaxAirDashes per airborne stint and reset automatically on landing. |
| UAirDashComponent | AirDashCameraOffset | FDashCameraFXOffset | Dash\|FX | - | Additive Camera FX offset applied while AirDash is active (default FOV +14 deg). |
| UAirDashComponent | AirDashesUsed | int32 | Dash\|AirDash | 0 | Number of air dashes consumed since the last landing reset. |
| UAirJumpComponent | bEnabled | bool | Dash\|AirJump | true | When false, TryJump always rejects with reason Disabled. |
| UAirJumpComponent | GroundJumpZVelocity | float | Dash\|AirJump | 700.0f | Jump Z velocity (cm/s) applied to character movement before a ground or coyote jump. |
| UAirJumpComponent | AirJumpZVelocity | float | Dash\|AirJump | 700.0f | Upward launch speed (cm/s) for air jumps via LaunchCharacter. |
| UAirJumpComponent | MaxAirJumps | int32 | Dash\|AirJump | 1 | Air jumps allowed per landing cycle. -1 = unlimited until land, 0 = ground jump only. |
| UAirJumpComponent | CoyoteTime | float | Dash\|AirJump | 0.1f | Grace window in seconds after walking off a ledge where TryJump still performs a ground jump without consuming an air jump (0 disables). |
| UAirJumpComponent | JumpBufferTime | float | Dash\|AirJump | 0.1f | Pre-landing jump buffer window in seconds; if air jumps are exhausted right before touching down, queues a ground jump on landing (0 disables). |
| UAirJumpComponent | InputAction | TObjectPtr<UInputAction> | Dash\|Input | - | Optional Enhanced Input action bound to Started (TryJump) and Completed/Canceled (StopJump); leave unset to wire jump in your Character Blueprint. |
| UAirJumpComponent | InputMappingContext | TObjectPtr<UInputMappingContext> | Dash\|Input | - | Optional Input Mapping Context added to the local player subsystem when InputAction is bound; leave unset if your character already registers one. |
| UAirJumpComponent | InputMappingPriority | int32 | Dash\|Input | 1 | Mapping priority used when InputMappingContext is registered by this component (default 1). |
| UAirJumpComponent | InputBindingRetrySeconds | float | Dash\|Input | 2.0f | Seconds to retry Enhanced Input binding when the pawn is not yet locally possessed (default 2.0); 0 expires on the first failed attempt. |
| UAirJumpComponent | AirJumpCameraOffset | FDashCameraFXOffset | Dash\|FX | - | Additive Camera FX offset applied on mid-air jumps when a UDashCameraFXComponent is present (default FOV +6 deg). |
| UAirJumpComponent | CameraFXDuration | float | Dash\|FX | 0.12f | Duration in seconds the AirJump Camera FX layer and IDashListener active state remain active (default 0.12s). |
| UAirJumpComponent | bDispatchDashListener | bool | Dash\|FX | true | When true, dispatches IDashListener OnDashStarted / OnDashEnded with DashId "AirJump" on mid-air jumps. |
| UAirJumpComponent | StartSound | TObjectPtr<USoundBase> | Dash\|FX | - | Optional sound played at the owner's location on a mid-air jump. |
| UAirJumpComponent | CameraShake | TSubclassOf<UCameraShakeBase> | Dash\|FX | - | Optional camera shake played on the local player controller on a mid-air jump. |
| UAirJumpComponent | CameraShakeScale | float | Dash\|FX | 1.0f | Scale multiplier applied when playing CameraShake (default 1.0). |
| UAirJumpComponent | AirJumpsUsed | int32 | Dash\|AirJump | 0 | Number of air jumps used since last landing reset. |
| UAirJumpComponent | LastRejectReason | FName | Dash\|AirJump | - | Last TryJump rejection reason; cleared on success. |
| UBackDashComponent | DashStrength | float | Dash\|BackDash | 3200.0f | Launch speed in cm/s applied opposite the resolved view direction (default 3200 cm/s). |
| UBackDashComponent | DampStrength | float | Dash\|BackDash | 0.3f | Existing velocity retention multiplier applied immediately before launching (0.0 = clear momentum, 1.0 = keep full momentum, default 0.3). |
| UBackDashComponent | GroundLiftVelocity | float | Dash\|BackDash | 150.0f | Upward Z lift in cm/s added when back dashing on the ground so floor friction does not stall the launch (default 150 cm/s). |
| UBackDashComponent | bUseViewPitchInAir | bool | Dash\|BackDash | true | When true and airborne, back dash uses full 3D inverse view direction instead of flattening to horizontal XY. |
| UBackDashComponent | BackDashCameraOffset | FDashCameraFXOffset | Dash\|FX | - | Additive Camera FX offset applied while BackDash is active (default FOV +6 deg, Location -15 cm forward). |
| UDashBaseComponent | bEnabled | bool | Dash\|Setup | true | Enables or disables this dash component; when false, activation rejects with reason Disabled. |
| UDashBaseComponent | CooldownDuration | float | Dash\|Setup | 0.0f | Cooldown duration in seconds (>= 0) started after the dash finishes; 0 disables cooldown. |
| UDashBaseComponent | DashDuration | float | Dash\|Setup | 0.12f | Active dash window duration in seconds before OnDashEnded fires and cooldown begins (min 0.01s). |
| UDashBaseComponent | bBlockWhileDashing | bool | Dash\|Setup | true | When true, rejects new dash activations while this dash is still active with reason DashActive. |
| UDashBaseComponent | bInvulnerableDuringDash | bool | Dash\|Setup | false | When true, IsInvulnerable() returns true while this dash is active so damage code can grant i-frames. |
| UDashBaseComponent | ZeroInputFallbackDirection | FVector | Dash\|Setup | FVector(1.f, 0.f, 0.f) | World direction used when move input, view, and actor forward are all vertical or missing (default +X); safe-normalizes and falls back to ForwardVector when nearly zero. |
| UDashBaseComponent | InputAction | TObjectPtr<UInputAction> | Dash\|Input | - | Optional Enhanced Input action bound to Started for automatic dash activation; leave unset to trigger manually via Blueprint/C++. |
| UDashBaseComponent | InputMappingContext | TObjectPtr<UInputMappingContext> | Dash\|Input | - | Optional Input Mapping Context added to the local player subsystem when InputAction is bound; leave unset if your character already registers one. |
| UDashBaseComponent | InputMappingPriority | int32 | Dash\|Input | 1 | Mapping priority used when InputMappingContext is registered by this component (default 1). |
| UDashBaseComponent | InputBindingRetrySeconds | float | Dash\|Input | 2.0f | Seconds to retry Enhanced Input binding when the pawn is not yet locally possessed (default 2.0); 0 expires on the first failed attempt. |
| UDashBaseComponent | StartSound | TObjectPtr<USoundBase> | Dash\|FX | - | Optional sound played at the owner's location when this dash starts. |
| UDashBaseComponent | CameraShake | TSubclassOf<UCameraShakeBase> | Dash\|FX | - | Optional camera shake played on the local player controller when this dash starts. |
| UDashBaseComponent | CameraShakeScale | float | Dash\|FX | 1.0f | Scale multiplier applied when playing CameraShake (default 1.0). |
| UDashBaseComponent | bDashActive | bool | Dash\|State | false | True while the dash impulse window is currently active. |
| UDashBaseComponent | bOnCooldown | bool | Dash\|State | false | True while the post-dash cooldown timer is active. |
| UDashBaseComponent | LastRejectReason | FName | Dash\|State | - | Most recent rejection reason (Disabled, Cooldown, DashActive, NotAirborne, AirDashLimitReached); cleared to None on success. |
| UDashBaseComponent | LastDashDirection | FVector | Dash\|State | FVector::ZeroVector | Normalized direction vector of the most recent successful dash. |
| FDashCameraFXOffset | FOVDegrees | float | Dash\|CameraFX | 0.0f | Additive field of view offset in degrees added on top of the active camera FOV. |
| FDashCameraFXOffset | LocationOffset | FVector | Dash\|CameraFX | FVector::ZeroVector | Camera-local translation offset in cm (X forward, Y right, Z up). |
| FDashCameraFXOffset | RotationOffset | FRotator | Dash\|CameraFX | FRotator::ZeroRotator | Camera-local rotation offset in degrees (Pitch, Yaw, Roll). |
| FDashCameraFXOffset | SpringArmLengthOffset | float | Dash\|CameraFX | 0.0f | Additive spring-arm pull-back offset in cm along the view backward axis. |
| UDashCameraFXComponent | BaseFOV | float | Dash\|CameraFX | 90.0f | Reference FOV in degrees used by GetCurrentFOV when no CameraComponent is bound (default 90 deg; never written to camera). |
| UDashCameraFXComponent | BlendSpeed | float | Dash\|CameraFX | 8.0f | Interpolation speed (1/s) used when blending all camera FX layers toward their target offsets (default 8.0). |
| UDashCameraFXComponent | bEnabled | bool | Dash\|CameraFX | true | Enables or disables additive camera modifier application (default true). |
| UDashCameraFXComponent | ReservedAirDashLayer | FName | Dash\|CameraFX | - | Reserved built-in layer id for AirDash (default AirDash). |
| UDashCameraFXComponent | ReservedForwardDashLayer | FName | Dash\|CameraFX | - | Reserved built-in layer id for ForwardDash (default ForwardDash). |
| UDashCameraFXComponent | ReservedBackDashLayer | FName | Dash\|CameraFX | - | Reserved built-in layer id for BackDash (default BackDash). |
| UDashCameraFXComponent | ReservedAirJumpLayer | FName | Dash\|CameraFX | - | Reserved built-in layer id for AirJump (default AirJump). |
| UDashCameraFXComponent | TargetSpringArm | FComponentReference | Dash\|CameraFX | - | Optional SpringArm picker used for view-target resolution; leave empty to auto-discover the first SpringArm on the owner. |
| UDashCameraFXComponent | TargetCamera | FComponentReference | Dash\|CameraFX | - | Optional Camera picker used for view-target matching and FOV readback; leave empty to auto-discover on BeginPlay. |
| UForwardDashComponent | DashStrength | float | Dash\|ForwardDash | 2200.0f | Launch speed in cm/s applied along the resolved view direction (default 2200 cm/s). |
| UForwardDashComponent | DampStrength | float | Dash\|ForwardDash | 0.3f | Existing velocity retention multiplier applied immediately before launching (0.0 = clear momentum, 1.0 = keep full momentum, default 0.3). |
| UForwardDashComponent | ConeRadius | float | Dash\|ForwardDash | 250.0f | Sphere overlap radius in cm centered at Location + Dir * (ConeReach * 0.5) for forward knockback (default 250 cm). |
| UForwardDashComponent | ConeReach | float | Dash\|ForwardDash | 350.0f | Forward reach offset in cm used to position the knockback overlap sphere ahead of the character (default 350 cm). |
| UForwardDashComponent | KnockbackStrength | float | Dash\|ForwardDash | 1200.0f | Launch/impulse velocity in cm/s applied away from the dashing character to overlapped pawns and simulating physics bodies (default 1200 cm/s). |
| UForwardDashComponent | bEnableKnockback | bool | Dash\|ForwardDash | true | Enables the forward Pawn and PhysicsBody overlap knockback check on forward dash activation. |
| UForwardDashComponent | bKnockbackPawnsOnly | bool | Dash\|ForwardDash | false | When true, forward knockback only targets Pawns and ignores simulating physics bodies. |
| UForwardDashComponent | KnockbackIgnoreTag | FName | Dash\|ForwardDash | - | Optional Actor Tag excluded from forward dash knockback and damage. |
| UForwardDashComponent | KnockbackIgnoreClasses | TArray<TSubclassOf<AActor>> | Dash\|ForwardDash | - | Optional actor classes excluded from forward dash knockback and damage. |
| UForwardDashComponent | bApplyDamage | bool | Dash\|ForwardDash | false | When true, applies point damage to each unique knocked-back actor via UGameplayStatics::ApplyPointDamage. |
| UForwardDashComponent | KnockbackDamage | float | Dash\|ForwardDash | 25.0f | Point damage applied to each knocked-back actor when bApplyDamage is true (default 25.0). |
| UForwardDashComponent | GroundLiftVelocity | float | Dash\|ForwardDash | 150.0f | Upward Z lift in cm/s added when forward dashing on the ground so floor friction does not stall the launch (default 150 cm/s). |
| UForwardDashComponent | bUseViewPitchInAir | bool | Dash\|ForwardDash | true | When true and airborne, forward dash includes the vertical camera pitch angle instead of flattening to horizontal XY. |
| UForwardDashComponent | ForwardDashCameraOffset | FDashCameraFXOffset | Dash\|FX | - | Additive Camera FX offset applied while ForwardDash is active (default FOV +8 deg, SpringArm +30 cm). |

## 4. Complete Methods & Functions Reference

| Owner | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| UAirDashComponent | TryAirDash | BlueprintCallable | Return: bool | Attempts an airborne dash (or ground dodge if bAllowOnGround is true) along 2D move input; fails on ground with NotAirborne or at cap with AirDashLimitReached. |
| UAirDashComponent | FinishAirDash | BlueprintCallable | None | Ends the active air dash early, applying EndingDampen to XY velocity and starting cooldown. |
| UAirDashComponent | ResetAirDashes | BlueprintCallable | None | Resets AirDashesUsed to 0 and broadcasts OnAirDashCountChanged (called automatically when landing). |
| UAirDashComponent | GetAirDashesUsed | BlueprintPure | Return: int32 | Returns the number of air dashes used since the last landing reset. |
| UAirDashComponent | GetAirDashesRemaining | BlueprintPure | Return: int32 | Returns remaining air dashes in the current airborne stint (99 when bLimitAirDashes is false). |
| UAirDashComponent | SetMaxAirDashes | BlueprintCallable | In: int32 InMax | Updates MaxAirDashes (clamped >= 0) and broadcasts OnAirDashCountChanged. |
| UAirDashComponent | SetLimitAirDashes | BlueprintCallable | In: bool bInLimit | Enables or disables the per-stint air dash cap at runtime. |
| UAirJumpComponent | RetryInputBinding | BlueprintCallable | None | Restarts Enhanced Input action and mapping context binding with a fresh retry window. Call after late pawn possession or controller swaps if BeginPlay binding timed out. |
| UAirJumpComponent | TryJump | BlueprintCallable | Return: bool | Attempt a ground, coyote, or air jump. |
| UAirJumpComponent | StopJump | BlueprintCallable | None | Forwards StopJumping on the owning character and cancels any pending jump buffer. |
| UAirJumpComponent | ResetAirJumps | BlueprintCallable | None | Clears air jump count and broadcasts OnAirJumpCountChanged. |
| UAirJumpComponent | GetAirJumpsUsed | BlueprintPure | Return: int32 | Air jumps consumed this stint. |
| UAirJumpComponent | GetAirJumpsRemaining | BlueprintPure | Return: int32 | Remaining air jumps; -1 when MaxAirJumps is unlimited. |
| UAirJumpComponent | SetMaxAirJumps | BlueprintCallable | In: int32 InMax | Sets MaxAirJumps and broadcasts count. |
| UAirJumpComponent | GetLastRejectReason | BlueprintPure | Return: FName | Returns the last TryJump rejection reason. |
| UAirJumpComponent | BindCameraFX | BlueprintCallable | In: UDashCameraFXComponent* InCameraFX | Binds an external or dynamically created UDashCameraFXComponent to receive the AirJump Camera FX layer. |
| UBackDashComponent | TryBackDash | BlueprintCallable | Return: bool | Executes a back dash opposite the view direction (ground or air); returns true on success. |
| UDashBaseComponent | SetDashEnabled | BlueprintCallable | In: bool bInEnabled | Enables or disables this dash component at runtime. |
| UDashBaseComponent | SetCooldownDuration | BlueprintCallable | In: float InDuration | Updates CooldownDuration in seconds (clamped >= 0); setting 0 clears any active cooldown immediately. |
| UDashBaseComponent | IsDashActive | BlueprintPure | Return: bool | Returns true while this dash is currently executing. |
| UDashBaseComponent | IsOnCooldown | BlueprintPure | Return: bool | Returns true while this dash is waiting for its cooldown timer to finish. |
| UDashBaseComponent | IsInvulnerable | BlueprintPure | Return: bool | Returns true when bInvulnerableDuringDash is enabled and this dash is currently active. |
| UDashBaseComponent | GetCooldownRemaining | BlueprintPure | Return: float | Returns remaining cooldown seconds (0 if not on cooldown). |
| UDashBaseComponent | GetLastRejectReason | BlueprintPure | Return: FName | Returns the last rejection reason (None if the last attempt succeeded). |
| UDashBaseComponent | GetLastDashDirection | BlueprintPure | Return: FVector | Returns the normalized world direction of the most recent successful dash. |
| UDashBaseComponent | BindCameraFX | BlueprintCallable | In: UDashCameraFXComponent* InCameraFX | Binds an external or dynamically created UDashCameraFXComponent to receive built-in dash layer offsets. |
| UDashBaseComponent | SetMoveInputOverride | BlueprintCallable | In: FVector2D MoveInput | Overrides the 2D movement input (X = right, Y = forward) used when resolving AirDash direction for AI or custom pawns. |
| UDashBaseComponent | ClearMoveInputOverride | BlueprintCallable | None | Clears the manual 2D movement input override so direction falls back to CharacterMovement or IDashCharacterContract. |
| UDashBaseComponent | SetViewDirectionOverride | BlueprintCallable | In: FVector ViewDirection | Overrides the world-space view direction used by ForwardDash and BackDash for AI or custom camera rigs. |
| UDashBaseComponent | ClearViewDirectionOverride | BlueprintCallable | None | Clears the manual view direction override so direction falls back to IDashCharacterContract or Controller control rotation. |
| UDashBaseComponent | RetryInputBinding | BlueprintCallable | None | Restarts Enhanced Input action and mapping context binding with a fresh retry window. Call after late pawn possession or controller swaps if BeginPlay binding timed out. |
| UDashBaseComponent | TryActivateDash | BlueprintCallable | Return: bool | Generic polymorphic activation entry point that invokes this dash component's TryDash implementation; returns true if activated. |
| UDashBaseComponent | GetDashId | BlueprintCallable, BlueprintNativeEvent | Return: FName | Returns the identifier FName for this dash (override in C++ or Blueprint subclasses). |
| UDashBaseComponent | TryDash | BlueprintCallable, BlueprintNativeEvent | Return: bool | Attempts this dash (override in C++ or Blueprint subclasses to create custom dashes). |
| UDashBaseComponent | GetActiveCameraOffset | BlueprintCallable, BlueprintNativeEvent | Return: FDashCameraFXOffset | Returns the additive Camera FX offset applied while this dash is active. |
| UDashBaseComponent | Reject | BlueprintCallable | In: FName Reason<br>Return: bool | Records a rejection reason and broadcasts OnDashRejected; returns false for convenience. |
| UDashBaseComponent | NotifyStarted | BlueprintCallable | None | Marks the dash active, dispatches start events/listeners/FX, and clears LastRejectReason. |
| UDashBaseComponent | NotifyStartedWithDirection | BlueprintCallable | In: FVector DashDirection | Marks the dash active with an explicit direction vector for OnDashStartedWithDirection and LastDashDirection. |
| UDashBaseComponent | NotifyEnded | BlueprintCallable | None | Marks the dash inactive, dispatches end events/listeners/FX, and starts cooldown unless ending play. |
| UDashBaseComponent | ResolveMoveDirection2D | BlueprintCallable | In: ACharacter* Character<br>In: UCharacterMovementComponent* Movement<br>Return: FVector2D | Resolves the normalized 2D world direction from move input overrides, CharacterMovement, contract, or actor forward. |
| UDashBaseComponent | ResolveViewDirection | BlueprintCallable | In: ACharacter* Character<br>Return: FVector | Resolves the normalized 3D world view direction from view override, contract, controller rotation, or actor forward. |
| UDashCameraFXComponent | BindCameraTargets | BlueprintCallable | In: USpringArmComponent* InSpringArm<br>In: UCameraComponent* InCamera | Binds runtime or dynamically spawned SpringArm and Camera references for view-target matching. |
| UDashCameraFXComponent | SetBuiltInCameraFX | BlueprintCallable | In: FName LayerId<br>In: const FDashCameraFXOffset& TargetOffset | Updates one of the built-in dash layers (AirDash, ForwardDash, BackDash, or AirJump). |
| UDashCameraFXComponent | SetCameraFXLayer | BlueprintCallable | In: FName LayerId<br>In: const FDashCameraFXOffset& TargetOffset | Adds or updates a named custom user camera FX layer (cannot overwrite reserved AirDash, ForwardDash, BackDash, or AirJump layers). |
| UDashCameraFXComponent | RemoveCameraFXLayer | BlueprintCallable | In: FName LayerId | Blends a custom user camera FX layer to zero and removes it once settled. |
| UDashCameraFXComponent | ResetCameraFX | BlueprintCallable | None | Zeroes all built-in and custom camera FX layer targets and removes custom layers once settled. |
| UDashCameraFXComponent | GetCameraFXLayerOffset | BlueprintPure | In: FName LayerId<br>Return: FDashCameraFXOffset | Returns the current blended additive offset for the requested layer name (zero if missing). |
| UDashCameraFXComponent | GetTotalCameraFXOffset | BlueprintPure | Return: FDashCameraFXOffset | Returns the summed current additive offset across all active built-in and custom layers. |
| UDashCameraFXComponent | GetCurrentFOV | BlueprintPure | Return: float | Returns the live camera FOV plus the summed additive FOV degrees. |
| UDashCameraFXComponent | GetCurrentRollDegrees | BlueprintPure | Return: float | Returns the summed additive camera roll in degrees across all active layers. |
| UDashCameraFXComponent | RunTickForTest | BlueprintCallable | In: float DeltaTime | Advances layer blending manually for unit tests without waiting on world tick. |
| UForwardDashComponent | TryForwardDash | BlueprintCallable | Return: bool | Executes a forward dash along the view direction (ground or air) and applies optional knockback; returns true on success. |
| UForwardDashComponent | GetLastKnockbackCount | BlueprintPure | Return: int32 | Returns the number of unique actors hit by the most recent forward dash knockback overlap. |

## 5. Complete Event Delegates & Callbacks

| Owner | Delegate | Signature / Parameters | Description |
| --- | --- | --- | --- |
| UAirDashComponent | OnAirDashCountChanged | int32, Used, int32, Max | Broadcast whenever AirDashesUsed or MaxAirDashes changes (on air dash, reset, or SetMaxAirDashes). |
| UAirJumpComponent | OnGroundJumpPerformed | void | Broadcast when a ground jump or coyote jump succeeds. |
| UAirJumpComponent | OnAirJumpPerformed | void | Broadcast when a mid-air jump succeeds (does not fire for ground jumps). |
| UAirJumpComponent | OnAirJumpRejected | FName, Reason | Broadcast when TryJump fails, providing Reason (Disabled, CannotJump, or AirJumpLimitReached). |
| UAirJumpComponent | OnAirJumpCountChanged | int32, Used, int32, Max | Broadcast whenever AirJumpsUsed or MaxAirJumps changes (air jump, landing reset, or SetMaxAirJumps). |
| UAirJumpComponent | OnInputBindingTimedOut | FDashInputBindingTimedOut | Broadcasts once when the Enhanced Input binding retry window expires without a locally possessed EnhancedInputComponent. Call RetryInputBinding after possessing late. |
| UDashBaseComponent | OnDashStarted | void | Broadcast when this dash activates successfully. |
| UDashBaseComponent | OnDashStartedWithDirection | FName, DashId, FVector, Direction | Broadcast when this dash activates successfully, including DashId and normalized Direction. |
| UDashBaseComponent | OnDashEnded | void | Broadcast when this dash finishes its active duration window and begins cooldown. |
| UDashBaseComponent | OnDashRejected | FName, Reason | Broadcast when a dash attempt is rejected, providing the Reason name (Disabled, Cooldown, DashActive, NotAirborne, AirDashLimitReached). |
| UDashBaseComponent | OnCooldownChanged | bool, bIsOnCooldown, float, Remaining, float, Total | Broadcast when cooldown starts or finishes with bIsOnCooldown, Remaining seconds, and Total seconds. |
| UDashBaseComponent | OnInputBindingTimedOut | FDashInputBindingTimedOut | Broadcasts once when the Enhanced Input binding retry window expires without a locally possessed EnhancedInputComponent. Call RetryInputBinding after possessing late. |
| UDashCameraFXComponent | OnCameraFXLayerChanged | FName, LayerId, FDashCameraFXOffset, TargetOffset | Broadcast whenever a built-in or custom camera FX layer target is updated or removed. |
| UDashCameraFXComponent | OnCameraFXReset | void | Broadcast when ResetCameraFX clears all built-in and custom camera FX layers to zero. |
| UForwardDashComponent | OnForwardDashHit | AActor*, HitActor | Broadcast once per unique actor knocked back by TryForwardDash. |

## Blueprint & C++ Interfaces

| Interface | Header | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- | --- |
| IDashCharacterContract | DashContract.h | GetDashMoveInput | BlueprintCallable, BlueprintNativeEvent | Return: FVector2D | Horizontal move input (X = right, Y = forward) used by AirDash when no CharacterMovement input vector is active. |
| IDashCharacterContract | DashContract.h | GetDashViewDirection | BlueprintCallable, BlueprintNativeEvent | Return: FVector | World view direction used by ForwardDash and BackDash; zero falls back to Controller control rotation or actor forward. |
| IDashListener | DashContract.h | OnDashStarted | BlueprintCallable, BlueprintNativeEvent | In: FName DashId | Called when a dash or air jump starts (DashId is AirDash, ForwardDash, BackDash, AirJump, or a custom DashId). |
| IDashListener | DashContract.h | OnDashEnded | BlueprintCallable, BlueprintNativeEvent | In: FName DashId | Called when a dash or air jump finishes (DashId is AirDash, ForwardDash, BackDash, AirJump, or a custom DashId). |

## Structs

| Struct | Header | Description |
| --- | --- | --- |
| FDashCameraFXOffset | DashCameraFXComponent.h | Additive camera offsets applied on top of the active camera view without mutating the CameraComponent. |
