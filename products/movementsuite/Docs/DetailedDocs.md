# Movement Suite (v1.6.0) - Detailed API Reference

By **Twikia Studios** · UE 5.5 - 5.8 · Development & Target: Windows · Single-Player Only (Not Network Replicated)

## Dependencies & Module Setup

- **Required Engine Plugin:** `EnhancedInput` (declared enabled in `MovementSuite.uplugin`; no Niagara or third-party dependencies required).
- **Runtime Module:** `MovementSuiteRuntime` (`PublicDependencyModuleNames.Add("MovementSuiteRuntime");`)
- **Runtime Module:** `MovementSuiteRuntime` (`Core`, `CoreUObject`, `Engine`, `InputCore`, `EnhancedInput`, `UMG`, `Slate`, `SlateCore`).

## Nice to Knows

- **2-Second Input Binding & RefreshInputBindings** (`UMovementSuiteComponent`): `UMovementSuiteComponent` retries Enhanced Input binding for up to 2 seconds after `BeginPlay` when a pawn is not yet locally possessed. For late possession or runtime module changes, call `RefreshInputBindings()`.
- **Template IA_Jump Conflict** (`UMovementSuiteComponent`): Stock UE templates (`BP_FirstPersonCharacter` / `BP_ThirdPersonCharacter`) bind `IA_Jump` directly to `Jump`. Disconnect those template nodes so `UMovementSuiteComponent` owns context-aware Ground, Slide, Wall, and Air jumps.
- **Custom Movement Module Registration** (`UMovementSuiteComponent`): You can plug your own `UActorComponent` into the suite priority state machine via `RegisterCustomMovementComponent()` and toggle modules at runtime with `SetMovementModuleEnabled()`.
- **Additive Layered Camera Stack** (`UMovementCameraFXComponent`): Camera FX never overwrite your camera component directly. Use `PushCameraState` / `PopCameraState` and `FMovementCameraFXLayerSettings` to stack multiple 6-DOF offsets at independent blend speeds.

## 1. Architecture & Feature Breakdown

### Modular & All-In-One Architecture

MovementSuite is built on a shared UMovementBaseComponent foundation with independent state components (Sprint, Slide, WallRun, Grapple, Dive, FastFlying) and ability components (Dashes, Jump, Jetpack). You can attach individual components for a lightweight setup or drop in UMovementSuiteComponent to orchestrate the full traversal suite together.

UMovementComboManagerComponent tracks chained traversal moves with decay timers and multiplier hooks, while UMovementTimeSlowComponent and UMovementTimeDilationSubsystem coordinate bullet-time transitions cleanly without fighting external time-dilation writers.

### Camera FX, Input & Contracts

UMovementCameraFXComponent and UMovementCameraModifier drive per-state FOV shifts, camera roll, and offset transitions across wall running, sliding, sprinting, grappling, diving, and dashing.

Every component supports both direct Enhanced Input asset assignment in Details and manual Blueprint/C++ triggers, plus IMovementCharacterContract and IMovementListener interfaces for custom rigs.

## 2. Classes, Components & Subsystems

| Class | Inherits From | Header | Description |
| --- | --- | --- | --- |
| UMovementAbilityAirDashComponent | public UMovementBaseComponent | MovementAbilityDashesComponent.h | Directional air dash with short hop, air-dash charge limits, invulnerability window, and post-dash XY dampening. |
| UMovementAbilityBackDashComponent | public UMovementBaseComponent | MovementAbilityDashesComponent.h | View-aligned backward evasive dash with velocity dampening, optional air pitch, and timed active window. |
| UMovementAbilityForwardDashComponent | public UMovementBaseComponent | MovementAbilityDashesComponent.h | View-aligned forward dash that imparts physics/character knockback and optional damage in a forward cone. |
| UMovementAbilityJetpackComponent | public UMovementBaseComponent | MovementAbilityJetpackComponent.h | Fuel-based vertical jetpack thruster with falling recovery boost and automatic refill. |
| UMovementAbilityJumpComponent | public UMovementBaseComponent | MovementAbilityJumpComponent.h | Context-aware jump ability supporting normal, sprint (2.5x), slide (1.7x + boost), wall jump, coyote time, jump buffering, and double jump. |
| UMovementBaseComponent | public UActorComponent, public IMovementModuleInterface | MovementBaseComponent.h | Base movement component implementing IMovementModuleInterface. Supports both C++ subclassing and Blueprint inheritance (BlueprintNativeEvent overrides), automatic Enhanced Input binding, cooldown timers, camera FX, combo notifications, and suite coordination. |
| UMovementCameraModifier | public UCameraModifier | MovementCameraFXComponent.h | Player-camera modifier that applies summed additive offsets from UMovementCameraFXComponent. |
| UMovementCameraFXComponent | public UActorComponent | MovementCameraFXComponent.h | Stack-driven additive camera FOV, roll/offset smoothing, spring-arm length, and HUD slosh component. |
| UMovementComboManagerComponent | public UActorComponent | MovementComboManagerComponent.h | Tracks unique recent movement states (history length 5) with state-dependent decay rates. |
| AMovementGrappleSplineActor | public AActor | MovementGrappleSplineActor.h | Grapple visual actor matching Dying for Parts BP_GrappleSpline (chain spline mesh + hook static mesh with sag, velocity stiffness, and hook look-at rotation). |
| UMovementStateDiveComponent | public UMovementBaseComponent | MovementStateDiveComponent.h | Mid-air diving state accelerating downward along Z using framerate-corrected velocity change impulses. |
| UMovementStateFastFlyingComponent | public UMovementBaseComponent | MovementStateFastFlyingComponent.h | High-speed camera-steered flying state with time dilation slowdown and momentum exit dampening. |
| UMovementStateGrappleComponent | public UMovementBaseComponent | MovementStateGrappleComponent.h | Grapple hook state component supporting line-trace anchoring, radial pull/swing impulses, max duration, and visual spline feedback. |
| UMovementStateSlideComponent | public UMovementBaseComponent | MovementStateSlideComponent.h | Sliding state component managing low-friction boost, steering, slope impulses, overhead clearance, and crouch state. |
| UMovementStateSprintComponent | public UMovementBaseComponent | MovementStateSprintComponent.h | Sprinting state component elevating MaxWalkSpeed, optionally draining stamina, and smoothly blending back on exit. |
| UMovementStateWallRunComponent | public UMovementBaseComponent | MovementStateWallRunComponent.h | Wall-running state component supporting 120cm sphere sweep wall detection, plane velocity projection, and corner detection. |
| UMovementSuiteComponent | public UActorComponent | MovementSuiteComponent.h | Drop-in orchestrator component that provisions and coordinates all MovementSuite modules on any ACharacter, automatically binds Enhanced Input actions from Details/MovementSettings, routes shared inputs by priority (exact DyingForParts parity), broadcasts rich enum-based callbacks, and hosts unlimited extensible custom modules. |
| UMovementTimeDilationSubsystem | public UWorldSubsystem | MovementTimeDilationSubsystem.h | World-scoped ownership of overlapping MovementSuite time effects. |
| UMovementTimeSlowComponent | public UMovementBaseComponent | MovementTimeSlowComponent.h | Bullet-time global time dilation component with DFP PlayerTimeBoost, Hold/Toggle support, and resource regen. |

## 3. Complete Details Panel Configuration & Properties

| Owner | Property | Type | Category | Default | Description |
| --- | --- | --- | --- | --- | --- |
| UMovementAbilityAirDashComponent | DashDistance | float | Movement\|AirDash | 1500.0f | Horizontal launch speed in cm/s applied on air dash. |
| UMovementAbilityAirDashComponent | AirDashUpwardImpulse | float | Movement\|AirDash | 200.0f | Upward impulse speed in cm/s added to positive vertical velocity when air dashing while airborne. |
| UMovementAbilityAirDashComponent | GroundLiftVelocity | float | Movement\|AirDash | 150.0f | Small upward lift velocity in cm/s added when triggering air dash on the ground (bAllowOnGround = true). |
| UMovementAbilityAirDashComponent | DashDuration | float | Movement\|AirDash | 0.15f | Duration in seconds before post-dash XY velocity dampening completes the dash. |
| UMovementAbilityAirDashComponent | EndingDampen | float | Movement\|AirDash | 0.9f | Multiplier applied to XY velocity when DashDuration finishes. |
| UMovementAbilityAirDashComponent | bOverrideVelocity | bool | Movement\|AirDash\|Rules | true | When true, overrides existing XY velocity rather than adding to it on launch. |
| UMovementAbilityAirDashComponent | bAllowOnGround | bool | Movement\|AirDash\|Rules | true | When true, allows triggering the dash while grounded (using GroundLiftVelocity). |
| UMovementAbilityAirDashComponent | bLimitAirDashes | bool | Movement\|AirDash\|Rules | true | When true, limits mid-air dashes between landings to MaxAirDashes. |
| UMovementAbilityAirDashComponent | MaxAirDashes | int32 | Movement\|AirDash\|Rules | 3 | Maximum airborne dashes permitted before landing resets the counter. |
| UMovementAbilityAirDashComponent | bBlockWhileDashing | bool | Movement\|AirDash\|Rules | true | When true, prevents re-entering while the dash duration window is active. |
| UMovementAbilityAirDashComponent | bInvulnerableDuringDash | bool | Movement\|AirDash\|Rules | false | When true, IsInvulnerable returns true while this dash is active. |
| UMovementAbilityAirDashComponent | ZeroInputFallbackDirection | FVector | Movement\|AirDash\|Rules | FVector(1.0f, 0.0f, 0.0f) | Fallback direction in world XY when neither movement input nor control/actor yaw resolves a non-zero heading. |
| UMovementAbilityBackDashComponent | DashStrength | float | Movement\|BackDash | 1000.0f | Backward dash launch speed in cm/s. |
| UMovementAbilityBackDashComponent | DampStrength | float | Movement\|BackDash | 0.9f | Velocity multiplier preserving existing momentum before adding the backward launch. |
| UMovementAbilityBackDashComponent | GroundLiftVelocity | float | Movement\|BackDash | 150.0f | Upward lift in cm/s added to damped vertical velocity when dashing from the ground. |
| UMovementAbilityBackDashComponent | bUseViewPitchInAir | bool | Movement\|BackDash\|Rules | true | When true, dashing in mid-air follows full 3D view pitch rather than horizontal XY only. |
| UMovementAbilityBackDashComponent | DashDuration | float | Movement\|BackDash | 0.15f | Active dash window duration in seconds for camera FX and invulnerability. |
| UMovementAbilityBackDashComponent | bInvulnerableDuringDash | bool | Movement\|BackDash\|Rules | false | When true, IsInvulnerable returns true while this dash is active. |
| UMovementAbilityForwardDashComponent | DashStrength | float | Movement\|ForwardDash | 2200.0f | Forward dash launch speed in cm/s. |
| UMovementAbilityForwardDashComponent | DampStrength | float | Movement\|ForwardDash | 0.619995f | Velocity multiplier preserving existing momentum before adding the forward launch. |
| UMovementAbilityForwardDashComponent | GroundLiftVelocity | float | Movement\|ForwardDash | 150.0f | Upward lift in cm/s added to damped vertical velocity when dashing from the ground. |
| UMovementAbilityForwardDashComponent | bUseViewPitchInAir | bool | Movement\|ForwardDash\|Rules | true | When true, dashing in mid-air follows full 3D view pitch rather than horizontal XY only. |
| UMovementAbilityForwardDashComponent | DashDuration | float | Movement\|ForwardDash | 0.12f | Active dash window duration in seconds for camera FX and invulnerability. |
| UMovementAbilityForwardDashComponent | bInvulnerableDuringDash | bool | Movement\|ForwardDash\|Rules | false | When true, IsInvulnerable returns true while this dash is active. |
| UMovementAbilityForwardDashComponent | bEnableKnockback | bool | Movement\|ForwardDash\|Knockback | true | Enables forward-cone knockback on Pawns and simulating PhysicsBody primitives. |
| UMovementAbilityForwardDashComponent | ConeRadius | float | Movement\|ForwardDash\|Knockback | 250.0f | Overlap sphere radius in cm centered forward by ConeReach * 0.5. |
| UMovementAbilityForwardDashComponent | ConeReach | float | Movement\|ForwardDash\|Knockback | 350.0f | Forward overlap center distance scalar (center = Origin + Dir * ConeReach * 0.5). |
| UMovementAbilityForwardDashComponent | KnockbackStrength | float | Movement\|ForwardDash\|Knockback | 1200.0f | Impulse / launch strength in cm/s imparted to knocked-back targets. |
| UMovementAbilityForwardDashComponent | bKnockbackPawnsOnly | bool | Movement\|ForwardDash\|Knockback | false | When true, knocks back Pawns only and skips simulating physics props. |
| UMovementAbilityForwardDashComponent | KnockbackIgnoreTag | FName | Movement\|ForwardDash\|Knockback | NAME_None | Optional actor tag excluded from forward-dash knockback and damage. |
| UMovementAbilityForwardDashComponent | KnockbackIgnoreClasses | TArray<TSubclassOf<AActor>> | Movement\|ForwardDash\|Knockback | - | Optional actor classes excluded from forward-dash knockback and damage. |
| UMovementAbilityForwardDashComponent | bApplyDamage | bool | Movement\|ForwardDash\|Knockback | false | When true, applies KnockbackDamage via UGameplayStatics::ApplyPointDamage to each hit target. |
| UMovementAbilityForwardDashComponent | KnockbackDamage | float | Movement\|ForwardDash\|Knockback | 25.0f | Point damage amount applied to knocked-back actors when bApplyDamage is enabled. |
| UMovementAbilityJetpackComponent | Strength | float | Movement\|Jetpack | 120.0f | Configures strength under Movement\|Jetpack. |
| UMovementAbilityJetpackComponent | MaxFuel | float | Movement\|Jetpack | 0.8f | Configures max fuel under Movement\|Jetpack. |
| UMovementAbilityJetpackComponent | FuelRefillRate | float | Movement\|Jetpack | 0.2f | Configures fuel refill rate under Movement\|Jetpack. |
| UMovementAbilityJetpackComponent | SuperStrength | float | Movement\|Jetpack | -0.8f | Configures super strength under Movement\|Jetpack. |
| UMovementAbilityJetpackComponent | MinFuelForStart | float | Movement\|Jetpack | 0.15f | Configures min fuel for start under Movement\|Jetpack. |
| UMovementAbilityJumpComponent | bSprintBoostsJump | bool | Movement\|Jump | true | When true, jumping while sprinting multiplies JumpHeight by SprintJumpMultiplier. |
| UMovementAbilityJumpComponent | bSlideBoostsJump | bool | Movement\|Jump | true | When true, jumping while sliding triggers a horizontal boost and SlideJumpMultiplier launch. |
| UMovementAbilityJumpComponent | JumpHeight | float | Movement\|Jump | 350.0f | Base vertical jump impulse speed in cm/s. |
| UMovementAbilityJumpComponent | SprintJumpMultiplier | float | Movement\|Jump | 2.5f | Multiplier applied to JumpHeight when jumping from a sprint. |
| UMovementAbilityJumpComponent | SlideJumpMultiplier | float | Movement\|Jump | 1.7f | Multiplier applied to JumpHeight when jumping out of a slide. |
| UMovementAbilityJumpComponent | SlideHorizontalBoost | float | Movement\|Jump | 500.0f | Forward horizontal boost speed in cm/s applied when jumping out of a slide. |
| UMovementAbilityJumpComponent | CoyoteTime | float | Movement\|Jump\|Assist | 0.1f | Seconds after walking off a ledge during which a grounded jump is still permitted (0 disables). |
| UMovementAbilityJumpComponent | JumpBufferTime | float | Movement\|Jump\|Assist | 0.2f | Seconds before landing that an airborne jump press is buffered to fire automatically on touchdown (0 disables). |
| UMovementAbilityJumpComponent | bEnableDoubleJump | bool | Movement\|Jump\|DoubleJump | true | Enables mid-air jumping when falling without a nearby wall. |
| UMovementAbilityJumpComponent | MaxAirJumps | int32 | Movement\|Jump\|DoubleJump | 1 | Maximum mid-air jumps per jump cycle (0 disables air jumps, -1 allows unlimited air jumps). |
| UMovementAbilityJumpComponent | DoubleJumpZVelocity | float | Movement\|Jump\|DoubleJump | 850.0f | Upward launch velocity in cm/s applied on a double jump. |
| UMovementAbilityJumpComponent | DoubleJumpEndZDampen | float | Movement\|Jump\|DoubleJump | 0.4f | Z-velocity multiplier applied DoubleJumpDampDelay seconds after a double jump (1.0 disables dampening). |
| UMovementAbilityJumpComponent | DoubleJumpDampDelay | float | Movement\|Jump\|DoubleJump | 0.1f | Delay in seconds before applying DoubleJumpEndZDampen after a double jump. |
| UMovementAbilityJumpComponent | DoubleJumpCooldown | float | Movement\|Jump\|DoubleJump | 0.0f | Optional cooldown between mid-air jumps in seconds (0 disables per-jump cooldown). |
| UMovementAbilityJumpComponent | WallJumpHeight | float | Movement\|Jump\|WallJump | 600.0f | Wall jump reference height scaling numerator relative to BaseJumpHeightRef. |
| UMovementAbilityJumpComponent | WallPushOffForce | float | Movement\|Jump\|WallJump | 700.0f | Push-off velocity away from the wall surface in cm/s. |
| UMovementAbilityJumpComponent | WallUpForce | float | Movement\|Jump\|WallJump | 600.0f | Upward velocity impulse in cm/s applied on wall jump. |
| UMovementAbilityJumpComponent | BaseJumpHeightRef | float | Movement\|Jump\|WallJump | 600.0f | Reference height divisor used when scaling WallPushOffForce and WallUpForce. |
| UMovementAbilityJumpComponent | ForwardMaintainFactor | float | Movement\|Jump\|WallJump | 650.0f | Horizontal input launch magnitude preserved along steered movement direction during a wall jump. |
| UMovementAbilityJumpComponent | InwardInputPushScale | float | Movement\|Jump\|WallJump | 0.5f | Multiplier on move input pointing into the wall during a wall jump (0 prevents fighting kick-off). |
| UMovementAbilityJumpComponent | OutwardInputPushScale | float | Movement\|Jump\|WallJump | 1.0f | Multiplier on move input pointing away from the wall during a wall jump. |
| UMovementAbilityJumpComponent | bStripInwardVelocityOnWallJump | bool | Movement\|Jump\|WallJump | true | When true, strips existing inward velocity toward the wall before applying the wall-jump launch. |
| UMovementAbilityJumpComponent | bClearOpposingVelocityOnWallJump | bool | Movement\|Jump\|WallJump | true | When true, clears planar tangent velocity opposing current directional input on wall jump. |
| UMovementAbilityJumpComponent | WallJumpCooldown | float | Movement\|Jump\|WallJump | 0.5f | Cooldown in seconds between consecutive wall jumps. |
| UMovementAbilityJumpComponent | JumpCameraProfile | FMovementCameraProfile | Movement\|Jump\|Camera | - | Camera profile applied briefly on ground, sprint, and slide jumps. |
| UMovementAbilityJumpComponent | JumpCameraFXDuration | float | Movement\|Jump\|Camera | 0.25f | Duration in seconds before the ground/sprint/slide jump camera FX layer clears. |
| UMovementAbilityJumpComponent | DoubleJumpCameraProfile | FMovementCameraProfile | Movement\|Jump\|Camera | - | Camera profile applied briefly on double jump. |
| UMovementAbilityJumpComponent | DoubleJumpCameraFXDuration | float | Movement\|Jump\|Camera | 0.12f | Duration in seconds before the double-jump camera FX layer clears. |
| UMovementBaseComponent | bEnabled | bool | Movement\|State | true | Enables or gates enabled behavior. |
| UMovementBaseComponent | StateTag | EMovementState | Movement\|State | EMovementState::None | Configures state tag under Movement\|State. |
| UMovementBaseComponent | CustomMovementId | FName | Movement\|State | NAME_None | Configures custom movement id under Movement\|State. |
| UMovementBaseComponent | bExclusiveState | bool | Movement\|State | true | When true, entering this movement exits any other active exclusive movement state. |
| UMovementBaseComponent | CooldownDuration | float | Movement\|Cooldown | 0.0f | Configures cooldown duration (seconds) under Movement\|Cooldown. |
| UMovementBaseComponent | CameraProfile | FMovementCameraProfile | Movement\|CameraFX | - | Configures camera profile under Movement\|CameraFX. |
| UMovementBaseComponent | bApplyCameraProfile | bool | Movement\|CameraFX | false | Enables or gates apply camera profile behavior. |
| UMovementBaseComponent | bCountsForCombo | bool | Movement\|Combo | true | Enables or gates counts for combo behavior. |
| UMovementBaseComponent | ComboDecayRate | float | Movement\|Combo | 0.15f | Configures combo decay rate under Movement\|Combo. |
| UMovementBaseComponent | InputAction | TObjectPtr<UInputAction> | Movement\|Input | nullptr | Optional Enhanced Input action that drives this module (bound by Suite or standalone). |
| UMovementBaseComponent | InputMappingContext | TObjectPtr<UInputMappingContext> | Movement\|Input | nullptr | Optional Enhanced Input mapping context automatically added while InputAction is set. |
| UMovementBaseComponent | InputMappingPriority | int32 | Movement\|Input | 1 | Priority used when auto-registering InputMappingContext. |
| UMovementBaseComponent | InputBindingRetrySeconds | float | Movement\|Input | 2.0f | Seconds to retry Enhanced Input binding when pawn input is not ready at BeginPlay (0 disables waiting). |
| FMovementCameraFXOffset | FOVDegrees | float | CameraFX | 0.0f | Additive field of view in degrees on top of the camera's current FOV. |
| FMovementCameraFXOffset | LocationOffset | FVector | CameraFX | FVector::ZeroVector | Camera-local location offset in cm (X forward, Y right, Z up). |
| FMovementCameraFXOffset | RotationOffset | FRotator | CameraFX | FRotator::ZeroRotator | Camera-local rotation offset in degrees (Roll tilts about view forward). |
| FMovementCameraFXOffset | SpringArmLengthOffset | float | CameraFX | 0.0f | Positive spring-arm length offset in cm (pulls the camera back along view forward). |
| FMovementCameraFXLayerSettings | Offset | FMovementCameraFXOffset | CameraFX | - | Additive offset this layer blends toward. |
| FMovementCameraFXLayerSettings | BlendSpeed | float | CameraFX | 8.0f | Interpolation speed used when blending this layer's current offset toward Offset. |
| UMovementCameraFXComponent | TargetSpringArm | FComponentReference | CameraFX\|Targets | - | Optional spring arm component picker; auto-discovers the owner's first USpringArmComponent when left unset. |
| UMovementCameraFXComponent | TargetCamera | FComponentReference | CameraFX\|Targets | - | Optional camera component picker; auto-discovers the owner's first UCameraComponent when left unset. |
| UMovementCameraFXComponent | bEnabled | bool | CameraFX | true | Enables or gates enabled behavior. |
| UMovementCameraFXComponent | BaseFOV | float | CameraFX | 90.0f | Reference FOV in degrees that movement profiles were authored against; profile FOV deltas add on top of the live camera FOV. |
| UMovementCameraFXComponent | MinSmoothSpeed | float | CameraFX | 4.0f | Configures min smooth speed (cm/s) under CameraFX. |
| UMovementCameraFXComponent | SloshInterpSpeed | float | CameraFX | 4.0f | Configures slosh interp speed (cm/s) under CameraFX. |
| UMovementCameraFXComponent | MaxWallTiltDegrees | float | CameraFX | 15.0f | Configures max wall tilt degrees (degrees) under CameraFX. |
| UMovementCameraFXComponent | MaxGrappleTiltDegrees | float | CameraFX | 12.0f | Configures max grapple tilt degrees (degrees) under CameraFX. |
| UMovementComboManagerComponent | bEnabled | bool | Combo | true | Enables or gates enabled behavior. |
| UMovementComboManagerComponent | InitialComboTime | float | Combo | 2.0f | Configures initial combo time (seconds) under Combo. |
| UMovementComboManagerComponent | MaxComboTime | float | Combo | 4.1f | Configures max combo time (seconds) under Combo. |
| UMovementComboManagerComponent | ComboSteepness | float | Combo | 0.03f | Configures combo steepness under Combo. |
| UMovementComboManagerComponent | BaseComboScale | float | Combo | 0.6f | Configures base combo scale (normalized/multiplier) under Combo. |
| UMovementComboManagerComponent | MaxHistoryLength | int32 | Combo | 5 | Configures max history length (cm) under Combo. |
| AMovementGrappleSplineActor | Sphere | TObjectPtr<USphereComponent> | Grapple\|Spline | - | Configures sphere under Grapple\|Spline. |
| AMovementGrappleSplineActor | SplineMesh | TObjectPtr<USplineMeshComponent> | Grapple\|Spline | - | Configures spline mesh under Grapple\|Spline. |
| AMovementGrappleSplineActor | HookMesh | TObjectPtr<UStaticMeshComponent> | Grapple\|Spline | - | Configures hook mesh under Grapple\|Spline. |
| AMovementGrappleSplineActor | SplineComponent | TObjectPtr<USplineComponent> | Grapple\|Spline | - | Configures spline component under Grapple\|Spline. |
| AMovementGrappleSplineActor | Heaviness | float | Grapple\|Tuning | 150.0f | Sag heaviness multiplier matching DFP BP_GrappleSpline. |
| AMovementGrappleSplineActor | VelocityStiffness | float | Grapple\|Tuning | -0.0006f | Player velocity sag stiffness factor. |
| AMovementGrappleSplineActor | Sway | float | Grapple\|Tuning | 0.0f | Optional harmonic sway amplitude. |
| AMovementGrappleSplineActor | SwaySpeed | float | Grapple\|Tuning | 0.0f | Optional harmonic sway speed. |
| AMovementGrappleSplineActor | Thickness | FVector2D | Grapple\|Tuning | FVector2D(0.075, 0.075) | Cross-sectional scale of the chain spline mesh. |
| AMovementGrappleSplineActor | Gravity | FVector | Grapple\|Tuning | FVector(0.0, 0.0, -2.0) | Gravity vector used for cable sag calculation. |
| UMovementStateDiveComponent | FallAcceleration | float | Movement\|Dive | -400.0f | Configures fall acceleration (normalized/multiplier) under Movement\|Dive. |
| UMovementStateFastFlyingComponent | FlySpeed | float | Movement\|FastFly | 20000.0f | Configures fly speed (cm/s) under Movement\|FastFly. |
| UMovementStateFastFlyingComponent | TurnSpeed | float | Movement\|FastFly | 5.0f | Configures turn speed (cm/s) under Movement\|FastFly. |
| UMovementStateFastFlyingComponent | MaxFlyTime | float | Movement\|FastFly | 1.2f | Configures max fly time (seconds) under Movement\|FastFly. |
| UMovementStateFastFlyingComponent | ExitDampener | float | Movement\|FastFly | 0.4f | Configures exit dampener under Movement\|FastFly. |
| UMovementStateFastFlyingComponent | EntryTimeDilation | float | Movement\|FastFly | 0.5f | Configures entry time dilation (seconds) under Movement\|FastFly. |
| UMovementStateGrappleComponent | bGrappleAllowed | bool | Movement\|Grapple\|Setup | true | Gates whether grappling is allowed to enter at runtime. |
| UMovementStateGrappleComponent | GrappleLength | float | Movement\|Grapple | 7000.0f | Maximum line trace distance in cm when aiming a grapple hook. |
| UMovementStateGrappleComponent | GrappleStrengthMultiplier | float | Movement\|Grapple | 1.0f | Master strength multiplier scaling both PullStrength and SwingingStrength. |
| UMovementStateGrappleComponent | SwingingStrength | float | Movement\|Grapple | 15.0f | Tangential air-swinging force multiplier driven by directional movement input. |
| UMovementStateGrappleComponent | PullStrength | float | Movement\|Grapple | 8.0f | Radial pull force multiplier toward the grapple anchor point. |
| UMovementStateGrappleComponent | StopDistance | float | Movement\|Grapple | 250.0f | Proximity radius in cm at which the active grapple automatically releases. |
| UMovementStateGrappleComponent | GrappleDuration | float | Movement\|Grapple | 2.0f | Maximum grapple hold duration in seconds before auto-detach (0 disables max-duration release). |
| UMovementStateGrappleComponent | TraceChannel | TEnumAsByte<ECollisionChannel> | Movement\|Grapple\|Detection | ECC_Visibility | Collision trace channel used to find grapple anchor surfaces. |
| UMovementStateGrappleComponent | SplineRelativeOffset | FVector | Movement\|Grapple\|Visuals | FVector(-60.0f, -22.0f, 10.0f) | Relative offset of the grapple spline origin when auto-spawned on the character. |
| UMovementStateSlideComponent | InitialBoost | float | Movement\|Slide | 825.0f | Horizontal impulse speed added on slide entry (cm/s). |
| UMovementStateSlideComponent | MinSlideSpeed | float | Movement\|Slide | 637.5f | Speed threshold (cm/s) below which sliding exits automatically. |
| UMovementStateSlideComponent | TurnSpeed | float | Movement\|Slide | 1.5f | Steering turn rate toward movement input while sliding. |
| UMovementStateSlideComponent | DecelerationTick | float | Movement\|Slide | 0.12f | Per-second exponential deceleration factor applied during slide ticks. |
| UMovementStateSlideComponent | DownhillImpulse | float | Movement\|Slide | 30.0f | Impulse added along downhill slopes scaled by DeltaTime * 60. |
| UMovementStateSlideComponent | UphillImpulse | float | Movement\|Slide | -20.0f | Impulse added along uphill slopes scaled by DeltaTime * 60 (normally negative). |
| UMovementStateSlideComponent | bAutoRepeatWhileHeld | bool | Movement\|Slide\|Rules | true | When true, holding slide input automatically starts another slide as soon as cooldown expires. |
| UMovementStateSlideComponent | bAutoEnableCrouch | bool | Movement\|Slide\|Rules | true | When true, enables NavAgentProps.bCanCrouch on CharacterMovement if not already enabled in defaults. |
| UMovementStateSlideComponent | bCheckOverheadBeforeStanding | bool | Movement\|Slide\|Rules | true | When true, checks capsule headroom before uncrouching after slide exit and stays crouched under low ceilings. |
| UMovementStateSlideComponent | bSlideRequireMoveInput | bool | Movement\|Slide\|Rules | false | When true, sliding requires non-zero movement input at entry. |
| UMovementStateSlideComponent | MinEntrySpeed | float | Movement\|Slide\|Rules | 0.0f | Minimum planar speed required before entering slide (0 allows sliding from standstill). |
| UMovementStateSlideComponent | MaxSlideDuration | float | Movement\|Slide\|Rules | 0.0f | Maximum duration of a single slide in seconds (0 disables the hard duration cap). |
| UMovementStateSlideComponent | bAutoSlideOnSlope | bool | Movement\|Slide\|Slope | false | When true, standing on slopes steeper than AutoSlideSlopeAngleDegrees automatically triggers a slide. |
| UMovementStateSlideComponent | AutoSlideSlopeAngleDegrees | float | Movement\|Slide\|Slope | 35.0f | Floor slope angle in degrees above which auto-sliding triggers when bAutoSlideOnSlope is enabled. |
| UMovementStateSlideComponent | SlideSteerRollDegrees | float | Movement\|Slide\|Camera | 0.0f | Camera roll angle in degrees applied when steering left or right while sliding. |
| UMovementStateSprintComponent | WalkSpeed | float | Movement\|Sprint | 600.0f | Walk speed in cm/s written to MaxWalkSpeed when idle (0 captures the character's existing MaxWalkSpeed). |
| UMovementStateSprintComponent | SprintSpeed | float | Movement\|Sprint | 2400.0f | Sprint max walk speed in cm/s. |
| UMovementStateSprintComponent | EnterInterpSpeed | float | Movement\|Sprint | 100.0f | Enter sprint blend speed toward SprintSpeed (1/s). |
| UMovementStateSprintComponent | ExitInterpSpeed | float | Movement\|Sprint | 20.0f | Exit interp speed back toward WalkSpeed (1/s). |
| UMovementStateSprintComponent | ExitSnapTolerance | float | Movement\|Sprint | 25.0f | Snap tolerance in cm/s when enter or exit speed blends complete. |
| UMovementStateSprintComponent | bToggleSprint | bool | Movement\|Sprint | false | When true, pressing the sprint input toggles sprinting on/off instead of requiring hold. |
| UMovementStateSprintComponent | bSprintRequireMoveInput | bool | Movement\|Sprint\|Input | false | When true, sprinting requires non-zero directional move input and stops when input ceases. |
| UMovementStateSprintComponent | bRequireForwardInput | bool | Movement\|Sprint\|Input | false | When true, sprinting requires forward input exceeding ForwardInputThreshold. |
| UMovementStateSprintComponent | ForwardInputThreshold | float | Movement\|Sprint\|Input | 0.1f | Minimum forward move axis value required when bRequireForwardInput is true. |
| UMovementStateSprintComponent | bUseStamina | bool | Movement\|Sprint\|Stamina | false | When true, sprinting drains CurrentStamina and regenerates after StaminaRegenDelay. |
| UMovementStateSprintComponent | MaxStamina | float | Movement\|Sprint\|Stamina | 100.0f | Maximum stamina pool capacity when bUseStamina is enabled. |
| UMovementStateSprintComponent | StaminaDrainRate | float | Movement\|Sprint\|Stamina | 25.0f | Stamina drained per second while sprinting. |
| UMovementStateSprintComponent | StaminaRegenRate | float | Movement\|Sprint\|Stamina | 20.0f | Stamina regenerated per second after StaminaRegenDelay elapses. |
| UMovementStateSprintComponent | StaminaRegenDelay | float | Movement\|Sprint\|Stamina | 0.75f | Seconds after stopping sprint before stamina regeneration resumes. |
| UMovementStateSprintComponent | MinStaminaToStart | float | Movement\|Sprint\|Stamina | 10.0f | Minimum stamina required to begin sprinting when bUseStamina is enabled. |
| UMovementStateSprintComponent | bScaleCameraFXBySpeed | bool | Movement\|Sprint\|Camera | true | When true, sprint camera FX scales proportionally with speed between WalkSpeed and SprintSpeed. |
| UMovementStateWallRunComponent | bAutoDetectWalls | bool | Movement\|WallRun\|Setup | false | Detect walls automatically while airborne with directional movement input. |
| UMovementStateWallRunComponent | bWallRunAllowed | bool | Movement\|WallRun\|Setup | true | Gates whether wall running is allowed to enter or continue. |
| UMovementStateWallRunComponent | WallRunSpeed | float | Movement\|WallRun | 1000.0f | Target speed in cm/s while running along a wall. |
| UMovementStateWallRunComponent | ZDampening | float | Movement\|WallRun | 0.2f | Vertical velocity dampening multiplier applied at wall-run entry and along wall slope Z components. |
| UMovementStateWallRunComponent | WallDetectionRadius | float | Movement\|WallRun\|Detection | 120.0f | Sphere sweep radius in cm for wall surface detection. |
| UMovementStateWallRunComponent | WallTraceChannel | TEnumAsByte<ETraceTypeQuery> | Movement\|WallRun\|Detection | TraceTypeQuery1 | Trace channel used for wall sweep detection. |
| UMovementStateWallRunComponent | MaxWallNormalZ | float | Movement\|WallRun\|Detection | 0.3f | Maximum absolute ImpactNormal.Z treated as a runnable vertical wall. |
| UMovementStateWallRunComponent | CornerNormalDotThreshold | float | Movement\|WallRun\|Detection | 0.98f | Minimum dot product between CurrentWallNormal and newly sampled wall normal before treating the change as a sharp corner exit. |
| UMovementSuiteComponent | bConfigureCharacterCrouch | bool | MovementSuite\|Setup | true | Enables or gates configure character crouch behavior. |
| UMovementSuiteComponent | bApplyDefaultCharacterMovementTuning | bool | MovementSuite\|Setup | false | Applies DyingForParts CharacterMovementComponent defaults on BeginPlay (WalkSpeed=800, AirControl=2, GravityScale=3.25, etc.). Keep false to preserve your character's existing tuning. |
| UMovementSuiteComponent | DefaultMappingContext | TObjectPtr<UInputMappingContext> | MovementSuite\|Input | nullptr | Primary Enhanced Input mapping context automatically registered when initializing input bindings. |
| UMovementSuiteComponent | DefaultMappingPriority | int32 | MovementSuite\|Input | 0 | Configures default mapping priority under MovementSuite\|Input. |
| UMovementSuiteComponent | AdditionalMappingContext | TObjectPtr<UInputMappingContext> | MovementSuite\|Input | nullptr | Optional secondary mapping context (e.g. IMC_MouseLook) automatically registered alongside DefaultMappingContext. |
| UMovementSuiteComponent | AdditionalMappingPriority | int32 | MovementSuite\|Input | 1 | Configures additional mapping priority under MovementSuite\|Input. |
| UMovementSuiteComponent | InputBindingRetrySeconds | float | MovementSuite\|Input | 2.0f | Seconds to retry Enhanced Input binding when pawn input is not ready at BeginPlay (0 disables waiting). |
| UMovementSuiteComponent | MovementSettings | TMap<EMovementState, FMovementModuleSettings> | MovementSuite\|Settings | - | Shared interchangeable settings & InputAction bindings keyed by EMovementState. Assign an InputAction to any movement slot here and the Suite binds & executes it automatically. Individual movement tuning variables retain dedicated properties/setters on each movement component. |
| UMovementSuiteComponent | CustomModules | TArray<FMovementCustomModuleEntry> | MovementSuite\|Custom | - | Unlimited extensible custom modules (Blueprint/C++ subclasses of UMovementBaseComponent or any UActorComponent implementing IMovementModuleInterface) driven automatically when mapped to an InputAction. |
| UMovementSuiteComponent | bEnableCameraFX | bool | MovementSuite\|Modules | true | Enables or gates enable camera fx behavior. |
| UMovementSuiteComponent | bEnableComboManager | bool | MovementSuite\|Modules | true | Enables or gates enable combo manager behavior. |
| UMovementSuiteComponent | bEnableSprint | bool | MovementSuite\|Modules | true | Enables or gates enable sprint behavior. |
| UMovementSuiteComponent | bEnableSlide | bool | MovementSuite\|Modules | true | Enables or gates enable slide behavior. |
| UMovementSuiteComponent | bEnableWallRun | bool | MovementSuite\|Modules | true | Enables or gates enable wall run behavior. |
| UMovementSuiteComponent | bEnableGrapple | bool | MovementSuite\|Modules | true | Enables or gates enable grapple behavior. |
| UMovementSuiteComponent | bEnableDive | bool | MovementSuite\|Modules | true | Enables or gates enable dive behavior. |
| UMovementSuiteComponent | bEnableFastFlying | bool | MovementSuite\|Modules | true | Enables or gates enable fast flying behavior. |
| UMovementSuiteComponent | bEnableJump | bool | MovementSuite\|Modules | true | Enables or gates enable jump behavior. |
| UMovementSuiteComponent | bEnableJetpack | bool | MovementSuite\|Modules | true | Enables or gates enable jetpack behavior. |
| UMovementSuiteComponent | bEnableAirDash | bool | MovementSuite\|Modules | true | Enables or gates enable air dash behavior. |
| UMovementSuiteComponent | bEnableBackDash | bool | MovementSuite\|Modules | true | Enables or gates enable back dash behavior. |
| UMovementSuiteComponent | bEnableForwardDash | bool | MovementSuite\|Modules | true | Enables or gates enable forward dash behavior. |
| UMovementSuiteComponent | bEnableTimeSlow | bool | MovementSuite\|Modules | true | Enables or gates enable time slow behavior. |
| UMovementTimeSlowComponent | TimeDilation | float | Movement\|TimeSlow | 0.2f | Configures time dilation (seconds) under Movement\|TimeSlow. |
| UMovementTimeSlowComponent | PlayerTimeBoost | float | Movement\|TimeSlow | 5.0f | DFP CustomTimeDilation applied to the player owner while time slow is active (5.0 offsets 0.2 world dilation). |
| UMovementTimeSlowComponent | MaxTimeSlow | float | Movement\|TimeSlow | 8.0f | Configures max time slow (seconds) under Movement\|TimeSlow. |
| UMovementTimeSlowComponent | RegenRate | float | Movement\|TimeSlow | 0.3f | Configures regen rate under Movement\|TimeSlow. |
| UMovementTimeSlowComponent | MinFractionToEnter | float | Movement\|TimeSlow | 1.0f / 6.0f | Configures min fraction to enter under Movement\|TimeSlow. |
| UMovementTimeSlowComponent | bToggleInput | bool | Movement\|TimeSlow | false | DyingForParts binds TimeSlow as Hold (RightMouseButton); set true for toggle behavior. |
| FMovementCameraProfile | FOV | float | CameraFX | 90.0f | Configures fov (degrees) under CameraFX. |
| FMovementCameraProfile | RelativeLocation | FVector | CameraFX | FVector::ZeroVector | Configures relative location under CameraFX. |
| FMovementCameraProfile | RelativeRotation | FRotator | CameraFX | FRotator::ZeroRotator | Configures relative rotation under CameraFX. |
| FMovementCameraProfile | SmoothSpeed | float | CameraFX | 8.0f | Configures smooth speed (cm/s) under CameraFX. |
| FMovementCameraProfile | CameraTiltDegrees | float | CameraFX | 0.0f | Configures camera tilt degrees (degrees) under CameraFX. |
| FMovementCameraProfile | SpringArmLength | float | CameraFX | 0.0f | Configures spring arm length (cm) under CameraFX. |
| FMovementModuleSettings | bEnabled | bool | Movement\|Settings | true | Enables or gates enabled behavior. |
| FMovementModuleSettings | InputAction | TObjectPtr<UInputAction> | Movement\|Settings | nullptr | Configures input action under Movement\|Settings. |
| FMovementModuleSettings | InputMappingContext | TObjectPtr<UInputMappingContext> | Movement\|Settings | nullptr | Enhanced Input Mapping Context registered on the local player for Movement\|Settings actions. |
| FMovementModuleSettings | InputMappingPriority | int32 | Movement\|Settings | 1 | Configures input mapping priority under Movement\|Settings. |
| FMovementModuleSettings | bOverrideCooldown | bool | Movement\|Settings | false | Enables or gates override cooldown behavior. |
| FMovementModuleSettings | CooldownDuration | float | Movement\|Settings | 0.0f | Configures cooldown duration (seconds) under Movement\|Settings. |
| FMovementModuleSettings | bApplyCameraProfile | bool | Movement\|Settings | true | Enables or gates apply camera profile behavior. |
| FMovementModuleSettings | CameraProfile | FMovementCameraProfile | Movement\|Settings | - | Configures camera profile under Movement\|Settings. |
| FMovementModuleSettings | bCountsForCombo | bool | Movement\|Settings | true | Enables or gates counts for combo behavior. |
| FMovementModuleSettings | ComboDecayRate | float | Movement\|Settings | 0.15f | Configures combo decay rate under Movement\|Settings. |
| FMovementCustomModuleEntry | CustomId | FName | Movement\|Custom | NAME_None | Configures custom id under Movement\|Custom. |
| FMovementCustomModuleEntry | StateSlot | EMovementState | Movement\|Custom | EMovementState::Custom | Configures state slot under Movement\|Custom. |
| FMovementCustomModuleEntry | ModuleComponent | TObjectPtr<UActorComponent> | Movement\|Custom | nullptr | Optional pre-existing component reference (on this actor or another object). |
| FMovementCustomModuleEntry | SpawnModuleClass | TSubclassOf<UMovementBaseComponent> | Movement\|Custom | - | Optional component class to spawn and attach automatically if ModuleComponent is null. |
| FMovementCustomModuleEntry | Settings | FMovementModuleSettings | Movement\|Custom | - | Shared operational/input/camera/combo settings for this custom movement. |
| FMovementCustomModuleEntry | bReplaceBuiltInSlot | bool | Movement\|Custom | false | When true and StateSlot != Custom, overrides/replaces the built-in module for that EMovementState slot. |

## 4. Complete Methods & Functions Reference

| Owner | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| UMovementAbilityAirDashComponent | TryAirDash | BlueprintCallable | Return: bool | Launches the character along input or view direction and schedules post-dash XY dampening. |
| UMovementAbilityAirDashComponent | FinishAirDash | BlueprintCallable | None | Completes the dash early, applies EndingDampen to XY velocity, and starts cooldown. |
| UMovementAbilityAirDashComponent | ResetAirDashes | BlueprintCallable | None | Resets AirDashesUsed back to zero immediately. |
| UMovementAbilityAirDashComponent | GetAirDashesUsed | BlueprintPure | Return: int32 | Returns the number of air dashes consumed since last landing. |
| UMovementAbilityAirDashComponent | GetAirDashesRemaining | BlueprintPure | Return: int32 | Returns remaining air dashes before needing to land (-1 when bLimitAirDashes is false). |
| UMovementAbilityAirDashComponent | IsInvulnerable | BlueprintPure | Return: bool | Returns true when bInvulnerableDuringDash is enabled and the dash window is active. |
| UMovementAbilityAirDashComponent | SetDashDistance | BlueprintCallable | In: float InDashDistance | Updates DashDistance. |
| UMovementAbilityAirDashComponent | SetDashSpeed | BlueprintCallable | In: float InDashSpeed | Updates DashDistance (alias matching Dash plugin SetDashSpeed). |
| UMovementAbilityAirDashComponent | SetAirDashUpwardImpulse | BlueprintCallable | In: float InImpulse | Updates AirDashUpwardImpulse. |
| UMovementAbilityAirDashComponent | SetDashDuration | BlueprintCallable | In: float InDuration | Updates DashDuration. |
| UMovementAbilityAirDashComponent | SetEndingDampen | BlueprintCallable | In: float InDampen | Updates EndingDampen. |
| UMovementAbilityAirDashComponent | SetMaxAirDashes | BlueprintCallable | In: int32 InMax | Updates MaxAirDashes. |
| UMovementAbilityBackDashComponent | TryBackDash | BlueprintCallable | Return: bool | Dampens velocity and applies a backward view-aligned launch. |
| UMovementAbilityBackDashComponent | IsInvulnerable | BlueprintPure | Return: bool | Returns true when bInvulnerableDuringDash is enabled and the dash window is active. |
| UMovementAbilityBackDashComponent | SetDashStrength | BlueprintCallable | In: float InStrength | Updates DashStrength. |
| UMovementAbilityBackDashComponent | SetDampStrength | BlueprintCallable | In: float InDamp | Updates DampStrength. |
| UMovementAbilityForwardDashComponent | TryForwardDash | BlueprintCallable | Return: bool | Dashes forward and applies directional knockback to nearby characters and simulating primitives ahead of the dasher. |
| UMovementAbilityForwardDashComponent | GetLastKnockbackCount | BlueprintPure | Return: int32 | Returns number of bodies knocked back during the most recent forward dash. |
| UMovementAbilityForwardDashComponent | IsInvulnerable | BlueprintPure | Return: bool | Returns true when bInvulnerableDuringDash is enabled and the dash window is active. |
| UMovementAbilityForwardDashComponent | SetDashStrength | BlueprintCallable | In: float InStrength | Updates DashStrength. |
| UMovementAbilityForwardDashComponent | SetDampStrength | BlueprintCallable | In: float InDamp | Updates DampStrength. |
| UMovementAbilityForwardDashComponent | SetConeRadius | BlueprintCallable | In: float InRadius | Updates ConeRadius. |
| UMovementAbilityForwardDashComponent | SetConeReach | BlueprintCallable | In: float InReach | Updates ConeReach. |
| UMovementAbilityForwardDashComponent | SetKnockbackStrength | BlueprintCallable | In: float InKnockback | Updates KnockbackStrength. |
| UMovementAbilityJetpackComponent | TryEnterJetpack | BlueprintCallable | Return: bool | Attempts to ignite jetpack while falling and fuel exceeds MinFuelForStart. |
| UMovementAbilityJetpackComponent | ExitJetpack | BlueprintCallable | None | Cuts jetpack thrust. |
| UMovementAbilityJetpackComponent | StepJetpack | BlueprintCallable | In: float DeltaTime | Steps fuel burn/thrust while active, or refuels up to MaxFuel while inactive. |
| UMovementAbilityJetpackComponent | GetCurrentFuel | BlueprintPure | Return: float | Returns remaining jetpack fuel in [0, MaxFuel]. |
| UMovementAbilityJetpackComponent | SetStrength | BlueprintCallable | In: float InStrength | Individual tuning setters. |
| UMovementAbilityJetpackComponent | SetMaxFuel | BlueprintCallable | In: float InMaxFuel | Executes set max fuel for the owning actor or component. |
| UMovementAbilityJetpackComponent | SetFuelRefillRate | BlueprintCallable | In: float InRate | Executes set fuel refill rate for the owning actor or component. |
| UMovementAbilityJetpackComponent | SetSuperStrength | BlueprintCallable | In: float InSuperStrength | Executes set super strength for the owning actor or component. |
| UMovementAbilityJetpackComponent | SetMinFuelForStart | BlueprintCallable | In: float InMinFuel | Executes set min fuel for start for the owning actor or component. |
| UMovementAbilityJumpComponent | TryExecuteJump | BlueprintCallable | In: EMovementState ActiveState<br>In: UMovementStateWallRunComponent* WallRunComp = nullptr<br>Return: bool | Executes context-sensitive jump based on active movement state (Sprint, Slide, WallRun/Wall, DoubleJump, or Standard). |
| UMovementAbilityJumpComponent | TrySuiteJump | BlueprintCallable | Return: bool | Convenience overload when used with MovementSuiteComponent (reads ActiveState & WallRun automatically). |
| UMovementAbilityJumpComponent | StopJump | BlueprintCallable | None | Releases jump hold input. |
| UMovementAbilityJumpComponent | ResetAirJumps | BlueprintCallable | None | Resets AirJumpsUsed and clears any active double-jump cooldown. |
| UMovementAbilityJumpComponent | ClearDoubleJumpCooldown | BlueprintCallable | None | Clears an active double-jump cooldown immediately. |
| UMovementAbilityJumpComponent | ComputeWallJumpVelocity | BlueprintPure | In: const FVector& WallNormal<br>In: const FVector& InputDirection<br>Return: FVector | Computes the world-space wall jump launch velocity for a given wall normal and input direction. |
| UMovementAbilityJumpComponent | IsOnWallJumpCooldown | BlueprintPure | Return: bool | Returns true when wall jump cooldown timer is currently active. |
| UMovementAbilityJumpComponent | IsOnDoubleJumpCooldown | BlueprintPure | Return: bool | Returns true when double jump cooldown timer is currently active. |
| UMovementAbilityJumpComponent | IsWithinCoyoteTime | BlueprintPure | Return: bool | Returns true if currently within the ledge-grace coyote window. |
| UMovementAbilityJumpComponent | HasBufferedJump | BlueprintPure | Return: bool | Returns true if an airborne jump input is buffered for the next landing. |
| UMovementAbilityJumpComponent | GetAirJumpsUsed | BlueprintPure | Return: int32 | Returns the number of mid-air jumps used since leaving the ground. |
| UMovementAbilityJumpComponent | GetAirJumpsRemaining | BlueprintPure | Return: int32 | Returns remaining air jumps (-1 when unlimited). |
| UMovementAbilityJumpComponent | GetLastJumpRejectReason | BlueprintPure | Return: FName | Returns the reason for the most recent rejected jump attempt. |
| UMovementAbilityJumpComponent | GetLastJumpVariant | BlueprintPure | Return: EMovementState | Returns the most recently executed jump variant (Jump, SprintJump, SlideJump, WallJump, DoubleJump). |
| UMovementAbilityJumpComponent | SetJumpHeight | BlueprintCallable | In: float InJumpHeight | Updates JumpHeight. |
| UMovementAbilityJumpComponent | SetSprintBoostsJump | BlueprintCallable | In: bool bInEnabled | Updates bSprintBoostsJump. |
| UMovementAbilityJumpComponent | SetSlideBoostsJump | BlueprintCallable | In: bool bInEnabled | Updates bSlideBoostsJump. |
| UMovementAbilityJumpComponent | SetSprintJumpMultiplier | BlueprintCallable | In: float InMultiplier | Updates SprintJumpMultiplier. |
| UMovementAbilityJumpComponent | SetSlideJumpMultiplier | BlueprintCallable | In: float InMultiplier | Updates SlideJumpMultiplier. |
| UMovementAbilityJumpComponent | SetSlideHorizontalBoost | BlueprintCallable | In: float InBoost | Updates SlideHorizontalBoost. |
| UMovementAbilityJumpComponent | SetCoyoteTime | BlueprintCallable | In: float InCoyoteTime | Updates CoyoteTime. |
| UMovementAbilityJumpComponent | SetJumpBufferTime | BlueprintCallable | In: float InBufferTime | Updates JumpBufferTime. |
| UMovementAbilityJumpComponent | SetDoubleJumpEnabled | BlueprintCallable | In: bool bInEnabled | Updates bEnableDoubleJump. |
| UMovementAbilityJumpComponent | SetMaxAirJumps | BlueprintCallable | In: int32 InMax | Updates MaxAirJumps (-1 for unlimited, 0 to disable). |
| UMovementAbilityJumpComponent | SetDoubleJumpZVelocity | BlueprintCallable | In: float InZVelocity | Updates DoubleJumpZVelocity. |
| UMovementAbilityJumpComponent | SetDoubleJumpEndZDampen | BlueprintCallable | In: float InDampen | Updates DoubleJumpEndZDampen. |
| UMovementAbilityJumpComponent | SetDoubleJumpDampDelay | BlueprintCallable | In: float InDelay | Updates DoubleJumpDampDelay. |
| UMovementAbilityJumpComponent | SetDoubleJumpCooldown | BlueprintCallable | In: float InCooldown | Updates DoubleJumpCooldown. |
| UMovementAbilityJumpComponent | SetWallJumpHeight | BlueprintCallable | In: float InHeight | Updates WallJumpHeight. |
| UMovementAbilityJumpComponent | SetWallPushOffForce | BlueprintCallable | In: float InForce | Updates WallPushOffForce. |
| UMovementAbilityJumpComponent | SetWallUpForce | BlueprintCallable | In: float InForce | Updates WallUpForce. |
| UMovementAbilityJumpComponent | SetBaseJumpHeightRef | BlueprintCallable | In: float InRef | Updates BaseJumpHeightRef. |
| UMovementAbilityJumpComponent | SetForwardMaintainFactor | BlueprintCallable | In: float InFactor | Updates ForwardMaintainFactor. |
| UMovementAbilityJumpComponent | SetInwardInputPushScale | BlueprintCallable | In: float InScale | Updates InwardInputPushScale. |
| UMovementAbilityJumpComponent | SetOutwardInputPushScale | BlueprintCallable | In: float InScale | Updates OutwardInputPushScale. |
| UMovementAbilityJumpComponent | SetStripInwardVelocityOnWallJump | BlueprintCallable | In: bool bInStrip | Updates bStripInwardVelocityOnWallJump. |
| UMovementAbilityJumpComponent | SetClearOpposingVelocityOnWallJump | BlueprintCallable | In: bool bInClear | Updates bClearOpposingVelocityOnWallJump. |
| UMovementAbilityJumpComponent | SetWallJumpCooldown | BlueprintCallable | In: float InCooldown | Updates WallJumpCooldown. |
| UMovementBaseComponent | RebindInput | BlueprintCallable | None | Rebinds input if InputAction is changed at runtime. |
| UMovementBaseComponent | RetryInputBinding | BlueprintCallable | None | Retries Enhanced Input binding immediately (for example after late pawn possession). |
| UMovementBaseComponent | SetMoveInputOverride | BlueprintCallable | In: FVector2D InMoveInput | Sets a script-driven 2D movement input override used when no controller input is driving the character. |
| UMovementBaseComponent | ClearMoveInputOverride | BlueprintCallable | None | Clears any script-driven 2D movement input override. |
| UMovementBaseComponent | SetViewDirectionOverride | BlueprintCallable | In: FVector InViewDirection | Sets a script-driven view direction override used by direction-sensitive abilities. |
| UMovementBaseComponent | ClearViewDirectionOverride | BlueprintCallable | None | Clears any script-driven view direction override. |
| UMovementBaseComponent | SetMovementEnabled | BlueprintCallable | In: bool bInEnabled | Individual setters for shared operational settings. |
| UMovementBaseComponent | SetCooldownDuration | BlueprintCallable | In: float InCooldownDuration | Executes set cooldown duration for the owning actor or component. |
| UMovementBaseComponent | SetCameraProfile | BlueprintCallable | In: const FMovementCameraProfile& InProfile<br>In: bool bEnableProfile = true | Executes set camera profile for the owning actor or component. |
| UMovementBaseComponent | SetInputActionAndContext | BlueprintCallable | In: UInputAction* InInputAction<br>In: UInputMappingContext* InMappingContext = nullptr<br>In: int32 InPriority = 1 | Executes set input action and context for the owning actor or component. |
| UMovementBaseComponent | BindCollaborators | BlueprintCallable | In: UMovementComboManagerComponent* InCombo<br>In: UMovementCameraFXComponent* InCameraFX | Assigns shared collaborators (optional; auto-discovered on BeginPlay if unset). |
| UMovementBaseComponent | GetSuiteCoordinator | BlueprintPure | Return: UMovementSuiteComponent* | Evaluates and returns get suite coordinator for Blueprint and C++ callers. |
| UMovementBaseComponent | IsStateActive | BlueprintPure | Return: bool | Evaluates and returns is state active for Blueprint and C++ callers. |
| UMovementBaseComponent | IsOnCooldown | BlueprintPure | Return: bool | Evaluates and returns is on cooldown for Blueprint and C++ callers. |
| UMovementBaseComponent | GetRemainingCooldown | BlueprintPure | Return: float | Evaluates and returns get remaining cooldown for Blueprint and C++ callers. |
| UMovementBaseComponent | IsAllowedToEnter | BlueprintPure, BlueprintNativeEvent | Return: bool | Evaluates and returns is allowed to enter for Blueprint and C++ callers. |
| UMovementBaseComponent | TryEnterMovement | BlueprintCallable, BlueprintNativeEvent | Return: bool | Executes try enter movement for the owning actor or component. |
| UMovementBaseComponent | ExitMovement | BlueprintCallable, BlueprintNativeEvent | In: bool bStartCooldown | Executes exit movement for the owning actor or component. |
| UMovementBaseComponent | OnEnterMovement | BlueprintCallable, BlueprintNativeEvent | None | Executes enter movement for the owning actor or component. |
| UMovementBaseComponent | OnExitMovement | BlueprintCallable, BlueprintNativeEvent | In: bool bStartCooldown | Executes exit movement for the owning actor or component. |
| UMovementBaseComponent | StepMovement | BlueprintCallable, BlueprintNativeEvent | In: float DeltaTime | Executes step movement for the owning actor or component. |
| UMovementBaseComponent | HandleInputStarted | BlueprintCallable, BlueprintNativeEvent | None | Executes handle input started for the owning actor or component. |
| UMovementBaseComponent | HandleInputTriggered | BlueprintCallable, BlueprintNativeEvent | None | Executes handle input triggered for the owning actor or component. |
| UMovementBaseComponent | HandleInputCompleted | BlueprintCallable, BlueprintNativeEvent | None | Executes handle input completed for the owning actor or component. |
| UMovementBaseComponent | QueryResourceState | BlueprintPure, BlueprintNativeEvent | Out: float& OutCurrent<br>Out: float& OutMax<br>Return: bool | Evaluates and returns query resource state for Blueprint and C++ callers. |
| UMovementBaseComponent | ResolveCharacter | BlueprintPure | Return: ACharacter* | Evaluates and returns resolve character for Blueprint and C++ callers. |
| UMovementBaseComponent | ResolveMovement | BlueprintPure | Return: UCharacterMovementComponent* | Evaluates and returns resolve movement for Blueprint and C++ callers. |
| UMovementBaseComponent | ResolveMoveInput2D | BlueprintPure | Return: FVector2D | Evaluates and returns resolve move input2 d for Blueprint and C++ callers. |
| UMovementBaseComponent | ResolveViewOrigin | BlueprintPure | Return: FVector | Evaluates and returns resolve view origin for Blueprint and C++ callers. |
| UMovementBaseComponent | ResolveViewDirection | BlueprintPure | Return: FVector | Evaluates and returns resolve view direction for Blueprint and C++ callers. |
| UMovementBaseComponent | ResolveViewRotation | BlueprintPure | Return: FRotator | Evaluates and returns resolve view rotation for Blueprint and C++ callers. |
| UMovementBaseComponent | NotifyEntered | BlueprintCallable | None | Executes notify entered for the owning actor or component. |
| UMovementBaseComponent | NotifyExited | BlueprintCallable | In: bool bStartCooldown = true | Executes notify exited for the owning actor or component. |
| UMovementBaseComponent | NotifyFired | BlueprintCallable | None | Executes notify fired for the owning actor or component. |
| UMovementBaseComponent | NotifyRejected | BlueprintCallable | In: FName Reason | Executes notify rejected for the owning actor or component. |
| UMovementBaseComponent | NotifyResourceChanged | BlueprintCallable | In: float CurrentValue<br>In: float MaxValue | Executes notify resource changed for the owning actor or component. |
| UMovementBaseComponent | RequestSuiteStateEntry | BlueprintCallable | Return: bool | Helper for Blueprint/C++ subclasses calling into Suite exclusivity or direct entry. |
| UMovementBaseComponent | RequestSuiteStateExit | BlueprintCallable | In: bool bStartCooldown = true | Executes request suite state exit for the owning actor or component. |
| UMovementCameraFXComponent | BindCameraTargets | BlueprintCallable | In: USpringArmComponent* InSpringArm<br>In: UCameraComponent* InCamera | Stores optional spring arm and camera references for offset queries (no absolute writes). |
| UMovementCameraFXComponent | PushCameraState | BlueprintCallable | In: EMovementState State<br>In: const FMovementCameraProfile& Profile | Pushes a movement state camera profile onto the active state stack as additive offsets. |
| UMovementCameraFXComponent | PopCameraState | BlueprintCallable | In: EMovementState State | Removes a movement state camera profile from the stack and blends additive offsets back toward zero. |
| UMovementCameraFXComponent | ApplyProfile | BlueprintCallable | In: EMovementState State<br>In: const FMovementCameraProfile& Profile | Convenience alias matching Apply/Clear naming for pushed camera profiles. |
| UMovementCameraFXComponent | ClearProfile | BlueprintCallable | In: EMovementState State | Convenience alias matching Apply/Clear naming for popped camera profiles. |
| UMovementCameraFXComponent | SetCameraFXLayer | BlueprintCallable | In: FName LayerId<br>In: const FMovementCameraFXLayerSettings& LayerSettings | Blends a named custom additive layer toward LayerSettings.Offset without writing the camera. |
| UMovementCameraFXComponent | RemoveCameraFXLayer | BlueprintCallable | In: FName LayerId | Blends a named custom additive layer to zero and removes it once settled. |
| UMovementCameraFXComponent | ResetCameraFX | BlueprintCallable | None | Clears the state stack and all custom layers, broadcasting reset delegates. |
| UMovementCameraFXComponent | StepCameraFX | BlueprintCallable | In: float DeltaTime<br>In: const FVector& Velocity<br>In: const FVector& WallNormal<br>In: bool bWallRunning<br>In: const FVector& GrapplePoint<br>In: bool bGrappling | Computes lateral HUD slosh offset in [-15, 15] and advances built-in additive camera FX offsets. |
| UMovementCameraFXComponent | CalculateSmoothTime | BlueprintPure | In: float RequestedSpeed<br>Return: float | Computes effective smoothing rate clamped at MinSmoothSpeed (minimum 4.0). |
| UMovementCameraFXComponent | SetCameraFXEnabled | BlueprintCallable | In: bool bInEnabled | Individual tuning setters. |
| UMovementCameraFXComponent | SetBaseFOV | BlueprintCallable | In: float InBaseFOV | Executes set base fov for the owning actor or component. |
| UMovementCameraFXComponent | SetMinSmoothSpeed | BlueprintCallable | In: float InMinSmoothSpeed | Executes set min smooth speed for the owning actor or component. |
| UMovementCameraFXComponent | SetSloshInterpSpeed | BlueprintCallable | In: float InSloshInterpSpeed | Executes set slosh interp speed for the owning actor or component. |
| UMovementCameraFXComponent | SetMaxWallTiltDegrees | BlueprintCallable | In: float InMaxWallTiltDegrees | Executes set max wall tilt degrees for the owning actor or component. |
| UMovementCameraFXComponent | SetMaxGrappleTiltDegrees | BlueprintCallable | In: float InMaxGrappleTiltDegrees | Executes set max grapple tilt degrees for the owning actor or component. |
| UMovementCameraFXComponent | GetUiSloshAcceleration | BlueprintPure | Return: float | Returns the smoothed HUD lateral slosh value in [-15, 15]. |
| UMovementCameraFXComponent | GetCurrentFOV | BlueprintPure | Return: float | Returns live camera FOV in degrees plus summed additive FOV offset. |
| UMovementCameraFXComponent | GetCurrentRelativeRotation | BlueprintPure | Return: FRotator | Returns the summed additive camera-local rotation offset including roll/tilt. |
| UMovementCameraFXComponent | GetCameraFXLayerOffset | BlueprintPure | In: FName LayerId<br>Return: FMovementCameraFXOffset | Returns the current blended offset of one custom layer (zero if unknown). |
| UMovementCameraFXComponent | GetTotalCameraFXOffset | BlueprintPure | Return: FMovementCameraFXOffset | Returns the total additive offset currently applied on top of the camera view. |
| UMovementCameraFXComponent | GetActiveCameraProfile | BlueprintPure | Out: FMovementCameraProfile& OutProfile<br>Return: bool | Returns the active top-of-stack camera profile, or false if the stack is empty. |
| UMovementCameraFXComponent | GetActiveCameraState | BlueprintPure | Return: EMovementState | Returns the movement state at the top of the camera stack, or None if empty. |
| UMovementCameraFXComponent | GetCameraStateDepth | BlueprintPure | Return: int32 | Returns the number of profiles on the camera state stack. |
| UMovementComboManagerComponent | NotifyStateEntered | BlueprintCallable | In: EMovementState NewState | Registers a movement state entry, advancing the combo if not in recent history, and updates decay rate. |
| UMovementComboManagerComponent | NotifyStateEnteredWithDecay | BlueprintCallable | In: EMovementState NewState<br>In: float InDecayRate<br>In: FName CustomId = NAME_None | Variant allowing custom decay rate override for extensible modules. |
| UMovementComboManagerComponent | NotifyStateExited | BlueprintCallable | In: EMovementState ExitedState | Restores default decay rate when leaving a special-decay movement state. |
| UMovementComboManagerComponent | StepCombo | BlueprintCallable | In: float DeltaTime | Advances the combo decay timer by DeltaTime seconds and resets on expiry. |
| UMovementComboManagerComponent | ResetCombo | BlueprintCallable | None | Resets combo count, timer, decay rate, and recent state history. |
| UMovementComboManagerComponent | GetDecayRateForState | BlueprintPure | In: EMovementState State<br>Return: float | Returns the decay multiplier (0.0, 0.15, or 1.0) associated with the given state. |
| UMovementComboManagerComponent | SetComboEnabled | BlueprintCallable | In: bool bInEnabled | Individual tuning setters. |
| UMovementComboManagerComponent | SetInitialComboTime | BlueprintCallable | In: float InInitialComboTime | Executes set initial combo time for the owning actor or component. |
| UMovementComboManagerComponent | SetComboSteepness | BlueprintCallable | In: float InComboSteepness | Executes set combo steepness for the owning actor or component. |
| UMovementComboManagerComponent | SetBaseComboScale | BlueprintCallable | In: float InBaseComboScale | Executes set base combo scale for the owning actor or component. |
| UMovementComboManagerComponent | SetMaxHistoryLength | BlueprintCallable | In: int32 InMaxHistoryLength | Executes set max history length for the owning actor or component. |
| UMovementComboManagerComponent | GetComboNumber | BlueprintPure | Return: int32 | Returns the current combo count. |
| UMovementComboManagerComponent | GetComboTimeLeft | BlueprintPure | Return: float | Returns remaining combo timer in seconds. |
| UMovementComboManagerComponent | GetMaxComboTime | BlueprintPure | Return: float | Returns maximum duration for the current combo step. |
| UMovementComboManagerComponent | GetCurrentDecayRate | BlueprintPure | Return: float | Returns the currently active decay rate multiplier. |
| AMovementGrappleSplineActor | Show | BlueprintCallable | In: const FVector& HitLocation | Executes show for the owning actor or component. |
| AMovementGrappleSplineActor | Hide | BlueprintCallable | None | Executes hide for the owning actor or component. |
| AMovementGrappleSplineActor | UpdateSpline | BlueprintCallable | In: const FVector& TargetPositionWorld<br>In: const FVector& PlayerVelocity | Executes update spline for the owning actor or component. |
| AMovementGrappleSplineActor | CalcSpline | BlueprintCallable | In: const FVector& TargetLocationInLocalSpace<br>In: const FVector& PlayerVelocityLocal | Executes calc spline for the owning actor or component. |
| AMovementGrappleSplineActor | UpdateSplineEndpoints | BlueprintCallable | In: const FVector& StartWorld<br>In: const FVector& EndWorld | Compatibility helpers used by C++ demo/tests. |
| AMovementGrappleSplineActor | SetSplineVisible | BlueprintCallable | In: bool bVisible | Executes set spline visible for the owning actor or component. |
| AMovementGrappleSplineActor | GetSplineComponent | BlueprintPure | Return: USplineComponent* | Evaluates and returns get spline component for Blueprint and C++ callers. |
| AMovementGrappleSplineActor | GetSplineMeshComponent | BlueprintPure | Return: USplineMeshComponent* | Evaluates and returns get spline mesh component for Blueprint and C++ callers. |
| AMovementGrappleSplineActor | GetHookMeshComponent | BlueprintPure | Return: UStaticMeshComponent* | Evaluates and returns get hook mesh component for Blueprint and C++ callers. |
| AMovementGrappleSplineActor | SetHeaviness | BlueprintCallable | In: float InHeaviness | Executes set heaviness for the owning actor or component. |
| AMovementGrappleSplineActor | SetVelocityStiffness | BlueprintCallable | In: float InStiffness | Executes set velocity stiffness for the owning actor or component. |
| AMovementGrappleSplineActor | SetThickness | BlueprintCallable | In: const FVector2D& InThickness | Executes set thickness for the owning actor or component. |
| AMovementGrappleSplineActor | SetSway | BlueprintCallable | In: float InSway | Executes set sway for the owning actor or component. |
| AMovementGrappleSplineActor | SetSwaySpeed | BlueprintCallable | In: float InSwaySpeed | Executes set sway speed for the owning actor or component. |
| UMovementStateDiveComponent | TryEnterDive | BlueprintCallable | Return: bool | Enters dive state if falling and applies initial downward impulse. |
| UMovementStateDiveComponent | ExitDive | BlueprintCallable | None | Exits dive state. |
| UMovementStateDiveComponent | StepDive | BlueprintCallable | In: float DeltaTime | Applies framerate-corrected downward dive impulse for DeltaTime seconds. |
| UMovementStateDiveComponent | SetFallAcceleration | BlueprintCallable | In: float InFallAcceleration | Individual tuning setters. |
| UMovementStateFastFlyingComponent | TryEnterFastFlying | BlueprintCallable | Return: bool | Enters fast flying mode, setting world time dilation to EntryTimeDilation and movement mode to MOVE_Flying. |
| UMovementStateFastFlyingComponent | ExitFastFlying | BlueprintCallable | None | Exits fast flying mode, dampening velocity, restoring time dilation, and returning to falling mode. |
| UMovementStateFastFlyingComponent | StepFastFlying | BlueprintCallable | In: float DeltaTime | Advances steered flight velocity toward the view direction for DeltaTime seconds. |
| UMovementStateFastFlyingComponent | GetFlyTime | BlueprintPure | Return: float | Returns elapsed flight duration during the active burst. |
| UMovementStateFastFlyingComponent | SetFlySpeed | BlueprintCallable | In: float InFlySpeed | Individual tuning setters. |
| UMovementStateFastFlyingComponent | SetTurnSpeed | BlueprintCallable | In: float InTurnSpeed | Executes set turn speed for the owning actor or component. |
| UMovementStateFastFlyingComponent | SetMaxFlyTime | BlueprintCallable | In: float InMaxFlyTime | Executes set max fly time for the owning actor or component. |
| UMovementStateFastFlyingComponent | SetExitDampener | BlueprintCallable | In: float InExitDampener | Executes set exit dampener for the owning actor or component. |
| UMovementStateFastFlyingComponent | SetEntryTimeDilation | BlueprintCallable | In: float InEntryTimeDilation | Executes set entry time dilation for the owning actor or component. |
| UMovementStateGrappleComponent | TryEnterGrapple | BlueprintCallable | Return: bool | Line-traces along view direction and enters grapple if a non-penetrating anchor hit is found. |
| UMovementStateGrappleComponent | TryEnterGrappleAtPoint | BlueprintCallable | In: const FVector& AnchorPoint<br>Return: bool | Enters grapple directly using an explicit world-space anchor point. |
| UMovementStateGrappleComponent | ExitGrapple | BlueprintCallable | None | Releases the active grapple, hides the spline, and starts cooldown. |
| UMovementStateGrappleComponent | StepGrapple | BlueprintCallable | In: float DeltaTime | Advances pull/swing impulses and updates visual spline geometry for DeltaTime seconds. |
| UMovementStateGrappleComponent | SetGrappleAllowed | BlueprintCallable | In: bool bAllowed | Enables or disables grappling at runtime; releases an active grapple when disabled. |
| UMovementStateGrappleComponent | IsGrappleAllowed | BlueprintPure | Return: bool | Returns true when grappling is currently permitted by bGrappleAllowed. |
| UMovementStateGrappleComponent | IsGrappling | BlueprintPure | Return: bool | Returns true when a grapple is currently active. |
| UMovementStateGrappleComponent | GetCooldownRemainingRatio | BlueprintPure | Return: float | Returns normalized remaining cooldown ratio in [0, 1] (returns 1 while grappling when CooldownDuration > 0). |
| UMovementStateGrappleComponent | SetSplineActor | BlueprintCallable | In: AMovementGrappleSplineActor* InSplineActor | Assigns a custom AMovementGrappleSplineActor visual instance. |
| UMovementStateGrappleComponent | SetSplineChildActorComponent | BlueprintCallable | In: UChildActorComponent* InChildActorComp | Assigns a UChildActorComponent holding an AMovementGrappleSplineActor visual instance. |
| UMovementStateGrappleComponent | GetSplineActor | BlueprintPure | Return: AMovementGrappleSplineActor* | Returns the resolved or spawned spline actor used for grapple visuals. |
| UMovementStateGrappleComponent | GetGrapplePoint | BlueprintPure | Return: FVector | Returns the active world-space grapple anchor point. |
| UMovementStateGrappleComponent | GetRemainingGrappleTime | BlueprintPure | Return: float | Returns remaining grapple hold time in seconds before max-duration release. |
| UMovementStateGrappleComponent | SetGrappleLength | BlueprintCallable | In: float InLength | Updates GrappleLength. |
| UMovementStateGrappleComponent | SetGrappleStrengthMultiplier | BlueprintCallable | In: float InMultiplier | Updates GrappleStrengthMultiplier. |
| UMovementStateGrappleComponent | SetSwingingStrength | BlueprintCallable | In: float InStrength | Updates SwingingStrength. |
| UMovementStateGrappleComponent | SetPullStrength | BlueprintCallable | In: float InStrength | Updates PullStrength. |
| UMovementStateGrappleComponent | SetStopDistance | BlueprintCallable | In: float InDistance | Updates StopDistance. |
| UMovementStateGrappleComponent | SetGrappleDuration | BlueprintCallable | In: float InDuration | Updates GrappleDuration. |
| UMovementStateGrappleComponent | SetSplineRelativeOffset | BlueprintCallable | In: const FVector& InOffset | Updates SplineRelativeOffset. |
| UMovementStateSlideComponent | TryEnterSlide | BlueprintCallable | Return: bool | Attempts to enter slide state, zeroing ground friction, boosting horizontally, and crouching. |
| UMovementStateSlideComponent | ExitSlide | BlueprintCallable | None | Exits slide, restores saved movement parameters, uncrouches when headroom allows, and starts cooldown. |
| UMovementStateSlideComponent | StepSlide | BlueprintCallable | In: float DeltaTime | Advances slide steering, speed decay, and slope impulses for DeltaTime seconds. |
| UMovementStateSlideComponent | ClearCooldown | BlueprintCallable | None | Clears an active slide cooldown immediately. |
| UMovementStateSlideComponent | HasHeadroomToStand | BlueprintPure | Return: bool | Returns true if there is capsule headroom to stand up cleanly from a crouch. |
| UMovementStateSlideComponent | IsCrouchedBlockedByOverhead | BlueprintPure | Return: bool | Returns true while the character remains crouched after a slide due to a low overhead ceiling. |
| UMovementStateSlideComponent | GetLastSlideRejectReason | BlueprintPure | Return: FName | Returns the reason for the most recent rejected slide entry attempt. |
| UMovementStateSlideComponent | SetSlideEnabled | BlueprintCallable | In: bool bInEnabled | Enables or disables sliding at runtime, exiting active slide when disabled. |
| UMovementStateSlideComponent | SetAutoSlideOnSlope | BlueprintCallable | In: bool bNewEnabled | Updates bAutoSlideOnSlope and refreshes component ticking. |
| UMovementStateSlideComponent | SetInitialBoost | BlueprintCallable | In: float InInitialBoost | Updates InitialBoost. |
| UMovementStateSlideComponent | SetMinSlideSpeed | BlueprintCallable | In: float InMinSlideSpeed | Updates MinSlideSpeed. |
| UMovementStateSlideComponent | SetTurnSpeed | BlueprintCallable | In: float InTurnSpeed | Updates TurnSpeed. |
| UMovementStateSlideComponent | SetDecelerationTick | BlueprintCallable | In: float InDecelerationTick | Updates DecelerationTick. |
| UMovementStateSlideComponent | SetDownhillImpulse | BlueprintCallable | In: float InDownhillImpulse | Updates DownhillImpulse. |
| UMovementStateSlideComponent | SetUphillImpulse | BlueprintCallable | In: float InUphillImpulse | Updates UphillImpulse. |
| UMovementStateSlideComponent | RunTickForTest | BlueprintCallable | In: float DeltaTime | Advances slide logic by DeltaTime for deterministic unit testing. |
| UMovementStateSprintComponent | TryEnterSprint | BlueprintCallable | Return: bool | Begins sprinting, saving the effective walk speed and ramping up to SprintSpeed. |
| UMovementStateSprintComponent | ExitSprint | BlueprintCallable | None | Begins exiting sprint so MaxWalkSpeed blends smoothly back to the effective walk speed. |
| UMovementStateSprintComponent | StepSprint | BlueprintCallable | In: float DeltaTime | Advances sprint speed interpolation, stamina, and camera FX by DeltaTime seconds. |
| UMovementStateSprintComponent | CancelSprintForSlide | BlueprintCallable | None | Immediately cancels active sprint or exit interpolation and snaps MaxWalkSpeed back to idle walk speed. |
| UMovementStateSprintComponent | SetSprintEnabled | BlueprintCallable | In: bool bInEnabled | Enables or disables sprinting at runtime, exiting active sprint when disabled. |
| UMovementStateSprintComponent | SetWalkSpeed | BlueprintCallable | In: float InWalkSpeed | Updates WalkSpeed and applies it immediately when not actively sprinting or sliding. |
| UMovementStateSprintComponent | SetSprintSpeed | BlueprintCallable | In: float InSprintSpeed | Updates SprintSpeed. |
| UMovementStateSprintComponent | SetEnterInterpSpeed | BlueprintCallable | In: float InEnterInterpSpeed | Updates EnterInterpSpeed. |
| UMovementStateSprintComponent | SetExitInterpSpeed | BlueprintCallable | In: float InExitInterpSpeed | Updates ExitInterpSpeed. |
| UMovementStateSprintComponent | SetExitSnapTolerance | BlueprintCallable | In: float InExitSnapTolerance | Updates ExitSnapTolerance. |
| UMovementStateSprintComponent | SetSnapTolerance | BlueprintCallable | In: float InSnapTolerance | Updates ExitSnapTolerance (alias matching SlideSprintJump naming). |
| UMovementStateSprintComponent | SetCurrentStamina | BlueprintCallable | In: float NewStamina | Sets current stamina clamped to [0, MaxStamina] and broadcasts changes. |
| UMovementStateSprintComponent | RestoreStamina | BlueprintCallable | In: float Amount | Adds Amount to current stamina when Amount > 0. |
| UMovementStateSprintComponent | GetCurrentStamina | BlueprintPure | Return: float | Returns current stamina amount. |
| UMovementStateSprintComponent | GetMaxStamina | BlueprintPure | Return: float | Returns clamped maximum stamina capacity. |
| UMovementStateSprintComponent | GetStaminaNormalized | BlueprintPure | Return: float | Returns current stamina normalized in [0, 1]. |
| UMovementStateSprintComponent | GetEffectiveWalkSpeed | BlueprintPure | Return: float | Returns the effective idle walk speed used as the baseline for sprint interpolation and slide speed clamp. |
| UMovementStateSprintComponent | GetLastSprintRejectReason | BlueprintPure | Return: FName | Returns the reason for the most recent rejected sprint entry attempt. |
| UMovementStateSprintComponent | RunTickForTest | BlueprintCallable | In: float DeltaTime | Advances sprint timers/interpolation by DeltaTime for deterministic unit testing. |
| UMovementStateWallRunComponent | CheckIfNearWall | BlueprintCallable | Out: FVector& OutWallNormal<br>Return: bool | Sweeps a sphere of radius WallDetectionRadius and outputs the closest valid vertical wall impact normal. |
| UMovementStateWallRunComponent | CheckIfCorner | BlueprintCallable | In: const FVector& WallNormal<br>Out: FVector& OutCornerNormal<br>Return: bool | Casts an angled forward-into-wall probe for sharp corner transitions. |
| UMovementStateWallRunComponent | IsCornerTransition | BlueprintPure | In: const FVector& CandidateNormal<br>Return: bool | Returns true if the dot product between CurrentWallNormal and CandidateNormal falls at or below CornerNormalDotThreshold. |
| UMovementStateWallRunComponent | ComputeWallRunVelocity | BlueprintPure | In: const FVector& WallNormal<br>In: const FVector2D& MoveInput<br>Return: FVector | Projects character forward and right vectors with 2D movement input onto the active wall plane. |
| UMovementStateWallRunComponent | TryEnterWallRun | BlueprintCallable | Return: bool | Attempts to enter wall running when allowed, falling, off cooldown, and adjacent to a vertical surface. |
| UMovementStateWallRunComponent | SetWallRunAllowed | BlueprintCallable | In: bool bAllowed | Enables or disables wall-run permission at runtime; exits an active wall run when set to false. |
| UMovementStateWallRunComponent | IsWallRunAllowed | BlueprintPure | Return: bool | Returns true when wall running is currently permitted by bWallRunAllowed. |
| UMovementStateWallRunComponent | IsWallRunning | BlueprintPure | Return: bool | Returns true when wall running is currently active. |
| UMovementStateWallRunComponent | ExitWallRun | BlueprintCallable | In: bool bStartCooldown = true | Exits wall running and starts the cooldown timer when bStartCooldown is true. |
| UMovementStateWallRunComponent | StepWallRun | BlueprintCallable | In: float DeltaTime | Updates velocity along the active wall plane and verifies continuous wall contact. |
| UMovementStateWallRunComponent | GetCurrentWallNormal | BlueprintPure | Return: FVector | Returns the world impact normal of the active wall. |
| UMovementStateWallRunComponent | SetWallRunSpeed | BlueprintCallable | In: float InWallRunSpeed | Updates WallRunSpeed. |
| UMovementStateWallRunComponent | SetZDampening | BlueprintCallable | In: float InZDampening | Updates ZDampening. |
| UMovementStateWallRunComponent | SetWallDetectionRadius | BlueprintCallable | In: float InRadius | Updates WallDetectionRadius. |
| UMovementStateWallRunComponent | SetMaxWallNormalZ | BlueprintCallable | In: float InMaxWallNormalZ | Updates MaxWallNormalZ. |
| UMovementStateWallRunComponent | SetCornerNormalDotThreshold | BlueprintCallable | In: float InThreshold | Updates CornerNormalDotThreshold. |
| UMovementStateWallRunComponent | SetAutoDetectWalls | BlueprintCallable | In: bool bInAutoDetect | Updates bAutoDetectWalls and starts or stops the background probe timer. |
| UMovementSuiteComponent | InitializeSuite | BlueprintCallable | None | Discovers or spawns all enabled movement modules on the owning ACharacter, applies settings, and binds inputs. |
| UMovementSuiteComponent | RefreshInputBindings | BlueprintCallable | None | Rebuilds Enhanced Input bindings across all built-in and custom modules. |
| UMovementSuiteComponent | RetryInputBinding | BlueprintCallable | None | Retries Enhanced Input binding immediately (for example after late pawn possession). |
| UMovementSuiteComponent | ApplyCharacterMovementDefaults | BlueprintCallable | None | Applies DyingForParts CharacterMovementComponent defaults on the owning ACharacter. |
| UMovementSuiteComponent | ConfigureMovementModule | BlueprintCallable | In: EMovementState State<br>In: const FMovementModuleSettings& Settings<br>In: FName CustomId = NAME_None<br>Return: bool | Applies a shared FMovementModuleSettings struct to the movement identified by State (+ optional CustomId) and updates input bindings. |
| UMovementSuiteComponent | GetMovementModuleSettings | BlueprintPure | In: EMovementState State<br>In: FName CustomId = NAME_None<br>Return: FMovementModuleSettings | Reads the current shared FMovementModuleSettings for a movement identified by State (+ optional CustomId). |
| UMovementSuiteComponent | SetMovementInputAction | BlueprintCallable | In: EMovementState State<br>In: UInputAction* InInputAction<br>In: FName CustomId = NAME_None<br>Return: bool | Assigns or swaps the Enhanced InputAction for a specific movement (multiple movements may share the same IA). |
| UMovementSuiteComponent | SetMovementModuleEnabled | BlueprintCallable | In: EMovementState State<br>In: bool bInEnabled<br>In: FName CustomId = NAME_None<br>Return: bool | Enables or disables a movement module by enum (+ optional CustomId). |
| UMovementSuiteComponent | TriggerMovementEvent | BlueprintCallable | In: EMovementState State<br>In: EMovementInputPhase Phase<br>In: FName CustomId = NAME_None<br>Return: bool | Triggers a movement module's input phase directly by enum (+ optional CustomId) with full Suite arbitration. |
| UMovementSuiteComponent | SimulateInputForAction | BlueprintCallable | In: UInputAction* Action<br>In: EMovementInputPhase Phase | Simulates an Enhanced Input action phase through the Suite's priority router (handles shared IAs). |
| UMovementSuiteComponent | TryExecuteJump | BlueprintCallable | Return: bool | Executes context-sensitive Jump (Ground, SprintJump, SlideJump, WallJump, DoubleJump) using the Suite's current state. |
| UMovementSuiteComponent | StopJump | BlueprintCallable | None | Releases Jump input hold. |
| UMovementSuiteComponent | SetGrappleSplineActor | BlueprintCallable | In: AActor* InSplineActor | Assigns the grapple spline actor or ChildActorComponent used by Grapple visuals. |
| UMovementSuiteComponent | SetGrappleSplineComponent | BlueprintCallable | In: UChildActorComponent* InChildActor | Executes set grapple spline component for the owning actor or component. |
| UMovementSuiteComponent | RegisterCustomMovementComponent | BlueprintCallable | In: UActorComponent* Component<br>In: FName CustomId<br>In: UInputAction* InputAction = nullptr<br>In: EMovementState StateSlot = EMovementState::Custom<br>In: bool bReplaceBuiltInSlot = false<br>Return: bool | Registers any external or Blueprint component (UMovementBaseComponent subclass or IMovementModuleInterface implementer) so the Suite manages its lifecycle, callbacks, and Enhanced Input routing. |
| UMovementSuiteComponent | UnregisterCustomMovementComponent | BlueprintCallable | In: UActorComponent* Component<br>In: FName CustomId = NAME_None<br>Return: bool | Unregisters a previously registered custom movement component. |
| UMovementSuiteComponent | FindCustomMovementById | BlueprintPure | In: FName CustomId<br>Return: UActorComponent* | Finds a registered custom movement component by CustomId. |
| UMovementSuiteComponent | GetRegisteredMovementModules | BlueprintPure | Return: TArray<UActorComponent*> | Returns all registered movement module components (built-in and custom). |
| UMovementSuiteComponent | GetMovementModuleComponent | BlueprintPure | In: EMovementState State<br>In: FName CustomId = NAME_None<br>Return: UActorComponent* | Returns the movement component registered for State (+ optional CustomId). |
| UMovementSuiteComponent | GetActiveMovementState | BlueprintPure | Return: EMovementState | Returns the currently active exclusive movement state (Walk, InAir, Sprint, Slide, WallRun, Grapple, Dive, FastFlying, or Custom). |
| UMovementSuiteComponent | GetActiveCustomMovementId | BlueprintPure | Return: FName | Evaluates and returns get active custom movement id for Blueprint and C++ callers. |
| UMovementSuiteComponent | GetCameraFX | BlueprintPure | Return: UMovementCameraFXComponent* | Evaluates and returns get camera fx for Blueprint and C++ callers. |
| UMovementSuiteComponent | GetComboManager | BlueprintPure | Return: UMovementComboManagerComponent* | Evaluates and returns get combo manager for Blueprint and C++ callers. |
| UMovementSuiteComponent | GetSprint | BlueprintPure | Return: UMovementStateSprintComponent* | Evaluates and returns get sprint for Blueprint and C++ callers. |
| UMovementSuiteComponent | GetSlide | BlueprintPure | Return: UMovementStateSlideComponent* | Evaluates and returns get slide for Blueprint and C++ callers. |
| UMovementSuiteComponent | GetWallRun | BlueprintPure | Return: UMovementStateWallRunComponent* | Evaluates and returns get wall run for Blueprint and C++ callers. |
| UMovementSuiteComponent | GetGrapple | BlueprintPure | Return: UMovementStateGrappleComponent* | Evaluates and returns get grapple for Blueprint and C++ callers. |
| UMovementSuiteComponent | GetDive | BlueprintPure | Return: UMovementStateDiveComponent* | Evaluates and returns get dive for Blueprint and C++ callers. |
| UMovementSuiteComponent | GetFastFlying | BlueprintPure | Return: UMovementStateFastFlyingComponent* | Evaluates and returns get fast flying for Blueprint and C++ callers. |
| UMovementSuiteComponent | GetJumpAbility | BlueprintPure | Return: UMovementAbilityJumpComponent* | Evaluates and returns get jump ability for Blueprint and C++ callers. |
| UMovementSuiteComponent | GetJetpack | BlueprintPure | Return: UMovementAbilityJetpackComponent* | Evaluates and returns get jetpack for Blueprint and C++ callers. |
| UMovementSuiteComponent | GetAirDash | BlueprintPure | Return: UMovementAbilityAirDashComponent* | Evaluates and returns get air dash for Blueprint and C++ callers. |
| UMovementSuiteComponent | GetBackDash | BlueprintPure | Return: UMovementAbilityBackDashComponent* | Evaluates and returns get back dash for Blueprint and C++ callers. |
| UMovementSuiteComponent | GetForwardDash | BlueprintPure | Return: UMovementAbilityForwardDashComponent* | Evaluates and returns get forward dash for Blueprint and C++ callers. |
| UMovementSuiteComponent | GetTimeSlow | BlueprintPure | Return: UMovementTimeSlowComponent* | Evaluates and returns get time slow for Blueprint and C++ callers. |
| UMovementTimeSlowComponent | TryEnterTimeSlow | BlueprintCallable | Return: bool | Attempts to activate time slow if remaining resource exceeds MaxTimeSlow * MinFractionToEnter. |
| UMovementTimeSlowComponent | ExitTimeSlow | BlueprintCallable | None | Deactivates time slow and restores world & owner time dilation. |
| UMovementTimeSlowComponent | ToggleTimeSlow | BlueprintCallable | Return: bool | Toggles time slow on or off based on current active state. |
| UMovementTimeSlowComponent | StepTimeSlow | BlueprintCallable | In: float DeltaTime | Drains resource scaled by real-time DeltaTime / TimeDilation when active, or regenerates when inactive. |
| UMovementTimeSlowComponent | GetCurrentResource | BlueprintPure | Return: float | Returns current time slow resource remaining in [0, MaxTimeSlow]. |
| UMovementTimeSlowComponent | SetTimeDilation | BlueprintCallable | In: float InTimeDilation | Individual tuning setters. |
| UMovementTimeSlowComponent | SetPlayerTimeBoost | BlueprintCallable | In: float InPlayerTimeBoost | Executes set player time boost for the owning actor or component. |
| UMovementTimeSlowComponent | SetMaxTimeSlow | BlueprintCallable | In: float InMaxTimeSlow | Executes set max time slow for the owning actor or component. |
| UMovementTimeSlowComponent | SetRegenRate | BlueprintCallable | In: float InRegenRate | Executes set regen rate for the owning actor or component. |
| UMovementTimeSlowComponent | SetMinFractionToEnter | BlueprintCallable | In: float InMinFraction | Executes set min fraction to enter for the owning actor or component. |
| UMovementTimeSlowComponent | SetToggleInput | BlueprintCallable | In: bool bInToggle | Executes set toggle input for the owning actor or component. |

## 5. Complete Event Delegates & Callbacks

| Owner | Delegate | Signature / Parameters | Description |
| --- | --- | --- | --- |
| UMovementAbilityAirDashComponent | OnAirDashCountChanged | int32, AirDashesUsed, int32, MaxAirDashes | Broadcast whenever AirDashesUsed changes or resets on landing. |
| UMovementAbilityForwardDashComponent | OnForwardDashHit | AActor*, HitActor | Broadcast once per actor knocked back during a forward dash. |
| UMovementAbilityJumpComponent | OnJumpPerformed | EMovementState, Variant | Broadcast whenever any jump variant executes successfully. |
| UMovementAbilityJumpComponent | OnAirJumpCountChanged | int32, AirJumpsUsed, int32, MaxAirJumps | Broadcast when AirJumpsUsed changes or resets upon landing. |
| UMovementAbilityJumpComponent | OnDoubleJumpCooldownChanged | bool, bOnCooldown, float, RemainingCooldown, float, TotalCooldown | Broadcast when double-jump cooldown starts or expires. |
| UMovementAbilityJumpComponent | OnWallJumpLaunched | FVector, WallNormal, FVector, LaunchVelocity | Broadcast when a wall jump launches the character with the wall normal and launch velocity. |
| UMovementBaseComponent | OnStateEntered | EMovementState, State | Multicast event delegate OnStateEntered broadcast when state entered occurs. |
| UMovementBaseComponent | OnStateExited | EMovementState, State | Multicast event delegate OnStateExited broadcast when state exited occurs. |
| UMovementBaseComponent | OnStateFired | EMovementState, State | Multicast event delegate OnStateFired broadcast when state fired occurs. |
| UMovementBaseComponent | OnCooldownChanged | EMovementState, State, bool, bIsOnCooldown, float, RemainingCooldown, float, TotalCooldown | Multicast event delegate OnCooldownChanged broadcast when cooldown changed occurs. |
| UMovementBaseComponent | OnResourceUpdated | EMovementState, State, float, CurrentValue, float, MaxValue, float, NormalizedPercent | Multicast event delegate OnResourceUpdated broadcast when resource updated occurs. |
| UMovementBaseComponent | OnMovementRejected | EMovementState, State, FName, Reason | Multicast event delegate OnMovementRejected broadcast when movement rejected occurs. |
| UMovementBaseComponent | OnInputBindingTimedOut | void | Broadcast once when InputBindingRetrySeconds expires without a locally possessed EnhancedInputComponent. |
| UMovementCameraFXComponent | OnCameraFXLayerChanged | FName, LayerId, const FMovementCameraFXLayerSettings&, TargetLayerSettings | Fired when a named custom additive layer target changes. |
| UMovementCameraFXComponent | OnCameraFXReset | void | Fired when ResetCameraFX clears stack and custom layers. |
| UMovementCameraFXComponent | OnCameraStatePushed | EMovementState, State, FMovementCameraProfile, Profile | Fired when a movement state camera profile is pushed onto the stack. |
| UMovementCameraFXComponent | OnCameraStatePopped | EMovementState, State | Fired when a movement state camera profile is removed from the stack. |
| UMovementComboManagerComponent | OnComboUpdated | int32, ComboNumber, float, ComboTimeLeft | Multicast event delegate OnComboUpdated broadcast when combo updated occurs. |
| UMovementComboManagerComponent | OnComboDetailsUpdated | int32, ComboNumber, float, ComboTimeLeft, float, MaxComboTime, float, DecayRate | Multicast event delegate OnComboDetailsUpdated broadcast when combo details updated occurs. |
| UMovementStateGrappleComponent | OnGrappleEntered | FVector, GrapplePoint | Broadcast when a grapple hook attaches to an anchor point. |
| UMovementStateGrappleComponent | OnGrappleExited | float, CooldownSeconds | Broadcast when the grapple detaches, reporting the cooldown duration started. |
| UMovementStateGrappleComponent | OnGrappleStateChanged | bool, bIsGrappling | Broadcast whenever active grappling state toggles on or off. |
| UMovementStateSlideComponent | OnOverheadClearanceChanged | bool, bBlockedByOverhead | Broadcast when post-slide crouch lock under a low ceiling toggles on or off. |
| UMovementStateSlideComponent | OnSlideSpeedChanged | float, PlanarSpeed | Broadcast when horizontal speed changes significantly while sliding. |
| UMovementStateSprintComponent | OnStaminaChanged | float, CurrentStamina, float, MaxStamina | Broadcast whenever sprint stamina changes. |
| UMovementStateWallRunComponent | OnWallRunEntered | FVector, WallNormal | Broadcast when wall running begins with the detected wall normal. |
| UMovementStateWallRunComponent | OnWallRunExited | void | Broadcast when wall running ends. |
| UMovementSuiteComponent | OnMovementStateChanged | EMovementState, NewState, EMovementState, PreviousState | Multicast event delegate OnMovementStateChanged broadcast when movement state changed occurs. |
| UMovementSuiteComponent | OnMovementEntered | EMovementState, State, FName, CustomId | Multicast event delegate OnMovementEntered broadcast when movement entered occurs. |
| UMovementSuiteComponent | OnMovementExited | EMovementState, State, FName, CustomId, bool, bStartedCooldown | Multicast event delegate OnMovementExited broadcast when movement exited occurs. |
| UMovementSuiteComponent | OnMovementFired | EMovementState, State, FName, CustomId | Multicast event delegate OnMovementFired broadcast when movement fired occurs. |
| UMovementSuiteComponent | OnMovementRejected | EMovementState, State, FName, CustomId, FName, Reason | Multicast event delegate OnMovementRejected broadcast when movement rejected occurs. |
| UMovementSuiteComponent | OnMovementCooldownUpdated | EMovementState, State, bool, bIsOnCooldown, float, RemainingCooldown, float, TotalCooldown | Multicast event delegate OnMovementCooldownUpdated broadcast when movement cooldown updated occurs. |
| UMovementSuiteComponent | OnMovementResourceUpdated | EMovementState, State, float, CurrentValue, float, MaxValue, float, NormalizedPercent | Multicast event delegate OnMovementResourceUpdated broadcast when movement resource updated occurs. |
| UMovementSuiteComponent | OnMovementComboUpdated | int32, ComboNumber, float, ComboTimeLeft, float, MaxComboTime, float, DecayRate | Multicast event delegate OnMovementComboUpdated broadcast when movement combo updated occurs. |
| UMovementSuiteComponent | OnMovementSettingsApplied | EMovementState, State, FName, CustomId, const FMovementModuleSettings&, Settings | Multicast event delegate OnMovementSettingsApplied broadcast when movement settings applied occurs. |
| UMovementSuiteComponent | OnAnyMovementEntered | EMovementState, State | Multicast event delegate OnAnyMovementEntered broadcast when any movement entered occurs. |
| UMovementSuiteComponent | OnAnyMovementExited | EMovementState, State | Multicast event delegate OnAnyMovementExited broadcast when any movement exited occurs. |
| UMovementSuiteComponent | OnAnyMovementFired | EMovementState, State | Multicast event delegate OnAnyMovementFired broadcast when any movement fired occurs. |
| UMovementSuiteComponent | OnInputBindingTimedOut | void | Broadcast once when InputBindingRetrySeconds expires without a locally possessed EnhancedInputComponent. |

## Blueprint & C++ Interfaces

| Interface | Header | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- | --- |
| IMovementCharacterContract | MovementContract.h | GetMovementInput2D | BlueprintCallable, BlueprintNativeEvent | Return: FVector2D | Evaluates and returns get movement input2 d for Blueprint and C++ callers. |
| IMovementCharacterContract | MovementContract.h | GetMovementViewOrigin | BlueprintCallable, BlueprintNativeEvent | Return: FVector | Evaluates and returns get movement view origin for Blueprint and C++ callers. |
| IMovementCharacterContract | MovementContract.h | GetMovementViewDirection | BlueprintCallable, BlueprintNativeEvent | Return: FVector | Evaluates and returns get movement view direction for Blueprint and C++ callers. |
| IMovementListener | MovementContract.h | OnMovementStateEntered | BlueprintCallable, BlueprintNativeEvent | In: EMovementState NewState | Executes movement state entered for the owning actor or component. |
| IMovementListener | MovementContract.h | OnMovementStateExited | BlueprintCallable, BlueprintNativeEvent | In: EMovementState ExitedState | Executes movement state exited for the owning actor or component. |
| IMovementListener | MovementContract.h | OnMovementComboUpdated | BlueprintCallable, BlueprintNativeEvent | In: int32 NewCombo<br>In: float ComboTimeLeft<br>In: float MaxComboTime<br>In: float DecayRate | Executes movement combo updated for the owning actor or component. |
| IMovementModuleInterface | MovementContract.h | GetModuleMovementState | BlueprintCallable, BlueprintNativeEvent | Return: EMovementState | Evaluates and returns get module movement state for Blueprint and C++ callers. |
| IMovementModuleInterface | MovementContract.h | GetModuleCustomId | BlueprintCallable, BlueprintNativeEvent | Return: FName | Evaluates and returns get module custom id for Blueprint and C++ callers. |
| IMovementModuleInterface | MovementContract.h | IsExclusiveMovementState | BlueprintCallable, BlueprintNativeEvent | Return: bool | Evaluates and returns is exclusive movement state for Blueprint and C++ callers. |
| IMovementModuleInterface | MovementContract.h | IsModuleActive | BlueprintCallable, BlueprintNativeEvent | Return: bool | Evaluates and returns is module active for Blueprint and C++ callers. |
| IMovementModuleInterface | MovementContract.h | IsModuleOnCooldown | BlueprintCallable, BlueprintNativeEvent | Return: bool | Evaluates and returns is module on cooldown for Blueprint and C++ callers. |
| IMovementModuleInterface | MovementContract.h | IsAllowedToEnterModule | BlueprintCallable, BlueprintNativeEvent | Return: bool | Evaluates and returns is allowed to enter module for Blueprint and C++ callers. |
| IMovementModuleInterface | MovementContract.h | EnterMovementModule | BlueprintCallable, BlueprintNativeEvent | Return: bool | Executes enter movement module for the owning actor or component. |
| IMovementModuleInterface | MovementContract.h | ExitMovementModule | BlueprintCallable, BlueprintNativeEvent | In: bool bStartCooldown | Executes exit movement module for the owning actor or component. |
| IMovementModuleInterface | MovementContract.h | StepMovementModule | BlueprintCallable, BlueprintNativeEvent | In: float DeltaTime | Executes step movement module for the owning actor or component. |
| IMovementModuleInterface | MovementContract.h | OnModuleInputStarted | BlueprintCallable, BlueprintNativeEvent | None | Executes module input started for the owning actor or component. |
| IMovementModuleInterface | MovementContract.h | OnModuleInputTriggered | BlueprintCallable, BlueprintNativeEvent | None | Executes module input triggered for the owning actor or component. |
| IMovementModuleInterface | MovementContract.h | OnModuleInputCompleted | BlueprintCallable, BlueprintNativeEvent | None | Executes module input completed for the owning actor or component. |
| IMovementModuleInterface | MovementContract.h | GetModuleSettings | BlueprintCallable, BlueprintNativeEvent | Return: FMovementModuleSettings | Evaluates and returns get module settings for Blueprint and C++ callers. |
| IMovementModuleInterface | MovementContract.h | ApplyModuleSettings | BlueprintCallable, BlueprintNativeEvent | In: const FMovementModuleSettings& Settings | Executes apply module settings for the owning actor or component. |
| IMovementModuleInterface | MovementContract.h | GetModuleResourceState | BlueprintCallable, BlueprintNativeEvent | Out: float& OutCurrent<br>Out: float& OutMax<br>Return: bool | Evaluates and returns get module resource state for Blueprint and C++ callers. |

## Structs

| Struct | Header | Description |
| --- | --- | --- |
| FMovementCameraFXOffset | MovementCameraFXComponent.h | Additive camera offset applied on top of the live view (FOV degrees, camera-local location/rotation, spring-arm pull). |
| FMovementCameraFXLayerSettings | MovementCameraFXComponent.h | Target offset and per-layer blend speed for a named custom Camera FX layer. |
| FMovementCameraProfile | MovementTypes.h | Data structure FMovementCameraProfile storing movement camera profile configuration and runtime state. |
| FMovementModuleSettings | MovementTypes.h | Shared operational, input, camera, and combo settings interchangeable across movements via EMovementState or CustomId. Individual movement tuning variables keep their own properties and setters on each movement component. |
| FMovementCustomModuleEntry | MovementTypes.h | Entry allowing unlimited user-defined movement components (C++ or Blueprint subclasses of UMovementBaseComponent or any UActorComponent implementing UMovementModuleInterface) to be registered into UMovementSuiteComponent and driven by an assigned UInputAction. |

## Enums

| Enum | Values | Description |
| --- | --- | --- |
| EMovementState | None, Walk, Sprint, Slide, Grapple, WallRun, Dive, FastFlying, Jetpack, AirDash, BackDash, ForwardDash, TimeSlow, InAir, Jump, SprintJump, SlideJump, WallJump, DoubleJump, Custom | Enumeration EMovementState defining movement state modes and states. |
| EMovementInputPhase | Started, Triggered, Completed | Enumeration EMovementInputPhase defining movement input phase modes and states. |
