# Dash (v2.0.0) - Detailed API Reference

By **Twikia Studios** · UE 5.5 - 5.8 · Development: Windows, Mac, Linux · Target: Windows, Mac, Linux, iOS, Android · Single-Player Only (Not Network Replicated)

## Dependencies & Module Setup

- **Required Engine Plugin:** `EnhancedInput` (declared enabled in `Dash.uplugin`; no Niagara, MovementSuite, or third-party dependencies required).
- **Runtime Module:** `DashRuntime` (`PublicDependencyModuleNames.Add("DashRuntime");`)
- **Runtime Module:** `DashRuntime` (`Core`, `CoreUObject`, `Engine`, `InputCore`, `EnhancedInput`, `UMG`, `Slate`, `SlateCore`).

## Nice to Knows

- **2-Second Enhanced Input Binding Window** (`UDashComponent`): `UDashComponent` retries Enhanced Input binding for `InputBindingRetrySeconds` (default 2) after `BeginPlay` when a pawn is not yet locally possessed, and broadcasts `OnInputBindingTimedOut` once if that window expires. Call `RetryInputBinding()` after late possession or controller swaps, or trigger `TryAirDash`, `TryForwardDash`, `TryBackDash`, and `TryJump` directly.
- **Ground Dodge & Velocity Override** (`UDashComponent`): Set `bAllowOnGround = true` under `Dash|AirDash` for an 8-way ground dodge. `bOverrideVelocity` (default `true`) snaps horizontal velocity onto the dash vector instead of fighting existing momentum.
- **Dash I-Frames & Direction Overrides** (`UDashComponent`): Enable `bInvulnerableDuringDash` and query `IsInvulnerable()` in your damage handler to grant dash i-frames cleanly. Always pair `SetMoveInputOverride` / `SetViewDirectionOverride` with `ClearMoveInputOverride()` / `ClearViewDirectionOverride()` when AI or custom controllers release control.
- **Knockback Filtering & Optional Damage** (`UDashComponent`): Use `bKnockbackPawnsOnly`, `KnockbackIgnoreTag`, and `KnockbackIgnoreClasses` under `Dash|ForwardDash` to prevent pushing allies or destructible props, and bind `OnForwardDashHit` for impact audio/VFX or `KnockbackDamage`.
- **Ground vs Air Jump Events & Assists** (`UDashComponent`): `OnGroundJumpPerformed` fires separately from `OnAirJumpPerformed` so footstep/landing audio never mixes with double-jump VFX. `CoyoteTime` and `JumpBufferTime` under `Dash|Jump` make edge jumps forgiving.

## 1. Architecture & Feature Breakdown

### Unified Dash Component

Dash v2 ships one gameplay component, `UDashComponent`, on `ACharacter` owners: air dash, forward dash, back dash, and multi-jump share Enhanced Input binding, per-ability cooldown timers, direction resolution, and optional camera FX dispatch. No central manager and no MovementSuite dependency.

Assign `IA_AirDash`, `IA_ForwardDash`, `IA_BackDash`, and `IA_Jump` under `Dash|Input` for zero-graph binding, or leave unset and call `Try*` from Blueprint/C++. Move and look stay on your character (not on `UDashComponent`).

### Additive Camera FX & Contracts

UDashCameraFXComponent registers a transient UDashCameraModifier on the player's APlayerCameraManager so built-in AirDash, ForwardDash, BackDash, and AirJump layers plus custom SetCameraFXLayer offsets blend smoothly in FOV, camera-local location, rotation, and spring-arm length without mutating the CameraComponent.

Custom pawns, vehicles, and AI can implement IDashCharacterContract (GetDashMoveInput, GetDashViewDirection) and IDashListener (OnDashStarted, OnDashEnded), or call SetMoveInputOverride / SetViewDirectionOverride without subclassing.

## 2. Classes, Components & Subsystems

| Class | Inherits From | Header | Description |
| --- | --- | --- | --- |
| UDashCameraModifier | public UCameraModifier | DashCameraFXComponent.h | Transient UCameraModifier that applies summed additive dash camera FX to the active view target. |
| UDashCameraFXComponent | public UActorComponent | DashCameraFXComponent.h | Standalone additive multi-layer camera FX component for AirDash, ForwardDash, BackDash, and custom Blueprint FX layers. |
| UDashComponent | public UActorComponent | DashComponent.h | Unified air dash, forward dash, back dash, and multi-jump component for ACharacter owners. |

## 3. Complete Details Panel Configuration & Properties

| Owner | Property | Type | Category | Default | Description |
| --- | --- | --- | --- | --- | --- |
| FDashCameraFXOffset | FOVDegrees | float | Dash\|CameraFX | 0.0f | Additive field of view offset in degrees added on top of the active camera FOV. |
| FDashCameraFXOffset | LocationOffset | FVector | Dash\|CameraFX | FVector::ZeroVector | Camera-local translation offset in cm (X forward, Y right, Z up). |
| FDashCameraFXOffset | RotationOffset | FRotator | Dash\|CameraFX | FRotator::ZeroRotator | Camera-local rotation offset in degrees (Pitch, Yaw, Roll). |
| FDashCameraFXOffset | SpringArmLengthOffset | float | Dash\|CameraFX | 0.0f | Additive spring-arm pull-back offset in cm along the view backward axis. |
| UDashCameraFXComponent | BaseFOV | float | Dash\|CameraFX | 90.0f | Reference FOV in degrees used by GetCurrentFOV when no CameraComponent is bound. Default: 90 deg; never written to camera. |
| UDashCameraFXComponent | BlendSpeed | float | Dash\|CameraFX | 8.0f | Interpolation speed (1/s) used when blending all camera FX layers toward their target offsets. Default: 8.0. |
| UDashCameraFXComponent | bEnabled | bool | Dash\|CameraFX | true | Enables or disables additive camera modifier application. Default: true. |
| UDashCameraFXComponent | ReservedAirDashLayer | FName | Dash\|CameraFX | - | Reserved built-in layer id for AirDash. Default: AirDash. |
| UDashCameraFXComponent | ReservedForwardDashLayer | FName | Dash\|CameraFX | - | Reserved built-in layer id for ForwardDash. Default: ForwardDash. |
| UDashCameraFXComponent | ReservedBackDashLayer | FName | Dash\|CameraFX | - | Reserved built-in layer id for BackDash. Default: BackDash. |
| UDashCameraFXComponent | ReservedAirJumpLayer | FName | Dash\|CameraFX | - | Reserved built-in layer id for AirJump. Default: AirJump. |
| UDashCameraFXComponent | TargetSpringArm | FComponentReference | Dash\|CameraFX | - | Optional SpringArm picker used for view-target resolution; leave empty to auto-discover the first SpringArm on the owner. |
| UDashCameraFXComponent | TargetCamera | FComponentReference | Dash\|CameraFX | - | Optional Camera picker used for view-target matching and FOV readback; leave empty to auto-discover on BeginPlay. |
| UDashComponent | IA_AirDash | TObjectPtr<UInputAction> | Dash\|Input | - | Configures ia_air dash under Dash\|Input. |
| UDashComponent | IA_ForwardDash | TObjectPtr<UInputAction> | Dash\|Input | - | Configures ia_forward dash under Dash\|Input. |
| UDashComponent | IA_BackDash | TObjectPtr<UInputAction> | Dash\|Input | - | Configures ia_back dash under Dash\|Input. |
| UDashComponent | IA_Jump | TObjectPtr<UInputAction> | Dash\|Input | - | Configures ia_jump under Dash\|Input. |
| UDashComponent | InputMappingContext | TObjectPtr<UInputMappingContext> | Dash\|Input | - | Configures input mapping context under Dash\|Input. |
| UDashComponent | InputMappingPriority | int32 | Dash\|Input | 1 | Configures input mapping priority under Dash\|Input. |
| UDashComponent | InputBindingRetrySeconds | float | Dash\|Input | 2.0f | Configures input binding retry seconds under Dash\|Input. |
| UDashComponent | bEnableAirDash | bool | Dash\|Setup | true | Configures b enable air dash under Dash\|Setup. |
| UDashComponent | bEnableForwardDash | bool | Dash\|Setup | true | Configures b enable forward dash under Dash\|Setup. |
| UDashComponent | bEnableBackDash | bool | Dash\|Setup | true | Configures b enable back dash under Dash\|Setup. |
| UDashComponent | bEnableJump | bool | Dash\|Setup | true | Configures b enable jump under Dash\|Setup. |
| UDashComponent | bInvulnerableDuringDash | bool | Dash\|Setup | false | Configures b invulnerable during dash under Dash\|Setup. |
| UDashComponent | bBlockWhileDashing | bool | Dash\|Setup | true | Configures b block while dashing under Dash\|Setup. |
| UDashComponent | ZeroInputFallbackDirection | FVector | Dash\|Setup | FVector(1.f, 0.f, 0.f) | Configures zero input fallback direction under Dash\|Setup. |
| UDashComponent | StartSound | TObjectPtr<USoundBase> | Dash\|FX | - | Configures start sound under Dash\|FX. |
| UDashComponent | CameraShake | TSubclassOf<UCameraShakeBase> | Dash\|FX | - | Configures camera shake under Dash\|FX. |
| UDashComponent | CameraShakeScale | float | Dash\|FX | 1.0f | Configures camera shake scale under Dash\|FX. |
| UDashComponent | DashSpeed | float | Dash\|AirDash | 1200.0f | Configures dash speed under Dash\|AirDash. |
| UDashComponent | AirDashUpwardImpulse | float | Dash\|AirDash | 400.0f | Configures air dash upward impulse under Dash\|AirDash. |
| UDashComponent | GroundLiftVelocity | float | Dash\|AirDash | 150.0f | Configures ground lift velocity under Dash\|AirDash. |
| UDashComponent | EndingDampen | float | Dash\|AirDash | 0.7f | Configures ending dampen under Dash\|AirDash. |
| UDashComponent | bOverrideVelocity | bool | Dash\|AirDash | true | Configures b override velocity under Dash\|AirDash. |
| UDashComponent | bAllowOnGround | bool | Dash\|AirDash | false | Configures b allow on ground under Dash\|AirDash. |
| UDashComponent | MaxAirDashes | int32 | Dash\|AirDash | 2 | Configures max air dashes under Dash\|AirDash. |
| UDashComponent | bLimitAirDashes | bool | Dash\|AirDash | true | Configures b limit air dashes under Dash\|AirDash. |
| UDashComponent | AirDashCooldownDuration | float | Dash\|AirDash | 0.6f | Configures air dash cooldown duration under Dash\|AirDash. |
| UDashComponent | AirDashDuration | float | Dash\|AirDash | 0.15f | Configures air dash duration under Dash\|AirDash. |
| UDashComponent | AirDashCameraOffset | FDashCameraFXOffset | Dash\|FX | - | Configures air dash camera offset under Dash\|FX. |
| UDashComponent | AirDashesUsed | int32 | Dash\|AirDash | 0 | Configures air dashes used under Dash\|AirDash. |
| UDashComponent | ForwardDashStrength | float | Dash\|ForwardDash | 2200.0f | Configures forward dash strength under Dash\|ForwardDash. |
| UDashComponent | ForwardDampStrength | float | Dash\|ForwardDash | 0.3f | Configures forward damp strength under Dash\|ForwardDash. |
| UDashComponent | ConeRadius | float | Dash\|ForwardDash | 250.0f | Configures cone radius under Dash\|ForwardDash. |
| UDashComponent | ConeReach | float | Dash\|ForwardDash | 350.0f | Configures cone reach under Dash\|ForwardDash. |
| UDashComponent | KnockbackStrength | float | Dash\|ForwardDash | 1200.0f | Configures knockback strength under Dash\|ForwardDash. |
| UDashComponent | bEnableKnockback | bool | Dash\|ForwardDash | true | Configures b enable knockback under Dash\|ForwardDash. |
| UDashComponent | bKnockbackPawnsOnly | bool | Dash\|ForwardDash | false | Configures b knockback pawns only under Dash\|ForwardDash. |
| UDashComponent | KnockbackIgnoreTag | FName | Dash\|ForwardDash | - | Configures knockback ignore tag under Dash\|ForwardDash. |
| UDashComponent | KnockbackIgnoreClasses | TArray<TSubclassOf<AActor>> | Dash\|ForwardDash | - | Configures knockback ignore classes under Dash\|ForwardDash. |
| UDashComponent | bApplyDamage | bool | Dash\|ForwardDash | false | Configures b apply damage under Dash\|ForwardDash. |
| UDashComponent | KnockbackDamage | float | Dash\|ForwardDash | 25.0f | Configures knockback damage under Dash\|ForwardDash. |
| UDashComponent | ForwardGroundLiftVelocity | float | Dash\|ForwardDash | 150.0f | Configures forward ground lift velocity under Dash\|ForwardDash. |
| UDashComponent | bForwardUseViewPitchInAir | bool | Dash\|ForwardDash | true | Configures b forward use view pitch in air under Dash\|ForwardDash. |
| UDashComponent | ForwardDashCooldownDuration | float | Dash\|ForwardDash | 1.5f | Configures forward dash cooldown duration under Dash\|ForwardDash. |
| UDashComponent | ForwardDashDuration | float | Dash\|ForwardDash | 0.12f | Configures forward dash duration under Dash\|ForwardDash. |
| UDashComponent | ForwardDashCameraOffset | FDashCameraFXOffset | Dash\|FX | - | Configures forward dash camera offset under Dash\|FX. |
| UDashComponent | BackDashStrength | float | Dash\|BackDash | 3200.0f | Configures back dash strength under Dash\|BackDash. |
| UDashComponent | BackDampStrength | float | Dash\|BackDash | 0.3f | Configures back damp strength under Dash\|BackDash. |
| UDashComponent | BackGroundLiftVelocity | float | Dash\|BackDash | 150.0f | Configures back ground lift velocity under Dash\|BackDash. |
| UDashComponent | bBackUseViewPitchInAir | bool | Dash\|BackDash | true | Configures b back use view pitch in air under Dash\|BackDash. |
| UDashComponent | BackDashCooldownDuration | float | Dash\|BackDash | 1.5f | Configures back dash cooldown duration under Dash\|BackDash. |
| UDashComponent | BackDashDuration | float | Dash\|BackDash | 0.12f | Configures back dash duration under Dash\|BackDash. |
| UDashComponent | BackDashCameraOffset | FDashCameraFXOffset | Dash\|FX | - | Configures back dash camera offset under Dash\|FX. |
| UDashComponent | GroundJumpZVelocity | float | Dash\|Jump | 700.0f | Configures ground jump zvelocity under Dash\|Jump. |
| UDashComponent | AirJumpZVelocity | float | Dash\|Jump | 700.0f | Configures air jump zvelocity under Dash\|Jump. |
| UDashComponent | MaxAirJumps | int32 | Dash\|Jump | 1 | Configures max air jumps under Dash\|Jump. |
| UDashComponent | CoyoteTime | float | Dash\|Jump | 0.1f | Configures coyote time under Dash\|Jump. |
| UDashComponent | JumpBufferTime | float | Dash\|Jump | 0.1f | Configures jump buffer time under Dash\|Jump. |
| UDashComponent | AirJumpCameraOffset | FDashCameraFXOffset | Dash\|FX | - | Configures air jump camera offset under Dash\|FX. |
| UDashComponent | CameraFXDuration | float | Dash\|Jump | 0.12f | Configures camera fxduration under Dash\|Jump. |
| UDashComponent | bDispatchDashListener | bool | Dash\|Jump | true | Configures b dispatch dash listener under Dash\|Jump. |
| UDashComponent | JumpStartSound | TObjectPtr<USoundBase> | Dash\|FX | - | Configures jump start sound under Dash\|FX. |
| UDashComponent | JumpCameraShake | TSubclassOf<UCameraShakeBase> | Dash\|FX | - | Configures jump camera shake under Dash\|FX. |
| UDashComponent | JumpCameraShakeScale | float | Dash\|FX | 1.0f | Configures jump camera shake scale under Dash\|FX. |
| UDashComponent | AirJumpsUsed | int32 | Dash\|Jump | 0 | Configures air jumps used under Dash\|Jump. |
| UDashComponent | bDashActive | bool | Dash\|State | false | Configures b dash active under Dash\|State. |
| UDashComponent | ActiveDashId | FName | Dash\|State | - | Configures active dash id under Dash\|State. |
| UDashComponent | bOnCooldown | bool | Dash\|State | false | Configures b on cooldown under Dash\|State. |
| UDashComponent | LastRejectReason | FName | Dash\|State | - | Configures last reject reason under Dash\|State. |
| UDashComponent | LastDashDirection | FVector | Dash\|State | FVector::ZeroVector | Configures last dash direction under Dash\|State. |

## 4. Complete Methods & Functions Reference

| Owner | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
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
| UDashComponent | IsDashActive | BlueprintPure | Return: bool | Executes dash active. |
| UDashComponent | IsOnCooldown | BlueprintPure | Return: bool | Executes on cooldown. |
| UDashComponent | IsInvulnerable | BlueprintPure | Return: bool | Executes invulnerable. |
| UDashComponent | GetCooldownRemaining | BlueprintPure | Return: float | Executes cooldown remaining. |
| UDashComponent | GetLastRejectReason | BlueprintPure | Return: FName | Executes last reject reason. |
| UDashComponent | GetLastDashDirection | BlueprintPure | Return: FVector | Executes last dash direction. |
| UDashComponent | BindCameraFX | BlueprintCallable | In: UDashCameraFXComponent* InCameraFX | Executes bind camera fx. |
| UDashComponent | SetMoveInputOverride | BlueprintCallable | In: FVector2D MoveInput | Executes move input override. |
| UDashComponent | ClearMoveInputOverride | BlueprintCallable | None | Executes clear move input override. |
| UDashComponent | SetViewDirectionOverride | BlueprintCallable | In: FVector ViewDirection | Executes view direction override. |
| UDashComponent | ClearViewDirectionOverride | BlueprintCallable | None | Executes clear view direction override. |
| UDashComponent | RetryInputBinding | BlueprintCallable | None | Executes retry input binding. |
| UDashComponent | TryActivateDash | BlueprintCallable | In: FName DashId<br>Return: bool | Executes activate dash. |
| UDashComponent | TryAirDash | BlueprintCallable | Return: bool | Executes air dash. |
| UDashComponent | FinishAirDash | BlueprintCallable | None | Executes finish air dash. |
| UDashComponent | ResetAirDashes | BlueprintCallable | None | Executes reset air dashes. |
| UDashComponent | GetAirDashesUsed | BlueprintPure | Return: int32 | Executes air dashes used. |
| UDashComponent | GetAirDashesRemaining | BlueprintPure | Return: int32 | Executes air dashes remaining. |
| UDashComponent | SetMaxAirDashes | BlueprintCallable | In: int32 InMax | Executes max air dashes. |
| UDashComponent | SetLimitAirDashes | BlueprintCallable | In: bool bInLimit | Executes limit air dashes. |
| UDashComponent | SetDashSpeed | BlueprintCallable | In: float InDashSpeed | Sets DashSpeed in cm/s (clamped >= 0). |
| UDashComponent | SetAirDashCooldownDuration | BlueprintCallable | In: float InDuration | Sets AirDashCooldownDuration in seconds (clamped >= 0). |
| UDashComponent | SetForwardDashStrength | BlueprintCallable | In: float InStrength | Sets ForwardDashStrength in cm/s (clamped >= 0). |
| UDashComponent | SetForwardDashCooldownDuration | BlueprintCallable | In: float InDuration | Sets ForwardDashCooldownDuration in seconds (clamped >= 0). |
| UDashComponent | TryForwardDash | BlueprintCallable | Return: bool | Executes forward dash. |
| UDashComponent | GetLastKnockbackCount | BlueprintPure | Return: int32 | Executes last knockback count. |
| UDashComponent | SetBackDashCooldownDuration | BlueprintCallable | In: float InDuration | Sets BackDashCooldownDuration in seconds (clamped >= 0). |
| UDashComponent | TryBackDash | BlueprintCallable | Return: bool | Executes back dash. |
| UDashComponent | TryJump | BlueprintCallable | Return: bool | Executes jump. |
| UDashComponent | StopJump | BlueprintCallable | None | Executes stop jump. |
| UDashComponent | ResetAirJumps | BlueprintCallable | None | Executes reset air jumps. |
| UDashComponent | GetAirJumpsUsed | BlueprintPure | Return: int32 | Executes air jumps used. |
| UDashComponent | GetAirJumpsRemaining | BlueprintPure | Return: int32 | Executes air jumps remaining. |
| UDashComponent | SetMaxAirJumps | BlueprintCallable | In: int32 InMax | Executes max air jumps. |
| UDashComponent | Reject | BlueprintCallable | In: FName Reason<br>Return: bool | Executes reject. |
| UDashComponent | NotifyStarted | BlueprintCallable | None | Executes notify started. |
| UDashComponent | NotifyStartedWithDirection | BlueprintCallable | In: FVector DashDirection | Executes notify started with direction. |
| UDashComponent | NotifyEnded | BlueprintCallable | None | Executes notify ended. |
| UDashComponent | ResolveMoveDirection2D | BlueprintCallable | In: ACharacter* Character<br>In: UCharacterMovementComponent* Movement<br>Return: FVector2D | Executes resolve move direction2 d. |
| UDashComponent | ResolveViewDirection | BlueprintCallable | In: ACharacter* Character<br>Return: FVector | Executes resolve view direction. |

## 5. Complete Event Delegates & Callbacks

| Owner | Delegate | Signature / Parameters | Description |
| --- | --- | --- | --- |
| UDashCameraFXComponent | OnCameraFXLayerChanged | FName, LayerId, FDashCameraFXOffset, TargetOffset | Broadcast whenever a built-in or custom camera FX layer target is updated or removed. |
| UDashCameraFXComponent | OnCameraFXReset | void | Broadcast when ResetCameraFX clears all built-in and custom camera FX layers to zero. |
| UDashComponent | OnAirDashCountChanged | int32, Used, int32, Max | Multicast event delegate OnAirDashCountChanged. |
| UDashComponent | OnForwardDashHit | AActor*, HitActor | Multicast event delegate OnForwardDashHit. |
| UDashComponent | OnGroundJumpPerformed | void | Multicast event delegate OnGroundJumpPerformed. |
| UDashComponent | OnAirJumpPerformed | void | Multicast event delegate OnAirJumpPerformed. |
| UDashComponent | OnAirJumpRejected | FName, Reason | Multicast event delegate OnAirJumpRejected. |
| UDashComponent | OnAirJumpCountChanged | int32, Used, int32, Max | Multicast event delegate OnAirJumpCountChanged. |
| UDashComponent | OnDashStarted | void | Multicast event delegate OnDashStarted. |
| UDashComponent | OnDashStartedWithDirection | FName, DashId, FVector, Direction | Multicast event delegate OnDashStartedWithDirection. |
| UDashComponent | OnDashEnded | void | Multicast event delegate OnDashEnded. |
| UDashComponent | OnDashRejected | FName, Reason | Multicast event delegate OnDashRejected. |
| UDashComponent | OnCooldownChanged | bool, bIsOnCooldown, float, Remaining, float, Total | Multicast event delegate OnCooldownChanged. |
| UDashComponent | OnInputBindingTimedOut | FDashInputBindingTimedOut | Multicast event delegate OnInputBindingTimedOut. |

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
