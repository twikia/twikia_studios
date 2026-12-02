# Slide Sprint Jump (v1.0.0) - Detailed API Reference

By **Twikia Studios** · UE 5.5 - 5.8 · Tested Platform: `Win64` · Single-Player Only (Not Network Replicated)

## Dependencies & Module Setup

- **Required Engine Plugin:** `EnhancedInput` (declared enabled in `SlideSprintJump.uplugin`).
- **Runtime Module:** `SlideSprintJumpRuntime` (`PublicDependencyModuleNames.Add("SlideSprintJumpRuntime");`)
- **UE Module Dependencies:** `Core`, `CoreUObject`, `Engine`

## 1. Architecture & Feature Breakdown

### Components

USprintComponent, USlideComponent, and UJumpComponent run on their own. There is no manager. Slide ends sprint. Jump reads the sibling that is currently active.

### Camera

USlideSprintJumpCameraFXComponent adds FOV, location, rotation, and spring-arm pull through a camera modifier. Built-in layers are Sprint, Slide, and Jump. Your layers are added on top and tracked separately.

## 2. Classes, Components & Subsystems

| Class | Inherits From | Header | Description |
| --- | --- | --- | --- |
| UJumpComponent | public UActorComponent | JumpComponent.h | Ground, sprint, slide, and double jump component for ACharacter owners. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideComponent | public UActorComponent | SlideComponent.h | Ground slide component for ACharacter owners. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraModifier | public UCameraModifier | SlideSprintJumpCameraFXComponent.h | Player-camera modifier applying summed additive offsets from USlideSprintJumpCameraFXComponent. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraFXComponent | public UActorComponent | SlideSprintJumpCameraFXComponent.h | Additive multi-layer camera FOV, location, rotation, and spring-arm FX without writing the camera. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USprintComponent | public UActorComponent | SprintComponent.h | Sprint speed override component for ACharacter owners. User Guide: https://twikiastudios.com/products/slidesprintjump/ |

## 3. Complete Details Panel Configuration & Properties

| Owner | Property | Type | Category | Default | Description |
| --- | --- | --- | --- | --- | --- |
| UJumpComponent | bEnabled | bool | SlideSprintJump\|Jump | true | Configures b enabled under SlideSprintJump\|Jump. |
| UJumpComponent | JumpHeight | float | SlideSprintJump\|Jump | 700.0f | Configures jump height under SlideSprintJump\|Jump. |
| UJumpComponent | SprintJumpMultiplier | float | SlideSprintJump\|Jump | 4.0f | Configures sprint jump multiplier under SlideSprintJump\|Jump. |
| UJumpComponent | SlideJumpMultiplier | float | SlideSprintJump\|Jump | 1.7f | Configures slide jump multiplier under SlideSprintJump\|Jump. |
| UJumpComponent | SlideHorizontalBoost | float | SlideSprintJump\|Jump | 1400.0f | Configures slide horizontal boost under SlideSprintJump\|Jump. |
| UJumpComponent | bEnableDoubleJump | bool | SlideSprintJump\|Jump | true | Configures b enable double jump under SlideSprintJump\|Jump. |
| UJumpComponent | DoubleJumpZVelocity | float | SlideSprintJump\|Jump | 4000.0f | Configures double jump zvelocity under SlideSprintJump\|Jump. |
| UJumpComponent | DoubleJumpEndZDampen | float | SlideSprintJump\|Jump | 0.4f | Configures double jump end zdampen under SlideSprintJump\|Jump. |
| UJumpComponent | DoubleJumpDampDelay | float | SlideSprintJump\|Jump | 0.1f | Configures double jump damp delay under SlideSprintJump\|Jump. |
| UJumpComponent | DoubleJumpCooldown | float | SlideSprintJump\|Jump | 1.0f | Configures double jump cooldown under SlideSprintJump\|Jump. |
| UJumpComponent | IA_Jump | TObjectPtr<UInputAction> | SlideSprintJump\|Jump\|Input | - | Configures ia_jump under SlideSprintJump\|Jump\|Input. |
| UJumpComponent | InputMappingContext | TObjectPtr<UInputMappingContext> | SlideSprintJump\|Jump\|Input | - | Configures input mapping context under SlideSprintJump\|Jump\|Input. |
| UJumpComponent | InputMappingPriority | int32 | SlideSprintJump\|Jump\|Input | 1 | Configures input mapping priority under SlideSprintJump\|Jump\|Input. |
| UJumpComponent | bOnDoubleJumpCooldown | bool | SlideSprintJump\|Jump | false | Configures b on double jump cooldown under SlideSprintJump\|Jump. |
| USlideComponent | bEnabled | bool | SlideSprintJump\|Slide | true | Configures b enabled under SlideSprintJump\|Slide. |
| USlideComponent | InitialBoost | float | SlideSprintJump\|Slide | 800.0f | Configures initial boost under SlideSprintJump\|Slide. |
| USlideComponent | MinSlideSpeed | float | SlideSprintJump\|Slide | 700.0f | Configures min slide speed under SlideSprintJump\|Slide. |
| USlideComponent | TurnSpeed | float | SlideSprintJump\|Slide | 1.5f | Configures turn speed under SlideSprintJump\|Slide. |
| USlideComponent | DecelerationTick | float | SlideSprintJump\|Slide | 0.12f | Configures deceleration tick under SlideSprintJump\|Slide. |
| USlideComponent | DownhillImpulse | float | SlideSprintJump\|Slide | 30.0f | Configures downhill impulse under SlideSprintJump\|Slide. |
| USlideComponent | UphillImpulse | float | SlideSprintJump\|Slide | -20.0f | Configures uphill impulse under SlideSprintJump\|Slide. |
| USlideComponent | CooldownDuration | float | SlideSprintJump\|Slide | 0.8f | Configures cooldown duration under SlideSprintJump\|Slide. |
| USlideComponent | IA_Slide | TObjectPtr<UInputAction> | SlideSprintJump\|Slide\|Input | - | Configures ia_slide under SlideSprintJump\|Slide\|Input. |
| USlideComponent | InputMappingContext | TObjectPtr<UInputMappingContext> | SlideSprintJump\|Slide\|Input | - | Configures input mapping context under SlideSprintJump\|Slide\|Input. |
| USlideComponent | InputMappingPriority | int32 | SlideSprintJump\|Slide\|Input | 1 | Configures input mapping priority under SlideSprintJump\|Slide\|Input. |
| FSlideSprintJumpCameraFXOffset | FOVDegrees | float | SlideSprintJump\|CameraFX | 0.0f | Additive field of view in degrees. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| FSlideSprintJumpCameraFXOffset | LocationOffset | FVector | SlideSprintJump\|CameraFX | FVector::ZeroVector | Camera-local location offset in cm. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| FSlideSprintJumpCameraFXOffset | RotationOffset | FRotator | SlideSprintJump\|CameraFX | FRotator::ZeroRotator | Camera-local rotation offset in degrees. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| FSlideSprintJumpCameraFXOffset | SpringArmLengthOffset | float | SlideSprintJump\|CameraFX | 0.0f | Spring-arm length pull along view forward in cm. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraFXComponent | bEnabled | bool | SlideSprintJump\|CameraFX | true | Enables camera FX blending and modifier application. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraFXComponent | BaseFOV | float | SlideSprintJump\|CameraFX | 90.0f | Reference FOV in degrees; never written to the camera. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraFXComponent | BlendSpeed | float | SlideSprintJump\|CameraFX | 8.0f | Layer blend speed (1/s). User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraFXComponent | TargetSpringArm | FComponentReference | SlideSprintJump\|CameraFX | - | Optional spring arm for view-target resolution. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraFXComponent | TargetCamera | FComponentReference | SlideSprintJump\|CameraFX | - | Optional camera for FOV readback. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraFXComponent | SpringArm | TWeakObjectPtr<USpringArmComponent> | General | - | Configures spring arm under General. |
| USlideSprintJumpCameraFXComponent | Camera | TWeakObjectPtr<UCameraComponent> | General | - | Configures camera under General. |
| USprintComponent | bEnabled | bool | SlideSprintJump\|Sprint | true | Enables sprint entry. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USprintComponent | SprintSpeed | float | SlideSprintJump\|Sprint | 2000.0f | Sprint max walk speed in cm/s (ClampMin 0). User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USprintComponent | ExitInterpSpeed | float | SlideSprintJump\|Sprint | 5.0f | Exit blend speed when restoring walk speed (1/s, ClampMin 0.1). User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USprintComponent | ExitSnapTolerance | float | SlideSprintJump\|Sprint | 25.0f | Snap tolerance in cm/s when exit blend completes (ClampMin 0.1). User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USprintComponent | IA_Sprint | TObjectPtr<UInputAction> | SlideSprintJump\|Sprint\|Input | - | Hold sprint input action. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USprintComponent | InputMappingContext | TObjectPtr<UInputMappingContext> | SlideSprintJump\|Sprint\|Input | - | Enhanced input mapping context for sprint. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USprintComponent | InputMappingPriority | int32 | SlideSprintJump\|Sprint\|Input | 1 | Mapping context priority (higher wins). User Guide: https://twikiastudios.com/products/slidesprintjump/ |

## 4. Complete Methods & Functions Reference

| Owner | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| UJumpComponent | TryJump | BlueprintCallable | Return: bool | Executes jump. |
| UJumpComponent | StopJump | BlueprintCallable | None | Executes stop jump. |
| UJumpComponent | GetLastJumpVariant | BlueprintPure | Return: EJumpVariant | Executes last jump variant. |
| UJumpComponent | GetLastRejectReason | BlueprintPure | Return: FName | Executes last reject reason. |
| UJumpComponent | SetMoveInputOverride | BlueprintCallable | In: FVector2D Input | Executes move input override. |
| UJumpComponent | ClearMoveInputOverride | BlueprintCallable | None | Executes clear move input override. |
| UJumpComponent | BindCameraFX | BlueprintCallable | In: USlideSprintJumpCameraFXComponent* InCameraFX | Executes bind camera fx. |
| UJumpComponent | ClearDoubleJumpCooldown | BlueprintCallable | None | Test helper to clear double-jump cooldown gate. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| UJumpComponent | HandleJumpStarted | UFUNCTION | None | Executes handle jump started. |
| USlideComponent | TryEnterSlide | BlueprintCallable | Return: bool | Executes slide. |
| USlideComponent | ExitSlide | BlueprintCallable | None | Executes slide. |
| USlideComponent | IsSliding | BlueprintPure | Return: bool | Executes sliding. |
| USlideComponent | StepSlide | BlueprintCallable | In: float DeltaTime | Executes step slide. |
| USlideComponent | SetMoveInputOverride | BlueprintCallable | In: FVector2D Input | Executes move input override. |
| USlideComponent | ClearMoveInputOverride | BlueprintCallable | None | Executes clear move input override. |
| USlideComponent | BindCameraFX | BlueprintCallable | In: USlideSprintJumpCameraFXComponent* InCameraFX | Executes bind camera fx. |
| USlideComponent | IsOnCooldown | BlueprintPure | Return: bool | Executes on cooldown. |
| USlideComponent | GetLastRejectReason | BlueprintPure | Return: FName | Executes last reject reason. |
| USlideComponent | HandleSlideTriggered | UFUNCTION | None | Executes handle slide triggered. |
| USlideComponent | HandleSlideStarted | UFUNCTION | None | Executes handle slide started. |
| USlideSprintJumpCameraFXComponent | BindCameraTargets | BlueprintCallable | In: USpringArmComponent* InSpringArm<br>In: UCameraComponent* InCamera | Binds spring arm and camera references. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraFXComponent | SetBuiltInCameraFX | BlueprintCallable | In: FName LayerId<br>In: const FSlideSprintJumpCameraFXOffset& TargetOffset | Sets Sprint, Slide, or Jump built-in layer targets. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraFXComponent | SetCameraFXLayer | BlueprintCallable | In: FName LayerId<br>In: const FSlideSprintJumpCameraFXOffset& TargetOffset | Adds or updates a custom user layer (not Sprint/Slide/Jump). User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraFXComponent | RemoveCameraFXLayer | BlueprintCallable | In: FName LayerId | Blends a user layer to zero and removes when settled. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraFXComponent | ResetCameraFX | BlueprintCallable | None | Zeroes all layer targets; user layers are marked for removal. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraFXComponent | GetCameraFXLayerOffset | BlueprintPure | In: FName LayerId<br>Return: FSlideSprintJumpCameraFXOffset | Current blended offset for a layer (zero if missing). User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraFXComponent | GetTotalCameraFXOffset | BlueprintPure | Return: FSlideSprintJumpCameraFXOffset | Sum of all layers' current offsets. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraFXComponent | GetCurrentFOV | BlueprintPure | Return: float | Live camera FOV plus total additive FOV degrees. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraFXComponent | GetCurrentRollDegrees | BlueprintPure | Return: float | Total additive roll in degrees across layers. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraFXComponent | RunTickForTest | BlueprintCallable | In: float DeltaTime | Executes run tick for test. |
| USprintComponent | TryEnterSprint | BlueprintCallable | Return: bool | Attempts to enter sprint. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USprintComponent | ExitSprint | BlueprintCallable | None | Exits sprint and blends walk speed back. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USprintComponent | IsSprinting | BlueprintPure | Return: bool | True while sprint speed is applied (false during exit blend). User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USprintComponent | SetMoveInputOverride | BlueprintCallable | In: FVector2D Input | Overrides planar move input for tests or AI (X right, Y forward). User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USprintComponent | ClearMoveInputOverride | BlueprintCallable | None | Clears move input override. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USprintComponent | SetSprintSpeed | BlueprintCallable | In: float NewSpeed | Executes sprint speed. |
| USprintComponent | SetExitInterpSpeed | BlueprintCallable | In: float NewSpeed | Executes exit interp speed. |
| USprintComponent | SetExitSnapTolerance | BlueprintCallable | In: float NewTolerance | Executes exit snap tolerance. |
| USprintComponent | SetSprintEnabled | BlueprintCallable | In: bool bNewEnabled | Executes sprint enabled. |
| USprintComponent | BindCameraFX | BlueprintCallable | In: USlideSprintJumpCameraFXComponent* InCameraFX | Links camera FX for built-in Sprint layer. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USprintComponent | GetLastRejectReason | BlueprintPure | Return: FName | Last TryEnterSprint rejection reason. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USprintComponent | RunTickForTest | BlueprintCallable | In: float DeltaTime | Executes run tick for test. |
| USprintComponent | HandleSprintStarted | UFUNCTION | None | Executes handle sprint started. |
| USprintComponent | HandleSprintTriggered | UFUNCTION | None | Executes handle sprint triggered. |

## 5. Complete Event Delegates & Callbacks

| Owner | Delegate | Signature / Parameters | Description |
| --- | --- | --- | --- |
| UJumpComponent | OnJumpPerformed | EJumpVariant, Variant | Multicast event delegate OnJumpPerformed. |
| UJumpComponent | OnJumpRejected | FName, Reason | Multicast event delegate OnJumpRejected. |
| USlideComponent | OnSlideStarted | void | Multicast event delegate OnSlideStarted. |
| USlideComponent | OnSlideStopped | void | Multicast event delegate OnSlideStopped. |
| USlideComponent | OnSlideRejected | FName, Reason | Multicast event delegate OnSlideRejected. |
| USlideComponent | OnCooldownChanged | bool, bIsOnCooldown, float, Remaining, float, Total | Multicast event delegate OnCooldownChanged. |
| USlideSprintJumpCameraFXComponent | OnCameraFXLayerChanged | FName, LayerId, FSlideSprintJumpCameraFXOffset, TargetOffset | Broadcast when a layer target changes. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USlideSprintJumpCameraFXComponent | OnCameraFXReset | void | Broadcast when ResetCameraFX zeroes all layers. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| USprintComponent | OnSprintStarted | void | Multicast event delegate OnSprintStarted. |
| USprintComponent | OnSprintStopped | void | Multicast event delegate OnSprintStopped. |
| USprintComponent | OnSprintRejected | FName, Reason | Multicast event delegate OnSprintRejected. |

## Blueprint & C++ Interfaces

| Interface | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| ISlideSprintJumpCharacterContract | GetMoveInput2D | BlueprintCallable, BlueprintNativeEvent | Return: FVector2D | Returns horizontal movement input (X = right, Y = forward). User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| ISlideSprintJumpListener | OnSprintStarted | BlueprintCallable, BlueprintNativeEvent | None | Called when sprint begins. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| ISlideSprintJumpListener | OnSprintStopped | BlueprintCallable, BlueprintNativeEvent | None | Called when sprint ends. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| ISlideSprintJumpListener | OnSlideStarted | BlueprintCallable, BlueprintNativeEvent | None | Called when slide begins. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| ISlideSprintJumpListener | OnSlideStopped | BlueprintCallable, BlueprintNativeEvent | None | Called when slide ends. User Guide: https://twikiastudios.com/products/slidesprintjump/ |
| ISlideSprintJumpListener | OnJumpPerformed | BlueprintCallable, BlueprintNativeEvent | In: EJumpVariant Variant | Called after a jump with the resolved variant. User Guide: https://twikiastudios.com/products/slidesprintjump/ |

## Structs

| Struct | Header | Description |
| --- | --- | --- |
| FSlideSprintJumpCameraFXOffset | SlideSprintJumpCameraFXComponent.h | Additive camera offset (FOV degrees, camera-local cm location/rotation, spring-arm pull cm). User Guide: https://twikiastudios.com/products/slidesprintjump/ |

## Enums

| Enum | Values | Description |
| --- | --- | --- |
| EJumpVariant | /**, /**, /**, /** | Enumeration EJumpVariant defining modes and states. |
