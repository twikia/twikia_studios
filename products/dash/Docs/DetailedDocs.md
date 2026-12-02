# Dash (v1.1.0) - Detailed API Reference

By **Twikia Studios** · UE 5.5 - 5.8 · Tested Platform: `Win64` · Single-Player Only (Not Network Replicated)

## Dependencies & Module Setup

- **Required Engine Plugin:** `EnhancedInput` (declared enabled in `Dash.uplugin`).
- **Runtime Module:** `DashRuntime` (`PublicDependencyModuleNames.Add("DashRuntime");`)
- **UE Module Dependencies:** `Core`, `CoreUObject`, `Engine`

## 1. Architecture & Feature Breakdown

### Three components

UAirDashComponent, UForwardDashComponent, and UBackDashComponent share cooldown, input, and camera helpers. There is no manager. Air dash direction is the movement input vector.

### Camera

UDashCameraFXComponent adds offsets through a camera modifier. Built-in layers are AirDash, ForwardDash, and BackDash. Other layers are tracked separately and summed.

## 2. Classes, Components & Subsystems

| Class | Inherits From | Header | Description |
| --- | --- | --- | --- |
| UAirDashComponent | public UDashBaseComponent | AirDashComponent.h | Runtime class UAirDashComponent. |
| UAirJumpComponent | public UActorComponent | AirJumpComponent.h | Runtime class UAirJumpComponent. |
| UBackDashComponent | public UDashBaseComponent | BackDashComponent.h | Runtime class UBackDashComponent. |
| UDashBaseComponent | public UActorComponent | DashBaseComponent.h | Runtime class UDashBaseComponent. |
| UDashCameraModifier | public UCameraModifier | DashCameraFXComponent.h | Runtime class UDashCameraModifier. |
| UDashCameraFXComponent | public UActorComponent | DashCameraFXComponent.h | Runtime class UDashCameraFXComponent. |
| UForwardDashComponent | public UDashBaseComponent | ForwardDashComponent.h | Runtime class UForwardDashComponent. |

## 3. Complete Details Panel Configuration & Properties

| Owner | Property | Type | Category | Default | Description |
| --- | --- | --- | --- | --- | --- |
| UAirDashComponent | DashSpeed | float | Dash\|AirDash | 1200.0f | Configures dash speed under Dash\|AirDash. |
| UAirDashComponent | AirDashUpwardImpulse | float | Dash\|AirDash | 400.0f | Configures air dash upward impulse under Dash\|AirDash. |
| UAirDashComponent | DashDuration | float | Dash\|AirDash | 0.15f | Configures dash duration under Dash\|AirDash. |
| UAirDashComponent | EndingDampen | float | Dash\|AirDash | 0.7f | Configures ending dampen under Dash\|AirDash. |
| UAirDashComponent | MaxAirDashes | int32 | Dash\|AirDash | 2 | Configures max air dashes under Dash\|AirDash. |
| UAirDashComponent | bLimitAirDashes | bool | Dash\|AirDash | true | Configures b limit air dashes under Dash\|AirDash. |
| UAirDashComponent | AirDashesUsed | int32 | Dash\|AirDash | 0 | Configures air dashes used under Dash\|AirDash. |
| UAirJumpComponent | bEnabled | bool | Dash\|AirJump | true | When false, TryJump always rejects with reason Disabled. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | GroundJumpZVelocity | float | Dash\|AirJump | 700.0f | Jump Z velocity (cm/s) applied to character movement before a ground Jump(). User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | AirJumpZVelocity | float | Dash\|AirJump | 700.0f | Upward launch speed (cm/s) for air jumps via LaunchCharacter. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | MaxAirJumps | int32 | Dash\|AirJump | 1 | Air jumps allowed per landing cycle. -1 = unlimited until land, 0 = ground jump only. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | AirJumpsUsed | int32 | Dash\|AirJump | 0 | Number of air jumps used since last landing reset. User Guide: https://twikiastudios.com/products/dash/ |
| UAirJumpComponent | LastRejectReason | FName | Dash\|AirJump | - | Last TryJump rejection reason; cleared on success. User Guide: https://twikiastudios.com/products/dash/ |
| UBackDashComponent | DashStrength | float | Dash\|BackDash | 3200.0f | Configures dash strength under Dash\|BackDash. |
| UBackDashComponent | DampStrength | float | Dash\|BackDash | 0.3f | Configures damp strength under Dash\|BackDash. |
| UBackDashComponent | GroundLiftVelocity | float | Dash\|BackDash | 150.0f | Configures ground lift velocity under Dash\|BackDash. |
| UBackDashComponent | bUseViewPitchInAir | bool | Dash\|BackDash | true | Configures b use view pitch in air under Dash\|BackDash. |
| UDashBaseComponent | bEnabled | bool | Dash\|Setup | true | Configures b enabled under Dash\|Setup. |
| UDashBaseComponent | CooldownDuration | float | Dash\|Setup | 0.0f | Configures cooldown duration under Dash\|Setup. |
| UDashBaseComponent | InputAction | TObjectPtr<UInputAction> | Dash\|Input | - | Configures input action under Dash\|Input. |
| UDashBaseComponent | InputMappingContext | TObjectPtr<UInputMappingContext> | Dash\|Input | - | Configures input mapping context under Dash\|Input. |
| UDashBaseComponent | InputMappingPriority | int32 | Dash\|Input | 1 | Configures input mapping priority under Dash\|Input. |
| UDashBaseComponent | bDashActive | bool | Dash\|State | false | Configures b dash active under Dash\|State. |
| UDashBaseComponent | bOnCooldown | bool | Dash\|State | false | Configures b on cooldown under Dash\|State. |
| UDashBaseComponent | LastRejectReason | FName | Dash\|State | - | Configures last reject reason under Dash\|State. |
| FDashCameraFXOffset | FOVDegrees | float | Dash\|CameraFX | 0.0f | Configures fovdegrees under Dash\|CameraFX. |
| FDashCameraFXOffset | LocationOffset | FVector | Dash\|CameraFX | FVector::ZeroVector | Configures location offset under Dash\|CameraFX. |
| FDashCameraFXOffset | RotationOffset | FRotator | Dash\|CameraFX | FRotator::ZeroRotator | Configures rotation offset under Dash\|CameraFX. |
| FDashCameraFXOffset | SpringArmLengthOffset | float | Dash\|CameraFX | 0.0f | Configures spring arm length offset under Dash\|CameraFX. |
| UDashCameraFXComponent | BaseFOV | float | Dash\|CameraFX | 90.0f | Configures base fov under Dash\|CameraFX. |
| UDashCameraFXComponent | BlendSpeed | float | Dash\|CameraFX | 8.0f | Configures blend speed under Dash\|CameraFX. |
| UDashCameraFXComponent | bEnabled | bool | Dash\|CameraFX | true | Configures b enabled under Dash\|CameraFX. |
| UDashCameraFXComponent | TargetSpringArm | FComponentReference | Dash\|CameraFX | - | Configures target spring arm under Dash\|CameraFX. |
| UDashCameraFXComponent | TargetCamera | FComponentReference | Dash\|CameraFX | - | Configures target camera under Dash\|CameraFX. |
| UDashCameraFXComponent | SpringArm | TWeakObjectPtr<USpringArmComponent> | General | - | Configures spring arm under General. |
| UDashCameraFXComponent | Camera | TWeakObjectPtr<UCameraComponent> | General | - | Configures camera under General. |
| UForwardDashComponent | DashStrength | float | Dash\|ForwardDash | 2200.0f | Configures dash strength under Dash\|ForwardDash. |
| UForwardDashComponent | DampStrength | float | Dash\|ForwardDash | 0.3f | Configures damp strength under Dash\|ForwardDash. |
| UForwardDashComponent | ConeRadius | float | Dash\|ForwardDash | 250.0f | Configures cone radius under Dash\|ForwardDash. |
| UForwardDashComponent | ConeReach | float | Dash\|ForwardDash | 350.0f | Configures cone reach under Dash\|ForwardDash. |
| UForwardDashComponent | KnockbackStrength | float | Dash\|ForwardDash | 1200.0f | Configures knockback strength under Dash\|ForwardDash. |
| UForwardDashComponent | bEnableKnockback | bool | Dash\|ForwardDash | true | Configures b enable knockback under Dash\|ForwardDash. |
| UForwardDashComponent | GroundLiftVelocity | float | Dash\|ForwardDash | 150.0f | Configures ground lift velocity under Dash\|ForwardDash. |
| UForwardDashComponent | bUseViewPitchInAir | bool | Dash\|ForwardDash | true | Configures b use view pitch in air under Dash\|ForwardDash. |

## 4. Complete Methods & Functions Reference

| Owner | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| UAirDashComponent | TryAirDash | BlueprintCallable | Return: bool | Executes air dash. |
| UAirDashComponent | FinishAirDash | BlueprintCallable | None | Executes finish air dash. |
| UAirDashComponent | ResetAirDashes | BlueprintCallable | None | Executes reset air dashes. |
| UAirDashComponent | GetAirDashesUsed | BlueprintPure | Return: int32 | Executes air dashes used. |
| UAirDashComponent | GetAirDashesRemaining | BlueprintPure | Return: int32 | Executes air dashes remaining. |
| UAirDashComponent | SetMaxAirDashes | BlueprintCallable | In: int32 InMax | Executes max air dashes. |
| UAirDashComponent | SetLimitAirDashes | BlueprintCallable | In: bool bInLimit | Executes limit air dashes. |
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
| UBackDashComponent | TryBackDash | BlueprintCallable | Return: bool | Executes back dash. |
| UDashBaseComponent | SetDashEnabled | BlueprintCallable | In: bool bInEnabled | Executes dash enabled. |
| UDashBaseComponent | SetCooldownDuration | BlueprintCallable | In: float InDuration | Executes cooldown duration. |
| UDashBaseComponent | IsDashActive | BlueprintPure | Return: bool | Executes dash active. |
| UDashBaseComponent | IsOnCooldown | BlueprintPure | Return: bool | Executes on cooldown. |
| UDashBaseComponent | GetLastRejectReason | BlueprintPure | Return: FName | Executes last reject reason. |
| UDashBaseComponent | BindCameraFX | BlueprintCallable | In: UDashCameraFXComponent* InCameraFX | Executes bind camera fx. |
| UDashBaseComponent | SetMoveInputOverride | BlueprintCallable | In: FVector2D MoveInput | Executes move input override. |
| UDashBaseComponent | ClearMoveInputOverride | BlueprintCallable | None | Executes clear move input override. |
| UDashBaseComponent | SetViewDirectionOverride | BlueprintCallable | In: FVector ViewDirection | Executes view direction override. |
| UDashBaseComponent | ClearViewDirectionOverride | BlueprintCallable | None | Executes clear view direction override. |
| UDashBaseComponent | TryActivateDash | BlueprintCallable | Return: bool | Executes activate dash. |
| UDashCameraFXComponent | BindCameraTargets | BlueprintCallable | In: USpringArmComponent* InSpringArm<br>In: UCameraComponent* InCamera | Executes bind camera targets. |
| UDashCameraFXComponent | SetBuiltInCameraFX | BlueprintCallable | In: FName LayerId<br>In: const FDashCameraFXOffset& TargetOffset | Executes built in camera fx. |
| UDashCameraFXComponent | SetCameraFXLayer | BlueprintCallable | In: FName LayerId<br>In: const FDashCameraFXOffset& TargetOffset | Executes camera fxlayer. |
| UDashCameraFXComponent | ResetCameraFX | BlueprintCallable | None | Executes reset camera fx. |
| UDashCameraFXComponent | GetCameraFXLayerOffset | BlueprintPure | In: FName LayerId<br>Return: FDashCameraFXOffset | Executes camera fxlayer offset. |
| UDashCameraFXComponent | GetTotalCameraFXOffset | BlueprintPure | Return: FDashCameraFXOffset | Executes total camera fxoffset. |
| UDashCameraFXComponent | GetCurrentFOV | BlueprintPure | Return: float | Executes current fov. |
| UDashCameraFXComponent | GetCurrentRollDegrees | BlueprintPure | Return: float | Executes current roll degrees. |
| UDashCameraFXComponent | RunTickForTest | BlueprintCallable | In: float DeltaTime | Executes run tick for test. |
| UForwardDashComponent | TryForwardDash | BlueprintCallable | Return: bool | Executes forward dash. |
| UForwardDashComponent | GetLastKnockbackCount | BlueprintPure | Return: int32 | Executes last knockback count. |

## 5. Complete Event Delegates & Callbacks

| Owner | Delegate | Signature / Parameters | Description |
| --- | --- | --- | --- |
| UAirDashComponent | OnAirDashCountChanged | int32, Used, int32, Max | Multicast event delegate OnAirDashCountChanged. |
| UAirJumpComponent | OnAirJumpPerformed | void | Multicast event delegate OnAirJumpPerformed. |
| UAirJumpComponent | OnAirJumpRejected | FName, Reason | Multicast event delegate OnAirJumpRejected. |
| UAirJumpComponent | OnAirJumpCountChanged | int32, Used, int32, Max | Multicast event delegate OnAirJumpCountChanged. |
| UDashBaseComponent | OnDashStarted | void | Multicast event delegate OnDashStarted. |
| UDashBaseComponent | OnDashEnded | void | Multicast event delegate OnDashEnded. |
| UDashBaseComponent | OnDashRejected | FName, Reason | Multicast event delegate OnDashRejected. |
| UDashBaseComponent | OnCooldownChanged | bool, bIsOnCooldown, float, Remaining, float, Total | Multicast event delegate OnCooldownChanged. |
| UDashCameraFXComponent | OnCameraFXLayerChanged | FName, LayerId, FDashCameraFXOffset, TargetOffset | Multicast event delegate OnCameraFXLayerChanged. |
| UDashCameraFXComponent | OnCameraFXReset | void | Multicast event delegate OnCameraFXReset. |

## Blueprint & C++ Interfaces

| Interface | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| IDashCharacterContract | GetDashMoveInput | BlueprintCallable, BlueprintNativeEvent | Return: FVector2D | Horizontal move input (X right, Y forward). User Guide: https://twikiastudios.com/products/dash/ |
| IDashCharacterContract | GetDashViewDirection | BlueprintCallable, BlueprintNativeEvent | Return: FVector | World view direction; zero means not provided. User Guide: https://twikiastudios.com/products/dash/ |
| IDashListener | OnDashStarted | BlueprintCallable, BlueprintNativeEvent | In: FName DashId | Called when a dash starts. User Guide: https://twikiastudios.com/products/dash/ |
| IDashListener | OnDashEnded | BlueprintCallable, BlueprintNativeEvent | In: FName DashId | Called when a dash ends. User Guide: https://twikiastudios.com/products/dash/ |

## Structs

| Struct | Header | Description |
| --- | --- | --- |
| FDashCameraFXOffset | DashCameraFXComponent.h | Data structure FDashCameraFXOffset storing configuration and runtime state. |
