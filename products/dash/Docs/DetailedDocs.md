# Dash (v1.1.0) - Detailed API Reference

By **Twikia Studios** · UE 5.5 - 5.8 · Tested Platform: `Win64` · Single-Player Only (Not Network Replicated)

## Dependencies & Module Setup

- **Required Engine Plugin:** `EnhancedInput` (declared enabled in `Dash.uplugin`; no Niagara, MovementSuite, or third-party dependencies required).
- **Runtime Module:** `DashRuntime` (`PublicDependencyModuleNames.Add("DashRuntime");`)
- **Runtime Module:** `DashRuntime` (`Core`, `CoreUObject`, `Engine`, `InputCore`, `EnhancedInput`, `UMG`, `Slate`, `SlateCore`).

## 1. Architecture & Feature Breakdown

### Architecture & Self-Sustaining Components

Dash is built from five standalone, self-sustaining UActorComponents with zero central manager and no MovementSuite selector: UAirDashComponent (airborne directional burst with landing-reset cap), UForwardDashComponent (ground/air forward dash with optional Pawn and PhysicsBody knockback overlap), UBackDashComponent (ground/air inverse-view evade), UAirJumpComponent (ground jump plus tunable double/multi-jump), and UDashCameraFXComponent (additive camera FX).

UAirDashComponent, UForwardDashComponent, and UBackDashComponent share UDashBaseComponent for cooldown timers, deferred Enhanced Input registration (FDashInputBinding), direction resolution, and Camera FX dispatch. Assign InputAction in Details for zero-graph dash binding, or leave InputAction unset and call TryAirDash / TryForwardDash / TryBackDash directly; UAirJumpComponent is wired through your Character's IA_Jump event to TryJump and StopJump.

### Additive Camera FX & Contracts

UDashCameraFXComponent registers a transient UDashCameraModifier on the player's APlayerCameraManager so built-in AirDash, ForwardDash, and BackDash layers plus custom SetCameraFXLayer offsets blend smoothly in FOV, camera-local location, rotation, and spring-arm length without mutating the CameraComponent.

Custom pawns, vehicles, and AI can implement IDashCharacterContract (GetDashMoveInput, GetDashViewDirection) and IDashListener (OnDashStarted, OnDashEnded), or call SetMoveInputOverride / SetViewDirectionOverride without subclassing.

## 2. Classes, Components & Subsystems

| Class | Inherits From | Header | Description |
| --- | --- | --- | --- |
| UAirDashComponent | public UDashBaseComponent | AirDashComponent.h | Standalone airborne-only directional dash component that launches along 2D move input with upward lift, ending dampen, and a landing-reset air dash cap. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | public UActorComponent | AirJumpComponent.h | Standalone ground jump and mid-air multi-jump component supporting double jump, N-jump caps, unlimited jumps (-1), and automatic landing resets. User Guide: https://twikiastudios.com/products/dash/ |
| UBackDashComponent | public UDashBaseComponent | BackDashComponent.h | Standalone ground-and-air back dash component that evades opposite the character's view direction with ground lift and optional 3D airborne pitch. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | public UActorComponent | DashBaseComponent.h | Abstract base actor component shared by AirDash, ForwardDash, and BackDash providing cooldowns, Enhanced Input binding, additive Camera FX integration, and move/view direction resolution. User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraModifier | public UCameraModifier | DashCameraFXComponent.h | Transient UCameraModifier that applies summed additive dash camera FX to the active view target. |
| UDashCameraFXComponent | public UActorComponent | DashCameraFXComponent.h | Standalone additive multi-layer camera FX component for AirDash, ForwardDash, BackDash, and custom Blueprint FX layers. |
| UForwardDashComponent | public UDashBaseComponent | ForwardDashComponent.h | Standalone ground-and-air forward dash component that launches along the view direction and optionally knocks back nearby pawns and simulating physics bodies in a forward overlap sphere. User Guide: https://twikiastudios.com/products/dash/ |

## 3. Complete Details Panel Configuration & Properties

| Owner | Property | Type | Category | Default | Description |
| --- | --- | --- | --- | --- | --- |
| UAirDashComponent | DashSpeed | float | Dash\|AirDash | 1200.0f | Horizontal launch speed in cm/s along the resolved 2D move input direction (default 1200 cm/s). User Guide: https://twikiastudios.com/products/dash/ |
| UAirDashComponent | AirDashUpwardImpulse | float | Dash\|AirDash | 400.0f | Upward Z impulse in cm/s added to any positive existing vertical velocity during an air dash (default 400 cm/s). User Guide: https://twikiastudios.com/products/dash/ |
| UAirDashComponent | DashDuration | float | Dash\|AirDash | 0.15f | Duration of the active air dash window in seconds before EndingDampen and cooldown begin (min 0.01s, default 0.15s). User Guide: https://twikiastudios.com/products/dash/ |
| UAirDashComponent | EndingDampen | float | Dash\|AirDash | 0.7f | Horizontal XY velocity multiplier applied when the air dash finishes (0.0 = full stop, 1.0 = preserve full speed, default 0.7). User Guide: https://twikiastudios.com/products/dash/ |
| UAirDashComponent | MaxAirDashes | int32 | Dash\|AirDash | 2 | Maximum air dashes allowed before landing resets the counter when bLimitAirDashes is true (>= 0, default 2). User Guide: https://twikiastudios.com/products/dash/ |
| UAirDashComponent | bLimitAirDashes | bool | Dash\|AirDash | true | When true, air dashes are capped at MaxAirDashes per airborne stint and reset automatically on landing. User Guide: https://twikiastudios.com/products/dash/ |
| UAirDashComponent | AirDashesUsed | int32 | Dash\|AirDash | 0 | Number of air dashes consumed since the last landing reset. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | bEnabled | bool | Dash\|AirJump | true | When false, TryJump always rejects with reason Disabled. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | GroundJumpZVelocity | float | Dash\|AirJump | 700.0f | Jump Z velocity (cm/s) applied to character movement before a ground Jump(). User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | AirJumpZVelocity | float | Dash\|AirJump | 700.0f | Upward launch speed (cm/s) for air jumps via LaunchCharacter. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | MaxAirJumps | int32 | Dash\|AirJump | 1 | Air jumps allowed per landing cycle. -1 = unlimited until land, 0 = ground jump only. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | AirJumpsUsed | int32 | Dash\|AirJump | 0 | Number of air jumps used since last landing reset. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | LastRejectReason | FName | Dash\|AirJump | - | Last TryJump rejection reason; cleared on success. User Guide: https://twikiastudios.com/products/dash/ |
| UBackDashComponent | DashStrength | float | Dash\|BackDash | 3200.0f | Launch speed in cm/s applied opposite the resolved view direction (default 3200 cm/s). User Guide: https://twikiastudios.com/products/dash/ |
| UBackDashComponent | DampStrength | float | Dash\|BackDash | 0.3f | Existing velocity multiplier applied immediately before launching (0.0 = clear momentum, 1.0 = keep full momentum, default 0.3). User Guide: https://twikiastudios.com/products/dash/ |
| UBackDashComponent | GroundLiftVelocity | float | Dash\|BackDash | 150.0f | Upward Z lift in cm/s added when back dashing on the ground so floor friction does not stall the launch (default 150 cm/s). User Guide: https://twikiastudios.com/products/dash/ |
| UBackDashComponent | bUseViewPitchInAir | bool | Dash\|BackDash | true | When true and airborne, back dash uses full 3D inverse view direction instead of flattening to horizontal XY. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | bEnabled | bool | Dash\|Setup | true | Enables or disables this dash component; when false, activation rejects with reason Disabled. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | CooldownDuration | float | Dash\|Setup | 0.0f | Cooldown duration in seconds (>= 0) started after the dash finishes; 0 disables cooldown. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | InputAction | TObjectPtr<UInputAction> | Dash\|Input | - | Optional Enhanced Input action bound to Started for automatic dash activation; leave unset to trigger manually via Blueprint/C++. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | InputMappingContext | TObjectPtr<UInputMappingContext> | Dash\|Input | - | Optional Input Mapping Context added to the local player subsystem when InputAction is bound; leave unset if your character already registers one. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | InputMappingPriority | int32 | Dash\|Input | 1 | Mapping priority used when InputMappingContext is registered by this component (default 1). User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | bDashActive | bool | Dash\|State | false | True while the dash impulse window is currently active. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | bOnCooldown | bool | Dash\|State | false | True while the post-dash cooldown timer is active. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | LastRejectReason | FName | Dash\|State | - | Most recent rejection reason (Disabled, Cooldown, NotAirborne, AirDashLimitReached); cleared to None on success. User Guide: https://twikiastudios.com/products/dash/ |
| FDashCameraFXOffset | FOVDegrees | float | Dash\|CameraFX | 0.0f | Additive field of view offset in degrees added on top of the active camera FOV. User Guide: https://twikiastudios.com/products/dash/ |
| FDashCameraFXOffset | LocationOffset | FVector | Dash\|CameraFX | FVector::ZeroVector | Camera-local translation offset in cm (X forward, Y right, Z up). User Guide: https://twikiastudios.com/products/dash/ |
| FDashCameraFXOffset | RotationOffset | FRotator | Dash\|CameraFX | FRotator::ZeroRotator | Camera-local rotation offset in degrees (Pitch, Yaw, Roll). User Guide: https://twikiastudios.com/products/dash/ |
| FDashCameraFXOffset | SpringArmLengthOffset | float | Dash\|CameraFX | 0.0f | Additive spring-arm pull-back offset in cm along the view backward axis. User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | BaseFOV | float | Dash\|CameraFX | 90.0f | Reference FOV in degrees used by GetCurrentFOV when no CameraComponent is bound (default 90 deg; never written to camera). User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | BlendSpeed | float | Dash\|CameraFX | 8.0f | Interpolation speed (1/s) used when blending all camera FX layers toward their target offsets (default 8.0). User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | bEnabled | bool | Dash\|CameraFX | true | Enables or disables additive camera modifier application (default true). User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | TargetSpringArm | FComponentReference | Dash\|CameraFX | - | Optional SpringArm picker used for view-target resolution; leave empty to auto-discover the first SpringArm on the owner. User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | TargetCamera | FComponentReference | Dash\|CameraFX | - | Optional Camera picker used for view-target matching and FOV readback; leave empty to auto-discover on BeginPlay. User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | SpringArm | TWeakObjectPtr<USpringArmComponent> | General | - | Configures spring arm under General. |
| UDashCameraFXComponent | Camera | TWeakObjectPtr<UCameraComponent> | General | - | Configures camera under General. |
| UForwardDashComponent | DashStrength | float | Dash\|ForwardDash | 2200.0f | Launch speed in cm/s applied along the resolved view direction (default 2200 cm/s). User Guide: https://twikiastudios.com/products/dash/ |
| UForwardDashComponent | DampStrength | float | Dash\|ForwardDash | 0.3f | Existing velocity multiplier applied immediately before launching (0.0 = clear momentum, 1.0 = keep full momentum, default 0.3). User Guide: https://twikiastudios.com/products/dash/ |
| UForwardDashComponent | ConeRadius | float | Dash\|ForwardDash | 250.0f | Sphere overlap radius in cm centered at Location + Dir * (ConeReach * 0.5) for forward knockback (default 250 cm). User Guide: https://twikiastudios.com/products/dash/ |
| UForwardDashComponent | ConeReach | float | Dash\|ForwardDash | 350.0f | Forward reach offset in cm used to position the knockback overlap sphere ahead of the character (default 350 cm). User Guide: https://twikiastudios.com/products/dash/ |
| UForwardDashComponent | KnockbackStrength | float | Dash\|ForwardDash | 1200.0f | Launch/impulse velocity in cm/s applied away from the dashing character to overlapped pawns and simulating physics bodies (default 1200 cm/s). User Guide: https://twikiastudios.com/products/dash/ |
| UForwardDashComponent | bEnableKnockback | bool | Dash\|ForwardDash | true | Enables the forward Pawn and PhysicsBody overlap knockback check on forward dash activation. User Guide: https://twikiastudios.com/products/dash/ |
| UForwardDashComponent | GroundLiftVelocity | float | Dash\|ForwardDash | 150.0f | Upward Z lift in cm/s added when forward dashing on the ground so floor friction does not stall the launch (default 150 cm/s). User Guide: https://twikiastudios.com/products/dash/ |
| UForwardDashComponent | bUseViewPitchInAir | bool | Dash\|ForwardDash | true | When true and airborne, forward dash includes the vertical camera pitch angle instead of flattening to horizontal XY. User Guide: https://twikiastudios.com/products/dash/ |

## 4. Complete Methods & Functions Reference

| Owner | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| UAirDashComponent | TryAirDash | BlueprintCallable | Return: bool | Attempts an airborne dash along the resolved 2D move input; fails on ground with NotAirborne or at cap with AirDashLimitReached. User Guide: https://twikiastudios.com/products/dash/ |
| UAirDashComponent | FinishAirDash | BlueprintCallable | None | Ends the active air dash early, applying EndingDampen to XY velocity and starting cooldown. User Guide: https://twikiastudios.com/products/dash/ |
| UAirDashComponent | ResetAirDashes | BlueprintCallable | None | Resets AirDashesUsed to 0 and broadcasts OnAirDashCountChanged (called automatically when landing). User Guide: https://twikiastudios.com/products/dash/ |
| UAirDashComponent | GetAirDashesUsed | BlueprintPure | Return: int32 | Returns the number of air dashes used since the last landing reset. User Guide: https://twikiastudios.com/products/dash/ |
| UAirDashComponent | GetAirDashesRemaining | BlueprintPure | Return: int32 | Returns remaining air dashes in the current airborne stint (99 when bLimitAirDashes is false). User Guide: https://twikiastudios.com/products/dash/ |
| UAirDashComponent | SetMaxAirDashes | BlueprintCallable | In: int32 InMax | Updates MaxAirDashes (clamped >= 0) and broadcasts OnAirDashCountChanged. User Guide: https://twikiastudios.com/products/dash/ |
| UAirDashComponent | SetLimitAirDashes | BlueprintCallable | In: bool bInLimit | Enables or disables the per-stint air dash cap at runtime. User Guide: https://twikiastudios.com/products/dash/ |
| UAirDashComponent | HandleLanded | UFUNCTION | In: const FHitResult& Hit | Executes handle landed. |
| UAirDashComponent | HandleMovementModeChanged | UFUNCTION | In: ACharacter* Character<br>In: EMovementMode PrevMovementMode<br>In: uint8 PreviousCustomMode | Executes handle movement mode changed. |
| UAirJumpComponent | TryJump | BlueprintCallable | Return: bool | Attempt a ground or air jump. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | StopJump | BlueprintCallable | None | Forwards StopJumping on the owning character. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | ResetAirJumps | BlueprintCallable | None | Clears air jump count and broadcasts OnAirJumpCountChanged. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | GetAirJumpsUsed | BlueprintPure | Return: int32 | Air jumps consumed this stint. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | GetAirJumpsRemaining | BlueprintPure | Return: int32 | Remaining air jumps; -1 when MaxAirJumps is unlimited. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | SetMaxAirJumps | BlueprintCallable | In: int32 InMax | Sets MaxAirJumps and broadcasts count. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | GetLastRejectReason | BlueprintPure | Return: FName | Returns the last TryJump rejection reason. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | HandleLanded | UFUNCTION | In: const FHitResult& Hit | Executes handle landed. |
| UAirJumpComponent | HandleMovementModeChanged | UFUNCTION | In: ACharacter* Character<br>In: EMovementMode PrevMovementMode<br>In: uint8 PreviousCustomMode | Executes handle movement mode changed. |
| UBackDashComponent | TryBackDash | BlueprintCallable | Return: bool | Executes a back dash opposite the view direction (ground or air); returns true on success. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | SetDashEnabled | BlueprintCallable | In: bool bInEnabled | Enables or disables this dash component at runtime. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | SetCooldownDuration | BlueprintCallable | In: float InDuration | Updates CooldownDuration in seconds (clamped >= 0). User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | IsDashActive | BlueprintPure | Return: bool | Returns true while this dash is currently executing. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | IsOnCooldown | BlueprintPure | Return: bool | Returns true while this dash is waiting for its cooldown timer to finish. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | GetLastRejectReason | BlueprintPure | Return: FName | Returns the last rejection reason (None if the last attempt succeeded). User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | BindCameraFX | BlueprintCallable | In: UDashCameraFXComponent* InCameraFX | Binds an external or dynamically created UDashCameraFXComponent to receive built-in dash layer offsets. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | SetMoveInputOverride | BlueprintCallable | In: FVector2D MoveInput | Overrides the 2D movement input (X = right, Y = forward) used when resolving AirDash direction for AI or custom pawns. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | ClearMoveInputOverride | BlueprintCallable | None | Clears the manual 2D movement input override so direction falls back to CharacterMovement or IDashCharacterContract. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | SetViewDirectionOverride | BlueprintCallable | In: FVector ViewDirection | Overrides the world-space view direction used by ForwardDash and BackDash for AI or custom camera rigs. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | ClearViewDirectionOverride | BlueprintCallable | None | Clears the manual view direction override so direction falls back to IDashCharacterContract or Controller control rotation. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | TryActivateDash | BlueprintCallable | Return: bool | Generic polymorphic activation entry point that invokes this dash component's TryDash implementation; returns true if activated. User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | BindCameraTargets | BlueprintCallable | In: USpringArmComponent* InSpringArm<br>In: UCameraComponent* InCamera | Binds runtime or dynamically spawned SpringArm and Camera references for view-target matching. User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | SetBuiltInCameraFX | BlueprintCallable | In: FName LayerId<br>In: const FDashCameraFXOffset& TargetOffset | Updates one of the built-in dash layers (AirDash, ForwardDash, or BackDash). User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | SetCameraFXLayer | BlueprintCallable | In: FName LayerId<br>In: const FDashCameraFXOffset& TargetOffset | Adds or updates a named custom user camera FX layer (cannot overwrite reserved AirDash, ForwardDash, or BackDash layers). User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | RemoveCameraFXLayer | BlueprintCallable | In: FName LayerId | Blends a custom user camera FX layer to zero and removes it once settled. User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | ResetCameraFX | BlueprintCallable | None | Zeroes all built-in and custom camera FX layer targets and removes custom layers once settled. User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | GetCameraFXLayerOffset | BlueprintPure | In: FName LayerId<br>Return: FDashCameraFXOffset | Returns the current blended additive offset for the requested layer name (zero if missing). User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | GetTotalCameraFXOffset | BlueprintPure | Return: FDashCameraFXOffset | Returns the summed current additive offset across all active built-in and custom layers. User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | GetCurrentFOV | BlueprintPure | Return: float | Returns the live camera FOV plus the summed additive FOV degrees. User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | GetCurrentRollDegrees | BlueprintPure | Return: float | Returns the summed additive camera roll in degrees across all active layers. User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | RunTickForTest | BlueprintCallable | In: float DeltaTime | Advances layer blending manually for unit tests without waiting on world tick. User Guide: https://twikiastudios.com/products/dash/ |
| UForwardDashComponent | TryForwardDash | BlueprintCallable | Return: bool | Executes a forward dash along the view direction (ground or air) and applies optional knockback; returns true on success. User Guide: https://twikiastudios.com/products/dash/ |
| UForwardDashComponent | GetLastKnockbackCount | BlueprintPure | Return: int32 | Returns the number of unique actors hit by the most recent forward dash knockback overlap. User Guide: https://twikiastudios.com/products/dash/ |

## 5. Complete Event Delegates & Callbacks

| Owner | Delegate | Signature / Parameters | Description |
| --- | --- | --- | --- |
| UAirDashComponent | OnAirDashCountChanged | int32, Used, int32, Max | Broadcast whenever AirDashesUsed or MaxAirDashes changes (on air dash, reset, or SetMaxAirDashes). User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | OnAirJumpPerformed | void | Broadcast whenever a ground jump or mid-air jump succeeds. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | OnAirJumpRejected | FName, Reason | Broadcast when TryJump fails, providing Reason (Disabled or AirJumpLimitReached). User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | OnAirJumpCountChanged | int32, Used, int32, Max | Broadcast whenever AirJumpsUsed or MaxAirJumps changes (air jump, landing reset, or SetMaxAirJumps). User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | OnDashStarted | void | Broadcast when this dash activates successfully. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | OnDashEnded | void | Broadcast when this dash finishes its active duration window and begins cooldown. User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | OnDashRejected | FName, Reason | Broadcast when a dash attempt is rejected, providing the Reason name (Disabled, Cooldown, NotAirborne, AirDashLimitReached). User Guide: https://twikiastudios.com/products/dash/ |
| UDashBaseComponent | OnCooldownChanged | bool, bIsOnCooldown, float, Remaining, float, Total | Broadcast when cooldown starts or finishes with bIsOnCooldown, Remaining seconds, and Total seconds. User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | OnCameraFXLayerChanged | FName, LayerId, FDashCameraFXOffset, TargetOffset | Broadcast whenever a built-in or custom camera FX layer target is updated or removed. User Guide: https://twikiastudios.com/products/dash/ |
| UDashCameraFXComponent | OnCameraFXReset | void | Broadcast when ResetCameraFX clears all built-in and custom camera FX layers to zero. User Guide: https://twikiastudios.com/products/dash/ |

## Blueprint & C++ Interfaces

| Interface | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| IDashCharacterContract | GetDashMoveInput | BlueprintCallable, BlueprintNativeEvent | Return: FVector2D | Horizontal move input (X = right, Y = forward) used by AirDash when no CharacterMovement input vector is active. User Guide: https://twikiastudios.com/products/dash/ |
| IDashCharacterContract | GetDashViewDirection | BlueprintCallable, BlueprintNativeEvent | Return: FVector | World view direction used by ForwardDash and BackDash; zero falls back to Controller control rotation or actor forward. User Guide: https://twikiastudios.com/products/dash/ |
| IDashListener | OnDashStarted | BlueprintCallable, BlueprintNativeEvent | In: FName DashId | Called when a dash starts (DashId is AirDash, ForwardDash, or BackDash). User Guide: https://twikiastudios.com/products/dash/ |
| IDashListener | OnDashEnded | BlueprintCallable, BlueprintNativeEvent | In: FName DashId | Called when a dash finishes (DashId is AirDash, ForwardDash, or BackDash). User Guide: https://twikiastudios.com/products/dash/ |

## Structs

| Struct | Header | Description |
| --- | --- | --- |
| FDashCameraFXOffset | DashCameraFXComponent.h | Additive camera offsets applied on top of the active camera view without mutating the CameraComponent. |
