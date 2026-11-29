# Grapple (v1.3.0) - Detailed Methods & APIs

- **Author:** Twikia Studios
- **Supported Engine Versions:** Unreal Engine 5.5 - 5.8
- **User Guide:** https://twikiastudios.com/products/grapple/
- **Support:** https://discord.com/channels/1404270114395914301/1576331468744036492

> Complete technical reference documenting every public class, component, Details panel property, Blueprint/C++ method, delegate, interface, struct, and enum shipped in **Grapple v1.3.0**.

---

## 1. Architecture & Feature Breakdown

### Architecture & Core Systems

Grapple is split into three focused runtime building blocks: `UGrappleComponent` (state machine, aim raycasts, exponential pull and WASD perpendicular swing forces, auto-release distance, duration timer, cooldown timer, and `bGrappleAllowed` runtime permission gate), `UGrappleCameraFXComponent` (smooth FOV widening and lateral camera roll toward the tether), and `AGrappleSplineActor` (procedural sagging rope spline and hook mesh).

Every tunable is exposed on the Details panel and editable at runtime from Blueprint or C++. Enhanced Input bindings are optional: assign `InputMappingContext` and `IA_Grapple` on `UGrappleComponent` for zero-graph input handling, or leave `IA_Grapple` unset and drive `TryEnterGrapple()` and `ExitGrapple()` directly from custom Blueprint or C++ input handlers.

Use `SetGrappleAllowed(bool)` or `bGrappleAllowed` to gate grapple entry during stun, stamina depletion, or scripted zones cleanly (disabling while tethered detaches immediately). Switch `TraceChannel` on `UGrappleComponent` to a custom `Grapple` collision trace channel in Project Settings so surfaces configured to `Ignore` that channel do not respond to grapple traces.

### Physics, Framing & Contracts

All pull and swing impulses pass through `VectorFrameRateCorrection(BaseImpulse, DeltaTime)`, normalizing movement to a 60 FPS reference step so swing arcs and pull distances remain consistent across 30, 60, 120, and 240 FPS.

Custom pawns or rope actors can implement `IGrappleCharacterContract`, `IGrappleSplineContract`, and `IGrappleListener` to override view origin, aim direction, anchor socket location, or react to attach/detach events without subclassing.

---

## 2. Classes, Components & Subsystems (3)

| Class | Inherits From | Header | Description |
| --- | --- | --- | --- |
| `UGrappleCameraFXComponent` | `public UActorComponent, public IGrappleListener` | `GrappleCameraFXComponent.h` | Smoothly tilts camera roll toward the grapple tether and widens FOV while swinging. |
| `UGrappleComponent` | `public UActorComponent` | `GrappleComponent.h` | Standalone first-person grapple state, physics-inspired pull/swing, auto-release, and cooldown component for `ACharacter` owners. |
| `AGrappleSplineActor` | `public AActor, public IGrappleSplineContract` | `GrappleSplineActor.h` | Procedural sagging rope tether and hook actor implementing `IGrappleSplineContract` for `UGrappleComponent`. |

---

## 3. Complete Details Panel Configuration & Properties (31)

| Owner | Property | Type | Category | Default | Description |
| --- | --- | --- | --- | --- | --- |
| `UGrappleCameraFXComponent` | `GrappleFOVOffset` | `float` | `Configs` | `10.0f` | Additional field-of-view offset in degrees added on top of `OriginalFOV` while grappling. |
| `UGrappleCameraFXComponent` | `FOVEnterSpeed` | `float` | `Configs` | `8.0f` | Interpolation speed used to blend camera FOV toward the widened grapple FOV on attach. |
| `UGrappleCameraFXComponent` | `FOVExitSpeed` | `float` | `Configs` | `6.0f` | Interpolation speed used to restore camera FOV back to `OriginalFOV` after detaching. |
| `UGrappleCameraFXComponent` | `MaxCameraRollDegrees` | `float` | `Configs` | `12.0f` | Maximum camera roll angle in degrees applied when swinging laterally relative to the grapple anchor. |
| `UGrappleCameraFXComponent` | `RollInterpSpeed` | `float` | `Configs` | `8.0f` | Interpolation speed used to smooth camera roll transitions during and after a grapple swing. |
| `UGrappleCameraFXComponent` | `OriginalFOV` | `float` | `State` | `90.0f` | Baseline camera FOV in degrees captured from the bound `UCameraComponent` on BeginPlay. |
| `UGrappleCameraFXComponent` | `TargetFOV` | `float` | `State` | `90.0f` | Current target FOV in degrees that the camera is interpolating toward. |
| `UGrappleCameraFXComponent` | `CurrentGrappleRoll` | `float` | `State` | `0.0f` | Current camera roll offset in degrees applied by the grapple camera FX. |
| `UGrappleComponent` | `GrappleLength` | `float` | `Configs` | `7000.0f` | Maximum raycast distance in centimeters (cm) that the grapple can reach and latch onto geometry. |
| `UGrappleComponent` | `GrappleDuration` | `float` | `Configs` | `2.0f` | Maximum time in seconds that a single grapple tether can remain active before automatically detaching. |
| `UGrappleComponent` | `GrappleStrengthMultiplier` | `float` | `Configs` | `1.0f` | Global multiplier applied to both radial pull and pendulum swing forces (`1.0` = default baseline strength). |
| `UGrappleComponent` | `SwingingStrength` | `float` | `Configs\|Tuning` | `15.0f` | Lateral acceleration strength applied when steering mid-air with WASD perpendicular to the tether line. |
| `UGrappleComponent` | `PullStrength` | `float` | `Configs\|Tuning` | `8.0f` | Radial pull acceleration strength applied toward the anchor point while tethered. |
| `UGrappleComponent` | `Cooldown` | `float` | `Configs` | `2.5f` | Cooldown duration in seconds after detaching before the grapple can be fired again. |
| `UGrappleComponent` | `StopDistance` | `float` | `Configs` | `250.0f` | Distance threshold in centimeters (cm) from the anchor point at which the grapple automatically detaches on arrival. |
| `UGrappleComponent` | `bGrappleAllowed` | `bool` | `Configs` | `true` | Runtime permission gate controlling whether `TryEnterGrapple` and `TrySetGrapple` are allowed to acquire an anchor. Set to false cleanly via `SetGrappleAllowed` to block grappling during stamina depletion, hitstun, or scripted zones. |
| `UGrappleComponent` | `TraceChannel` | `TEnumAsByte<ECollisionChannel>` | `Configs` | `ECC_Visibility` | Collision trace channel used by `TrySetGrapple` when raycasting for valid anchor surfaces. Change this to a custom `Grapple` trace channel (configured in Project Settings > Engine > Collision) so specific walls, glass, or non-grapple surfaces set to `Ignore` do not respond to grapple traces. |
| `UGrappleComponent` | `InputMappingContext` | `TObjectPtr<UInputMappingContext>` | `Configs\|Input` | `-` | Enhanced Input Mapping Context automatically registered on the local player when `IA_Grapple` is assigned. |
| `UGrappleComponent` | `IA_Grapple` | `TObjectPtr<UInputAction>` | `Configs\|Input` | `-` | Enhanced Input Action bound automatically for hold-to-grapple (`Triggered`/`Started` enters, `Completed`/`Canceled` exits). Leave unset to drive `TryEnterGrapple`/`ExitGrapple` manually. |
| `UGrappleComponent` | `InputMappingPriority` | `int32` | `Configs\|Input` | `1` | Priority level used when adding `InputMappingContext` to `UEnhancedInputLocalPlayerSubsystem`. |
| `AGrappleSplineActor` | `AnchorOrigin` | `TObjectPtr<USceneComponent>` | `Components` | `-` | Root scene component representing the character-side rope attachment origin. |
| `AGrappleSplineActor` | `SplineMesh` | `TObjectPtr<USplineMeshComponent>` | `Components` | `-` | Spline mesh component stretched from the character anchor to the grapple target point. |
| `AGrappleSplineActor` | `HookMesh` | `TObjectPtr<UStaticMeshComponent>` | `Components` | `-` | Hook static mesh positioned at the world-space grapple impact point. |
| `AGrappleSplineActor` | `ChainMeshAsset` | `TSoftObjectPtr<UStaticMesh>` | `Configs` | `-` | Soft reference to the static mesh used along the rope spline body. |
| `AGrappleSplineActor` | `HookMeshAsset` | `TSoftObjectPtr<UStaticMesh>` | `Configs` | `-` | Soft reference to the static mesh placed at the anchor end of the rope. |
| `AGrappleSplineActor` | `Thickness` | `FVector2D` | `Configs` | `FVector2D(0.075f, 0.075f)` | Cross-section scale (width, height) applied to the spline mesh segments. |
| `AGrappleSplineActor` | `VelocityStiffness` | `float` | `Configs` | `-0.0006f` | Multiplier controlling how much player velocity pulls the rope taut and reduces mid-air slack. |
| `AGrappleSplineActor` | `Gravity` | `FVector` | `Configs` | `FVector(0.0f, 0.0f, -2.0f)` | Gravity direction vector applied to the rope midpoint sag calculation. |
| `AGrappleSplineActor` | `Heaviness` | `float` | `Configs` | `150.0f` | Rope weight multiplier controlling the vertical sag magnitude along the tether. |
| `AGrappleSplineActor` | `bSplineVisible` | `bool` | `State` | `false` | True while the grapple spline and hook meshes are visible during an active grapple. |
| `AGrappleSplineActor` | `CurrentTargetWorld` | `FVector` | `State` | `FVector::ZeroVector` | Current world-space target location of the grapple hook tip. |

---

## 4. Complete Methods & Functions Reference (15)

| Owner | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| `UGrappleCameraFXComponent` | `BindCameraReferences` | `BlueprintCallable` | In: `UCameraComponent* InCamera`<br>In: `USceneComponent* InRotationTarget = nullptr` | Explicitly binds a camera component and optional rotation target when the owner uses multiple cameras or non-standard rigs. |
| `UGrappleComponent` | `TrySetGrapple` | `BlueprintCallable` | Out: `FVector& OutImpactPoint`<br>Return: `bool` | Performs a single line trace along the owner's view direction up to `GrappleLength` (cm) and outputs the world hit location if valid geometry is found. |
| `UGrappleComponent` | `TryEnterGrapple` | `BlueprintCallable` | Return: `bool` | Attempts to fire the grapple along the view ray, attach to the hit point, show the registered spline tether, and start the max duration timer. |
| `UGrappleComponent` | `ExitGrapple` | `BlueprintCallable` | None | Detaches the active grapple tether, hides the spline actor, broadcasts `OnGrappleExited` / `OnGrappleStateChanged`, and starts the cooldown timer. |
| `UGrappleComponent` | `ComputeGrappleForceSwing` | `BlueprintCallable` | Out: `FVector& OutNormalizedSwing`<br>Return: `FVector` | Computes the perpendicular pendulum swing force vector from the player's WASD input relative to the anchor vector and outputs the normalized swing direction. |
| `UGrappleComponent` | `ComputeGrappleForceTowardAnchor` | `BlueprintCallable` | Return: `FVector` | Computes the radial pull force vector directed toward the active grapple anchor point scaled by `PullStrength` and `GrappleStrengthMultiplier`. |
| `UGrappleComponent` | `VectorFrameRateCorrection` | `BlueprintPure` | In: `const FVector& BaseImpulse`<br>In: `float DeltaTime`<br>Return: `FVector` | Scales a base impulse vector by `DeltaTime` relative to a 60 FPS reference step so grapple pull and swing distances stay consistent across framerates. |
| `UGrappleComponent` | `SetSplineActor` | `BlueprintCallable` | In: `AActor* InSplineActor` | Registers an `AGrappleSplineActor` (or any actor implementing `IGrappleSplineContract`) to render and update the procedural rope tether during active grapples. |
| `UGrappleComponent` | `SetGrappleAllowed` | `BlueprintCallable` | In: `bool bAllowed` | Enables or disables grapple permission at runtime; detaches an active grapple immediately when set to false. |
| `UGrappleComponent` | `IsGrappleAllowed` | `BlueprintPure` | Return: `bool` | Returns true when grappling is currently permitted by the `bGrappleAllowed` gate. |
| `UGrappleComponent` | `IsGrappling` | `BlueprintPure` | Return: `bool` | Returns true while the player is actively tethered to a grapple point. |
| `UGrappleComponent` | `IsOnCooldown` | `BlueprintPure` | Return: `bool` | Returns true while the grapple is on cooldown after detaching and cannot be re-entered. |
| `UGrappleComponent` | `GetCooldownRemainingRatio` | `BlueprintPure` | Return: `float` | Returns the normalized `[0..1]` cooldown remaining ratio (`1.0` when just exited, `0.0` when ready to fire) for HUD meters and crosshair feedback. |
| `UGrappleComponent` | `GetGrapplePoint` | `BlueprintPure` | Return: `FVector` | Returns the world-space coordinates of the current (or most recent) grapple anchor point. |
| `AGrappleSplineActor` | `CalculateSpline` | `BlueprintCallable` | In: `const FVector& TargetLocationInLocalSpace`<br>In: `const FVector& PlayerVelocityLocal` | Recomputes spline start/end tangents and hook orientation in local space using the target offset and player velocity. |

---

## 5. Complete Event Delegates & Callbacks (3)

| Owner | Delegate | Signature / Parameters | Description |
| --- | --- | --- | --- |
| `UGrappleComponent` | `OnGrappleStateChanged` | `bool bIsGrappling` | Broadcasts true when a grapple attaches and false when it detaches. |
| `UGrappleComponent` | `OnGrappleEntered` | `const FVector& GrapplePoint` | Broadcasts the world-space anchor point immediately when a grapple attaches. |
| `UGrappleComponent` | `OnGrappleExited` | `float CooldownDuration` | Broadcasts the active `Cooldown` duration in seconds when a grapple detaches. |

---

## 6. Interfaces, Structs & Enums (10)

### Blueprint & C++ Interfaces

| Interface | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| `IGrappleCharacterContract` | `GetGrappleViewLocation` | `BlueprintCallable`, `BlueprintNativeEvent` | Return: `FVector` | Returns the world-space eye/camera origin from which grapple traces are cast. |
| `IGrappleCharacterContract` | `GetGrappleViewForward` | `BlueprintCallable`, `BlueprintNativeEvent` | Return: `FVector` | Returns the normalized world-space forward aim vector for grapple traces. |
| `IGrappleCharacterContract` | `GetGrappleRightVector` | `BlueprintCallable`, `BlueprintNativeEvent` | Return: `FVector` | Returns the normalized world-space right vector used to compute perpendicular swing forces. |
| `IGrappleCharacterContract` | `GetGrappleMoveInput` | `BlueprintCallable`, `BlueprintNativeEvent` | Return: `FVector2D` | Returns the 2D horizontal movement input (`X` = right, `Y` = forward) used for mid-air swing steering. |
| `IGrappleCharacterContract` | `GetGrappleAnchorOrigin` | `BlueprintCallable`, `BlueprintNativeEvent` | Return: `FVector` | Returns the world-space origin where the grapple tether attaches on the character (e.g., hand or launcher socket). |
| `IGrappleSplineContract` | `ShowSpline` | `BlueprintCallable`, `BlueprintNativeEvent` | In: `const FVector& HitLocation` | Shows the grapple rope/spline and snaps its endpoint to the world hit location. |
| `IGrappleSplineContract` | `HideSpline` | `BlueprintCallable`, `BlueprintNativeEvent` | None | Hides the grapple rope/spline when the grapple detaches. |
| `IGrappleSplineContract` | `UpdateSplineTarget` | `BlueprintCallable`, `BlueprintNativeEvent` | In: `const FVector& TargetPositionWorld`<br>In: `const FVector& PlayerVelocity` | Updates the spline endpoint and mid-air sag curvature each tick using the target world position and player velocity. |
| `IGrappleListener` | `OnGrappleEntered` | `BlueprintCallable`, `BlueprintNativeEvent` | In: `const FVector& GrapplePoint` | Called when a grapple attaches to the specified world-space anchor point. |
| `IGrappleListener` | `OnGrappleExited` | `BlueprintCallable`, `BlueprintNativeEvent` | In: `float CooldownDuration` | Called when a grapple detaches and begins its cooldown period. |

### Structs

*None defined in this module.*

### Enums

*None defined in this module.*
