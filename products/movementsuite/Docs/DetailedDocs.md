# MovementSuite (v1.5.0) - Detailed API Reference

By **Twikia Studios** · UE 5.5 - 5.8 · Tested Platform: `Win64` · Single-Player Only (Not Network Replicated)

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

MovementSuite is built on a shared UMovementBaseComponent foundation with independent state components (Sprint, Slide, WallRun, Grapple, Dive, SlowFall, FastFlying) and ability components (Dashes, Jump, Jetpack). You can attach individual components for a lightweight setup or drop in UMovementSuiteComponent to orchestrate the full traversal suite together.

UMovementComboManagerComponent tracks chained traversal moves with decay timers and multiplier hooks, while UMovementTimeSlowManagerComponent and UMovementTimeDilationSubsystem coordinate global or local bullet-time transitions cleanly without fighting external time-dilation writers.

### Camera FX, Input & Contracts

UMovementSuiteCameraFXComponent and UMovementCameraFXComponent drive per-state FOV shifts, camera roll, and offset transitions across wall running, sliding, sprinting, grappling, diving, and dashing.

Every component supports both direct Enhanced Input asset assignment in Details and manual Blueprint/C++ triggers, plus IMovementCharacterContract and IMovementListener interfaces for custom rigs.

## 2. Classes, Components & Subsystems

| Class | Inherits From | Header | Description |
| --- | --- | --- | --- |
| UMovementAbilityAirDashComponent | public UMovementBaseComponent | MovementAbilityDashesComponent.h | Mid-air directional dash with short hop and post-dash XY dampening. |
| UMovementAbilityBackDashComponent | public UMovementBaseComponent | MovementAbilityDashesComponent.h | View-aligned backward evasive dash with velocity dampening. |
| UMovementAbilityForwardDashComponent | public UMovementBaseComponent | MovementAbilityDashesComponent.h | View-aligned forward dash that imparts physics/character knockback without combat damage. |
| UMovementAbilityJetpackComponent | public UMovementBaseComponent | MovementAbilityJetpackComponent.h | Fuel-based vertical jetpack thruster with falling recovery boost and automatic refill. |
| UMovementAbilityJumpComponent | public UMovementBaseComponent | MovementAbilityJumpComponent.h | Context-aware jump ability supporting normal, sprint (4x), slide (1.7x + boost), wall jump, and DFP double jump. |
| UMovementBaseComponent | public UActorComponent, public IMovementModuleInterface | MovementBaseComponent.h | Base movement component implementing IMovementModuleInterface. Supports both C++ subclassing and Blueprint inheritance (BlueprintNativeEvent overrides), automatic Enhanced Input binding, cooldown timers, camera FX, combo notifications, and suite coordination. |
| UMovementCameraModifier | public UCameraModifier | MovementCameraFXComponent.h | Player-camera modifier that applies summed additive offsets from UMovementCameraFXComponent. |
| UMovementCameraFXComponent | public UActorComponent | MovementCameraFXComponent.h | Stack-driven additive camera FOV, roll/offset smoothing, spring-arm length, and HUD slosh component. |
| UMovementComboManagerComponent | public UActorComponent | MovementComboManagerComponent.h | Tracks unique recent movement states (history length 5) with state-dependent decay rates. |
| AMovementGrappleSplineActor | public AActor | MovementGrappleSplineActor.h | Grapple visual actor matching Dying for Parts BP_GrappleSpline (chain spline mesh + hook static mesh with sag, velocity stiffness, and hook look-at rotation). |
| UMovementStateDiveComponent | public UMovementBaseComponent | MovementStateDiveComponent.h | Mid-air diving state accelerating downward along Z using framerate-corrected velocity change impulses. |
| UMovementStateFastFlyingComponent | public UMovementBaseComponent | MovementStateFastFlyingComponent.h | High-speed camera-steered flying state with time dilation slowdown and momentum exit dampening. |
| UMovementStateGrappleComponent | public UMovementBaseComponent | MovementStateGrappleComponent.h | Grapple hook state component supporting line-trace anchoring, radial pull/swing impulses, max duration, and visual spline feedback. |
| UMovementStateSlideComponent | public UMovementBaseComponent | MovementStateSlideComponent.h | Sliding state component managing low-friction boost, steering, slope impulses, and crouch state. |
| UMovementStateSprintComponent | public UMovementBaseComponent | MovementStateSprintComponent.h | Sprinting state component elevating MaxWalkSpeed and smoothly blending back on exit. |
| UMovementStateWallRunComponent | public UMovementBaseComponent | MovementStateWallRunComponent.h | Wall-running state component supporting 120cm sphere wall detection, plane velocity projection, and corner detection. |
| UMovementSuiteComponent | public UActorComponent | MovementSuiteComponent.h | Drop-in orchestrator component that provisions and coordinates all MovementSuite modules on any ACharacter, automatically binds Enhanced Input actions from Details/MovementSettings, routes shared inputs by priority (exact DyingForParts parity), broadcasts rich enum-based callbacks, and hosts unlimited extensible custom modules. |
| UMovementTimeDilationSubsystem | public UWorldSubsystem | MovementTimeDilationSubsystem.h | World-scoped ownership of overlapping MovementSuite time effects. |
| UMovementTimeSlowComponent | public UMovementBaseComponent | MovementTimeSlowComponent.h | Bullet-time global time dilation component with DFP PlayerTimeBoost, Hold/Toggle support, and resource regen. |

## 3. Complete Details Panel Configuration & Properties

| Owner | Property | Type | Category | Default | Description |
| --- | --- | --- | --- | --- | --- |
| UMovementAbilityAirDashComponent | DashDistance | float | Movement\|AirDash | 1200.0f | Configures dash distance (cm) under Movement\|AirDash. |
| UMovementAbilityAirDashComponent | AirDashUpwardImpulse | float | Movement\|AirDash | 400.0f | Configures air dash upward impulse (cm/s) under Movement\|AirDash. |
| UMovementAbilityAirDashComponent | DashDuration | float | Movement\|AirDash | 0.15f | Configures dash duration (seconds) under Movement\|AirDash. |
| UMovementAbilityAirDashComponent | EndingDampen | float | Movement\|AirDash | 0.7f | Configures ending dampen under Movement\|AirDash. |
| UMovementAbilityBackDashComponent | DashStrength | float | Movement\|BackDash | 3200.0f | Configures dash strength under Movement\|BackDash. |
| UMovementAbilityBackDashComponent | DampStrength | float | Movement\|BackDash | 0.3f | Configures damp strength under Movement\|BackDash. |
| UMovementAbilityForwardDashComponent | DashStrength | float | Movement\|ForwardDash | 2200.0f | Configures dash strength under Movement\|ForwardDash. |
| UMovementAbilityForwardDashComponent | DampStrength | float | Movement\|ForwardDash | 0.3f | Configures damp strength under Movement\|ForwardDash. |
| UMovementAbilityForwardDashComponent | ConeRadius | float | Movement\|ForwardDash | 250.0f | Configures cone radius (cm) under Movement\|ForwardDash. |
| UMovementAbilityForwardDashComponent | ConeReach | float | Movement\|ForwardDash | 350.0f | Configures cone reach under Movement\|ForwardDash. |
| UMovementAbilityForwardDashComponent | KnockbackStrength | float | Movement\|ForwardDash | 1200.0f | Configures knockback strength under Movement\|ForwardDash. |
| UMovementAbilityJetpackComponent | Strength | float | Movement\|Jetpack | 120.0f | Configures strength under Movement\|Jetpack. |
| UMovementAbilityJetpackComponent | MaxFuel | float | Movement\|Jetpack | 0.8f | Configures max fuel under Movement\|Jetpack. |
| UMovementAbilityJetpackComponent | FuelRefillRate | float | Movement\|Jetpack | 0.2f | Configures fuel refill rate under Movement\|Jetpack. |
| UMovementAbilityJetpackComponent | SuperStrength | float | Movement\|Jetpack | -0.8f | Configures super strength under Movement\|Jetpack. |
| UMovementAbilityJetpackComponent | MinFuelForStart | float | Movement\|Jetpack | 0.15f | Configures min fuel for start under Movement\|Jetpack. |
| UMovementAbilityJumpComponent | JumpHeight | float | Movement\|Jump | 700.0f | Configures jump height (cm) under Movement\|Jump. |
| UMovementAbilityJumpComponent | SprintJumpMultiplier | float | Movement\|Jump | 4.0f | Configures sprint jump multiplier (normalized/multiplier) under Movement\|Jump. |
| UMovementAbilityJumpComponent | SlideJumpMultiplier | float | Movement\|Jump | 1.7f | Configures slide jump multiplier (normalized/multiplier) under Movement\|Jump. |
| UMovementAbilityJumpComponent | SlideHorizontalBoost | float | Movement\|Jump | 1400.0f | Configures slide horizontal boost under Movement\|Jump. |
| UMovementAbilityJumpComponent | bEnableDoubleJump | bool | Movement\|Jump\|DoubleJump | true | Enables or gates enable double jump behavior. |
| UMovementAbilityJumpComponent | DoubleJumpZVelocity | float | Movement\|Jump\|DoubleJump | 4000.0f | Configures double jump z velocity (cm/s) under Movement\|Jump\|DoubleJump. |
| UMovementAbilityJumpComponent | DoubleJumpEndZDampen | float | Movement\|Jump\|DoubleJump | 0.4f | Configures double jump end z dampen under Movement\|Jump\|DoubleJump. |
| UMovementAbilityJumpComponent | DoubleJumpDampDelay | float | Movement\|Jump\|DoubleJump | 0.1f | Configures double jump damp delay (seconds) under Movement\|Jump\|DoubleJump. |
| UMovementAbilityJumpComponent | DoubleJumpCooldown | float | Movement\|Jump\|DoubleJump | 1.0f | Configures double jump cooldown (seconds) under Movement\|Jump\|DoubleJump. |
| UMovementAbilityJumpComponent | WallPushOffForce | float | Movement\|Jump\|WallJump | 1000.0f | Configures wall push off force (cm/s) under Movement\|Jump\|WallJump. |
| UMovementAbilityJumpComponent | WallUpForce | float | Movement\|Jump\|WallJump | 1500.0f | Configures wall up force (cm/s) under Movement\|Jump\|WallJump. |
| UMovementAbilityJumpComponent | BaseJumpHeightRef | float | Movement\|Jump\|WallJump | 700.0f | Configures base jump height ref (cm) under Movement\|Jump\|WallJump. |
| UMovementAbilityJumpComponent | ForwardMaintainFactor | float | Movement\|Jump\|WallJump | 650.0f | Configures forward maintain factor under Movement\|Jump\|WallJump. |
| UMovementAbilityJumpComponent | WallJumpCooldown | float | Movement\|Jump\|WallJump | 1.0f | Configures wall jump cooldown (seconds) under Movement\|Jump\|WallJump. |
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
| UMovementBaseComponent | ComboManager | TObjectPtr<UMovementComboManagerComponent> | General | nullptr | Configures combo manager. |
| UMovementBaseComponent | CameraFX | TObjectPtr<UMovementCameraFXComponent> | General | nullptr | Configures camera fx. |
| UMovementBaseComponent | SuiteCoordinator | TWeakObjectPtr<UMovementSuiteComponent> | General | - | Configures suite coordinator. |
| FMovementCameraFXOffset | FOVDegrees | float | CameraFX | 0.0f | Additive field of view in degrees on top of the camera's current FOV. |
| FMovementCameraFXOffset | LocationOffset | FVector | CameraFX | FVector::ZeroVector | Camera-local location offset in cm (X forward, Y right, Z up). |
| FMovementCameraFXOffset | RotationOffset | FRotator | CameraFX | FRotator::ZeroRotator | Camera-local rotation offset in degrees (Roll tilts about view forward). |
| FMovementCameraFXOffset | SpringArmLengthOffset | float | CameraFX | 0.0f | Positive spring-arm length offset in cm (pulls the camera back along view forward). |
| FMovementCameraFXLayerSettings | Offset | FMovementCameraFXOffset | CameraFX | - | Additive offset this layer blends toward. |
| FMovementCameraFXLayerSettings | BlendSpeed | float | CameraFX | 8.0f | Interpolation speed used when blending this layer's current offset toward Offset. |
| UMovementCameraModifier | Source | TWeakObjectPtr<UMovementCameraFXComponent> | General | - | Weak link to the Movement Camera FX component supplying offsets. |
| UMovementCameraFXComponent | bEnabled | bool | CameraFX | true | Enables or gates enabled behavior. |
| UMovementCameraFXComponent | BaseFOV | float | CameraFX | 90.0f | Reference FOV in degrees that movement profiles were authored against; profile FOV deltas add on top of the live camera FOV. |
| UMovementCameraFXComponent | MinSmoothSpeed | float | CameraFX | 4.0f | Configures min smooth speed (cm/s) under CameraFX. |
| UMovementCameraFXComponent | SloshInterpSpeed | float | CameraFX | 4.0f | Configures slosh interp speed (cm/s) under CameraFX. |
| UMovementCameraFXComponent | MaxWallTiltDegrees | float | CameraFX | 15.0f | Configures max wall tilt degrees (degrees) under CameraFX. |
| UMovementCameraFXComponent | MaxGrappleTiltDegrees | float | CameraFX | 12.0f | Configures max grapple tilt degrees (degrees) under CameraFX. |
| UMovementCameraFXComponent | SpringArm | TWeakObjectPtr<USpringArmComponent> | General | - | Configures spring arm. |
| UMovementCameraFXComponent | Camera | TWeakObjectPtr<UCameraComponent> | General | - | Configures camera. |
| UMovementCameraFXComponent | RegisteredModifier | TWeakObjectPtr<UMovementCameraModifier> | General | - | Configures registered modifier. |
| UMovementCameraFXComponent | CameraManager | TWeakObjectPtr<APlayerCameraManager> | General | - | Configures camera manager. |
| UMovementComboManagerComponent | bEnabled | bool | Combo | true | Enables or gates enabled behavior. |
| UMovementComboManagerComponent | InitialComboTime | float | Combo | 2.0f | Configures initial combo time (seconds) under Combo. |
| UMovementComboManagerComponent | MaxComboTime | float | Combo | 4.1f | Configures max combo time (seconds) under Combo. |
| UMovementComboManagerComponent | ComboSteepness | float | Combo | 0.03f | Configures combo steepness under Combo. |
| UMovementComboManagerComponent | BaseComboScale | float | Combo | 0.6f | Configures base combo scale (normalized/multiplier) under Combo. |
| UMovementComboManagerComponent | MaxHistoryLength | int32 | Combo | 5 | Configures max history length (cm) under Combo. |
| UMovementComboManagerComponent | SuiteCoordinator | TWeakObjectPtr<UMovementSuiteComponent> | General | - | Configures suite coordinator. |
| AMovementGrappleSplineActor | Sphere | TObjectPtr<USphereComponent> | Grapple\|Spline | - | Configures sphere under Grapple\|Spline. |
| AMovementGrappleSplineActor | SplineMesh | TObjectPtr<USplineMeshComponent> | Grapple\|Spline | - | Configures spline mesh under Grapple\|Spline. |
| AMovementGrappleSplineActor | HookMesh | TObjectPtr<UStaticMeshComponent> | Grapple\|Spline | - | Configures hook mesh under Grapple\|Spline. |
| AMovementGrappleSplineActor | SplineComponent | TObjectPtr<USplineComponent> | Grapple\|Spline | - | Configures spline component under Grapple\|Spline. |
| AMovementGrappleSplineActor | Heaviness | float | Grapple\|Tuning | 150.0f | Sag heaviness multiplier matching DFP BP_GrappleSpline. |
| AMovementGrappleSplineActor | VelocityStiffness | float | Grapple\|Tuning | 0.0f | Player velocity sag stiffness factor. |
| AMovementGrappleSplineActor | Sway | float | Grapple\|Tuning | 0.0f | Optional harmonic sway amplitude. |
| AMovementGrappleSplineActor | SwaySpeed | float | Grapple\|Tuning | 0.0f | Optional harmonic sway speed. |
| AMovementGrappleSplineActor | Thickness | FVector2D | Grapple\|Tuning | FVector2D(0.075, 0.075) | Cross-sectional scale of the chain spline mesh. |
| AMovementGrappleSplineActor | Gravity | FVector | Grapple\|Tuning | FVector(0.0, 0.0, -980.0) | Gravity vector used for cable sag calculation. |
| UMovementStateDiveComponent | FallAcceleration | float | Movement\|Dive | -400.0f | Configures fall acceleration (normalized/multiplier) under Movement\|Dive. |
| UMovementStateFastFlyingComponent | FlySpeed | float | Movement\|FastFly | 20000.0f | Configures fly speed (cm/s) under Movement\|FastFly. |
| UMovementStateFastFlyingComponent | TurnSpeed | float | Movement\|FastFly | 5.0f | Configures turn speed (cm/s) under Movement\|FastFly. |
| UMovementStateFastFlyingComponent | MaxFlyTime | float | Movement\|FastFly | 1.2f | Configures max fly time (seconds) under Movement\|FastFly. |
| UMovementStateFastFlyingComponent | ExitDampener | float | Movement\|FastFly | 0.4f | Configures exit dampener under Movement\|FastFly. |
| UMovementStateFastFlyingComponent | EntryTimeDilation | float | Movement\|FastFly | 0.5f | Configures entry time dilation (seconds) under Movement\|FastFly. |
| UMovementStateGrappleComponent | GrappleLength | float | Movement\|Grapple | 7000.0f | Configures grapple length (cm) under Movement\|Grapple. |
| UMovementStateGrappleComponent | GrappleStrengthMultiplier | float | Movement\|Grapple | 1.0f | Configures grapple strength multiplier (normalized/multiplier) under Movement\|Grapple. |
| UMovementStateGrappleComponent | SwingingStrength | float | Movement\|Grapple | 15.0f | Configures swinging strength under Movement\|Grapple. |
| UMovementStateGrappleComponent | PullStrength | float | Movement\|Grapple | 8.0f | Configures pull strength under Movement\|Grapple. |
| UMovementStateGrappleComponent | StopDistance | float | Movement\|Grapple | 250.0f | Configures stop distance (cm) under Movement\|Grapple. |
| UMovementStateGrappleComponent | GrappleDuration | float | Movement\|Grapple | 2.0f | Maximum grapple hold duration in seconds before auto-detach (DFP BASE_GRAPPLE_DURATION = 2.0s). |
| UMovementStateGrappleComponent | SplineRelativeOffset | FVector | Movement\|Grapple\|Visuals | FVector(-60.0f, -22.0f, 10.0f) | Relative offset of the grapple spline origin when auto-spawned on the character (DFP (-60, -22, 10)). |
| UMovementStateGrappleComponent | SplineActor | TObjectPtr<AMovementGrappleSplineActor> | General | nullptr | Configures spline actor. |
| UMovementStateGrappleComponent | SplineChildActorComp | TWeakObjectPtr<UChildActorComponent> | General | - | Configures spline child actor comp. |
| UMovementStateSlideComponent | InitialBoost | float | Movement\|Slide | 800.0f | Configures initial boost under Movement\|Slide. |
| UMovementStateSlideComponent | MinSlideSpeed | float | Movement\|Slide | 700.0f | Configures min slide speed (cm/s) under Movement\|Slide. |
| UMovementStateSlideComponent | TurnSpeed | float | Movement\|Slide | 1.5f | Configures turn speed (cm/s) under Movement\|Slide. |
| UMovementStateSlideComponent | DecelerationTick | float | Movement\|Slide | 0.12f | Configures deceleration tick (normalized/multiplier) under Movement\|Slide. |
| UMovementStateSlideComponent | DownhillImpulse | float | Movement\|Slide | 30.0f | Configures downhill impulse (cm/s) under Movement\|Slide. |
| UMovementStateSlideComponent | UphillImpulse | float | Movement\|Slide | -20.0f | Configures uphill impulse (cm/s) under Movement\|Slide. |
| UMovementStateSprintComponent | SprintSpeed | float | Movement\|Sprint | 2000.0f | Configures sprint speed (cm/s) under Movement\|Sprint. |
| UMovementStateSprintComponent | ExitInterpSpeed | float | Movement\|Sprint | 5.0f | Configures exit interp speed (cm/s) under Movement\|Sprint. |
| UMovementStateSprintComponent | ExitSnapTolerance | float | Movement\|Sprint | 25.0f | Configures exit snap tolerance under Movement\|Sprint. |
| UMovementStateWallRunComponent | bAutoDetectWalls | bool | WallRun\|Setup | false | Detect walls while airborne with movement input. Disable for explicit state orchestration. |
| UMovementStateWallRunComponent | bWallRunAllowed | bool | WallRun\|Setup | true | Gates whether wall running is allowed to enter or continue. Toggle from state machines or Blueprints without removing input bindings. |
| UMovementStateWallRunComponent | WallRunSpeed | float | Movement\|WallRun | 2500.0f | Configures wall run speed (cm/s) under Movement\|WallRun. |
| UMovementStateWallRunComponent | ZDampening | float | Movement\|WallRun | 0.2f | Configures z dampening under Movement\|WallRun. |
| UMovementStateWallRunComponent | WallDetectionRadius | float | Movement\|WallRun | 120.0f | Configures wall detection radius (cm) under Movement\|WallRun. |
| UMovementStateWallRunComponent | MaxWallNormalZ | float | Movement\|WallRun | 0.3f | Configures max wall normal z under Movement\|WallRun. |
| UMovementStateWallRunComponent | CornerNormalDotThreshold | float | Movement\|WallRun | 0.85f | Configures corner normal dot threshold under Movement\|WallRun. |
| UMovementSuiteComponent | bConfigureCharacterCrouch | bool | MovementSuite\|Setup | true | Enables or gates configure character crouch behavior. |
| UMovementSuiteComponent | bApplyDefaultCharacterMovementTuning | bool | MovementSuite\|Setup | true | Applies DyingForParts CharacterMovementComponent defaults on BeginPlay (WalkSpeed=800, AirControl=2, GravityScale=3.25, etc.). |
| UMovementSuiteComponent | DefaultMappingContext | TObjectPtr<UInputMappingContext> | MovementSuite\|Input | nullptr | Primary Enhanced Input mapping context automatically registered when initializing input bindings. |
| UMovementSuiteComponent | DefaultMappingPriority | int32 | MovementSuite\|Input | 0 | Configures default mapping priority under MovementSuite\|Input. |
| UMovementSuiteComponent | AdditionalMappingContext | TObjectPtr<UInputMappingContext> | MovementSuite\|Input | nullptr | Optional secondary mapping context (e.g. IMC_MouseLook) automatically registered alongside DefaultMappingContext. |
| UMovementSuiteComponent | AdditionalMappingPriority | int32 | MovementSuite\|Input | 1 | Configures additional mapping priority under MovementSuite\|Input. |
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
| UMovementSuiteComponent | ActiveModule | TWeakObjectPtr<UActorComponent> | General | - | Configures active module. |
| UMovementSuiteComponent | CameraFX | TObjectPtr<UMovementCameraFXComponent> | General | nullptr | Configures camera fx. |
| UMovementSuiteComponent | ComboManager | TObjectPtr<UMovementComboManagerComponent> | General | nullptr | Configures combo manager. |
| UMovementSuiteComponent | SprintState | TObjectPtr<UMovementStateSprintComponent> | General | nullptr | Configures sprint state. |
| UMovementSuiteComponent | SlideState | TObjectPtr<UMovementStateSlideComponent> | General | nullptr | Configures slide state. |
| UMovementSuiteComponent | WallRunState | TObjectPtr<UMovementStateWallRunComponent> | General | nullptr | Configures wall run state. |
| UMovementSuiteComponent | GrappleState | TObjectPtr<UMovementStateGrappleComponent> | General | nullptr | Configures grapple state. |
| UMovementSuiteComponent | DiveState | TObjectPtr<UMovementStateDiveComponent> | General | nullptr | Configures dive state. |
| UMovementSuiteComponent | FastFlyState | TObjectPtr<UMovementStateFastFlyingComponent> | General | nullptr | Configures fast fly state. |
| UMovementSuiteComponent | JumpAbility | TObjectPtr<UMovementAbilityJumpComponent> | General | nullptr | Configures jump ability. |
| UMovementSuiteComponent | JetpackAbility | TObjectPtr<UMovementAbilityJetpackComponent> | General | nullptr | Configures jetpack ability. |
| UMovementSuiteComponent | AirDashAbility | TObjectPtr<UMovementAbilityAirDashComponent> | General | nullptr | Configures air dash ability. |
| UMovementSuiteComponent | BackDashAbility | TObjectPtr<UMovementAbilityBackDashComponent> | General | nullptr | Configures back dash ability. |
| UMovementSuiteComponent | ForwardDashAbility | TObjectPtr<UMovementAbilityForwardDashComponent> | General | nullptr | Configures forward dash ability. |
| UMovementSuiteComponent | TimeSlowAbility | TObjectPtr<UMovementTimeSlowComponent> | General | nullptr | Configures time slow ability (seconds). |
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
| UMovementAbilityAirDashComponent | TryAirDash | BlueprintCallable | Return: bool | Launches the falling character along input direction and schedules post-dash XY dampening. |
| UMovementAbilityAirDashComponent | FinishAirDash | BlueprintCallable | None | Completes the dash early, applies EndingDampen to XY velocity, and starts cooldown. |
| UMovementAbilityAirDashComponent | SetDashDistance | BlueprintCallable | In: float InDashDistance | Individual tuning setters. |
| UMovementAbilityAirDashComponent | SetAirDashUpwardImpulse | BlueprintCallable | In: float InImpulse | Executes set air dash upward impulse for the owning actor or component. |
| UMovementAbilityAirDashComponent | SetDashDuration | BlueprintCallable | In: float InDuration | Executes set dash duration for the owning actor or component. |
| UMovementAbilityAirDashComponent | SetEndingDampen | BlueprintCallable | In: float InDampen | Executes set ending dampen for the owning actor or component. |
| UMovementAbilityBackDashComponent | TryBackDash | BlueprintCallable | Return: bool | Dampens velocity and applies a backward view-aligned impulse. |
| UMovementAbilityBackDashComponent | SetDashStrength | BlueprintCallable | In: float InStrength | Individual tuning setters. |
| UMovementAbilityBackDashComponent | SetDampStrength | BlueprintCallable | In: float InDamp | Executes set damp strength for the owning actor or component. |
| UMovementAbilityForwardDashComponent | TryForwardDash | BlueprintCallable | Return: bool | Dashes forward and applies radial knockback to nearby characters and simulating primitives. |
| UMovementAbilityForwardDashComponent | GetLastKnockbackCount | BlueprintPure | Return: int32 | Returns number of bodies knocked back during the most recent forward dash. |
| UMovementAbilityForwardDashComponent | SetDashStrength | BlueprintCallable | In: float InStrength | Individual tuning setters. |
| UMovementAbilityForwardDashComponent | SetDampStrength | BlueprintCallable | In: float InDamp | Executes set damp strength for the owning actor or component. |
| UMovementAbilityForwardDashComponent | SetConeRadius | BlueprintCallable | In: float InRadius | Executes set cone radius for the owning actor or component. |
| UMovementAbilityForwardDashComponent | SetConeReach | BlueprintCallable | In: float InReach | Executes set cone reach for the owning actor or component. |
| UMovementAbilityForwardDashComponent | SetKnockbackStrength | BlueprintCallable | In: float InKnockback | Executes set knockback strength for the owning actor or component. |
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
| UMovementAbilityJumpComponent | IsOnWallJumpCooldown | BlueprintPure | Return: bool | Returns true when wall jump cooldown timer is currently active. |
| UMovementAbilityJumpComponent | IsOnDoubleJumpCooldown | BlueprintPure | Return: bool | Returns true when double jump cooldown timer is currently active. |
| UMovementAbilityJumpComponent | GetLastJumpVariant | BlueprintPure | Return: EMovementState | Returns the most recently executed jump variant (Jump, SprintJump, SlideJump, WallJump, DoubleJump). |
| UMovementAbilityJumpComponent | SetJumpHeight | BlueprintCallable | In: float InJumpHeight | Individual tuning setters. |
| UMovementAbilityJumpComponent | SetSprintJumpMultiplier | BlueprintCallable | In: float InMultiplier | Executes set sprint jump multiplier for the owning actor or component. |
| UMovementAbilityJumpComponent | SetSlideJumpMultiplier | BlueprintCallable | In: float InMultiplier | Executes set slide jump multiplier for the owning actor or component. |
| UMovementAbilityJumpComponent | SetSlideHorizontalBoost | BlueprintCallable | In: float InBoost | Executes set slide horizontal boost for the owning actor or component. |
| UMovementAbilityJumpComponent | SetDoubleJumpEnabled | BlueprintCallable | In: bool bInEnabled | Executes set double jump enabled for the owning actor or component. |
| UMovementAbilityJumpComponent | SetDoubleJumpZVelocity | BlueprintCallable | In: float InZVelocity | Executes set double jump z velocity for the owning actor or component. |
| UMovementAbilityJumpComponent | SetDoubleJumpEndZDampen | BlueprintCallable | In: float InDampen | Executes set double jump end z dampen for the owning actor or component. |
| UMovementAbilityJumpComponent | SetDoubleJumpDampDelay | BlueprintCallable | In: float InDelay | Executes set double jump damp delay for the owning actor or component. |
| UMovementAbilityJumpComponent | SetDoubleJumpCooldown | BlueprintCallable | In: float InCooldown | Executes set double jump cooldown for the owning actor or component. |
| UMovementAbilityJumpComponent | SetWallPushOffForce | BlueprintCallable | In: float InForce | Executes set wall push off force for the owning actor or component. |
| UMovementAbilityJumpComponent | SetWallUpForce | BlueprintCallable | In: float InForce | Executes set wall up force for the owning actor or component. |
| UMovementAbilityJumpComponent | SetBaseJumpHeightRef | BlueprintCallable | In: float InRef | Executes set base jump height ref for the owning actor or component. |
| UMovementAbilityJumpComponent | SetForwardMaintainFactor | BlueprintCallable | In: float InFactor | Executes set forward maintain factor for the owning actor or component. |
| UMovementAbilityJumpComponent | SetWallJumpCooldown | BlueprintCallable | In: float InCooldown | Executes set wall jump cooldown for the owning actor or component. |
| UMovementBaseComponent | RebindInput | BlueprintCallable | None | Rebinds input if InputAction is changed at runtime. |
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
| UMovementStateGrappleComponent | TryEnterGrapple | BlueprintCallable | Return: bool | Executes try enter grapple for the owning actor or component. |
| UMovementStateGrappleComponent | TryEnterGrappleAtPoint | BlueprintCallable | In: const FVector& AnchorPoint<br>Return: bool | Executes try enter grapple at point for the owning actor or component. |
| UMovementStateGrappleComponent | ExitGrapple | BlueprintCallable | None | Executes exit grapple for the owning actor or component. |
| UMovementStateGrappleComponent | StepGrapple | BlueprintCallable | In: float DeltaTime | Executes step grapple for the owning actor or component. |
| UMovementStateGrappleComponent | SetSplineActor | BlueprintCallable | In: AMovementGrappleSplineActor* InSplineActor | Executes set spline actor for the owning actor or component. |
| UMovementStateGrappleComponent | SetSplineChildActorComponent | BlueprintCallable | In: UChildActorComponent* InChildActorComp | Executes set spline child actor component for the owning actor or component. |
| UMovementStateGrappleComponent | GetSplineActor | BlueprintPure | Return: AMovementGrappleSplineActor* | Evaluates and returns get spline actor for Blueprint and C++ callers. |
| UMovementStateGrappleComponent | GetGrapplePoint | BlueprintPure | Return: FVector | Evaluates and returns get grapple point for Blueprint and C++ callers. |
| UMovementStateGrappleComponent | GetRemainingGrappleTime | BlueprintPure | Return: float | Evaluates and returns get remaining grapple time for Blueprint and C++ callers. |
| UMovementStateGrappleComponent | SetGrappleLength | BlueprintCallable | In: float InLength | Executes set grapple length for the owning actor or component. |
| UMovementStateGrappleComponent | SetGrappleStrengthMultiplier | BlueprintCallable | In: float InMultiplier | Executes set grapple strength multiplier for the owning actor or component. |
| UMovementStateGrappleComponent | SetSwingingStrength | BlueprintCallable | In: float InStrength | Executes set swinging strength for the owning actor or component. |
| UMovementStateGrappleComponent | SetPullStrength | BlueprintCallable | In: float InStrength | Executes set pull strength for the owning actor or component. |
| UMovementStateGrappleComponent | SetStopDistance | BlueprintCallable | In: float InDistance | Executes set stop distance for the owning actor or component. |
| UMovementStateGrappleComponent | SetGrappleDuration | BlueprintCallable | In: float InDuration | Executes set grapple duration for the owning actor or component. |
| UMovementStateGrappleComponent | SetSplineRelativeOffset | BlueprintCallable | In: const FVector& InOffset | Executes set spline relative offset for the owning actor or component. |
| UMovementStateSlideComponent | TryEnterSlide | BlueprintCallable | Return: bool | Attempts to enter slide state, zeroing ground friction, boosting horizontally, and crouching. |
| UMovementStateSlideComponent | ExitSlide | BlueprintCallable | None | Exits slide, restores saved movement parameters, un-crouches, and starts cooldown. |
| UMovementStateSlideComponent | StepSlide | BlueprintCallable | In: float DeltaTime | Advances slide steering, speed decay, and slope impulses for DeltaTime seconds. |
| UMovementStateSlideComponent | SetInitialBoost | BlueprintCallable | In: float InInitialBoost | Individual tuning setters. |
| UMovementStateSlideComponent | SetMinSlideSpeed | BlueprintCallable | In: float InMinSlideSpeed | Executes set min slide speed for the owning actor or component. |
| UMovementStateSlideComponent | SetTurnSpeed | BlueprintCallable | In: float InTurnSpeed | Executes set turn speed for the owning actor or component. |
| UMovementStateSlideComponent | SetDecelerationTick | BlueprintCallable | In: float InDecelerationTick | Executes set deceleration tick for the owning actor or component. |
| UMovementStateSlideComponent | SetDownhillImpulse | BlueprintCallable | In: float InDownhillImpulse | Executes set downhill impulse for the owning actor or component. |
| UMovementStateSlideComponent | SetUphillImpulse | BlueprintCallable | In: float InUphillImpulse | Executes set uphill impulse for the owning actor or component. |
| UMovementStateSprintComponent | TryEnterSprint | BlueprintCallable | Return: bool | Begins sprinting, saving the initial MaxWalkSpeed and raising it to SprintSpeed. |
| UMovementStateSprintComponent | ExitSprint | BlueprintCallable | None | Begins exiting sprint so MaxWalkSpeed blends smoothly back to the initial walk speed. |
| UMovementStateSprintComponent | StepSprint | BlueprintCallable | In: float DeltaTime | Advances sprint exit interpolation by DeltaTime seconds. |
| UMovementStateSprintComponent | SetSprintSpeed | BlueprintCallable | In: float InSprintSpeed | Individual tuning setters. |
| UMovementStateSprintComponent | SetExitInterpSpeed | BlueprintCallable | In: float InExitInterpSpeed | Executes set exit interp speed for the owning actor or component. |
| UMovementStateSprintComponent | SetExitSnapTolerance | BlueprintCallable | In: float InExitSnapTolerance | Executes set exit snap tolerance for the owning actor or component. |
| UMovementStateWallRunComponent | CheckIfNearWall | BlueprintCallable | Out: FVector& OutWallNormal<br>Return: bool | Checks whether a vertical surface lies within WallDetectionRadius and outputs its normal. |
| UMovementStateWallRunComponent | CheckIfCorner | BlueprintCallable | In: const FVector& WallNormal<br>Out: FVector& OutCornerNormal<br>Return: bool | Casts a 120cm angled forward-into-wall probe matching DyingForParts corner detection. |
| UMovementStateWallRunComponent | TryEnterWallRun | BlueprintCallable | Return: bool | Attempts to enter wall running when allowed, falling, off cooldown, and adjacent to a vertical surface. |
| UMovementStateWallRunComponent | SetWallRunAllowed | BlueprintCallable | In: bool bAllowed | Enables or disables wall-run permission at runtime; exits an active wall run when set to false. |
| UMovementStateWallRunComponent | IsWallRunAllowed | BlueprintPure | Return: bool | Returns true when wall running is currently permitted by bWallRunAllowed. |
| UMovementStateWallRunComponent | ExitWallRun | BlueprintCallable | In: bool bStartCooldown = true | Exits wall running and starts the 0.3s cooldown timer when bStartCooldown is true. |
| UMovementStateWallRunComponent | StepWallRun | BlueprintCallable | In: float DeltaTime | Updates velocity along the active wall plane and updates camera tilt. |
| UMovementStateWallRunComponent | GetCurrentWallNormal | BlueprintPure | Return: FVector | Returns the world impact normal of the active wall. |
| UMovementStateWallRunComponent | SetWallRunSpeed | BlueprintCallable | In: float InWallRunSpeed | Individual tuning setters. |
| UMovementStateWallRunComponent | SetZDampening | BlueprintCallable | In: float InZDampening | Executes set z dampening for the owning actor or component. |
| UMovementStateWallRunComponent | SetWallDetectionRadius | BlueprintCallable | In: float InRadius | Executes set wall detection radius for the owning actor or component. |
| UMovementStateWallRunComponent | SetMaxWallNormalZ | BlueprintCallable | In: float InMaxWallNormalZ | Executes set max wall normal z for the owning actor or component. |
| UMovementStateWallRunComponent | SetCornerNormalDotThreshold | BlueprintCallable | In: float InThreshold | Executes set corner normal dot threshold for the owning actor or component. |
| UMovementStateWallRunComponent | SetAutoDetectWalls | BlueprintCallable | In: bool bInAutoDetect | Executes set auto detect walls for the owning actor or component. |
| UMovementSuiteComponent | InitializeSuite | BlueprintCallable | None | Discovers or spawns all enabled movement modules on the owning ACharacter, applies settings, and binds inputs. |
| UMovementSuiteComponent | RefreshInputBindings | BlueprintCallable | None | Rebuilds Enhanced Input bindings across all built-in and custom modules. |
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
| UMovementBaseComponent | OnStateEntered | EMovementState, State | Multicast event delegate OnStateEntered broadcast when state entered occurs. |
| UMovementBaseComponent | OnStateExited | EMovementState, State | Multicast event delegate OnStateExited broadcast when state exited occurs. |
| UMovementBaseComponent | OnStateFired | EMovementState, State | Multicast event delegate OnStateFired broadcast when state fired occurs. |
| UMovementBaseComponent | OnCooldownChanged | EMovementState, State, bool, bIsOnCooldown, float, RemainingCooldown, float, TotalCooldown | Multicast event delegate OnCooldownChanged broadcast when cooldown changed occurs. |
| UMovementBaseComponent | OnResourceUpdated | EMovementState, State, float, CurrentValue, float, MaxValue, float, NormalizedPercent | Multicast event delegate OnResourceUpdated broadcast when resource updated occurs. |
| UMovementBaseComponent | OnMovementRejected | EMovementState, State, FName, Reason | Multicast event delegate OnMovementRejected broadcast when movement rejected occurs. |
| UMovementCameraFXComponent | OnCameraFXLayerChanged | FName, LayerId, const FMovementCameraFXLayerSettings&, TargetLayerSettings | Fired when a named custom additive layer target changes. |
| UMovementCameraFXComponent | OnCameraFXReset | void | Fired when ResetCameraFX clears stack and custom layers. |
| UMovementCameraFXComponent | OnCameraStatePushed | EMovementState, State, FMovementCameraProfile, Profile | Fired when a movement state camera profile is pushed onto the stack. |
| UMovementCameraFXComponent | OnCameraStatePopped | EMovementState, State | Fired when a movement state camera profile is removed from the stack. |
| UMovementComboManagerComponent | OnComboUpdated | int32, ComboNumber, float, ComboTimeLeft | Multicast event delegate OnComboUpdated broadcast when combo updated occurs. |
| UMovementComboManagerComponent | OnComboDetailsUpdated | int32, ComboNumber, float, ComboTimeLeft, float, MaxComboTime, float, DecayRate | Multicast event delegate OnComboDetailsUpdated broadcast when combo details updated occurs. |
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

## Blueprint & C++ Interfaces

| Interface | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| IMovementCharacterContract | GetMovementInput2D | BlueprintCallable, BlueprintNativeEvent | Return: FVector2D | Evaluates and returns get movement input2 d for Blueprint and C++ callers. |
| IMovementCharacterContract | GetMovementViewOrigin | BlueprintCallable, BlueprintNativeEvent | Return: FVector | Evaluates and returns get movement view origin for Blueprint and C++ callers. |
| IMovementCharacterContract | GetMovementViewDirection | BlueprintCallable, BlueprintNativeEvent | Return: FVector | Evaluates and returns get movement view direction for Blueprint and C++ callers. |
| IMovementListener | OnMovementStateEntered | BlueprintCallable, BlueprintNativeEvent | In: EMovementState NewState | Executes movement state entered for the owning actor or component. |
| IMovementListener | OnMovementStateExited | BlueprintCallable, BlueprintNativeEvent | In: EMovementState ExitedState | Executes movement state exited for the owning actor or component. |
| IMovementListener | OnMovementComboUpdated | BlueprintCallable, BlueprintNativeEvent | In: int32 NewCombo<br>In: float ComboTimeLeft<br>In: float MaxComboTime<br>In: float DecayRate | Executes movement combo updated for the owning actor or component. |
| IMovementModuleInterface | GetModuleMovementState | BlueprintCallable, BlueprintNativeEvent | Return: EMovementState | Evaluates and returns get module movement state for Blueprint and C++ callers. |
| IMovementModuleInterface | GetModuleCustomId | BlueprintCallable, BlueprintNativeEvent | Return: FName | Evaluates and returns get module custom id for Blueprint and C++ callers. |
| IMovementModuleInterface | IsExclusiveMovementState | BlueprintCallable, BlueprintNativeEvent | Return: bool | Evaluates and returns is exclusive movement state for Blueprint and C++ callers. |
| IMovementModuleInterface | IsModuleActive | BlueprintCallable, BlueprintNativeEvent | Return: bool | Evaluates and returns is module active for Blueprint and C++ callers. |
| IMovementModuleInterface | IsModuleOnCooldown | BlueprintCallable, BlueprintNativeEvent | Return: bool | Evaluates and returns is module on cooldown for Blueprint and C++ callers. |
| IMovementModuleInterface | IsAllowedToEnterModule | BlueprintCallable, BlueprintNativeEvent | Return: bool | Evaluates and returns is allowed to enter module for Blueprint and C++ callers. |
| IMovementModuleInterface | EnterMovementModule | BlueprintCallable, BlueprintNativeEvent | Return: bool | Executes enter movement module for the owning actor or component. |
| IMovementModuleInterface | ExitMovementModule | BlueprintCallable, BlueprintNativeEvent | In: bool bStartCooldown | Executes exit movement module for the owning actor or component. |
| IMovementModuleInterface | StepMovementModule | BlueprintCallable, BlueprintNativeEvent | In: float DeltaTime | Executes step movement module for the owning actor or component. |
| IMovementModuleInterface | OnModuleInputStarted | BlueprintCallable, BlueprintNativeEvent | None | Executes module input started for the owning actor or component. |
| IMovementModuleInterface | OnModuleInputTriggered | BlueprintCallable, BlueprintNativeEvent | None | Executes module input triggered for the owning actor or component. |
| IMovementModuleInterface | OnModuleInputCompleted | BlueprintCallable, BlueprintNativeEvent | None | Executes module input completed for the owning actor or component. |
| IMovementModuleInterface | GetModuleSettings | BlueprintCallable, BlueprintNativeEvent | Return: FMovementModuleSettings | Evaluates and returns get module settings for Blueprint and C++ callers. |
| IMovementModuleInterface | ApplyModuleSettings | BlueprintCallable, BlueprintNativeEvent | In: const FMovementModuleSettings& Settings | Executes apply module settings for the owning actor or component. |
| IMovementModuleInterface | GetModuleResourceState | BlueprintCallable, BlueprintNativeEvent | Out: float& OutCurrent<br>Out: float& OutMax<br>Return: bool | Evaluates and returns get module resource state for Blueprint and C++ callers. |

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
