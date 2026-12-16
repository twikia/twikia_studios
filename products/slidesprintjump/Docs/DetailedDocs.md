# Slide Sprint Jump (v2.1.0) - Detailed API Reference

By **Twikia Studios** · UE 5.5 - 5.8 · Development & Target: Windows · Single-Player Only (Not Network Replicated)

## Dependencies & Module Setup

- **Required Engine Plugin:** `EnhancedInput` (declared enabled in `SlideSprintJump.uplugin`; no Niagara or third-party dependencies required).
- **Runtime Module:** `SlideSprintJumpRuntime` (`PublicDependencyModuleNames.Add("SlideSprintJumpRuntime");`)
- **Runtime Module:** `SlideSprintJumpRuntime` (`Core`, `CoreUObject`, `Engine`, `InputCore`, `EnhancedInput`, `UMG`, `Slate`, `SlateCore`).

## Nice to Knows

- **Configurable Enhanced Input Binding Window** (`USlideSprintJumpComponent`): `USlideSprintJumpComponent` retries Enhanced Input binding for up to `InputBindingRetrySeconds` (default `2.0`s; `0` disables retries beyond BeginPlay) when a pawn is not yet locally possessed, registers one optional `InputMappingContext` for sprint/slide/jump, and broadcasts `OnInputBindingTimedOut` if binding expires. Call `RetryInputBinding()` after late possession or controller swaps, or trigger `TryEnterSprint`, `TryEnterSlide`, and `TryJump` directly from your Character graph.
- **Sprint, Slide & Jump Feature Toggles** (`USlideSprintJumpComponent`): `bEnableSprint`, `bEnableSlide`, and `bEnableJump` default true; turning one off disables that move. `bSprintBoostsJump` and `bSlideBoostsJump` default true (when false, jumps from that state use normal ground jump height). Slide entry strips speed above walk before `InitialBoost` so sprint and slide cannot stack.
- **Overhead Clearance & Auto-Crouch Exit** (`USlideSprintJumpComponent`): When `bAutoEnableCrouch` is enabled, `NavAgentProps.bCanCrouch` is turned on automatically. If the player exits a slide underneath low geometry, the character stays crouched until headroom clears and broadcasts `OnOverheadClearanceChanged`.
- **Coyote Time, Jump Buffer & Air Jumps** (`USlideSprintJumpComponent`): `CoyoteTime` default `0.1`s; `JumpBufferTime` default `0.2`s; set either to `0` to disable that assist. Counted mid-air jumps (`MaxAirJumps`, `-1` for unlimited) reset on `Landed`. If pairing with `Dash`'s `UAirJumpComponent`, set `MaxAirJumps = 0` on one of them.

## 1. Architecture & Feature Breakdown

### Components

`USlideSprintJumpComponent` runs sprint, slide, and jump together on one actor component (single-player, local possession). Slide always cancels sprint; sprint cannot start during a slide. Optional `USlideSprintJumpCameraFXComponent` adds additive camera layers.

### Camera

USlideSprintJumpCameraFXComponent adds FOV, location, rotation, and spring-arm pull through a camera modifier. Built-in layers are Sprint, Slide, and Jump. Your layers are added on top and tracked separately.

## 2. Classes, Components & Subsystems

| Class | Inherits From | Header | Description |
| --- | --- | --- | --- |
| USlideSprintJumpCameraModifier | public UCameraModifier | SlideSprintJumpCameraFXComponent.h | Player-camera modifier applying summed additive offsets from USlideSprintJumpCameraFXComponent. |
| USlideSprintJumpCameraFXComponent | public UActorComponent | SlideSprintJumpCameraFXComponent.h | Additive multi-layer camera FOV, location, rotation, and spring-arm FX without writing the camera. |
| USlideSprintJumpComponent | public UActorComponent | SlideSprintJumpComponent.h | Unified slide, sprint, and jump component for ACharacter owners. |

## 3. Complete Details Panel Configuration & Properties

| Owner | Property | Type | Category | Default | Description |
| --- | --- | --- | --- | --- | --- |
| FSlideSprintJumpCameraFXOffset | FOVDegrees | float | SlideSprintJump\|CameraFX | 0.0f | Additive field of view in degrees. |
| FSlideSprintJumpCameraFXOffset | LocationOffset | FVector | SlideSprintJump\|CameraFX | FVector::ZeroVector | Camera-local location offset in cm. |
| FSlideSprintJumpCameraFXOffset | RotationOffset | FRotator | SlideSprintJump\|CameraFX | FRotator::ZeroRotator | Camera-local rotation offset in degrees. |
| FSlideSprintJumpCameraFXOffset | SpringArmLengthOffset | float | SlideSprintJump\|CameraFX | 0.0f | Spring-arm length pull along view forward in cm. |
| USlideSprintJumpCameraFXComponent | bEnabled | bool | SlideSprintJump\|CameraFX | true | Enables camera FX blending and modifier application. |
| USlideSprintJumpCameraFXComponent | BaseFOV | float | SlideSprintJump\|CameraFX | 90.0f | Reference FOV in degrees; never written to the camera. |
| USlideSprintJumpCameraFXComponent | BlendSpeed | float | SlideSprintJump\|CameraFX | 8.0f | Layer blend speed (1/s). Higher values blend faster; 0 snaps instantly. |
| USlideSprintJumpCameraFXComponent | ReservedSprintLayer | FName | SlideSprintJump\|CameraFX | - | Reserved built-in layer id for Sprint. Default: Sprint. |
| USlideSprintJumpCameraFXComponent | ReservedSlideLayer | FName | SlideSprintJump\|CameraFX | - | Reserved built-in layer id for Slide. Default: Slide. |
| USlideSprintJumpCameraFXComponent | ReservedJumpLayer | FName | SlideSprintJump\|CameraFX | - | Reserved built-in layer id for Jump. Default: Jump. |
| USlideSprintJumpCameraFXComponent | TargetSpringArm | FComponentReference | SlideSprintJump\|CameraFX | - | Optional spring arm for view-target resolution. |
| USlideSprintJumpCameraFXComponent | TargetCamera | FComponentReference | SlideSprintJump\|CameraFX | - | Optional camera for FOV readback. |
| USlideSprintJumpComponent | IA_Sprint | TObjectPtr<UInputAction> | SlideSprintJump\|Input | - | Sprint input action (hold by default, or press to toggle when bToggleSprint is true). |
| USlideSprintJumpComponent | IA_Slide | TObjectPtr<UInputAction> | SlideSprintJump\|Input | - | Hold slide input action. |
| USlideSprintJumpComponent | IA_Jump | TObjectPtr<UInputAction> | SlideSprintJump\|Input | - | Jump input action. |
| USlideSprintJumpComponent | InputMappingContext | TObjectPtr<UInputMappingContext> | SlideSprintJump\|Input | - | Optional Enhanced Input mapping context registered if the pawn has not already added it. |
| USlideSprintJumpComponent | InputMappingPriority | int32 | SlideSprintJump\|Input | 1 | Mapping context priority (higher wins). |
| USlideSprintJumpComponent | InputBindingRetrySeconds | float | SlideSprintJump\|Input | 2.0f | Seconds to retry late pawn/controller input binding after BeginPlay; 0 disables retries beyond the first attempt. |
| USlideSprintJumpComponent | bEnableSprint | bool | SlideSprintJump\|Setup | true | Enables sprint entry and active sprinting. |
| USlideSprintJumpComponent | bEnableSlide | bool | SlideSprintJump\|Setup | true | Enables slide entry and active sliding. |
| USlideSprintJumpComponent | bEnableJump | bool | SlideSprintJump\|Setup | true | Enables all jump variants handled by this component. |
| USlideSprintJumpComponent | WalkSpeed | float | SlideSprintJump\|Sprint | 600.0f | Walk speed in cm/s written to MaxWalkSpeed when idle (ClampMin 0). |
| USlideSprintJumpComponent | SprintSpeed | float | SlideSprintJump\|Sprint | 2400.0f | Sprint max walk speed in cm/s (ClampMin 0). |
| USlideSprintJumpComponent | EnterInterpSpeed | float | SlideSprintJump\|Sprint | 100.0f | Enter sprint blend speed toward SprintSpeed (1/s, ClampMin 0.1). |
| USlideSprintJumpComponent | ExitInterpSpeed | float | SlideSprintJump\|Sprint | 20.0f | Exit blend speed when restoring walk speed (1/s, ClampMin 0.1). |
| USlideSprintJumpComponent | SnapTolerance | float | SlideSprintJump\|Sprint | 25.0f | Snap tolerance in cm/s when enter/exit speed blends complete (ClampMin 0.1). |
| USlideSprintJumpComponent | bToggleSprint | bool | SlideSprintJump\|Sprint\|Rules | false | When true, pressing IA_Sprint toggles sprint on/off instead of requiring hold. |
| USlideSprintJumpComponent | bSprintRequireMoveInput | bool | SlideSprintJump\|Sprint\|Rules | false | When true, sprinting requires non-zero movement input and stops when input is released. |
| USlideSprintJumpComponent | bRequireForwardInput | bool | SlideSprintJump\|Sprint\|Rules | false | When true, sprinting requires forward input above ForwardInputThreshold. |
| USlideSprintJumpComponent | ForwardInputThreshold | float | SlideSprintJump\|Sprint\|Rules | 0.1f | Minimum forward move input axis value required when bRequireForwardInput is enabled. |
| USlideSprintJumpComponent | bUseStamina | bool | SlideSprintJump\|Sprint\|Stamina | false | Enables stamina consumption while sprinting and automatic regeneration afterward. |
| USlideSprintJumpComponent | MaxStamina | float | SlideSprintJump\|Sprint\|Stamina | 100.0f | Maximum stamina pool when bUseStamina is enabled. |
| USlideSprintJumpComponent | StaminaDrainRate | float | SlideSprintJump\|Sprint\|Stamina | 25.0f | Stamina drained per second while sprinting. |
| USlideSprintJumpComponent | StaminaRegenRate | float | SlideSprintJump\|Sprint\|Stamina | 20.0f | Stamina regenerated per second after stopping sprint and clearing StaminaRegenDelay. |
| USlideSprintJumpComponent | StaminaRegenDelay | float | SlideSprintJump\|Sprint\|Stamina | 0.75f | Delay in seconds after sprint ends before stamina begins regenerating. |
| USlideSprintJumpComponent | MinStaminaToStart | float | SlideSprintJump\|Sprint\|Stamina | 10.0f | Minimum stamina required to start a sprint when bUseStamina is enabled. |
| USlideSprintJumpComponent | InitialBoost | float | SlideSprintJump\|Slide | 825.0f | Speed boost in cm/s added along the entry direction when starting a slide. |
| USlideSprintJumpComponent | MinSlideSpeed | float | SlideSprintJump\|Slide | 637.5f | Minimum speed in cm/s required to sustain an active slide before auto-exiting. |
| USlideSprintJumpComponent | TurnSpeed | float | SlideSprintJump\|Slide | 1.5f | Steering interpolation speed (1/s) toward movement input during a slide. |
| USlideSprintJumpComponent | DecelerationTick | float | SlideSprintJump\|Slide | 0.12f | Fractional horizontal speed decay rate per second while sliding (e.g. 0.12 = ~12%/s). |
| USlideSprintJumpComponent | DownhillImpulse | float | SlideSprintJump\|Slide | 30.0f | Velocity impulse (scaled by DeltaTime * 60) added when sliding downhill. |
| USlideSprintJumpComponent | UphillImpulse | float | SlideSprintJump\|Slide | -20.0f | Velocity impulse (scaled by DeltaTime * 60) added when sliding uphill (negative slows down). |
| USlideSprintJumpComponent | CooldownDuration | float | SlideSprintJump\|Slide | 0.8f | Cooldown duration in seconds after a slide ends before another slide can begin. |
| USlideSprintJumpComponent | bAutoRepeatWhileHeld | bool | SlideSprintJump\|Slide\|Rules | true | When true, holding IA_Slide automatically starts another slide as soon as cooldown clears. |
| USlideSprintJumpComponent | bAutoEnableCrouch | bool | SlideSprintJump\|Slide\|Rules | true | Automatically enables NavAgentProps.bCanCrouch on the owner CharacterMovementComponent so Crouch() succeeds. |
| USlideSprintJumpComponent | bCheckOverheadBeforeStanding | bool | SlideSprintJump\|Slide\|Rules | true | When true, checks for overhead clearance on slide exit and keeps the character crouched until headroom clears. |
| USlideSprintJumpComponent | bSlideRequireMoveInput | bool | SlideSprintJump\|Slide\|Rules | false | When true, TryEnterSlide requires non-zero movement input and rejects with NoMoveInput otherwise. |
| USlideSprintJumpComponent | MinEntrySpeed | float | SlideSprintJump\|Slide\|Rules | 0.0f | Minimum horizontal entry speed in cm/s required before entering a slide (0 allows sliding from standstill). |
| USlideSprintJumpComponent | MaxSlideDuration | float | SlideSprintJump\|Slide\|Rules | 0.0f | Maximum slide duration in seconds before auto-exiting (0 = unlimited until speed drops or input releases). |
| USlideSprintJumpComponent | bAutoSlideOnSlope | bool | SlideSprintJump\|Slide\|Rules | false | When true, automatically enters a slide when grounded on slopes steeper than AutoSlideSlopeAngleDegrees. |
| USlideSprintJumpComponent | AutoSlideSlopeAngleDegrees | float | SlideSprintJump\|Slide\|Rules | 35.0f | Slope angle in degrees (from horizontal) that triggers auto-slide when bAutoSlideOnSlope is enabled. |
| USlideSprintJumpComponent | bSprintBoostsJump | bool | SlideSprintJump\|Jump | true | When true, jumping while sprinting applies SprintJumpMultiplier. |
| USlideSprintJumpComponent | bSlideBoostsJump | bool | SlideSprintJump\|Jump | true | When true, jumping while sliding applies slide boost and SlideJumpMultiplier. |
| USlideSprintJumpComponent | JumpHeight | float | SlideSprintJump\|Jump | 350.0f | Base ground jump Z velocity in cm/s applied when jumping while walking. |
| USlideSprintJumpComponent | SprintJumpMultiplier | float | SlideSprintJump\|Jump | 2.5f | Multiplier applied to JumpHeight when jumping out of an active sprint. |
| USlideSprintJumpComponent | SlideJumpMultiplier | float | SlideSprintJump\|Jump | 1.7f | Multiplier applied to JumpHeight when jumping out of an active slide. |
| USlideSprintJumpComponent | SlideHorizontalBoost | float | SlideSprintJump\|Jump | 500.0f | Additive horizontal launch speed in cm/s along move direction when jumping out of a slide. |
| USlideSprintJumpComponent | bEnableDoubleJump | bool | SlideSprintJump\|Jump\|AirJump | true | Enables mid-air jumping (set false if delegating air jumps to Dash UAirJumpComponent). |
| USlideSprintJumpComponent | MaxAirJumps | int32 | SlideSprintJump\|Jump\|AirJump | 1 | Air jumps allowed per landing cycle (1 = double jump, 2+ = multi-jump, 0 = ground only, -1 = unlimited until land). |
| USlideSprintJumpComponent | DoubleJumpZVelocity | float | SlideSprintJump\|Jump\|AirJump | 850.0f | Upward launch speed in cm/s for mid-air jumps via LaunchCharacter. |
| USlideSprintJumpComponent | DoubleJumpEndZDampen | float | SlideSprintJump\|Jump\|AirJump | 0.4f | Post-delay Z velocity multiplier for snappy apex cutoff (1.0 = no cutoff). |
| USlideSprintJumpComponent | DoubleJumpDampDelay | float | SlideSprintJump\|Jump\|AirJump | 0.1f | Delay in seconds after air jump launch before DoubleJumpEndZDampen is applied (when < 1.0). |
| USlideSprintJumpComponent | DoubleJumpCooldown | float | SlideSprintJump\|Jump\|AirJump | 0.0f | Optional cooldown in seconds between mid-air jumps (0 disables timer gating). |
| USlideSprintJumpComponent | CoyoteTime | float | SlideSprintJump\|Jump\|Assist | 0.1f | Grace period in seconds after walking off a ledge during which a ground/sprint jump still succeeds (0 disables). |
| USlideSprintJumpComponent | JumpBufferTime | float | SlideSprintJump\|Jump\|Assist | 0.2f | Seconds an unsuccessful jump input is remembered before landing, so the jump fires when you touch down. Set to 0 to turn it off. |
| USlideSprintJumpComponent | SprintCameraOffset | FSlideSprintJumpCameraFXOffset | SlideSprintJump\|FX | - | Additive camera FX offset applied to the built-in Sprint layer (FOV, location, Pitch/Yaw/Roll, spring arm pull). |
| USlideSprintJumpComponent | bScaleCameraFXBySpeed | bool | SlideSprintJump\|FX | true | When true, SprintCameraOffset scales proportionally with horizontal speed between walk and sprint speed. |
| USlideSprintJumpComponent | SlideCameraOffset | FSlideSprintJumpCameraFXOffset | SlideSprintJump\|FX | - | Additive camera FX offset applied to the built-in Slide layer (FOV, location, Pitch/Yaw/Roll, spring arm pull). Defaults pitch up +3 deg with zero vertical drop. |
| USlideSprintJumpComponent | SlideSteerRollDegrees | float | SlideSprintJump\|FX | 0.0f | Optional extra camera roll in degrees added to SlideCameraOffset.RotationOffset.Roll when steering left/right during a slide. |
| USlideSprintJumpComponent | JumpCameraOffset | FSlideSprintJumpCameraFXOffset | SlideSprintJump\|FX | - | Additive camera FX offset pushed to the built-in Jump layer for ground, sprint, and slide jumps. |
| USlideSprintJumpComponent | JumpCameraFXDuration | float | SlideSprintJump\|FX | 0.25f | Duration in seconds before the built-in Jump camera FX layer clears back to zero for ground, sprint, and slide jumps. |
| USlideSprintJumpComponent | DoubleJumpCameraOffset | FSlideSprintJumpCameraFXOffset | SlideSprintJump\|FX | - | Additive camera FX offset pushed to the built-in Jump layer for mid-air (double) jumps only. |
| USlideSprintJumpComponent | DoubleJumpCameraFXDuration | float | SlideSprintJump\|FX | 0.12f | Duration in seconds before the built-in Jump camera FX layer clears after a mid-air (double) jump. |
| USlideSprintJumpComponent | AirJumpsUsed | int32 | SlideSprintJump\|Jump\|AirJump | 0 | Number of mid-air jumps used since the last landing reset. |
| USlideSprintJumpComponent | bOnDoubleJumpCooldown | bool | SlideSprintJump\|Jump\|AirJump | false | True while the optional DoubleJumpCooldown timer is active. |

## 4. Complete Methods & Functions Reference

| Owner | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| USlideSprintJumpCameraFXComponent | BindCameraTargets | BlueprintCallable | In: USpringArmComponent* InSpringArm<br>In: UCameraComponent* InCamera | Binds spring arm and camera references. |
| USlideSprintJumpCameraFXComponent | SetBuiltInCameraFX | BlueprintCallable | In: FName LayerId<br>In: const FSlideSprintJumpCameraFXOffset& TargetOffset | Sets Sprint, Slide, or Jump built-in layer targets. |
| USlideSprintJumpCameraFXComponent | SetCameraFXLayer | BlueprintCallable | In: FName LayerId<br>In: const FSlideSprintJumpCameraFXOffset& TargetOffset | Adds or updates a custom user layer (not Sprint/Slide/Jump). |
| USlideSprintJumpCameraFXComponent | RemoveCameraFXLayer | BlueprintCallable | In: FName LayerId | Blends a user layer to zero and removes when settled. |
| USlideSprintJumpCameraFXComponent | ResetCameraFX | BlueprintCallable | None | Zeroes all layer targets; user layers are marked for removal. |
| USlideSprintJumpCameraFXComponent | GetCameraFXLayerOffset | BlueprintPure | In: FName LayerId<br>Return: FSlideSprintJumpCameraFXOffset | Current blended offset for a layer (zero if missing). |
| USlideSprintJumpCameraFXComponent | GetTotalCameraFXOffset | BlueprintPure | Return: FSlideSprintJumpCameraFXOffset | Sum of all layers' current offsets. |
| USlideSprintJumpCameraFXComponent | GetCurrentFOV | BlueprintPure | Return: float | Live camera FOV plus total additive FOV degrees. |
| USlideSprintJumpCameraFXComponent | GetCurrentRollDegrees | BlueprintPure | Return: float | Total additive roll in degrees across layers. |
| USlideSprintJumpComponent | TryEnterSprint | BlueprintCallable | Return: bool | Attempts to start sprinting when grounded movement, stamina, and state rules pass. |
| USlideSprintJumpComponent | RetryInputBinding | BlueprintCallable | None | Rebinds sprint, slide, and jump Enhanced Input actions on the possessed pawn. |
| USlideSprintJumpComponent | ExitSprint | BlueprintCallable | None | Stops sprinting and begins the sprint exit speed blend. |
| USlideSprintJumpComponent | IsSprinting | BlueprintPure | Return: bool | Returns whether the character is currently sprinting. |
| USlideSprintJumpComponent | TryEnterSlide | BlueprintCallable | Return: bool | Attempts to start a slide when entry rules and cooldown state allow. |
| USlideSprintJumpComponent | ExitSlide | BlueprintCallable | None | Ends an active slide and starts the slide cooldown timer. |
| USlideSprintJumpComponent | IsSliding | BlueprintPure | Return: bool | Returns whether the character is currently sliding. |
| USlideSprintJumpComponent | StepSlide | BlueprintCallable | In: float DeltaTime | Updates slide steering, slope forces, and speed decay for the current frame. |
| USlideSprintJumpComponent | TryJump | BlueprintCallable | Return: bool | Attempts a ground, sprint, slide, air, or buffered jump according to current movement state. |
| USlideSprintJumpComponent | StopJump | BlueprintCallable | None | Forwards jump-release input to the owner character StopJumping. |
| USlideSprintJumpComponent | SetMoveInputOverride | BlueprintCallable | In: FVector2D Input | Overrides movement input used for sprint and slide direction tests. |
| USlideSprintJumpComponent | ClearMoveInputOverride | BlueprintCallable | None | Clears programmatic movement input override so live input is used again. |
| USlideSprintJumpComponent | SetSprintSpeed | BlueprintCallable | In: float NewSpeed | Sets the sprint target speed and reapplies walk speed if not sprinting. |
| USlideSprintJumpComponent | SetWalkSpeed | BlueprintCallable | In: float NewSpeed | Sets walk speed and updates the movement component max speed when appropriate. |
| USlideSprintJumpComponent | SetEnterInterpSpeed | BlueprintCallable | In: float NewSpeed | Sets interpolation speed when blending into sprint speed. |
| USlideSprintJumpComponent | SetExitInterpSpeed | BlueprintCallable | In: float NewSpeed | Sets interpolation speed when blending out of sprint speed. |
| USlideSprintJumpComponent | SetSnapTolerance | BlueprintCallable | In: float NewTolerance | Sets tolerance for snapping walk speed after sprint exit completes. |
| USlideSprintJumpComponent | SetSprintEnabled | BlueprintCallable | In: bool bNewEnabled | Enables or disables sprint attempts and exits sprint when disabled. |
| USlideSprintJumpComponent | SetSlideEnabled | BlueprintCallable | In: bool bNewEnabled | Enables or disables slide attempts and exits slide when disabled. |
| USlideSprintJumpComponent | SetJumpEnabled | BlueprintCallable | In: bool bNewEnabled | Enables or disables TryJump and related jump processing. |
| USlideSprintJumpComponent | GetCurrentStamina | BlueprintPure | Return: float | Returns the current sprint stamina value. |
| USlideSprintJumpComponent | GetMaxStamina | BlueprintPure | Return: float | Returns the configured maximum sprint stamina. |
| USlideSprintJumpComponent | GetStaminaNormalized | BlueprintPure | Return: float | Returns current stamina divided by max stamina in the range 0 to 1. |
| USlideSprintJumpComponent | SetCurrentStamina | BlueprintCallable | In: float NewStamina | Clamps and assigns current stamina, broadcasting changes when modified. |
| USlideSprintJumpComponent | RestoreStamina | BlueprintCallable | In: float Amount | Adds the given amount to current stamina up to the maximum. |
| USlideSprintJumpComponent | SetAutoSlideOnSlope | BlueprintCallable | In: bool bNewEnabled | Enables or disables automatic slide entry on steep grounded slopes. |
| USlideSprintJumpComponent | ClearCooldown | BlueprintCallable | None | Clears the slide cooldown timer so another slide can start immediately. |
| USlideSprintJumpComponent | ResetAirJumps | BlueprintCallable | None | Resets mid-air jump counters and cooldown state after landing. |
| USlideSprintJumpComponent | GetAirJumpsUsed | BlueprintPure | Return: int32 | Returns how many mid-air jumps have been used since the last landing reset. |
| USlideSprintJumpComponent | GetAirJumpsRemaining | BlueprintPure | Return: int32 | Returns remaining mid-air jumps allowed before landing, or a large value when unlimited. |
| USlideSprintJumpComponent | SetMaxAirJumps | BlueprintCallable | In: int32 InMax | Sets MaxAirJumps and reclamps the current air-jump count. |
| USlideSprintJumpComponent | GetLastJumpVariant | BlueprintPure | Return: EJumpVariant | Returns the variant recorded for the most recent successful jump. |
| USlideSprintJumpComponent | GetLastSprintRejectReason | BlueprintPure | Return: FName | Returns the reason name from the last rejected TryEnterSprint call. |
| USlideSprintJumpComponent | GetLastSlideRejectReason | BlueprintPure | Return: FName | Returns the reason name from the last rejected TryEnterSlide call. |
| USlideSprintJumpComponent | GetLastJumpRejectReason | BlueprintPure | Return: FName | Returns the reason name from the last rejected TryJump call. |
| USlideSprintJumpComponent | IsWithinCoyoteTime | BlueprintPure | Return: bool | Returns whether a coyote-time ground jump is still allowed while falling. |
| USlideSprintJumpComponent | HasBufferedJump | BlueprintPure | Return: bool | Returns whether a jump input is buffered and still within JumpBufferTime. |
| USlideSprintJumpComponent | IsOnCooldown | BlueprintPure | Return: bool | Returns whether slide cooldown is still active. |
| USlideSprintJumpComponent | HasHeadroomToStand | BlueprintPure | Return: bool | Returns whether overhead clearance allows standing from crouch. |
| USlideSprintJumpComponent | IsCrouchedBlockedByOverhead | BlueprintPure | Return: bool | Returns whether overhead clearance blocks uncrouching after a slide. |
| USlideSprintJumpComponent | BindCameraFX | BlueprintCallable | In: USlideSprintJumpCameraFXComponent* InCameraFX | Assigns the optional camera FX component that receives sprint, slide, and jump layers. |

## 5. Complete Event Delegates & Callbacks

| Owner | Delegate | Signature / Parameters | Description |
| --- | --- | --- | --- |
| USlideSprintJumpCameraFXComponent | OnCameraFXLayerChanged | FName, LayerId, FSlideSprintJumpCameraFXOffset, TargetOffset | Broadcast when a layer target changes. |
| USlideSprintJumpCameraFXComponent | OnCameraFXReset | void | Broadcast when ResetCameraFX zeroes all layers. |
| USlideSprintJumpComponent | OnSprintStarted | void | Broadcast when sprinting starts. |
| USlideSprintJumpComponent | OnSprintStopped | void | Broadcast when sprinting stops and the exit speed blend begins. |
| USlideSprintJumpComponent | OnSprintRejected | FName, Reason | Broadcast when TryEnterSprint is rejected, providing Reason. |
| USlideSprintJumpComponent | OnStaminaChanged | float, CurrentStamina, float, MaxStamina | Broadcast whenever stamina changes while bUseStamina is active or modified via setters. |
| USlideSprintJumpComponent | OnSlideStarted | void | Broadcast when a slide begins. |
| USlideSprintJumpComponent | OnSlideStopped | void | Broadcast when a slide ends. |
| USlideSprintJumpComponent | OnSlideRejected | FName, Reason | Broadcast when TryEnterSlide fails, providing Reason. |
| USlideSprintJumpComponent | OnCooldownChanged | bool, bIsOnCooldown, float, Remaining, float, Total | Broadcast when slide cooldown starts or expires. |
| USlideSprintJumpComponent | OnSlideSpeedChanged | float, CurrentSpeed | Broadcast during StepSlide as horizontal slide speed changes (for audio, VFX, or HUD). |
| USlideSprintJumpComponent | OnOverheadClearanceChanged | bool, bBlockedByOverhead | Broadcast when post-slide crouch enters or clears an overhead ceiling block. |
| USlideSprintJumpComponent | OnJumpPerformed | EJumpVariant, Variant | Broadcast after any jump variant executes. |
| USlideSprintJumpComponent | OnJumpRejected | FName, Reason | Broadcast when TryJump fails, providing Reason. |
| USlideSprintJumpComponent | OnAirJumpCountChanged | int32, Used, int32, Max | Broadcast whenever AirJumpsUsed or MaxAirJumps changes. |
| USlideSprintJumpComponent | OnDoubleJumpCooldownChanged | bool, bIsOnCooldown, float, Remaining, float, Total | Broadcast when mid-air jump cooldown starts or expires. |
| USlideSprintJumpComponent | OnInputBindingTimedOut | void | Broadcast once when the 2-second Enhanced Input binding retry window expires without a locally possessed EnhancedInputComponent. |

## Blueprint & C++ Interfaces

| Interface | Header | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- | --- |
| ISlideSprintJumpCharacterContract | SlideSprintJumpContract.h | GetMoveInput2D | BlueprintCallable, BlueprintNativeEvent | Return: FVector2D | Returns horizontal movement input (X = right, Y = forward). |
| ISlideSprintJumpListener | SlideSprintJumpContract.h | OnSprintStarted | BlueprintCallable, BlueprintNativeEvent | None | Called when sprint begins. |
| ISlideSprintJumpListener | SlideSprintJumpContract.h | OnSprintStopped | BlueprintCallable, BlueprintNativeEvent | None | Called when sprint ends. |
| ISlideSprintJumpListener | SlideSprintJumpContract.h | OnSlideStarted | BlueprintCallable, BlueprintNativeEvent | None | Called when slide begins. |
| ISlideSprintJumpListener | SlideSprintJumpContract.h | OnSlideStopped | BlueprintCallable, BlueprintNativeEvent | None | Called when slide ends. |
| ISlideSprintJumpListener | SlideSprintJumpContract.h | OnJumpPerformed | BlueprintCallable, BlueprintNativeEvent | In: EJumpVariant Variant | Called after a jump with the resolved variant. |

## Structs

| Struct | Header | Description |
| --- | --- | --- |
| FSlideSprintJumpCameraFXOffset | SlideSprintJumpCameraFXComponent.h | Additive camera offset (FOV degrees, camera-local cm location/rotation, spring-arm pull cm). |

## Enums

| Enum | Values | Description |
| --- | --- | --- |
| EJumpVariant | Ground, Sprint, Slide, Double | Resolved jump variant selected by USlideSprintJumpComponent::TryJump based on movement state. |
