# Simple Flying Enemy Combat (v1.1.0) - Detailed API Reference

By **Twikia Studios** · UE 5.5 - 5.8 · Tested Platform: `Win64` · Single-Player Only (Not Network Replicated)

## Dependencies & Module Setup

- **Required Engine Plugin:** `EnhancedInput` (declared enabled in `SimpleFlyingEnemyCombat.uplugin`).
- **Runtime Module:** `SimpleFlyingEnemyCombatRuntime` (`PublicDependencyModuleNames.Add("SimpleFlyingEnemyCombatRuntime");`)
- **UE Module Dependencies:** `Core`, `CoreUObject`, `Engine`

## 1. Architecture & Feature Breakdown

### Flying Enemies and Combat Stack

Six archetypes share health, melee, bullets, beams, popups, and stylized FX.

Damage flows through `ICombatTarget` or `ApplyPointDamage` when fallback is enabled.

## 2. Classes, Components & Subsystems

| Class | Inherits From | Header | Description |
| --- | --- | --- | --- |
| ABullet | public AActor | Bullet.h | Direct-spawned projectile supporting spread/split velocity, pierce, ricochet, crit hitbox multipliers, team-tag filtering, radial explosions, optional mesh spin, and streak/impact FX without pooling. |
| UBulletSpawnerComponent | public USceneComponent | BulletSpawnerComponent.h | Spawns bullets with center-plus-split fan math, cone spread, size scaling, and sub-frame CatchupTime sweep using direct spawning (no pooling). |
| UCombatBlueprintLibrary | public UBlueprintFunctionLibrary | CombatBlueprintLibrary.h | Static helpers for Simple Flying Enemy Combat versioning, damage dispatch, and armor math. |
| UCombatDemoOverlayWidget | public UUserWidget | CombatDemoOverlayWidget.h | Editable demo HUD overlay displaying a center crosshair dot, active weapon preset, enemy count, and concise keybind controls while binding to APlayerShell events. |
| UCombatSettings | public UDeveloperSettings | CombatSettings.h | Project-configurable collision channels and global tuning defaults for Simple Flying Enemy Combat. |
| UHealthDataAsset | public UPrimaryDataAsset | CombatTypes.h | Reusable data asset storing FHealthStats. |
| UGunDataAsset | public UPrimaryDataAsset | CombatTypes.h | Reusable data asset storing FGunAttributes keyed by gun state tag. |
| UEnemyCombatDataAsset | public UPrimaryDataAsset | CombatTypes.h | Complete flying enemy profile combining combat stats, weapon profile, movement, and state transitions. |
| UEnemyDifficultyPreset | public UPrimaryDataAsset | CombatTypes.h | Multipliers applied to enemy health, damage, move speed, and fire rate after the combat data asset. |
| UDamageHUDWidget | public UUserWidget, public IDamageDisplay | DamageHUDWidget.h | Viewport HUD overlay displaying world-projected damage numbers, crit callouts, and player crimson damage flash overlay when taking damage. |
| UDamagePopupComponent | public UActorComponent | DamagePopupComponent.h | Bridges UHealthComponent::OnTookDamage to the local IDamageDisplay receiver (world-projected damage numbers, crit callouts, and player damage flash). |
| UDamageTextWidget | public UUserWidget | DamageTextWidget.h | Floating damage-number popup item widget. Plays PopHit animation when bound and auto-removes after LifetimeSeconds. |
| UFlyingAirBaseLogic | public UFlyingEnemyBaseLogic | FlyingAirBaseLogic.h | Shared 3D flight steering, smooth rotation with jitter noise, and sphere-sweep obstacle avoidance base component used by all 6 flying enemy archetypes. |
| UFlyingBombBotLogic | public UFlyingAirBaseLogic | FlyingBombBotLogic.h | Timed charge-up rusher logic (BombBot): hovers while spinning up aim, then charges straight into contact melee. |
| UFlyingEnemyBaseLogic | public UActorComponent, public IFlyingEnemyLogic | FlyingEnemyBaseLogic.h | Shared base component for all flying enemy AI archetypes. Coordinates target acquisition, fire-rate timing, and state machine transitions. |
| UFlyingEnemyFunctionLibrary | public UBlueprintFunctionLibrary | FlyingEnemyFunctionLibrary.h | Reusable 3D steering, obstacle avoidance, open-space retreat, and lead-prediction helpers shared by flying enemy AI components and custom Blueprints. |
| UFlyingEnemyStateMachine | public UActorComponent | FlyingEnemyStateMachine.h | Timer-driven state transition table for stateful flying enemies (NailGunner, Stalker, LaserBallBot). |
| UFlyingLaserBallBotLogic | public UFlyingAirBaseLogic | FlyingLaserBallBotLogic.h | Quad-beam spinning hazard logic (LaserBallBot): Wanders -> Charges Up -> Spins while sweeping 4 laser beams and dealing combat damage. |
| UFlyingMachineGunnerLogic | public UFlyingAirBaseLogic | FlyingMachineGunnerLogic.h | Continuous orbit-and-suppress gunship logic (MachineGunner). |
| UFlyingNailGunnerLogic | public UFlyingAirBaseLogic | FlyingNailGunnerLogic.h | Three-state predictive skirmisher logic (NailGunner): Positioning -> lead-aimed Attacking burst -> open-space Retreating. |
| UFlyingPersistorLogic | public UFlyingAirBaseLogic | FlyingPersistorLogic.h | Direct-pursuit flying chaser logic (InfernoBot / Persistor). |
| UFlyingStalkerLogic | public UFlyingAirBaseLogic | FlyingStalkerLogic.h | Constricting-orbit and burst-dash assassin logic (StalkerBot). |
| AEnemyWaveSpawner | public AActor | EnemyWaveSpawner.h | Timer-driven box volume that spawns waves of flying enemies with optional data assets and alive caps. |
| AFlyingEnemyPawn | public APawn, public ICombatTarget, public IFlyingEnemyLogic | FlyingEnemyPawn.h | Unified flying combat enemy pawn combining stylized meshes, regular & crit hitboxes, opaque hit-flash materials, contact melee (with optional BombBot self-destruct), world health bar, floating damage/crit popups, ranged/beam weapons, and 3D flight AI. |
| AGun | public AActor | Gun.h | First-person / weapon cosmetic actor holding mesh, pivot recoil kick, muzzle FX, and shoot audio. |
| UGunComponent | public UActorComponent | GunComponent.h | Keybind-driven fire controller & accumulator supporting weapon preset switching (Standard Rifle, Multi-Split Shotgun, Explosive Launcher, Ricochet & Pierce Saw). |
| UGunCosmeticComponent | public UActorComponent | GunCosmeticComponent.h | Spawns and attaches AGun cosmetics, triggers AGun::Shoot on OnPlayerShot, and applies smooth FInterpTo camera pitch recoil. |
| UHealthBarWidget | public UUserWidget | HealthBarWidget.h | Reusable health bar widget base for enemy world bars and player HUD bars. |
| UHealthComponent | public UActorComponent | HealthComponent.h | Health, armor mitigation, dodge chance, knockback resistance, and timer-driven regeneration. |
| UHitFlashComponent | public UActorComponent | HitFlashComponent.h | Drives the opaque hit-flash scalar (LastHitTime) on dynamic material instances without extra translucent emitters or tick polling. |
| UMeleeComponent | public UActorComponent | MeleeComponent.h | Contact-melee overlap component supporting cooldown repeating damage and optional self-destruct on impact (used by BombBot). |
| APlayerShell | public ACharacter, public ICombatTarget, public IDamageDisplay | PlayerShell.h | First-person playable combat character integrating weapon firing, gun cosmetics, multi-preset weapon switching, health/armor/dodge/regen, knockback response, and HUD overlays. |
| UShootInputComponent | public UActorComponent | ShootInputComponent.h | Binds Enhanced Input IA_Shoot (and optional fallback key, default LeftMouseButton) to UGunComponent. |

## 3. Complete Details Panel Configuration & Properties

| Owner | Property | Type | Category | Default | Description |
| --- | --- | --- | --- | --- | --- |
| ABullet | Sphere | TObjectPtr<USphereComponent> | Combat\|Components | - | Configures sphere under Combat\|Components. |
| ABullet | BulletMesh | TObjectPtr<UStaticMeshComponent> | Combat\|Components | - | Configures bullet mesh under Combat\|Components. |
| ABullet | ProjectileMovement | TObjectPtr<UProjectileMovementComponent> | Combat\|Components | - | Configures projectile movement under Combat\|Components. |
| ABullet | MeshRotatingMovement | TObjectPtr<URotatingMovementComponent> | Combat\|Components | - | Configures mesh rotating movement under Combat\|Components. |
| ABullet | BulletStreakComponent | TObjectPtr<UNiagaraComponent> | Combat\|Components | - | Configures bullet streak component under Combat\|Components. |
| ABullet | BulletAttributes | FBulletAttributes | Combat\|Bullet | - | Configures bullet attributes under Combat\|Bullet. |
| ABullet | bHideMeshOnDeath | bool | Combat\|Bullet | true | Enables or gates hide mesh on death behavior. |
| ABullet | TimeSpentDead | float | Combat\|Bullet | 0.05f | Configures time spent dead (seconds) under Combat\|Bullet. |
| ABullet | ImpactOffset | float | Combat\|Bullet | 15.0f | Configures impact offset (cm) under Combat\|Bullet. |
| ABullet | ExplosionImpulseStrength | float | Combat\|Bullet | 10000.0f | Configures explosion impulse strength (cm/s) under Combat\|Bullet. |
| ABullet | ExplosionFalloff | EExplosionFalloff | Combat\|Bullet | EExplosionFalloff::None | Configures explosion falloff under Combat\|Bullet. |
| ABullet | ExplosionMinFalloffScale | float | Combat\|Bullet | 0.25f | Configures explosion min falloff scale under Combat\|Bullet. |
| ABullet | MeshSpinRate | FRotator | Combat\|Bullet | FRotator::ZeroRotator | Configures mesh spin rate under Combat\|Bullet. |
| ABullet | ImpactNiagaraEffect | TSoftObjectPtr<UNiagaraSystem> | Combat\|FX | - | Configures impact niagara effect under Combat\|FX. |
| ABullet | ImpactExplosionNiagaraEffect | TSoftObjectPtr<UNiagaraSystem> | Combat\|FX | - | Configures impact explosion niagara effect under Combat\|FX. |
| ABullet | StreakNiagaraEffect | TSoftObjectPtr<UNiagaraSystem> | Combat\|FX | - | Configures streak niagara effect under Combat\|FX. |
| ABullet | ImpactSound | TSoftObjectPtr<USoundBase> | Combat\|Audio | - | Configures impact sound under Combat\|Audio. |
| ABullet | DirectHitActors | TSet<TObjectPtr<AActor>> | General | - | Configures direct hit actors. |
| ABullet | ExplosionHitActors | TSet<TObjectPtr<AActor>> | General | - | Configures explosion hit actors. |
| UBulletSpawnerComponent | GunAttributes | FGunAttributes | Combat\|Spawner | - | Configures gun attributes under Combat\|Spawner. |
| UBulletSpawnerComponent | FallbackBulletClass | TSubclassOf<ABullet> | Combat\|Spawner | - | Configures fallback bullet class under Combat\|Spawner. |
| UCombatDemoOverlayWidget | RootCanvas | TObjectPtr<UCanvasPanel> | Combat\|DemoUI | - | Configures root canvas under Combat\|DemoUI. |
| UCombatDemoOverlayWidget | CrosshairDot | TObjectPtr<UBorder> | Combat\|DemoUI | - | Configures crosshair dot under Combat\|DemoUI. |
| UCombatDemoOverlayWidget | WeaponPresetText | TObjectPtr<UTextBlock> | Combat\|DemoUI | - | Configures weapon preset text under Combat\|DemoUI. |
| UCombatDemoOverlayWidget | ControlsHintText | TObjectPtr<UTextBlock> | Combat\|DemoUI | - | Configures controls hint text under Combat\|DemoUI. |
| UCombatDemoOverlayWidget | EnemyStatusText | TObjectPtr<UTextBlock> | Combat\|DemoUI | - | Configures enemy status text under Combat\|DemoUI. |
| UCombatDemoOverlayWidget | bShowCrosshair | bool | Combat\|DemoUI | true | Enables or gates show crosshair behavior. |
| UCombatDemoOverlayWidget | bShowControlsHint | bool | Combat\|DemoUI | true | Enables or gates show controls hint behavior. |
| UCombatDemoOverlayWidget | ObservedPlayer | TWeakObjectPtr<APlayerShell> | General | - | Configures observed player. |
| UCombatSettings | ProjectileObjectChannel | TEnumAsByte<ECollisionChannel> | Collision | ECC_WorldDynamic | Configures projectile object channel under Collision. |
| UCombatSettings | ExplosionTraceProfileName | FName | Collision | TEXT("Pawn") | Configures explosion trace profile name under Collision. |
| UCombatSettings | PlayerTeamActorTag | FName | Tags | TEXT("Team.Player") | Configures player team actor tag under Tags. |
| UCombatSettings | EnemyTeamActorTag | FName | Tags | TEXT("Team.Enemy") | Configures enemy team actor tag under Tags. |
| UCombatSettings | CritComponentTag | FName | Tags | TEXT("Crit") | Configures crit component tag under Tags. |
| UCombatSettings | bUseUnrealDamageFallback | bool | Damage | true | When true, damage sources call UGameplayStatics::ApplyPointDamage if the target lacks ICombatTarget but CanBeDamaged() is true. |
| FFlyingStateToDuration | NextState | EFlyingEnemyState | State Machine | EFlyingEnemyState::None | Configures next state under State Machine. |
| FFlyingStateToDuration | StateDuration | float | State Machine | 0.0f | Configures state duration (seconds) under State Machine. |
| FFlyingArchetypeTuning | AttackRange | float | Tuning | KeepDefault | Configures attack range under Tuning. |
| FFlyingArchetypeTuning | OrbitDistance | float | Tuning | KeepDefault | Configures orbit distance under Tuning. |
| FFlyingArchetypeTuning | TransitionDistanceThreshold | float | Tuning | KeepDefault | Configures transition distance threshold under Tuning. |
| FFlyingArchetypeTuning | MaxForwardWeight | float | Tuning | KeepDefault | Configures max forward weight under Tuning. |
| FFlyingArchetypeTuning | GunLeadTime | float | Tuning | KeepDefault | Configures gun lead time under Tuning. |
| FFlyingArchetypeTuning | PredictionTime | float | Tuning | KeepDefault | Configures prediction time under Tuning. |
| FFlyingArchetypeTuning | RetreatSpeedMultiplier | float | Tuning | KeepDefault | Configures retreat speed multiplier under Tuning. |
| FFlyingArchetypeTuning | RetreatTraceDistance | float | Tuning | KeepDefault | Configures retreat trace distance under Tuning. |
| FFlyingArchetypeTuning | DashSpeed | float | Tuning | KeepDefault | Configures dash speed under Tuning. |
| FFlyingArchetypeTuning | DashInterval | float | Tuning | KeepDefault | Configures dash interval under Tuning. |
| FFlyingArchetypeTuning | OrbitSpeed | float | Tuning | KeepDefault | Configures orbit speed under Tuning. |
| FFlyingArchetypeTuning | OrbitUpdateInterval | float | Tuning | KeepDefault | Configures orbit update interval under Tuning. |
| FFlyingArchetypeTuning | OrbitTraceDistance | float | Tuning | KeepDefault | Configures orbit trace distance under Tuning. |
| FFlyingArchetypeTuning | PowerUpDuration | float | Tuning | KeepDefault | Configures power up duration under Tuning. |
| FFlyingArchetypeTuning | InitialRotationSpeed | float | Tuning | KeepDefault | Configures initial rotation speed under Tuning. |
| FFlyingArchetypeTuning | FinalRotationSpeed | float | Tuning | KeepDefault | Configures final rotation speed under Tuning. |
| FFlyingArchetypeTuning | AttackMoveSpeed | float | Tuning | KeepDefault | Configures attack move speed under Tuning. |
| FFlyingArchetypeTuning | BeamUpdateInterval | float | Tuning | KeepDefault | Configures beam update interval under Tuning. |
| FFlyingArchetypeTuning | MaxBeamLength | float | Tuning | KeepDefault | Configures max beam length under Tuning. |
| FFlyingArchetypeTuning | BeamKnockback | float | Tuning | KeepDefault | Configures beam knockback under Tuning. |
| FFlyingArchetypeTuning | AttackRotationSpeedRange | FVector2D | Tuning | FVector2D(KeepDefault, KeepDefault) | Configures attack rotation speed range under Tuning. |
| FFlyingMovementConfig | MaxSpeed | float | Movement | 2000.0f | Configures max speed (cm/s) under Movement. |
| FFlyingMovementConfig | Acceleration | float | Movement | 1000.0f | Configures acceleration (normalized/multiplier) under Movement. |
| FFlyingMovementConfig | Deceleration | float | Movement | 1000.0f | Configures deceleration (normalized/multiplier) under Movement. |
| FHealthStats | MaxHealth | float | Health | 20.0f | Configures max health under Health. |
| FHealthStats | Health | float | Health | 20.0f | Configures health under Health. |
| FHealthStats | DodgeChance | float | Health | 0.0f | Percentage chance out of 100 to dodge incoming damage (0-90). |
| FHealthStats | Armor | int32 | Health | 0 | Percentage damage negated by armor (mitigated = Damage * ((100 - Armor) * 0.01)). |
| FHealthStats | KnockbackResistance | float | Health | 0.0f | Flat amount subtracted from incoming knockback strength. |
| FHealthStats | RegenRate | float | Health | 0.0f | Passive regeneration in HP per second. |
| FHealthStats | HealingBoost | float | Health | 0.0f | Multiplier boost applied to regeneration heals. |
| FBulletExtras | DamageTypeTags | FGameplayTagContainer | Bullet | - | Configures damage type tags under Bullet. |
| FBulletExtras | OnHitEffectIds | FGameplayTagContainer | Bullet | - | Configures hit effect ids under Bullet. |
| FBulletAttributes | TeamTag | FName | Bullet | TEXT("Team.Player") | Actors carrying this tag are ignored by the bullet (friendly-fire filter). |
| FBulletAttributes | Damage | float | Bullet | 1.0f | Configures damage under Bullet. |
| FBulletAttributes | CritMultiplier | float | Bullet | 2.0f | Configures crit multiplier (normalized/multiplier) under Bullet. |
| FBulletAttributes | Knockback | float | Bullet | 15.0f | Configures knockback under Bullet. |
| FBulletAttributes | Speed | float | Bullet | 15000.0f | Configures speed (cm/s) under Bullet. |
| FBulletAttributes | Range | float | Bullet | 10000.0f | Configures range (cm) under Bullet. |
| FBulletAttributes | NumRicochets | int32 | Bullet | 0 | Configures num ricochets under Bullet. |
| FBulletAttributes | NumPierces | int32 | Bullet | 0 | Configures num pierces under Bullet. |
| FBulletAttributes | ExplosionRadius | float | Bullet | 0.0f | Configures explosion radius (cm) under Bullet. |
| FBulletAttributes | ExplosionDamageMultiplier | float | Bullet | 1.0f | Configures explosion damage multiplier (normalized/multiplier) under Bullet. |
| FBulletAttributes | Extras | FBulletExtras | Bullet | - | Configures extras under Bullet. |
| FGunAttributes | PresetLabel | FString | Gun | TEXT("Standard Rifle") | Configures preset label under Gun. |
| FGunAttributes | BulletSize | float | Gun | 0.4f | Configures bullet size under Gun. |
| FGunAttributes | BulletClass | TSoftClassPtr<ABullet> | Gun | - | Configures bullet class under Gun. |
| FGunAttributes | FireRate | float | Gun | 5.0f | Shots per second. |
| FGunAttributes | Spread | float | Gun | 2.5f | Half-angle spread cone in degrees. |
| FGunAttributes | Splits | int32 | Gun | 0 | Extra split pairs around center bullet (total bullets per shot = Splits * 2 + 1). |
| FGunAttributes | SplitAngle | float | Gun | 0.0f | Total split fan angle divided across (Splits + 1). |
| FGunAttributes | BulletAttributes | FBulletAttributes | Gun | - | Configures bullet attributes under Gun. |
| FMeleeAttributes | Damage | float | Melee | 1.0f | Configures damage under Melee. |
| FMeleeAttributes | Knockback | float | Melee | 0.0f | Configures knockback under Melee. |
| FMeleeAttributes | Cooldown | float | Melee | 0.75f | Configures cooldown (seconds) under Melee. |
| FTookDamagePopup | Damage | float | Popup | 0.0f | Configures damage under Popup. |
| FTookDamagePopup | bCrit | bool | Popup | false | Enables or gates crit behavior. |
| FTookDamagePopup | bHitArmor | bool | Popup | false | Enables or gates hit armor behavior. |
| FTookDamagePopup | HealthPercentage | float | Popup | 1.0f | Configures health percentage (normalized/multiplier) under Popup. |
| FTookDamagePopup | HitLocation | FVector | Popup | FVector::ZeroVector | Configures hit location under Popup. |
| UHealthDataAsset | HealthStats | FHealthStats | Health | - | Configures health stats under Health. |
| UGunDataAsset | StateTag | FGameplayTag | Gun | - | Configures state tag under Gun. |
| UGunDataAsset | GunAttributes | FGunAttributes | Gun | - | Configures gun attributes under Gun. |
| UEnemyCombatDataAsset | Archetype | EFlyingEnemyArchetype | Enemy | EFlyingEnemyArchetype::Custom | Configures archetype under Enemy. |
| UEnemyCombatDataAsset | Scale | float | Enemy | 15.0f | Configures scale (normalized/multiplier) under Enemy. |
| UEnemyCombatDataAsset | HealthStats | FHealthStats | Enemy | - | Configures health stats under Enemy. |
| UEnemyCombatDataAsset | MeleeDamage | FMeleeAttributes | Enemy | - | Configures melee damage under Enemy. |
| UEnemyCombatDataAsset | bExplodeAndDieOnMelee | bool | Enemy | false | Enables or gates explode and die on melee behavior. |
| UEnemyCombatDataAsset | bUseGun | bool | Enemy | false | Enables or gates use gun behavior. |
| UEnemyCombatDataAsset | GunAttributes | FGunAttributes | Enemy | - | Configures gun attributes under Enemy. |
| UEnemyCombatDataAsset | MovementConfig | FFlyingMovementConfig | Enemy | - | Configures movement config under Enemy. |
| UEnemyCombatDataAsset | ArchetypeTuning | FFlyingArchetypeTuning | Enemy\|Tuning | - | Configures archetype tuning under Enemy\|Tuning. |
| UEnemyCombatDataAsset | StateMachineMap | TMap<EFlyingEnemyState, FFlyingStateToDuration> | Enemy | - | Configures state machine map under Enemy. |
| UEnemyCombatDataAsset | BeamDamage | float | Enemy\|Laser | 2.0f | Configures beam damage under Enemy\|Laser. |
| UEnemyCombatDataAsset | BeamDamageCooldown | float | Enemy\|Laser | 0.5f | Configures beam damage cooldown (seconds) under Enemy\|Laser. |
| UEnemyDifficultyPreset | HealthMultiplier | float | Difficulty | 1.0f | Configures health multiplier under Difficulty. |
| UEnemyDifficultyPreset | DamageMultiplier | float | Difficulty | 1.0f | Configures damage multiplier under Difficulty. |
| UEnemyDifficultyPreset | SpeedMultiplier | float | Difficulty | 1.0f | Configures speed multiplier under Difficulty. |
| UEnemyDifficultyPreset | FireRateMultiplier | float | Difficulty | 1.0f | Configures fire rate multiplier under Difficulty. |
| FDamagePopupRecord | NumberText | FString | Combat\|UI | - | Configures number text under Combat\|UI. |
| FDamagePopupRecord | CritText | FString | Combat\|UI | - | Configures crit text under Combat\|UI. |
| FDamagePopupRecord | ResolvedColor | FLinearColor | Combat\|UI | FLinearColor::White | Configures resolved color under Combat\|UI. |
| FDamagePopupRecord | ProjectedScreenPosition | FVector2D | Combat\|UI | FVector2D::ZeroVector | Configures projected screen position under Combat\|UI. |
| FDamagePopupRecord | DistanceScale | float | Combat\|UI | 0.75f | Configures distance scale (cm) under Combat\|UI. |
| FDamagePopupRecord | bWasCrit | bool | Combat\|UI | false | Enables or gates was crit behavior. |
| FDamagePopupRecord | bHitArmor | bool | Combat\|UI | false | Enables or gates hit armor behavior. |
| FDamagePopupRecord | bWasOnScreen | bool | Combat\|UI | false | Enables or gates was on screen behavior. |
| UDamageHUDWidget | PopupCanvas | TObjectPtr<UCanvasPanel> | Combat\|UI | - | Configures popup canvas under Combat\|UI. |
| UDamageHUDWidget | PlayerDamageFlashBorder | TObjectPtr<UBorder> | Combat\|UI | - | Configures player damage flash border under Combat\|UI. |
| UDamageHUDWidget | DamageTextWidgetClass | TSubclassOf<UDamageTextWidget> | Combat\|UI | - | Configures damage text widget class under Combat\|UI. |
| UDamageHUDWidget | HealthColorCurve | TObjectPtr<UCurveLinearColor> | Combat\|UI | - | Configures health color curve under Combat\|UI. |
| UDamageHUDWidget | CritColor | FLinearColor | Combat\|UI | FLinearColor(1.0f, 0.501574f, 0.003033f, 1.0f) | Configures crit color under Combat\|UI. |
| UDamageHUDWidget | ArmorColor | FLinearColor | Combat\|UI | FLinearColor(0.40724f, 0.40724f, 0.40724f, 1.0f) | Configures armor color under Combat\|UI. |
| UDamageHUDWidget | DefaultDamageColor | FLinearColor | Combat\|UI | FLinearColor(1.0f, 0.25f, 0.2f, 1.0f) | Configures default damage color under Combat\|UI. |
| UDamageHUDWidget | PlayerDamageFlashColor | FLinearColor | Combat\|UI | FLinearColor(0.85f, 0.05f, 0.05f, 0.42f) | Configures player damage flash color under Combat\|UI. |
| UDamageHUDWidget | PlayerDamageFlashDuration | float | Combat\|UI | 0.35f | Configures player damage flash duration (seconds) under Combat\|UI. |
| UDamageHUDWidget | CritLabel | FString | Combat\|UI | TEXT("CRIT!") | Configures crit label under Combat\|UI. |
| UDamageHUDWidget | DistanceScaleNearInput | float | Combat\|UI | 500.0f | Configures distance scale near input (cm) under Combat\|UI. |
| UDamageHUDWidget | DistanceScaleFarInput | float | Combat\|UI | 3000.0f | Configures distance scale far input (cm) under Combat\|UI. |
| UDamageHUDWidget | DistanceScaleNearOutput | float | Combat\|UI | 0.75f | Configures distance scale near output (cm) under Combat\|UI. |
| UDamageHUDWidget | DistanceScaleFarOutput | float | Combat\|UI | 0.35f | Configures distance scale far output (cm) under Combat\|UI. |
| UDamageHUDWidget | CritScaleMultiplier | float | Combat\|UI | 1.5f | Configures crit scale multiplier (normalized/multiplier) under Combat\|UI. |
| UDamageHUDWidget | CritAlignment | FVector2D | Combat\|UI | FVector2D(1.0f, 2.5f) | Configures crit alignment under Combat\|UI. |
| UDamageHUDWidget | CritRandomOffsetRange | float | Combat\|UI | 50.0f | Configures crit random offset range (cm) under Combat\|UI. |
| UDamageHUDWidget | CritYOffset | float | Combat\|UI | -80.0f | Configures crit y offset (cm) under Combat\|UI. |
| UDamageHUDWidget | CritAngleRange | float | Combat\|UI | 40.0f | Configures crit angle range (degrees) under Combat\|UI. |
| UDamageHUDWidget | NumberAlignment | FVector2D | Combat\|UI | FVector2D(0.0f, 2.5f) | Configures number alignment under Combat\|UI. |
| UDamageHUDWidget | NumberRandomOffsetRange | float | Combat\|UI | 25.0f | Configures number random offset range (cm) under Combat\|UI. |
| UDamageHUDWidget | NumberXOffset | float | Combat\|UI | -50.0f | Configures number x offset (cm) under Combat\|UI. |
| UDamageHUDWidget | NumberAngleRange | float | Combat\|UI | 20.0f | Configures number angle range (degrees) under Combat\|UI. |
| UDamageHUDWidget | BaseFontSize | float | Combat\|UI | 37.5f | Configures base font size under Combat\|UI. |
| UDamageHUDWidget | LastPopupRecord | FDamagePopupRecord | General | - | Configures last popup record. |
| UDamagePopupComponent | OverrideDisplayReceiver | TObjectPtr<UObject> | Combat\|Popup | - | Configures override display receiver under Combat\|Popup. |
| UDamagePopupComponent | bShowZeroDamagePopups | bool | Combat\|Popup | false | Enables or gates show zero damage popups behavior. |
| UDamagePopupComponent | bNotifyOnDodge | bool | Combat\|Popup | false | Enables or gates notify on dodge behavior. |
| UDamagePopupComponent | FallbackWorldOffset | FVector | Combat\|Popup | FVector(0.0f, 0.0f, 100.0f) | Configures fallback world offset (cm) under Combat\|Popup. |
| UDamagePopupComponent | BoundHealthComponent | TWeakObjectPtr<UHealthComponent> | General | - | Configures bound health component. |
| UDamagePopupComponent | PopupAnchor | TWeakObjectPtr<USceneComponent> | General | - | Configures popup anchor. |
| UDamagePopupComponent | LastDispatchedPopup | FTookDamagePopup | General | - | Configures last dispatched popup. |
| UDamageTextWidget | DamageTextBlock | TObjectPtr<UTextBlock> | Combat\|UI | - | Configures damage text block under Combat\|UI. |
| UDamageTextWidget | PopHit | TObjectPtr<UWidgetAnimation> | Combat\|UI | - | Configures pop hit under Combat\|UI. |
| UDamageTextWidget | PopHitPlaybackSpeed | float | Combat\|UI | 1.5f | Configures pop hit playback speed (cm/s) under Combat\|UI. |
| UDamageTextWidget | LifetimeSeconds | float | Combat\|UI | 0.8f | Configures lifetime seconds (seconds) under Combat\|UI. |
| UDamageTextWidget | DamageFont | TObjectPtr<UFont> | Combat\|UI | - | Configures damage font under Combat\|UI. |
| UDamageTextWidget | CritFont | TObjectPtr<UFont> | Combat\|UI | - | Configures crit font under Combat\|UI. |
| UFlyingAirBaseLogic | RotationSpeed | float | Configs | 5.0f | Configures rotation speed (cm/s) under Configs. |
| UFlyingAirBaseLogic | bUseJitter | bool | Configs\|Jitter | true | Enables or gates use jitter behavior. |
| UFlyingAirBaseLogic | RotationJitterRange | FRotator | Configs\|Jitter | FRotator(25.0f, 10.0f, 10.0f) | Configures rotation jitter range (cm) under Configs\|Jitter. |
| UFlyingAirBaseLogic | JitterTimeMin | float | Configs\|Jitter | 0.05f | Configures jitter time min (seconds) under Configs\|Jitter. |
| UFlyingAirBaseLogic | JitterTimeMax | float | Configs\|Jitter | 0.25f | Configures jitter time max (seconds) under Configs\|Jitter. |
| UFlyingAirBaseLogic | bUseAvoidance | bool | Configs\|Avoidance | true | Enables or gates use avoidance behavior. |
| UFlyingAirBaseLogic | SphereRadius | float | Configs\|Avoidance | 200.0f | Configures sphere radius (cm) under Configs\|Avoidance. |
| UFlyingAirBaseLogic | TraceDistance | float | Configs\|Avoidance | 800.0f | Configures trace distance (cm) under Configs\|Avoidance. |
| UFlyingAirBaseLogic | AvoidanceImpulseStrength | float | Configs\|Avoidance | 1500.0f | Configures avoidance impulse strength (cm/s) under Configs\|Avoidance. |
| UFlyingAirBaseLogic | MinVelocityForImpulse | float | Configs\|Avoidance | 200.0f | Configures min velocity for impulse (cm/s) under Configs\|Avoidance. |
| UFlyingAirBaseLogic | AvoidanceInterval | float | Configs\|Avoidance | 0.5f | Configures avoidance interval (seconds) under Configs\|Avoidance. |
| UFlyingAirBaseLogic | DesiredMoveDirection | FVector | Flying Enemies\|Navigation | FVector::ZeroVector | Configures desired move direction under Flying Enemies\|Navigation. |
| UFlyingAirBaseLogic | DesiredRotation | FRotator | Flying Enemies\|Navigation | FRotator::ZeroRotator | Configures desired rotation under Flying Enemies\|Navigation. |
| UFlyingAirBaseLogic | CachedMovementComponent | TObjectPtr<UFloatingPawnMovement> | General | - | Configures cached movement component. |
| UFlyingBombBotLogic | InitialRotationSpeed | float | Configs | 0.4f | Configures initial rotation speed (cm/s) under Configs. |
| UFlyingBombBotLogic | FinalRotationSpeed | float | Configs | 2.0f | Configures final rotation speed (cm/s) under Configs. |
| UFlyingBombBotLogic | PowerUpDuration | float | Configs | 2.0f | Configures power up duration (seconds) under Configs. |
| UFlyingEnemyBaseLogic | AttackTelegraphDuration | float | Flying Enemies\|Combat | 0.0f | Configures attack telegraph duration under Flying Enemies\|Combat. |
| UFlyingEnemyBaseLogic | bAutoAcquirePlayerTarget | bool | Flying Enemies\|Targeting | true | Enables or gates auto acquire player target behavior. |
| UFlyingEnemyBaseLogic | FireRate | float | Flying Enemies\|Combat | 1.0f | Configures fire rate under Flying Enemies\|Combat. |
| UFlyingEnemyBaseLogic | CachedTargetActor | TWeakObjectPtr<AActor> | General | - | Configures cached target actor. |
| UFlyingEnemyBaseLogic | CachedStateMachine | TObjectPtr<UFlyingEnemyStateMachine> | General | - | Configures cached state machine. |
| UFlyingEnemyStateMachine | StateMachineMap | TMap<EFlyingEnemyState, FFlyingStateToDuration> | Flying Enemies\|State Machine | - | Configures state machine map under Flying Enemies\|State Machine. |
| UFlyingEnemyStateMachine | StateTimer | FTimerHandle | Flying Enemies\|State Machine | - | Configures state timer (seconds) under Flying Enemies\|State Machine. |
| UFlyingEnemyStateMachine | CurrentState | EFlyingEnemyState | Flying Enemies\|State Machine | EFlyingEnemyState::None | Configures current state under Flying Enemies\|State Machine. |
| UFlyingEnemyStateMachine | NextState | EFlyingEnemyState | General | EFlyingEnemyState::None | Configures next state. |
| UFlyingLaserBallBotLogic | AttackMoveSpeed | float | Configs | 250.0f | Configures attack move speed (cm/s) under Configs. |
| UFlyingLaserBallBotLogic | DashSpeed | float | Configs | 2500.0f | Configures dash speed (cm/s) under Configs. |
| UFlyingLaserBallBotLogic | AttackRotationSpeedRange | FVector2D | Configs | FVector2D(35.0f, 70.0f) | Configures attack rotation speed range (cm/s) under Configs. |
| UFlyingLaserBallBotLogic | FloatingPauseMovement | float | Configs | 100.0f | Configures floating pause movement under Configs. |
| UFlyingLaserBallBotLogic | OpenSpaceTraceDistance | float | Configs | 9000.0f | Configures open space trace distance (cm) under Configs. |
| UFlyingLaserBallBotLogic | MaxBeamLength | float | Configs | 7500.0f | Configures max beam length (cm) under Configs. |
| UFlyingLaserBallBotLogic | BeamBuffer | float | Configs | -75.0f | Configures beam buffer under Configs. |
| UFlyingLaserBallBotLogic | BeamTraceProfile | FName | Configs | FName("BlockAll") | Configures beam trace profile under Configs. |
| UFlyingLaserBallBotLogic | BeamUpdateInterval | float | Configs | 0.05f | Configures beam update interval (seconds) under Configs. |
| UFlyingLaserBallBotLogic | BeamsToEndpoints | TMap<TObjectPtr<USceneComponent>, TObjectPtr<USceneComponent>> | General | - | Configures beams to endpoints. |
| UFlyingMachineGunnerLogic | AttackRange | float | Config | 4000.0f | Configures attack range (cm) under Config. |
| UFlyingMachineGunnerLogic | OrbitDistance | float | Config | 2000.0f | Configures orbit distance (cm) under Config. |
| UFlyingMachineGunnerLogic | OrbitUpdateInterval | float | Config | 0.5f | Configures orbit update interval (seconds) under Config. |
| UFlyingMachineGunnerLogic | TransitionDistanceThreshold | float | Config | 4000.0f | Configures transition distance threshold (cm) under Config. |
| UFlyingMachineGunnerLogic | MaxForwardWeight | float | Config | 0.8f | Configures max forward weight under Config. |
| UFlyingNailGunnerLogic | AttackRange | float | Configs | 4000.0f | Configures attack range (cm) under Configs. |
| UFlyingNailGunnerLogic | PredictionTime | float | Configs | 0.5f | Configures prediction time (seconds) under Configs. |
| UFlyingNailGunnerLogic | GunLeadTime | float | Configs | 0.6f | Configures gun lead time (seconds) under Configs. |
| UFlyingNailGunnerLogic | RetreatSpeedMultiplier | float | Configs | 0.4f | Configures retreat speed multiplier (cm/s) under Configs. |
| UFlyingNailGunnerLogic | RetreatTraceDistance | float | Configs | 4500.0f | Configures retreat trace distance (cm) under Configs. |
| UFlyingStalkerLogic | AttackRange | float | Config | 4000.0f | Configures attack range (cm) under Config. |
| UFlyingStalkerLogic | DashInterval | float | Config | 1.0f | Configures dash interval (seconds) under Config. |
| UFlyingStalkerLogic | DashSpeed | float | Config | 6000.0f | Configures dash speed (cm/s) under Config. |
| UFlyingStalkerLogic | OrbitUpdateInterval | float | Config | 0.5f | Configures orbit update interval (seconds) under Config. |
| UFlyingStalkerLogic | OrbitSpeed | float | Config | 800.0f | Configures orbit speed (cm/s) under Config. |
| FEnemyWaveEntry | EnemyClass | TSoftClassPtr<AFlyingEnemyPawn> | Wave | - | Configures enemy class under Wave. |
| FEnemyWaveEntry | DataAsset | TSoftObjectPtr<UEnemyCombatDataAsset> | Wave | - | Configures data asset under Wave. |
| FEnemyWaveEntry | Count | int32 | Wave | 1 | Configures count under Wave. |
| FEnemyWave | Entries | TArray<FEnemyWaveEntry> | Wave | - | Configures entries under Wave. |
| FEnemyWave | DelayBeforeWave | float | Wave | 0.0f | Configures delay before wave under Wave. |
| AEnemyWaveSpawner | SpawnVolume | TObjectPtr<UBoxComponent> | Spawner | - | Configures spawn volume under Spawner. |
| AEnemyWaveSpawner | Waves | TArray<FEnemyWave> | Spawner | - | Configures waves under Spawner. |
| AEnemyWaveSpawner | SpawnInterval | float | Spawner | 0.25f | Configures spawn interval under Spawner. |
| AEnemyWaveSpawner | MaxAlive | int32 | Spawner | 0 | Configures max alive under Spawner. |
| AEnemyWaveSpawner | bAutoStart | bool | Spawner | true | Configures b auto start under Spawner. |
| AEnemyWaveSpawner | bLoopWaves | bool | Spawner | false | Configures b loop waves under Spawner. |
| AEnemyWaveSpawner | CurrentWaveIndex | int32 | General | -1 | Configures current wave index under General. |
| AEnemyWaveSpawner | PendingSpawnsInWave | int32 | General | 0 | Configures pending spawns in wave under General. |
| AEnemyWaveSpawner | EntryIndex | int32 | General | 0 | Configures entry index under General. |
| AEnemyWaveSpawner | SpawnedFromCurrentEntry | int32 | General | 0 | Configures spawned from current entry under General. |
| AEnemyWaveSpawner | TrackedEnemies | TArray<TWeakObjectPtr<AFlyingEnemyPawn>> | General | - | Configures tracked enemies under General. |
| FFlyingThrusterAttachment | RelativeLocation | FVector | FX | FVector::ZeroVector | Configures relative location under FX. |
| FFlyingThrusterAttachment | RelativeScale | FVector | FX | FVector(0.01f) | Configures relative scale (normalized/multiplier) under FX. |
| AFlyingEnemyPawn | CapsuleRoot | TObjectPtr<UCapsuleComponent> | Combat\|Components | - | Configures capsule root under Combat\|Components. |
| AFlyingEnemyPawn | BaseEnemyMesh | TObjectPtr<UStaticMeshComponent> | Combat\|Components | - | Configures base enemy mesh under Combat\|Components. |
| AFlyingEnemyPawn | RegularHitbox | TObjectPtr<UCapsuleComponent> | Combat\|Components | - | Configures regular hitbox under Combat\|Components. |
| AFlyingEnemyPawn | CritHitbox | TObjectPtr<USphereComponent> | Combat\|Components | - | Configures crit hitbox under Combat\|Components. |
| AFlyingEnemyPawn | AttackPlayerHitbox | TObjectPtr<USphereComponent> | Combat\|Components | - | Configures attack player hitbox under Combat\|Components. |
| AFlyingEnemyPawn | DamagePopupLocation | TObjectPtr<USceneComponent> | Combat\|Components | - | Configures damage popup location under Combat\|Components. |
| AFlyingEnemyPawn | WorldHealthBarWidget | TObjectPtr<UWidgetComponent> | Combat\|Components | - | Configures world health bar widget under Combat\|Components. |
| AFlyingEnemyPawn | FloatingMovement | TObjectPtr<UFloatingPawnMovement> | FlyingEnemies\|Components | - | Configures floating movement under FlyingEnemies\|Components. |
| AFlyingEnemyPawn | StateMachine | TObjectPtr<UFlyingEnemyStateMachine> | FlyingEnemies\|Components | - | Configures state machine under FlyingEnemies\|Components. |
| AFlyingEnemyPawn | HealthComponent | TObjectPtr<UHealthComponent> | Combat\|Components | - | Configures health component under Combat\|Components. |
| AFlyingEnemyPawn | MeleeComponent | TObjectPtr<UMeleeComponent> | Combat\|Components | - | Configures melee component under Combat\|Components. |
| AFlyingEnemyPawn | HitFlashComponent | TObjectPtr<UHitFlashComponent> | Combat\|Components | - | Configures hit flash component under Combat\|Components. |
| AFlyingEnemyPawn | DamagePopupComponent | TObjectPtr<UDamagePopupComponent> | Combat\|Components | - | Configures damage popup component under Combat\|Components. |
| AFlyingEnemyPawn | BulletSpawnerComponent | TObjectPtr<UBulletSpawnerComponent> | Combat\|Components | - | Configures bullet spawner component under Combat\|Components. |
| AFlyingEnemyPawn | SecondaryBulletSpawnerComponent | TObjectPtr<UBulletSpawnerComponent> | Combat\|Components | - | Configures secondary bullet spawner component under Combat\|Components. |
| AFlyingEnemyPawn | Archetype | EFlyingEnemyArchetype | Enemy\|Archetype | EFlyingEnemyArchetype::Custom | Built-in behavior preset when no manual logic component is attached. |
| AFlyingEnemyPawn | EnemyDataAsset | TObjectPtr<UEnemyCombatDataAsset> | Enemy\|Archetype | - | Optional DataAsset configuring scale, health, melee, gun, movement, and state transitions. |
| AFlyingEnemyPawn | bApplyDataAssetOnBeginPlay | bool | Enemy\|Archetype | true | Enables or gates apply data asset on begin play behavior. |
| AFlyingEnemyPawn | EnemyScale | float | Enemy\|Archetype | 15.0f | Uniform actor scale applied in OnConstruction. |
| AFlyingEnemyPawn | TeamTag | FName | Enemy\|Archetype | NAME_None | Actor tag added on BeginPlay for friendly-fire filtering. |
| AFlyingEnemyPawn | ArchetypeTuning | FFlyingArchetypeTuning | Enemy\|Tuning | - | Configures archetype tuning under Enemy\|Tuning. |
| AFlyingEnemyPawn | DifficultyPreset | TSoftObjectPtr<UEnemyDifficultyPreset> | Enemy\|Tuning | - | Configures difficulty preset under Enemy\|Tuning. |
| AFlyingEnemyPawn | TargetActorTag | FName | Enemy\|Targeting | NAME_None | Configures target actor tag under Enemy\|Targeting. |
| AFlyingEnemyPawn | bRequireLineOfSight | bool | Enemy\|Targeting | true | Configures b require line of sight under Enemy\|Targeting. |
| AFlyingEnemyPawn | LineOfSightChannel | TEnumAsByte<ECollisionChannel> | Enemy\|Targeting | ECC_Visibility | Configures line of sight channel under Enemy\|Targeting. |
| AFlyingEnemyPawn | LoseTargetDistance | float | Enemy\|Targeting | 0.0f | Configures lose target distance under Enemy\|Targeting. |
| AFlyingEnemyPawn | TargetReacquireInterval | float | Enemy\|Targeting | 0.5f | Configures target reacquire interval under Enemy\|Targeting. |
| AFlyingEnemyPawn | bDrawDebug | bool | Enemy\|Debug | false | Configures b draw debug under Enemy\|Debug. |
| AFlyingEnemyPawn | AvoidanceTraceProfile | FName | Enemy\|Debug | TEXT("BlockAll") | Configures avoidance trace profile under Enemy\|Debug. |
| AFlyingEnemyPawn | OpenSpaceTraceProfile | FName | Enemy\|Debug | TEXT("IgnoreOnlyPawn") | Configures open space trace profile under Enemy\|Debug. |
| AFlyingEnemyPawn | OpenSpaceSweepRadius | float | Enemy\|Debug | 150.0f | Configures open space sweep radius under Enemy\|Debug. |
| AFlyingEnemyPawn | bDestroyOnDeath | bool | Enemy\|Death | true | Configures b destroy on death under Enemy\|Death. |
| AFlyingEnemyPawn | DeathLifeSpan | float | Enemy\|Death | 0.0f | Configures death life span under Enemy\|Death. |
| AFlyingEnemyPawn | bUseGun | bool | Enemy\|Weapon | false | Enables or gates use gun behavior. |
| AFlyingEnemyPawn | bAlternateDualSpawners | bool | Enemy\|Weapon | false | Enables or gates alternate dual spawners behavior. |
| AFlyingEnemyPawn | EnemyGunAttributes | FGunAttributes | Enemy\|Weapon | - | Configures enemy gun attributes under Enemy\|Weapon. |
| AFlyingEnemyPawn | BeamDamage | float | Enemy\|Laser | 2.0f | Configures beam damage under Enemy\|Laser. |
| AFlyingEnemyPawn | BeamDamageCooldown | float | Enemy\|Laser | 0.5f | Configures beam damage cooldown (seconds) under Enemy\|Laser. |
| AFlyingEnemyPawn | LaserBeamLocalOrigin | FVector | Enemy\|Laser | FVector(0.0f, 0.0f, 0.0f) | Configures laser beam local origin under Enemy\|Laser. |
| AFlyingEnemyPawn | ThrusterNiagaraEffect | TSoftObjectPtr<UNiagaraSystem> | Enemy\|FX | - | Configures thruster niagara effect under Enemy\|FX. |
| AFlyingEnemyPawn | ThrusterAttachments | TArray<FFlyingThrusterAttachment> | Enemy\|FX | - | Configures thruster attachments under Enemy\|FX. |
| AFlyingEnemyPawn | LaserBeamNiagaraEffect | TSoftObjectPtr<UNiagaraSystem> | Enemy\|Laser\|FX | - | Configures laser beam niagara effect under Enemy\|Laser\|FX. |
| AFlyingEnemyPawn | LaserHitNiagaraEffect | TSoftObjectPtr<UNiagaraSystem> | Enemy\|Laser\|FX | - | Configures laser hit niagara effect under Enemy\|Laser\|FX. |
| AFlyingEnemyPawn | bShowWorldHealthBar | bool | Enemy\|UI | true | Enables or gates show world health bar behavior. |
| AFlyingEnemyPawn | HealthBarWidgetClass | TSubclassOf<UHealthBarWidget> | Enemy\|UI | - | Configures health bar widget class under Enemy\|UI. |
| AFlyingEnemyPawn | DeathNiagaraEffect | TSoftObjectPtr<UNiagaraSystem> | Enemy\|FX | - | Configures death niagara effect under Enemy\|FX. |
| AFlyingEnemyPawn | DeathFXScale | float | Enemy\|FX | 1.0f | Configures death fx scale (normalized/multiplier) under Enemy\|FX. |
| AFlyingEnemyPawn | DeathSound | TSoftObjectPtr<USoundBase> | Enemy\|Audio | - | Configures death sound under Enemy\|Audio. |
| AFlyingEnemyPawn | ActiveLogicComponent | TObjectPtr<UFlyingEnemyBaseLogic> | General | - | Configures active logic component. |
| AFlyingEnemyPawn | SpawnedThrusters | TArray<TObjectPtr<UNiagaraComponent>> | General | - | Configures spawned thrusters. |
| AFlyingEnemyPawn | LaserBeamComponents | TArray<TObjectPtr<UNiagaraComponent>> | General | - | Configures laser beam components. |
| AFlyingEnemyPawn | LaserHitComponents | TArray<TObjectPtr<UNiagaraComponent>> | General | - | Configures laser hit components. |
| AGun | DefaultSceneRoot | TObjectPtr<USceneComponent> | Combat\|Components | - | Configures default scene root under Combat\|Components. |
| AGun | PivotPoint | TObjectPtr<USceneComponent> | Combat\|Components | - | Configures pivot point under Combat\|Components. |
| AGun | GunMesh | TObjectPtr<UStaticMeshComponent> | Combat\|Components | - | Configures gun mesh under Combat\|Components. |
| AGun | ShootFxSystem | TObjectPtr<UNiagaraComponent> | Combat\|Components | - | Configures shoot fx system under Combat\|Components. |
| AGun | RecoilSpeed | float | Combat\|Gun | 5.0f | Configures recoil speed (cm/s) under Combat\|Gun. |
| AGun | RecoilPosOffset | float | Combat\|Gun | -10.0f | Configures recoil pos offset (cm) under Combat\|Gun. |
| AGun | RecoilRotOffset | float | Combat\|Gun | 3.0f | Configures recoil rot offset (cm) under Combat\|Gun. |
| AGun | RecoilAmountScreen | float | Combat\|Gun | 0.5f | Configures recoil amount screen under Combat\|Gun. |
| AGun | RecoilCurve | TObjectPtr<UCurveFloat> | Combat\|Gun | - | Configures recoil curve under Combat\|Gun. |
| AGun | MuzzleNiagaraEffect | TSoftObjectPtr<UNiagaraSystem> | Combat\|FX | - | Configures muzzle niagara effect under Combat\|FX. |
| AGun | ShootSound | TSoftObjectPtr<USoundBase> | Combat\|Audio | - | Configures shoot sound under Combat\|Audio. |
| AGun | SwapInSound | TSoftObjectPtr<USoundBase> | Combat\|Audio | - | Configures swap in sound under Combat\|Audio. |
| AGun | ShootConcurrency | TSoftObjectPtr<USoundConcurrency> | Combat\|Audio | - | Configures shoot concurrency under Combat\|Audio. |
| AGun | OriginalRot | FRotator | General | FRotator::ZeroRotator | Configures original rot. |
| AGun | OriginalLocation | FVector | General | FVector::ZeroVector | Configures original location. |
| UGunComponent | DefaultGunDataAsset | TObjectPtr<UGunDataAsset> | Combat\|Gun | - | Configures default gun data asset under Combat\|Gun. |
| UGunComponent | DefaultGunAttributes | FGunAttributes | Combat\|Gun | - | Configures default gun attributes under Combat\|Gun. |
| UGunComponent | GunDataAssets | TMap<FGameplayTag, TObjectPtr<UGunDataAsset>> | Combat\|Gun | - | Configures gun data assets under Combat\|Gun. |
| UGunComponent | GunAttributesMap | TMap<FGameplayTag, FGunAttributes> | Combat\|Gun | - | Configures gun attributes map under Combat\|Gun. |
| UGunComponent | PresetCycleOrder | TArray<FGameplayTag> | Combat\|Gun | - | Optional explicit display order when cycling gun presets. |
| UGunComponent | ActiveGunState | FGameplayTag | Combat\|Gun | - | Configures active gun state under Combat\|Gun. |
| UGunComponent | bIsShooting | bool | Combat\|Gun | false | Enables or gates is shooting behavior. |
| UGunComponent | GlobalFireRateMod | float | Combat\|Gun | 1.0f | Configures global fire rate mod under Combat\|Gun. |
| UGunComponent | GlobalDamageMod | float | Combat\|Gun | 1.0f | Configures global damage mod under Combat\|Gun. |
| UGunComponent | MaxCatchupLoops | int32 | Combat\|Gun | 10 | Configures max catchup loops under Combat\|Gun. |
| UGunComponent | BulletSpawner | TObjectPtr<UBulletSpawnerComponent> | General | - | Configures bullet spawner. |
| UGunComponent | CurrGunState | FGunAttributes | General | - | Configures curr gun state. |
| UGunCosmeticComponent | GunClass | TSubclassOf<AGun> | Combat\|GunCosmetics | - | Configures gun class under Combat\|GunCosmetics. |
| UGunCosmeticComponent | AttachOffset | FTransform | Combat\|GunCosmetics | - | Configures attach offset (cm) under Combat\|GunCosmetics. |
| UGunCosmeticComponent | ScreenRecoilPerShot | float | Combat\|GunCosmetics | 0.5f | Configures screen recoil per shot under Combat\|GunCosmetics. |
| UGunCosmeticComponent | RecoilInterpSpeed | float | Combat\|GunCosmetics | 12.0f | Configures recoil interp speed (cm/s) under Combat\|GunCosmetics. |
| UGunCosmeticComponent | bEnableCameraRecoil | bool | Combat\|GunCosmetics | true | Enables or gates enable camera recoil behavior. |
| UGunCosmeticComponent | SpawnedGun | TObjectPtr<AGun> | General | - | Configures spawned gun. |
| UGunCosmeticComponent | ObservedGunComponent | TObjectPtr<UGunComponent> | General | - | Configures observed gun component. |
| UHealthBarWidget | HealthFillBar | TObjectPtr<UProgressBar> | Combat\|UI | - | Configures health fill bar under Combat\|UI. |
| UHealthBarWidget | HealthText | TObjectPtr<UTextBlock> | Combat\|UI | - | Configures health text under Combat\|UI. |
| UHealthBarWidget | HealthColorCurve | TObjectPtr<UCurveLinearColor> | Combat\|UI | - | Configures health color curve under Combat\|UI. |
| UHealthBarWidget | DefaultFillColor | FLinearColor | Combat\|UI | FLinearColor(0.0f, 0.5f, 1.0f, 1.0f) | Configures default fill color under Combat\|UI. |
| UHealthBarWidget | bUseColorCurve | bool | Combat\|UI | false | Enables or gates use color curve behavior. |
| UHealthBarWidget | bShowNumericText | bool | Combat\|UI | true | Enables or gates show numeric text behavior. |
| UHealthBarWidget | BoundHealthComponent | TWeakObjectPtr<UHealthComponent> | General | - | Configures bound health component. |
| UHealthComponent | HealthDataAsset | TObjectPtr<UHealthDataAsset> | Combat\|Health | - | Configures health data asset under Combat\|Health. |
| UHealthComponent | BaseHealthStats | FHealthStats | Combat\|Health | - | Configures base health stats under Combat\|Health. |
| UHealthComponent | HealthStats | FHealthStats | Combat\|Health | - | Configures health stats under Combat\|Health. |
| UHealthComponent | bIsAlive | bool | Combat\|Health | true | Enables or gates is alive behavior. |
| UHealthComponent | bAutoInitializeOnBeginPlay | bool | Combat\|Health | true | Enables or gates auto initialize on begin play behavior. |
| UHealthComponent | bBindOwnerAnyDamage | bool | Combat\|Health | true | Binds owner OnTakeAnyDamage to ComponentTakeDamage when the owner does not implement ICombatTarget. |
| UHealthComponent | RegenTickInterval | float | Combat\|Health | 0.1f | Configures regen tick interval (seconds) under Combat\|Health. |
| UHealthComponent | SaveVersion | int32 | Combat\|Persistence | 1 | Configures save version under Combat\|Persistence. |
| UHealthComponent | KnockbackToTake | float | General | 0.0f | Configures knockback to take. |
| UHitFlashComponent | LastHitTimeParamName | FName | Combat\|HitFlash | TEXT("LastHitTime") | Configures last hit time param name (seconds) under Combat\|HitFlash. |
| UHitFlashComponent | GlowDurationParamName | FName | Combat\|HitFlash | TEXT("GlowDuration") | Configures glow duration param name (seconds) under Combat\|HitFlash. |
| UHitFlashComponent | HitGlowIntensityParamName | FName | Combat\|HitFlash | TEXT("HitGlowIntensity") | Configures hit glow intensity param name under Combat\|HitFlash. |
| UHitFlashComponent | HitGlowColorParamName | FName | Combat\|HitFlash | TEXT("HitGlowColor") | Configures hit glow color param name under Combat\|HitFlash. |
| UHitFlashComponent | GlowDuration | float | Combat\|HitFlash | 5.0f | Configures glow duration (seconds) under Combat\|HitFlash. |
| UHitFlashComponent | HitGlowIntensity | float | Combat\|HitFlash | 0.4f | Configures hit glow intensity under Combat\|HitFlash. |
| UHitFlashComponent | HitGlowColor | FLinearColor | Combat\|HitFlash | FLinearColor(1.0f, 1.0f, 1.0f, 1.0f) | Configures hit glow color under Combat\|HitFlash. |
| UHitFlashComponent | FlashCurve | TObjectPtr<UCurveFloat> | Combat\|HitFlash | - | Configures flash curve under Combat\|HitFlash. |
| UHitFlashComponent | bIgnoreDodgedHits | bool | Combat\|HitFlash | true | Enables or gates ignore dodged hits behavior. |
| UHitFlashComponent | bTriggerOnZeroDamage | bool | Combat\|HitFlash | false | Enables or gates trigger on zero damage behavior. |
| UHitFlashComponent | DynamicMaterials | TArray<TObjectPtr<UMaterialInstanceDynamic>> | General | - | Configures dynamic materials. |
| UHitFlashComponent | BoundHealthComponent | TWeakObjectPtr<UHealthComponent> | General | - | Configures bound health component. |
| UMeleeComponent | MeleeAttributes | FMeleeAttributes | Combat\|Melee | - | Configures melee attributes under Combat\|Melee. |
| UMeleeComponent | TeamTag | FName | Combat\|Melee | TEXT("Team.Enemy") | Configures team tag under Combat\|Melee. |
| UMeleeComponent | DamageMultiplier | float | Combat\|Melee | 1.0f | Configures damage multiplier (normalized/multiplier) under Combat\|Melee. |
| UMeleeComponent | bExplodeOwnerOnHit | bool | Combat\|Melee | false | When true (e.g. BombBot), notifies OnMeleeHit so owner explodes and dies after landing its melee strike. |
| UMeleeComponent | BoundHitbox | TWeakObjectPtr<UPrimitiveComponent> | General | - | Configures bound hitbox. |
| UMeleeComponent | OverlappingTargets | TArray<TWeakObjectPtr<AActor>> | General | - | Configures overlapping targets. |
| APlayerShell | FirstPersonCamera | TObjectPtr<UCameraComponent> | Combat\|Components | - | Configures first person camera under Combat\|Components. |
| APlayerShell | GunMountPoint | TObjectPtr<USceneComponent> | Combat\|Components | - | Configures gun mount point under Combat\|Components. |
| APlayerShell | BulletSpawnerComponent | TObjectPtr<UBulletSpawnerComponent> | Combat\|Components | - | Configures bullet spawner component under Combat\|Components. |
| APlayerShell | GunComponent | TObjectPtr<UGunComponent> | Combat\|Components | - | Configures gun component under Combat\|Components. |
| APlayerShell | GunCosmeticComponent | TObjectPtr<UGunCosmeticComponent> | Combat\|Components | - | Configures gun cosmetic component under Combat\|Components. |
| APlayerShell | ShootInputComponent | TObjectPtr<UShootInputComponent> | Combat\|Components | - | Configures shoot input component under Combat\|Components. |
| APlayerShell | HealthComponent | TObjectPtr<UHealthComponent> | Combat\|Components | - | Configures health component under Combat\|Components. |
| APlayerShell | DamagePopupComponent | TObjectPtr<UDamagePopupComponent> | Combat\|Components | - | Configures damage popup component under Combat\|Components. |
| APlayerShell | TeamTag | FName | Combat\|Player | NAME_None | Configures team tag under Combat\|Player. |
| APlayerShell | bAutoRecoverOnZeroHealth | bool | Combat\|Player | false | Optional automatic health reset shortly after death so endless arena playtesting does not stall. |
| APlayerShell | RecoverDelaySeconds | float | Combat\|Player | 1.5f | Configures recover delay seconds (seconds) under Combat\|Player. |
| APlayerShell | bAutoCreateHUD | bool | Combat\|Player\|UI | true | Enables or gates auto create hud behavior. |
| APlayerShell | DamageHUDWidgetClass | TSubclassOf<UDamageHUDWidget> | Combat\|Player\|UI | - | Configures damage hud widget class under Combat\|Player\|UI. |
| APlayerShell | PlayerHealthBarWidgetClass | TSubclassOf<UHealthBarWidget> | Combat\|Player\|UI | - | Configures player health bar widget class under Combat\|Player\|UI. |
| APlayerShell | DamageHUDWidget | TObjectPtr<UDamageHUDWidget> | General | - | Configures damage hud widget. |
| APlayerShell | PlayerHealthBarWidget | TObjectPtr<UHealthBarWidget> | General | - | Configures player health bar widget. |
| UShootInputComponent | CombatMappingContext | TObjectPtr<UInputMappingContext> | Combat\|Input | - | Enhanced Input Mapping Context registered on the local player for Combat\|Input actions. |
| UShootInputComponent | ShootAction | TObjectPtr<UInputAction> | Combat\|Input | - | Configures shoot action under Combat\|Input. |
| UShootInputComponent | MappingPriority | int32 | Combat\|Input | 0 | Configures mapping priority under Combat\|Input. |
| UShootInputComponent | FallbackShootKey | FKey | Combat\|Input | EKeys::LeftMouseButton | Configures fallback shoot key under Combat\|Input. |
| UShootInputComponent | TargetGunComponent | TObjectPtr<UGunComponent> | General | - | Configures target gun component. |

## 4. Complete Methods & Functions Reference

| Owner | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| ABullet | InitBullet | BlueprintCallable | In: const FBulletAttributes& InAttributes | Executes init bullet for the owning actor or component. |
| ABullet | TakeDamageDispatch | BlueprintCallable | In: AActor* ActorHit<br>In: const FHitResult& HitResult<br>In: bool bIsExplosion<br>In: UPrimitiveComponent* OverrideHitComponent = nullptr<br>Return: bool | Executes take damage dispatch for the owning actor or component. |
| ABullet | ExplodeOrDestroy | BlueprintCallable | In: AActor* InitialActorToExclude = nullptr | Executes explode or destroy for the owning actor or component. |
| ABullet | KillBullet | BlueprintCallable | None | Executes kill bullet for the owning actor or component. |
| ABullet | PlayImpactFX | BlueprintCallable, BlueprintNativeEvent | In: const FHitResult& Hit | Executes play impact fx for the owning actor or component. |
| ABullet | DidDamageFX | BlueprintImplementableEvent | None | Executes did damage fx for the owning actor or component. |
| ABullet | GetSphere | BlueprintPure | Return: USphereComponent* | Evaluates and returns get sphere for Blueprint and C++ callers. |
| ABullet | GetBulletMesh | BlueprintPure | Return: UStaticMeshComponent* | Evaluates and returns get bullet mesh for Blueprint and C++ callers. |
| ABullet | GetProjectileMovement | BlueprintPure | Return: UProjectileMovementComponent* | Evaluates and returns get projectile movement for Blueprint and C++ callers. |
| ABullet | GetBulletStreakComponent | BlueprintPure | Return: UNiagaraComponent* | Evaluates and returns get bullet streak component for Blueprint and C++ callers. |
| ABullet | GetBulletAttributes | BlueprintPure | Return: FBulletAttributes | Evaluates and returns get bullet attributes for Blueprint and C++ callers. |
| ABullet | SetBulletAttributes | BlueprintCallable | In: const FBulletAttributes& InAttrs | Executes set bullet attributes for the owning actor or component. |
| ABullet | GetHideMeshOnDeath | BlueprintPure | Return: bool | Evaluates and returns get hide mesh on death for Blueprint and C++ callers. |
| ABullet | SetHideMeshOnDeath | BlueprintCallable | In: bool bInHide | Executes set hide mesh on death for the owning actor or component. |
| ABullet | GetTimeSpentDead | BlueprintPure | Return: float | Evaluates and returns get time spent dead for Blueprint and C++ callers. |
| ABullet | SetTimeSpentDead | BlueprintCallable | In: float InSeconds | Executes set time spent dead for the owning actor or component. |
| ABullet | GetImpactOffset | BlueprintPure | Return: float | Evaluates and returns get impact offset for Blueprint and C++ callers. |
| ABullet | SetImpactOffset | BlueprintCallable | In: float InOffset | Executes set impact offset for the owning actor or component. |
| ABullet | GetExplosionImpulseStrength | BlueprintPure | Return: float | Evaluates and returns get explosion impulse strength for Blueprint and C++ callers. |
| ABullet | SetExplosionImpulseStrength | BlueprintCallable | In: float InStrength | Executes set explosion impulse strength for the owning actor or component. |
| ABullet | GetRemainingPierces | BlueprintPure | Return: int32 | Evaluates and returns get remaining pierces for Blueprint and C++ callers. |
| ABullet | GetRemainingRicochets | BlueprintPure | Return: int32 | Evaluates and returns get remaining ricochets for Blueprint and C++ callers. |
| ABullet | GetIsBulletKilled | BlueprintPure | Return: bool | Evaluates and returns get is bullet killed for Blueprint and C++ callers. |
| ABullet | GetImpactNiagaraEffect | BlueprintPure | Return: TSoftObjectPtr<UNiagaraSystem> | Evaluates and returns get impact niagara effect for Blueprint and C++ callers. |
| ABullet | SetImpactNiagaraEffect | BlueprintCallable | In: TSoftObjectPtr<UNiagaraSystem> InFX | Executes set impact niagara effect for the owning actor or component. |
| ABullet | GetImpactExplosionNiagaraEffect | BlueprintPure | Return: TSoftObjectPtr<UNiagaraSystem> | Evaluates and returns get impact explosion niagara effect for Blueprint and C++ callers. |
| ABullet | SetImpactExplosionNiagaraEffect | BlueprintCallable | In: TSoftObjectPtr<UNiagaraSystem> InFX | Executes set impact explosion niagara effect for the owning actor or component. |
| ABullet | GetStreakNiagaraEffect | BlueprintPure | Return: TSoftObjectPtr<UNiagaraSystem> | Evaluates and returns get streak niagara effect for Blueprint and C++ callers. |
| ABullet | SetStreakNiagaraEffect | BlueprintCallable | In: TSoftObjectPtr<UNiagaraSystem> InFX | Executes set streak niagara effect for the owning actor or component. |
| ABullet | GetImpactSound | BlueprintPure | Return: TSoftObjectPtr<USoundBase> | Evaluates and returns get impact sound for Blueprint and C++ callers. |
| ABullet | SetImpactSound | BlueprintCallable | In: TSoftObjectPtr<USoundBase> InSound | Executes set impact sound for the owning actor or component. |
| UBulletSpawnerComponent | Shoot | BlueprintCallable | In: const FGunAttributes& InGunAttributes<br>In: float CatchupTime = 0.0f<br>Return: int32 | Executes shoot for the owning actor or component. |
| UBulletSpawnerComponent | SpawnOneBullet | BlueprintCallable | In: float YawRotOffset<br>In: const FGunAttributes& InGunAttributes<br>In: float CatchupTime = 0.0f<br>Return: ABullet* | Executes spawn one bullet for the owning actor or component. |
| UBulletSpawnerComponent | SetDeterministicRandomSeed | BlueprintCallable | In: int32 Seed | Executes set deterministic random seed for the owning actor or component. |
| UBulletSpawnerComponent | GetGunAttributes | BlueprintPure | Return: FGunAttributes | Evaluates and returns get gun attributes for Blueprint and C++ callers. |
| UBulletSpawnerComponent | SetGunAttributes | BlueprintCallable | In: const FGunAttributes& InAttrs | Executes set gun attributes for the owning actor or component. |
| UBulletSpawnerComponent | GetFallbackBulletClass | BlueprintPure | Return: TSubclassOf<ABullet> | Evaluates and returns get fallback bullet class for Blueprint and C++ callers. |
| UBulletSpawnerComponent | SetFallbackBulletClass | BlueprintCallable | In: TSubclassOf<ABullet> InClass | Executes set fallback bullet class for the owning actor or component. |
| UCombatBlueprintLibrary | GetPluginVersion | BlueprintPure | Return: FString | Evaluates and returns get plugin version for Blueprint and C++ callers. |
| UCombatBlueprintLibrary | ComputeArmorMitigatedDamage | BlueprintPure | In: float RawDamage<br>In: int32 Armor<br>Return: float | Evaluates and returns compute armor mitigated damage for Blueprint and C++ callers. |
| UCombatBlueprintLibrary | ApplyCombatDamage | BlueprintCallable | In: AActor* TargetActor<br>In: float Damage<br>In: float Knockback<br>In: bool bWasCrit<br>In: FVector HitLocation<br>Return: bool | Executes apply combat damage for the owning actor or component. |
| UCombatBlueprintLibrary | BroadcastDamagePopup | BlueprintCallable | In: const UObject* WorldContextObject<br>In: const FTookDamagePopup& PopupPayload<br>Return: bool | Executes broadcast damage popup for the owning actor or component. |
| UCombatDemoOverlayWidget | BindToPlayerShell | BlueprintCallable | In: APlayerShell* InPlayerShell | Executes bind to player shell for the owning actor or component. |
| UCombatDemoOverlayWidget | RefreshWeaponStatus | BlueprintCallable | In: FGameplayTag ActiveTag<br>In: const FString& PresetLabel | Executes refresh weapon status for the owning actor or component. |
| UCombatDemoOverlayWidget | SetEnemyStatusLabel | BlueprintCallable | In: const FString& StatusText | Executes set enemy status label for the owning actor or component. |
| UCombatDemoOverlayWidget | HandleGunStateChanged | UFUNCTION | In: FGameplayTag NewState | Executes handle gun state changed for the owning actor or component. |
| UCombatDemoOverlayWidget | HandlePlayerDamage | UFUNCTION | In: float DamageTaken<br>In: float NewHealth<br>In: float MaxHealth | Executes handle player damage for the owning actor or component. |
| UCombatSettings | GetCombatSettings | BlueprintPure | Return: const UCombatSettings* | Evaluates and returns get combat settings for Blueprint and C++ callers. |
| UHealthDataAsset | GetHealthStats | BlueprintPure | Return: FHealthStats | Evaluates and returns get health stats for Blueprint and C++ callers. |
| UHealthDataAsset | SetHealthStats | BlueprintCallable | In: const FHealthStats& InStats | Executes set health stats for the owning actor or component. |
| UGunDataAsset | GetGunAttributes | BlueprintPure | Return: FGunAttributes | Evaluates and returns get gun attributes for Blueprint and C++ callers. |
| UGunDataAsset | SetGunAttributes | BlueprintCallable | In: const FGunAttributes& InAttrs | Executes set gun attributes for the owning actor or component. |
| UEnemyCombatDataAsset | GetScale | BlueprintPure | Return: float | Evaluates and returns get scale for Blueprint and C++ callers. |
| UEnemyCombatDataAsset | SetScale | BlueprintCallable | In: float InScale | Executes set scale for the owning actor or component. |
| UDamageHUDWidget | TriggerPlayerDamageFlash | BlueprintCallable | In: float DamageTaken<br>In: bool bWasCrit | Flashes crimson overlay on player HUD when the player takes incoming damage. |
| UDamageHUDWidget | ComputePopupPlacement | BlueprintPure | In: APlayerController* PC<br>In: const FVector& WorldLocation<br>Out: FVector2D& OutScreenPos<br>Out: float& OutDistanceScale<br>Return: bool | Evaluates and returns compute popup placement for Blueprint and C++ callers. |
| UDamageHUDWidget | ResolveNumberColor | BlueprintPure | In: bool bHitArmor<br>In: float HealthPercentage<br>Return: FLinearColor | Evaluates and returns resolve number color for Blueprint and C++ callers. |
| UDamageHUDWidget | SetDeterministicRandomSeed | BlueprintCallable | In: int32 Seed | Executes set deterministic random seed for the owning actor or component. |
| UDamageHUDWidget | GetDamageTextWidgetClass | BlueprintPure | Return: TSubclassOf<UDamageTextWidget> | Evaluates and returns get damage text widget class for Blueprint and C++ callers. |
| UDamageHUDWidget | SetDamageTextWidgetClass | BlueprintCallable | In: TSubclassOf<UDamageTextWidget> InClass | Executes set damage text widget class for the owning actor or component. |
| UDamageHUDWidget | GetHealthColorCurve | BlueprintPure | Return: UCurveLinearColor* | Evaluates and returns get health color curve for Blueprint and C++ callers. |
| UDamageHUDWidget | SetHealthColorCurve | BlueprintCallable | In: UCurveLinearColor* InCurve | Executes set health color curve for the owning actor or component. |
| UDamageHUDWidget | GetCritColor | BlueprintPure | Return: FLinearColor | Evaluates and returns get crit color for Blueprint and C++ callers. |
| UDamageHUDWidget | SetCritColor | BlueprintCallable | In: FLinearColor InColor | Executes set crit color for the owning actor or component. |
| UDamageHUDWidget | GetArmorColor | BlueprintPure | Return: FLinearColor | Evaluates and returns get armor color for Blueprint and C++ callers. |
| UDamageHUDWidget | SetArmorColor | BlueprintCallable | In: FLinearColor InColor | Executes set armor color for the owning actor or component. |
| UDamageHUDWidget | GetDefaultDamageColor | BlueprintPure | Return: FLinearColor | Evaluates and returns get default damage color for Blueprint and C++ callers. |
| UDamageHUDWidget | SetDefaultDamageColor | BlueprintCallable | In: FLinearColor InColor | Executes set default damage color for the owning actor or component. |
| UDamageHUDWidget | GetCritLabel | BlueprintPure | Return: FString | Evaluates and returns get crit label for Blueprint and C++ callers. |
| UDamageHUDWidget | SetCritLabel | BlueprintCallable | In: const FString& InLabel | Executes set crit label for the owning actor or component. |
| UDamageHUDWidget | GetLastPopupRecord | BlueprintPure | Return: FDamagePopupRecord | Evaluates and returns get last popup record for Blueprint and C++ callers. |
| UDamageHUDWidget | GetSpawnedPopupCount | BlueprintPure | Return: int32 | Evaluates and returns get spawned popup count for Blueprint and C++ callers. |
| UDamageHUDWidget | GetPlayerDamageFlashCount | BlueprintPure | Return: int32 | Evaluates and returns get player damage flash count for Blueprint and C++ callers. |
| UDamagePopupComponent | InitializePopupBridge | BlueprintCallable | In: UHealthComponent* InHealthComponent<br>In: USceneComponent* InPopupAnchor = nullptr | Executes initialize popup bridge for the owning actor or component. |
| UDamagePopupComponent | SetPendingHitLocation | BlueprintCallable | In: const FVector& InHitLocation | Executes set pending hit location for the owning actor or component. |
| UDamagePopupComponent | DispatchPopup | BlueprintCallable | In: const FTookDamagePopup& PopupPayload<br>Return: bool | Executes dispatch popup for the owning actor or component. |
| UDamagePopupComponent | GetOverrideDisplayReceiver | BlueprintPure | Return: UObject* | Evaluates and returns get override display receiver for Blueprint and C++ callers. |
| UDamagePopupComponent | SetOverrideDisplayReceiver | BlueprintCallable | In: UObject* InReceiver | Executes set override display receiver for the owning actor or component. |
| UDamagePopupComponent | GetShowZeroDamagePopups | BlueprintPure | Return: bool | Evaluates and returns get show zero damage popups for Blueprint and C++ callers. |
| UDamagePopupComponent | SetShowZeroDamagePopups | BlueprintCallable | In: bool bInShow | Executes set show zero damage popups for the owning actor or component. |
| UDamagePopupComponent | GetNotifyOnDodge | BlueprintPure | Return: bool | Evaluates and returns get notify on dodge for Blueprint and C++ callers. |
| UDamagePopupComponent | SetNotifyOnDodge | BlueprintCallable | In: bool bInNotify | Executes set notify on dodge for the owning actor or component. |
| UDamagePopupComponent | GetFallbackWorldOffset | BlueprintPure | Return: FVector | Evaluates and returns get fallback world offset for Blueprint and C++ callers. |
| UDamagePopupComponent | SetFallbackWorldOffset | BlueprintCallable | In: FVector InOffset | Executes set fallback world offset for the owning actor or component. |
| UDamagePopupComponent | GetLastDispatchedPopup | BlueprintPure | Return: FTookDamagePopup | Evaluates and returns get last dispatched popup for Blueprint and C++ callers. |
| UDamagePopupComponent | HandleHealthTookDamage | UFUNCTION | In: float DamageTaken<br>In: bool bDodged<br>In: bool bWasCrit<br>In: bool bHitArmor<br>In: float NewHealth<br>In: float MaxHealth | Executes handle health took damage for the owning actor or component. |
| UDamageTextWidget | SetupPopupText | BlueprintCallable | In: const FText& InText<br>In: const FLinearColor& InColor<br>In: float InFontSize = 37.5f<br>In: bool bIsCrit = false<br>In: float InRenderAngle = 0.0f | Executes setup popup text for the owning actor or component. |
| UDamageTextWidget | GetPopHitPlaybackSpeed | BlueprintPure | Return: float | Evaluates and returns get pop hit playback speed for Blueprint and C++ callers. |
| UDamageTextWidget | SetPopHitPlaybackSpeed | BlueprintCallable | In: float InSpeed | Executes set pop hit playback speed for the owning actor or component. |
| UDamageTextWidget | GetLifetimeSeconds | BlueprintPure | Return: float | Evaluates and returns get lifetime seconds for Blueprint and C++ callers. |
| UDamageTextWidget | SetLifetimeSeconds | BlueprintCallable | In: float InLifetime | Executes set lifetime seconds for the owning actor or component. |
| UDamageTextWidget | GetDamageFont | BlueprintPure | Return: UFont* | Evaluates and returns get damage font for Blueprint and C++ callers. |
| UDamageTextWidget | SetDamageFont | BlueprintCallable | In: UFont* InFont | Executes set damage font for the owning actor or component. |
| UDamageTextWidget | GetCritFont | BlueprintPure | Return: UFont* | Evaluates and returns get crit font for Blueprint and C++ callers. |
| UDamageTextWidget | SetCritFont | BlueprintCallable | In: UFont* InFont | Executes set crit font for the owning actor or component. |
| UDamageTextWidget | GetLastDisplayedText | BlueprintPure | Return: FText | Evaluates and returns get last displayed text for Blueprint and C++ callers. |
| UDamageTextWidget | GetLastDisplayedColor | BlueprintPure | Return: FLinearColor | Evaluates and returns get last displayed color for Blueprint and C++ callers. |
| UDamageTextWidget | GetLastWasCrit | BlueprintPure | Return: bool | Evaluates and returns get last was crit for Blueprint and C++ callers. |
| UFlyingAirBaseLogic | RandomRotation | BlueprintCallable | Return: FRotator | Executes random rotation for the owning actor or component. |
| UFlyingAirBaseLogic | GetMoveTargetOverride | BlueprintCallable, BlueprintNativeEvent | Out: FVector& OutLocation<br>Return: bool | Executes move target override. |
| UFlyingAirBaseLogic | SetMoveTargetOverride | BlueprintCallable | In: FVector Location | Executes move target override. |
| UFlyingAirBaseLogic | ClearMoveTargetOverride | BlueprintCallable | None | Executes clear move target override. |
| UFlyingBombBotLogic | IsPoweringUp | BlueprintPure | Return: bool | Evaluates and returns is powering up for Blueprint and C++ callers. |
| UFlyingEnemyBaseLogic | HandleNewStateEntered | UFUNCTION | In: EFlyingEnemyState NewState<br>In: float Duration | Executes handle new state entered for the owning actor or component. |
| UFlyingEnemyBaseLogic | InitializeEnemyLogic | BlueprintCallable | None | Executes initialize enemy logic for the owning actor or component. |
| UFlyingEnemyBaseLogic | InitializeFireStats | BlueprintCallable | In: float InFireRate | Executes initialize fire stats for the owning actor or component. |
| UFlyingEnemyBaseLogic | SetTargetActor | BlueprintCallable | In: AActor* InTargetActor | Executes set target actor for the owning actor or component. |
| UFlyingEnemyBaseLogic | GetTargetActor | BlueprintPure | Return: AActor* | Evaluates and returns get target actor for Blueprint and C++ callers. |
| UFlyingEnemyBaseLogic | TryFire | BlueprintCallable | None | Executes try fire for the owning actor or component. |
| UFlyingEnemyBaseLogic | HasLineOfSightToTarget | BlueprintPure | Return: bool | Executes has line of sight to target. |
| UFlyingEnemyBaseLogic | BroadcastAttackTelegraph | BlueprintCallable | In: EFlyingAttackTelegraph Type<br>In: float Duration | Executes broadcast attack telegraph. |
| UFlyingEnemyBaseLogic | RefreshTargetingFromOwnerPawn | BlueprintCallable | None | Executes refresh targeting from owner pawn. |
| UFlyingEnemyBaseLogic | AcquireTargetNow | BlueprintCallable | Return: AActor* | Executes acquire target now. |
| UFlyingEnemyBaseLogic | GetFireRate | BlueprintPure | Return: float | Evaluates and returns get fire rate for Blueprint and C++ callers. |
| UFlyingEnemyBaseLogic | GetNextFireTime | BlueprintPure | Return: float | Evaluates and returns get next fire time for Blueprint and C++ callers. |
| UFlyingEnemyFunctionLibrary | CalcOpenSpaceDirection | BlueprintCallable | In: const UObject* WorldContextObject<br>In: FVector StartLocation<br>In: bool bUseRandomInitialRot<br>In: float TraceDistance = 3000.0f<br>Return: FVector | Executes calc open space direction for the owning actor or component. |
| UFlyingEnemyFunctionLibrary | CalculateLeadRotationByTime | BlueprintPure | In: FVector ShooterLocation<br>In: const AActor* TargetActor<br>In: float LeadTime<br>Return: FRotator | Evaluates and returns calculate lead rotation by time for Blueprint and C++ callers. |
| UFlyingEnemyFunctionLibrary | CalculateLeadRotationByProjectileSpeed | BlueprintPure | In: FVector ShooterLocation<br>In: const AActor* TargetActor<br>In: float ProjectileSpeed<br>Return: FRotator | Evaluates and returns calculate lead rotation by projectile speed for Blueprint and C++ callers. |
| UFlyingEnemyStateMachine | EnterState | BlueprintCallable | In: EFlyingEnemyState InNextState | Executes enter state for the owning actor or component. |
| UFlyingEnemyStateMachine | BreakState | BlueprintCallable | In: EFlyingEnemyState NewState | Executes break state for the owning actor or component. |
| UFlyingEnemyStateMachine | GetCurrentState | BlueprintPure | Return: EFlyingEnemyState | Evaluates and returns get current state for Blueprint and C++ callers. |
| UFlyingEnemyStateMachine | GetDefaultStateMap | BlueprintPure | In: EFlyingEnemyArchetype Archetype<br>Return: TMap<EFlyingEnemyState, FFlyingStateToDuration> | Executes default state map. |
| UFlyingEnemyStateMachine | GoToNextQueuedState | UFUNCTION | None | Executes go to next queued state for the owning actor or component. |
| UFlyingLaserBallBotLogic | InitLaserBeams | BlueprintCallable | In: const TMap<USceneComponent*, USceneComponent*>& InBeamsToEndpoints | Executes init laser beams for the owning actor or component. |
| UFlyingLaserBallBotLogic | UpdateBeams | BlueprintCallable | None | Executes update beams for the owning actor or component. |
| UFlyingLaserBallBotLogic | TraceSingleBeam | BlueprintCallable | In: FVector BeamLookAtVector<br>In: FVector BeamStart<br>Out: FVector& OutEndLocation<br>Out: float& OutBeamLength | Executes trace single beam for the owning actor or component. |
| AEnemyWaveSpawner | StartWaves | BlueprintCallable | None | Executes start waves. |
| AEnemyWaveSpawner | StopWaves | BlueprintCallable | None | Executes stop waves. |
| AEnemyWaveSpawner | OnSpawnedEnemyDied | UFUNCTION | In: AFlyingEnemyPawn* DeadEnemy | Executes spawned enemy died. |
| AFlyingEnemyPawn | InitializeFromDataAsset | BlueprintCallable | In: UEnemyCombatDataAsset* InDataAsset | Applies DataAsset settings (scale, health, melee, gun, movement, states) immediately. |
| AFlyingEnemyPawn | ConfigureCollisionProfiles | BlueprintCallable | None | Configures collision channels on root, regular hitbox, crit hitbox, and attack hitbox. |
| AFlyingEnemyPawn | EnsureLogicComponentForArchetype | BlueprintCallable | Return: UFlyingEnemyBaseLogic* | Spawns or locates the flying logic component matching Archetype. |
| AFlyingEnemyPawn | GetActiveLogicComponent | BlueprintPure | Return: UFlyingEnemyBaseLogic* | Evaluates and returns get active logic component for Blueprint and C++ callers. |
| AFlyingEnemyPawn | GetWorldHealthBar | BlueprintPure | Return: UHealthBarWidget* | Evaluates and returns get world health bar for Blueprint and C++ callers. |
| AFlyingEnemyPawn | GetHasDied | BlueprintPure | Return: bool | Evaluates and returns get has died for Blueprint and C++ callers. |
| AFlyingEnemyPawn | GetHealthComponent | BlueprintPure | Return: UHealthComponent* | Evaluates and returns get health component for Blueprint and C++ callers. |
| AFlyingEnemyPawn | GetMeleeComponent | BlueprintPure | Return: UMeleeComponent* | Evaluates and returns get melee component for Blueprint and C++ callers. |
| AFlyingEnemyPawn | GetHitFlashComponent | BlueprintPure | Return: UHitFlashComponent* | Evaluates and returns get hit flash component for Blueprint and C++ callers. |
| AFlyingEnemyPawn | GetDamagePopupComponent | BlueprintPure | Return: UDamagePopupComponent* | Evaluates and returns get damage popup component for Blueprint and C++ callers. |
| AFlyingEnemyPawn | GetBulletSpawnerComponent | BlueprintPure | Return: UBulletSpawnerComponent* | Evaluates and returns get bullet spawner component for Blueprint and C++ callers. |
| AFlyingEnemyPawn | GetFloatingMovement | BlueprintPure | Return: UFloatingPawnMovement* | Evaluates and returns get floating movement for Blueprint and C++ callers. |
| AFlyingEnemyPawn | GetStateMachine | BlueprintPure | Return: UFlyingEnemyStateMachine* | Evaluates and returns get state machine for Blueprint and C++ callers. |
| AFlyingEnemyPawn | HandleHealthDied | UFUNCTION | None | Executes handle health died for the owning actor or component. |
| AFlyingEnemyPawn | HandleHealthTookDamage | UFUNCTION | In: float DamageTaken<br>In: bool bDodged<br>In: bool bWasCrit<br>In: bool bHitArmor<br>In: float NewHealth<br>In: float MaxHealth | Executes handle health took damage. |
| AFlyingEnemyPawn | HandleStateMachineEntered | UFUNCTION | In: EFlyingEnemyState NewState<br>In: float Duration | Executes handle state machine entered. |
| AFlyingEnemyPawn | HandleUnrealAnyDamage | UFUNCTION | In: AActor* DamagedActor<br>In: float Damage<br>In: const UDamageType* DamageType<br>In: AController* InstigatorController<br>In: AActor* DamageCauser | Executes handle unreal any damage. |
| AFlyingEnemyPawn | HandleMeleeHitForBombBot | UFUNCTION | In: AActor* HitActor<br>In: float DamageApplied | Executes handle melee hit for bomb bot for the owning actor or component. |
| AFlyingEnemyPawn | HandleLaserBeamUpdated | UFUNCTION | In: USceneComponent* BeamComp<br>In: FVector BeamStart<br>In: FVector BeamEnd<br>In: float ScaledLength | Executes handle laser beam updated for the owning actor or component. |
| AGun | Shoot | BlueprintCallable | None | Executes shoot for the owning actor or component. |
| AGun | PlaySwapInSound | BlueprintCallable | None | Executes play swap in sound for the owning actor or component. |
| AGun | ApplyRecoilAlpha | BlueprintCallable | In: float NormalizedTime | Executes apply recoil alpha for the owning actor or component. |
| AGun | GetDefaultSceneRoot | BlueprintPure | Return: USceneComponent* | Evaluates and returns get default scene root for Blueprint and C++ callers. |
| AGun | GetPivotPoint | BlueprintPure | Return: USceneComponent* | Evaluates and returns get pivot point for Blueprint and C++ callers. |
| AGun | GetGunMesh | BlueprintPure | Return: UStaticMeshComponent* | Evaluates and returns get gun mesh for Blueprint and C++ callers. |
| AGun | GetShootFxSystem | BlueprintPure | Return: UNiagaraComponent* | Evaluates and returns get shoot fx system for Blueprint and C++ callers. |
| AGun | GetRecoilSpeed | BlueprintPure | Return: float | Evaluates and returns get recoil speed for Blueprint and C++ callers. |
| AGun | SetRecoilSpeed | BlueprintCallable | In: float InSpeed | Executes set recoil speed for the owning actor or component. |
| AGun | GetRecoilPosOffset | BlueprintPure | Return: float | Evaluates and returns get recoil pos offset for Blueprint and C++ callers. |
| AGun | SetRecoilPosOffset | BlueprintCallable | In: float InOffset | Executes set recoil pos offset for the owning actor or component. |
| AGun | GetRecoilRotOffset | BlueprintPure | Return: float | Evaluates and returns get recoil rot offset for Blueprint and C++ callers. |
| AGun | SetRecoilRotOffset | BlueprintCallable | In: float InOffset | Executes set recoil rot offset for the owning actor or component. |
| AGun | GetRecoilAmountScreen | BlueprintPure | Return: float | Evaluates and returns get recoil amount screen for Blueprint and C++ callers. |
| AGun | SetRecoilAmountScreen | BlueprintCallable | In: float InAmount | Executes set recoil amount screen for the owning actor or component. |
| AGun | GetOriginalRotation | BlueprintPure | Return: FRotator | Evaluates and returns get original rotation for Blueprint and C++ callers. |
| AGun | GetOriginalLocation | BlueprintPure | Return: FVector | Evaluates and returns get original location for Blueprint and C++ callers. |
| AGun | GetIsRecoiling | BlueprintPure | Return: bool | Evaluates and returns get is recoiling for Blueprint and C++ callers. |
| AGun | GetRecoilCurve | BlueprintPure | Return: UCurveFloat* | Evaluates and returns get recoil curve for Blueprint and C++ callers. |
| AGun | SetRecoilCurve | BlueprintCallable | In: UCurveFloat* InCurve | Executes set recoil curve for the owning actor or component. |
| AGun | GetMuzzleNiagaraEffect | BlueprintPure | Return: TSoftObjectPtr<UNiagaraSystem> | Evaluates and returns get muzzle niagara effect for Blueprint and C++ callers. |
| AGun | SetMuzzleNiagaraEffect | BlueprintCallable | In: TSoftObjectPtr<UNiagaraSystem> InFX | Executes set muzzle niagara effect for the owning actor or component. |
| AGun | GetShootSound | BlueprintPure | Return: TSoftObjectPtr<USoundBase> | Evaluates and returns get shoot sound for Blueprint and C++ callers. |
| AGun | SetShootSound | BlueprintCallable | In: TSoftObjectPtr<USoundBase> InSound | Executes set shoot sound for the owning actor or component. |
| AGun | GetSwapInSound | BlueprintPure | Return: TSoftObjectPtr<USoundBase> | Evaluates and returns get swap in sound for Blueprint and C++ callers. |
| AGun | SetSwapInSound | BlueprintCallable | In: TSoftObjectPtr<USoundBase> InSound | Executes set swap in sound for the owning actor or component. |
| AGun | GetShootConcurrency | BlueprintPure | Return: TSoftObjectPtr<USoundConcurrency> | Evaluates and returns get shoot concurrency for Blueprint and C++ callers. |
| AGun | SetShootConcurrency | BlueprintCallable | In: TSoftObjectPtr<USoundConcurrency> InConcurrency | Executes set shoot concurrency for the owning actor or component. |
| UGunComponent | SetBulletSpawner | BlueprintCallable | In: UBulletSpawnerComponent* InSpawner | Executes set bullet spawner for the owning actor or component. |
| UGunComponent | GetBulletSpawner | BlueprintPure | Return: UBulletSpawnerComponent* | Evaluates and returns get bullet spawner for Blueprint and C++ callers. |
| UGunComponent | StartShooting | BlueprintCallable | None | Executes start shooting for the owning actor or component. |
| UGunComponent | StopShooting | BlueprintCallable | None | Executes stop shooting for the owning actor or component. |
| UGunComponent | SetIsShooting | BlueprintCallable | In: bool bInShooting | Executes set is shooting for the owning actor or component. |
| UGunComponent | SetActiveGunState | BlueprintCallable | In: FGameplayTag NewState | Executes set active gun state for the owning actor or component. |
| UGunComponent | CycleGunState | BlueprintCallable | In: int32 Direction = 1<br>Return: FGameplayTag | Cycles forward or backward through registered gun presets. |
| UGunComponent | GetOrderedGunStateTags | BlueprintPure | Return: TArray<FGameplayTag> | Evaluates and returns get ordered gun state tags for Blueprint and C++ callers. |
| UGunComponent | GetCurrentPresetLabel | BlueprintPure | Return: FString | Evaluates and returns get current preset label for Blueprint and C++ callers. |
| UGunComponent | SetupStateVars | BlueprintCallable | None | Executes setup state vars for the owning actor or component. |
| UGunComponent | AccAndShoot | BlueprintCallable | In: float DeltaTime<br>Return: bool | Executes acc and shoot for the owning actor or component. |
| UGunComponent | FireSingleShot | BlueprintCallable | Return: bool | Executes fire single shot for the owning actor or component. |
| UGunComponent | GetDefaultGunDataAsset | BlueprintPure | Return: UGunDataAsset* | Evaluates and returns get default gun data asset for Blueprint and C++ callers. |
| UGunComponent | SetDefaultGunDataAsset | BlueprintCallable | In: UGunDataAsset* InAsset | Executes set default gun data asset for the owning actor or component. |
| UGunComponent | GetDefaultGunAttributes | BlueprintPure | Return: FGunAttributes | Evaluates and returns get default gun attributes for Blueprint and C++ callers. |
| UGunComponent | SetDefaultGunAttributes | BlueprintCallable | In: const FGunAttributes& InAttrs | Executes set default gun attributes for the owning actor or component. |
| UGunComponent | GetCurrentGunAttributes | BlueprintPure | Return: FGunAttributes | Evaluates and returns get current gun attributes for Blueprint and C++ callers. |
| UGunComponent | GetActiveGunState | BlueprintPure | Return: FGameplayTag | Evaluates and returns get active gun state for Blueprint and C++ callers. |
| UGunComponent | GetIsShooting | BlueprintPure | Return: bool | Evaluates and returns get is shooting for Blueprint and C++ callers. |
| UGunComponent | GetFireAccumulator | BlueprintPure | Return: float | Evaluates and returns get fire accumulator for Blueprint and C++ callers. |
| UGunComponent | GetCurrFireInterval | BlueprintPure | Return: float | Evaluates and returns get curr fire interval for Blueprint and C++ callers. |
| UGunComponent | GetGlobalFireRateMod | BlueprintPure | Return: float | Evaluates and returns get global fire rate mod for Blueprint and C++ callers. |
| UGunComponent | SetGlobalFireRateMod | BlueprintCallable | In: float InMod | Executes set global fire rate mod for the owning actor or component. |
| UGunComponent | GetGlobalDamageMod | BlueprintPure | Return: float | Evaluates and returns get global damage mod for Blueprint and C++ callers. |
| UGunComponent | SetGlobalDamageMod | BlueprintCallable | In: float InMod | Executes set global damage mod for the owning actor or component. |
| UGunComponent | GetMaxCatchupLoops | BlueprintPure | Return: int32 | Evaluates and returns get max catchup loops for Blueprint and C++ callers. |
| UGunComponent | SetMaxCatchupLoops | BlueprintCallable | In: int32 InLoops | Executes set max catchup loops for the owning actor or component. |
| UGunComponent | GetGunDataAssets | BlueprintPure | Return: TMap<FGameplayTag, UGunDataAsset*> | Evaluates and returns get gun data assets for Blueprint and C++ callers. |
| UGunComponent | SetGunDataAssets | BlueprintCallable | In: const TMap<FGameplayTag, UGunDataAsset*>& InMap | Executes set gun data assets for the owning actor or component. |
| UGunComponent | GetGunAttributesMap | BlueprintPure | Return: TMap<FGameplayTag, FGunAttributes> | Evaluates and returns get gun attributes map for Blueprint and C++ callers. |
| UGunComponent | SetGunAttributesMap | BlueprintCallable | In: const TMap<FGameplayTag, FGunAttributes>& InMap | Executes set gun attributes map for the owning actor or component. |
| UGunCosmeticComponent | InitializeGunCosmetics | BlueprintCallable | In: USceneComponent* InAttachParent<br>In: UGunComponent* InGunComponent | Executes initialize gun cosmetics for the owning actor or component. |
| UGunCosmeticComponent | HandlePlayerShot | BlueprintCallable | None | Executes handle player shot for the owning actor or component. |
| UGunCosmeticComponent | GetSpawnedGun | BlueprintPure | Return: AGun* | Evaluates and returns get spawned gun for Blueprint and C++ callers. |
| UGunCosmeticComponent | GetGunClass | BlueprintPure | Return: TSubclassOf<AGun> | Evaluates and returns get gun class for Blueprint and C++ callers. |
| UGunCosmeticComponent | SetGunClass | BlueprintCallable | In: TSubclassOf<AGun> InClass | Executes set gun class for the owning actor or component. |
| UGunCosmeticComponent | GetScreenRecoilPerShot | BlueprintPure | Return: float | Evaluates and returns get screen recoil per shot for Blueprint and C++ callers. |
| UGunCosmeticComponent | SetScreenRecoilPerShot | BlueprintCallable | In: float InRecoil | Executes set screen recoil per shot for the owning actor or component. |
| UGunCosmeticComponent | GetRecoilInterpSpeed | BlueprintPure | Return: float | Evaluates and returns get recoil interp speed for Blueprint and C++ callers. |
| UGunCosmeticComponent | SetRecoilInterpSpeed | BlueprintCallable | In: float InSpeed | Executes set recoil interp speed for the owning actor or component. |
| UGunCosmeticComponent | GetAccRecoil | BlueprintPure | Return: float | Evaluates and returns get acc recoil for Blueprint and C++ callers. |
| UGunCosmeticComponent | GetCurrRecoilApplied | BlueprintPure | Return: float | Evaluates and returns get curr recoil applied for Blueprint and C++ callers. |
| UGunCosmeticComponent | GetAttachOffset | BlueprintPure | Return: FTransform | Evaluates and returns get attach offset for Blueprint and C++ callers. |
| UGunCosmeticComponent | SetAttachOffset | BlueprintCallable | In: const FTransform& InOffset | Executes set attach offset for the owning actor or component. |
| UGunCosmeticComponent | GetEnableCameraRecoil | BlueprintPure | Return: bool | Evaluates and returns get enable camera recoil for Blueprint and C++ callers. |
| UGunCosmeticComponent | SetEnableCameraRecoil | BlueprintCallable | In: bool bInEnable | Executes set enable camera recoil for the owning actor or component. |
| UHealthBarWidget | BindToHealthComponent | BlueprintCallable | In: UHealthComponent* InHealthComponent | Executes bind to health component for the owning actor or component. |
| UHealthBarWidget | UpdateHealthBar | BlueprintCallable | In: float NewHealth<br>In: float MaxHealth | Executes update health bar for the owning actor or component. |
| UHealthBarWidget | OnHealthBarUpdated | BlueprintImplementableEvent | In: float NewHealth<br>In: float MaxHealth<br>In: float NormalizedPercent<br>In: FLinearColor FillColor | Executes health bar updated for the owning actor or component. |
| UHealthBarWidget | GetHealthColorCurve | BlueprintPure | Return: UCurveLinearColor* | Evaluates and returns get health color curve for Blueprint and C++ callers. |
| UHealthBarWidget | SetHealthColorCurve | BlueprintCallable | In: UCurveLinearColor* InCurve | Executes set health color curve for the owning actor or component. |
| UHealthBarWidget | GetDefaultFillColor | BlueprintPure | Return: FLinearColor | Evaluates and returns get default fill color for Blueprint and C++ callers. |
| UHealthBarWidget | SetDefaultFillColor | BlueprintCallable | In: FLinearColor InColor | Executes set default fill color for the owning actor or component. |
| UHealthBarWidget | GetUseColorCurve | BlueprintPure | Return: bool | Evaluates and returns get use color curve for Blueprint and C++ callers. |
| UHealthBarWidget | SetUseColorCurve | BlueprintCallable | In: bool bInUseCurve | Executes set use color curve for the owning actor or component. |
| UHealthBarWidget | GetShowNumericText | BlueprintPure | Return: bool | Evaluates and returns get show numeric text for Blueprint and C++ callers. |
| UHealthBarWidget | SetShowNumericText | BlueprintCallable | In: bool bInShow | Executes set show numeric text for the owning actor or component. |
| UHealthBarWidget | GetHealthPercent | BlueprintPure | Return: float | Evaluates and returns get health percent for Blueprint and C++ callers. |
| UHealthBarWidget | GetCachedHealth | BlueprintPure | Return: float | Evaluates and returns get cached health for Blueprint and C++ callers. |
| UHealthBarWidget | GetCachedMaxHealth | BlueprintPure | Return: float | Evaluates and returns get cached max health for Blueprint and C++ callers. |
| UHealthBarWidget | GetCurrentFillColor | BlueprintPure | Return: FLinearColor | Evaluates and returns get current fill color for Blueprint and C++ callers. |
| UHealthBarWidget | HandleHealthChanged | UFUNCTION | In: float NewHealth<br>In: float MaxHealth | Executes handle health changed for the owning actor or component. |
| UHealthBarWidget | HandleInitUI | UFUNCTION | In: float NewHealth<br>In: float MaxHealth | Executes handle init ui for the owning actor or component. |
| UHealthBarWidget | HandleHealed | UFUNCTION | In: float NewHealth<br>In: float MaxHealth<br>In: bool bDidHeal | Executes handle healed for the owning actor or component. |
| UHealthComponent | Initialize | BlueprintCallable | In: const FHealthStats& InHealthStats | Executes initialize for the owning actor or component. |
| UHealthComponent | InitializeFromDefaults | BlueprintCallable | None | Executes initialize from defaults for the owning actor or component. |
| UHealthComponent | ComponentTakeDamage | BlueprintCallable | In: float Damage<br>In: float Knockback<br>In: bool bWasCrit<br>Return: float | Executes component take damage for the owning actor or component. |
| UHealthComponent | ApplyDamageDetailed | BlueprintCallable | In: float Damage<br>In: float Knockback<br>In: bool bWasCrit<br>Out: float& OutMitigatedDamage<br>Return: EDamageOutcome | Executes apply damage detailed for the owning actor or component. |
| UHealthComponent | Heal | BlueprintCallable | In: float HealthHealed<br>Out: float& OutNewHealth<br>Out: float& OutMaxHealth<br>Return: bool | Executes heal for the owning actor or component. |
| UHealthComponent | SetHealthExactValue | BlueprintCallable | In: float ExactHealthToSet<br>Return: bool | Executes set health exact value for the owning actor or component. |
| UHealthComponent | HandleKnockback | BlueprintCallable | In: float AmountKnockback<br>In: float InKnockbackResistance<br>Return: float | Executes handle knockback for the owning actor or component. |
| UHealthComponent | BroadcastInitUI | BlueprintCallable | None | Executes broadcast init ui for the owning actor or component. |
| UHealthComponent | RefreshRegenTimer | BlueprintCallable | None | Executes refresh regen timer for the owning actor or component. |
| UHealthComponent | StopRegenTimer | BlueprintCallable | None | Executes stop regen timer for the owning actor or component. |
| UHealthComponent | SetDeterministicRandomSeed | BlueprintCallable | In: int32 Seed | Executes set deterministic random seed for the owning actor or component. |
| UHealthComponent | GetHealthDataAsset | BlueprintPure | Return: UHealthDataAsset* | Evaluates and returns get health data asset for Blueprint and C++ callers. |
| UHealthComponent | SetHealthDataAsset | BlueprintCallable | In: UHealthDataAsset* InAsset | Executes set health data asset for the owning actor or component. |
| UHealthComponent | GetBaseHealthStats | BlueprintPure | Return: FHealthStats | Evaluates and returns get base health stats for Blueprint and C++ callers. |
| UHealthComponent | SetBaseHealthStats | BlueprintCallable | In: const FHealthStats& InStats | Executes set base health stats for the owning actor or component. |
| UHealthComponent | GetHealthStats | BlueprintPure | Return: FHealthStats | Evaluates and returns get health stats for Blueprint and C++ callers. |
| UHealthComponent | SetHealthStats | BlueprintCallable | In: const FHealthStats& InStats | Executes set health stats for the owning actor or component. |
| UHealthComponent | GetHealth | BlueprintPure | Return: float | Evaluates and returns get health for Blueprint and C++ callers. |
| UHealthComponent | SetHealth | BlueprintCallable | In: float InHealth | Executes set health for the owning actor or component. |
| UHealthComponent | GetMaxHealth | BlueprintPure | Return: float | Evaluates and returns get max health for Blueprint and C++ callers. |
| UHealthComponent | SetMaxHealth | BlueprintCallable | In: float InMaxHealth | Executes set max health for the owning actor or component. |
| UHealthComponent | GetHealthPercentage | BlueprintPure | Return: float | Evaluates and returns get health percentage for Blueprint and C++ callers. |
| UHealthComponent | GetDodgeChance | BlueprintPure | Return: float | Evaluates and returns get dodge chance for Blueprint and C++ callers. |
| UHealthComponent | SetDodgeChance | BlueprintCallable | In: float InDodgeChance | Executes set dodge chance for the owning actor or component. |
| UHealthComponent | GetArmor | BlueprintPure | Return: int32 | Evaluates and returns get armor for Blueprint and C++ callers. |
| UHealthComponent | SetArmor | BlueprintCallable | In: int32 InArmor | Executes set armor for the owning actor or component. |
| UHealthComponent | GetKnockbackResistance | BlueprintPure | Return: float | Evaluates and returns get knockback resistance for Blueprint and C++ callers. |
| UHealthComponent | SetKnockbackResistance | BlueprintCallable | In: float InResistance | Executes set knockback resistance for the owning actor or component. |
| UHealthComponent | GetRegenRate | BlueprintPure | Return: float | Evaluates and returns get regen rate for Blueprint and C++ callers. |
| UHealthComponent | SetRegenRate | BlueprintCallable | In: float InRegenRate | Executes set regen rate for the owning actor or component. |
| UHealthComponent | GetHealingBoost | BlueprintPure | Return: float | Evaluates and returns get healing boost for Blueprint and C++ callers. |
| UHealthComponent | SetHealingBoost | BlueprintCallable | In: float InHealingBoost | Executes set healing boost for the owning actor or component. |
| UHealthComponent | GetIsAlive | BlueprintPure | Return: bool | Evaluates and returns get is alive for Blueprint and C++ callers. |
| UHealthComponent | SetIsAlive | BlueprintCallable | In: bool bInAlive | Executes set is alive for the owning actor or component. |
| UHealthComponent | GetKnockbackToTake | BlueprintPure | Return: float | Evaluates and returns get knockback to take for Blueprint and C++ callers. |
| UHealthComponent | SetKnockbackToTake | BlueprintCallable | In: float InKnockback | Executes set knockback to take for the owning actor or component. |
| UHealthComponent | GetRegenTickInterval | BlueprintPure | Return: float | Evaluates and returns get regen tick interval for Blueprint and C++ callers. |
| UHealthComponent | SetRegenTickInterval | BlueprintCallable | In: float InInterval | Executes set regen tick interval for the owning actor or component. |
| UHealthComponent | GetAutoInitializeOnBeginPlay | BlueprintPure | Return: bool | Evaluates and returns get auto initialize on begin play for Blueprint and C++ callers. |
| UHealthComponent | SetAutoInitializeOnBeginPlay | BlueprintCallable | In: bool bInAuto | Executes set auto initialize on begin play for the owning actor or component. |
| UHealthComponent | GetSaveVersion | BlueprintPure | Return: int32 | Evaluates and returns get save version for Blueprint and C++ callers. |
| UHealthComponent | SetSaveVersion | BlueprintCallable | In: int32 InVersion | Executes set save version for the owning actor or component. |
| UHealthComponent | HandleOwnerUnrealDamage | UFUNCTION | In: AActor* DamagedActor<br>In: float Damage<br>In: const UDamageType* DamageType<br>In: AController* InstigatorController<br>In: AActor* DamageCauser | Executes handle owner unreal damage. |
| UHitFlashComponent | SetupDynamicMaterials | BlueprintCallable | In: UMeshComponent* InMesh = nullptr<br>Return: int32 | Executes setup dynamic materials for the owning actor or component. |
| UHitFlashComponent | BindToHealthComponent | BlueprintCallable | In: UHealthComponent* InHealthComponent | Executes bind to health component for the owning actor or component. |
| UHitFlashComponent | TriggerHitFlash | BlueprintCallable | None | Executes trigger hit flash for the owning actor or component. |
| UHitFlashComponent | EvaluateFlashAtElapsed | BlueprintPure | In: float ElapsedSeconds<br>Return: float | Evaluates and returns evaluate flash at elapsed for Blueprint and C++ callers. |
| UHitFlashComponent | GetCurrentFlashIntensity | BlueprintPure | In: float WorldTimeSeconds = -1.0f<br>Return: float | Evaluates and returns get current flash intensity for Blueprint and C++ callers. |
| UHitFlashComponent | GetLastHitTimeParamName | BlueprintPure | Return: FName | Evaluates and returns get last hit time param name for Blueprint and C++ callers. |
| UHitFlashComponent | SetLastHitTimeParamName | BlueprintCallable | In: FName InName | Executes set last hit time param name for the owning actor or component. |
| UHitFlashComponent | GetGlowDurationParamName | BlueprintPure | Return: FName | Evaluates and returns get glow duration param name for Blueprint and C++ callers. |
| UHitFlashComponent | SetGlowDurationParamName | BlueprintCallable | In: FName InName | Executes set glow duration param name for the owning actor or component. |
| UHitFlashComponent | GetGlowDuration | BlueprintPure | Return: float | Evaluates and returns get glow duration for Blueprint and C++ callers. |
| UHitFlashComponent | SetGlowDuration | BlueprintCallable | In: float InDuration | Executes set glow duration for the owning actor or component. |
| UHitFlashComponent | GetHitGlowIntensity | BlueprintPure | Return: float | Evaluates and returns get hit glow intensity for Blueprint and C++ callers. |
| UHitFlashComponent | SetHitGlowIntensity | BlueprintCallable | In: float InIntensity | Executes set hit glow intensity for the owning actor or component. |
| UHitFlashComponent | GetHitGlowColor | BlueprintPure | Return: FLinearColor | Evaluates and returns get hit glow color for Blueprint and C++ callers. |
| UHitFlashComponent | SetHitGlowColor | BlueprintCallable | In: FLinearColor InColor | Executes set hit glow color for the owning actor or component. |
| UHitFlashComponent | GetLastHitTime | BlueprintPure | Return: float | Evaluates and returns get last hit time for Blueprint and C++ callers. |
| UHitFlashComponent | GetDynamicMaterialCount | BlueprintPure | Return: int32 | Evaluates and returns get dynamic material count for Blueprint and C++ callers. |
| UHitFlashComponent | HandleHealthTookDamage | UFUNCTION | In: float DamageTaken<br>In: bool bDodged<br>In: bool bWasCrit<br>In: bool bHitArmor<br>In: float NewHealth<br>In: float MaxHealth | Executes handle health took damage for the owning actor or component. |
| UMeleeComponent | Initialize | BlueprintCallable | In: const FMeleeAttributes& InAttributes | Executes initialize for the owning actor or component. |
| UMeleeComponent | BindHitbox | BlueprintCallable | In: UPrimitiveComponent* InHitbox | Executes bind hitbox for the owning actor or component. |
| UMeleeComponent | TryAttackActor | BlueprintCallable | In: AActor* Target<br>Return: bool | Executes try attack actor for the owning actor or component. |
| UMeleeComponent | ResetCooldown | BlueprintCallable | None | Executes reset cooldown for the owning actor or component. |
| UMeleeComponent | GetMeleeAttributes | BlueprintPure | Return: FMeleeAttributes | Evaluates and returns get melee attributes for Blueprint and C++ callers. |
| UMeleeComponent | SetMeleeAttributes | BlueprintCallable | In: const FMeleeAttributes& InAttributes | Executes set melee attributes for the owning actor or component. |
| UMeleeComponent | GetMeleeDamage | BlueprintPure | Return: float | Evaluates and returns get melee damage for Blueprint and C++ callers. |
| UMeleeComponent | SetMeleeDamage | BlueprintCallable | In: float InDamage | Executes set melee damage for the owning actor or component. |
| UMeleeComponent | GetMeleeKnockback | BlueprintPure | Return: float | Evaluates and returns get melee knockback for Blueprint and C++ callers. |
| UMeleeComponent | SetMeleeKnockback | BlueprintCallable | In: float InKnockback | Executes set melee knockback for the owning actor or component. |
| UMeleeComponent | GetMeleeCooldown | BlueprintPure | Return: float | Evaluates and returns get melee cooldown for Blueprint and C++ callers. |
| UMeleeComponent | SetMeleeCooldown | BlueprintCallable | In: float InCooldown | Executes set melee cooldown for the owning actor or component. |
| UMeleeComponent | GetTeamTag | BlueprintPure | Return: FName | Evaluates and returns get team tag for Blueprint and C++ callers. |
| UMeleeComponent | SetTeamTag | BlueprintCallable | In: FName InTeamTag | Executes set team tag for the owning actor or component. |
| UMeleeComponent | GetDamageMultiplier | BlueprintPure | Return: float | Evaluates and returns get damage multiplier for Blueprint and C++ callers. |
| UMeleeComponent | SetDamageMultiplier | BlueprintCallable | In: float InMultiplier | Executes set damage multiplier for the owning actor or component. |
| UMeleeComponent | GetExplodeOwnerOnHit | BlueprintPure | Return: bool | Evaluates and returns get explode owner on hit for Blueprint and C++ callers. |
| UMeleeComponent | SetExplodeOwnerOnHit | BlueprintCallable | In: bool bInExplode | Executes set explode owner on hit for the owning actor or component. |
| UMeleeComponent | IsOnCooldown | BlueprintPure | Return: bool | Evaluates and returns is on cooldown for Blueprint and C++ callers. |
| UMeleeComponent | HandleHitboxEndOverlap | UFUNCTION | In: UPrimitiveComponent* OverlappedComponent<br>In: AActor* OtherActor<br>In: UPrimitiveComponent* OtherComp<br>In: int32 OtherBodyIndex | Executes handle hitbox end overlap for the owning actor or component. |
| APlayerShell | StartFiring | BlueprintCallable | None | Executes start firing for the owning actor or component. |
| APlayerShell | StopFiring | BlueprintCallable | None | Executes stop firing for the owning actor or component. |
| APlayerShell | FireSingleShot | BlueprintCallable | Return: bool | Executes fire single shot for the owning actor or component. |
| APlayerShell | SelectGunState | BlueprintCallable | In: FGameplayTag NewState | Executes select gun state for the owning actor or component. |
| APlayerShell | CycleGunPreset | BlueprintCallable | In: int32 Direction = 1<br>Return: FGameplayTag | Executes cycle gun preset for the owning actor or component. |
| APlayerShell | EnsureHUDCreated | BlueprintCallable | None | Executes ensure hud created for the owning actor or component. |
| APlayerShell | RecoverFullHealth | BlueprintCallable | None | Executes recover full health for the owning actor or component. |
| APlayerShell | GetFirstPersonCamera | BlueprintPure | Return: UCameraComponent* | Evaluates and returns get first person camera for Blueprint and C++ callers. |
| APlayerShell | GetGunMountPoint | BlueprintPure | Return: USceneComponent* | Evaluates and returns get gun mount point for Blueprint and C++ callers. |
| APlayerShell | GetBulletSpawnerComponent | BlueprintPure | Return: UBulletSpawnerComponent* | Evaluates and returns get bullet spawner component for Blueprint and C++ callers. |
| APlayerShell | GetGunComponent | BlueprintPure | Return: UGunComponent* | Evaluates and returns get gun component for Blueprint and C++ callers. |
| APlayerShell | GetGunCosmeticComponent | BlueprintPure | Return: UGunCosmeticComponent* | Evaluates and returns get gun cosmetic component for Blueprint and C++ callers. |
| APlayerShell | GetShootInputComponent | BlueprintPure | Return: UShootInputComponent* | Evaluates and returns get shoot input component for Blueprint and C++ callers. |
| APlayerShell | GetHealthComponent | BlueprintPure | Return: UHealthComponent* | Evaluates and returns get health component for Blueprint and C++ callers. |
| APlayerShell | GetDamagePopupComponent | BlueprintPure | Return: UDamagePopupComponent* | Evaluates and returns get damage popup component for Blueprint and C++ callers. |
| APlayerShell | GetDamageHUDWidget | BlueprintPure | Return: UDamageHUDWidget* | Evaluates and returns get damage hud widget for Blueprint and C++ callers. |
| APlayerShell | GetPlayerHealthBarWidget | BlueprintPure | Return: UHealthBarWidget* | Evaluates and returns get player health bar widget for Blueprint and C++ callers. |
| APlayerShell | GetTeamTag | BlueprintPure | Return: FName | Evaluates and returns get team tag for Blueprint and C++ callers. |
| APlayerShell | SetTeamTag | BlueprintCallable | In: FName InTeamTag | Executes set team tag for the owning actor or component. |
| APlayerShell | HandlePlayerHealthDied | UFUNCTION | None | Executes handle player health died for the owning actor or component. |
| APlayerShell | HandleUnrealAnyDamage | UFUNCTION | In: AActor* DamagedActor<br>In: float Damage<br>In: const UDamageType* DamageType<br>In: AController* InstigatorController<br>In: AActor* DamageCauser | Executes handle unreal any damage. |
| UShootInputComponent | BindShootInput | BlueprintCallable | In: UInputComponent* InInputComponent<br>In: UGunComponent* InGunComponent | Executes bind shoot input for the owning actor or component. |
| UShootInputComponent | EnsureMappingContextAdded | BlueprintCallable | None | Executes ensure mapping context added for the owning actor or component. |
| UShootInputComponent | GetCombatMappingContext | BlueprintPure | Return: UInputMappingContext* | Evaluates and returns get combat mapping context for Blueprint and C++ callers. |
| UShootInputComponent | SetCombatMappingContext | BlueprintCallable | In: UInputMappingContext* InContext | Executes set combat mapping context for the owning actor or component. |
| UShootInputComponent | GetShootAction | BlueprintPure | Return: UInputAction* | Evaluates and returns get shoot action for Blueprint and C++ callers. |
| UShootInputComponent | SetShootAction | BlueprintCallable | In: UInputAction* InAction | Executes set shoot action for the owning actor or component. |
| UShootInputComponent | GetFallbackShootKey | BlueprintPure | Return: FKey | Evaluates and returns get fallback shoot key for Blueprint and C++ callers. |
| UShootInputComponent | SetFallbackShootKey | BlueprintCallable | In: FKey InKey | Executes set fallback shoot key for the owning actor or component. |
| UShootInputComponent | GetMappingPriority | BlueprintPure | Return: int32 | Evaluates and returns get mapping priority for Blueprint and C++ callers. |
| UShootInputComponent | SetMappingPriority | BlueprintCallable | In: int32 InPriority | Executes set mapping priority for the owning actor or component. |

## 5. Complete Event Delegates & Callbacks

| Owner | Delegate | Signature / Parameters | Description |
| --- | --- | --- | --- |
| ABullet | OnBulletHitTarget | AActor*, HitActor, float, DamageApplied, bool, bWasCrit | Multicast event delegate OnBulletHitTarget broadcast when bullet hit target occurs. |
| ABullet | OnBulletExploded | FVector, Origin | Multicast event delegate OnBulletExploded broadcast when bullet exploded occurs. |
| UBulletSpawnerComponent | OnBulletSpawned | ABullet*, SpawnedBullet | Multicast event delegate OnBulletSpawned broadcast when bullet spawned occurs. |
| UBulletSpawnerComponent | OnVolleySpawned | int32, NumBulletsSpawned, const FGunAttributes&, GunAttributes | Multicast event delegate OnVolleySpawned broadcast when volley spawned occurs. |
| UDamagePopupComponent | OnDamagePopupDispatched | const FTookDamagePopup&, PopupPayload | Multicast event delegate OnDamagePopupDispatched broadcast when damage popup dispatched occurs. |
| UFlyingBombBotLogic | OnPowerUpComplete | void | Multicast event delegate OnPowerUpComplete broadcast when power up complete occurs. |
| UFlyingEnemyStateMachine | OnStateEntered | EFlyingEnemyState, NewState, float, Duration | Multicast event delegate OnStateEntered broadcast when state entered occurs. |
| UFlyingLaserBallBotLogic | OnBeamUpdated | USceneComponent*, BeamComponent, FVector, BeamStart, FVector, BeamEnd, float, ScaledLength | Multicast event delegate OnBeamUpdated broadcast when beam updated occurs. |
| AEnemyWaveSpawner | OnWaveStarted | int32, WaveIndex | Multicast event delegate OnWaveStarted. |
| AEnemyWaveSpawner | OnWaveCleared | int32, WaveIndex | Multicast event delegate OnWaveCleared. |
| AEnemyWaveSpawner | OnAllWavesCleared | void | Multicast event delegate OnAllWavesCleared. |
| AEnemyWaveSpawner | OnEnemySpawned | AFlyingEnemyPawn*, SpawnedEnemy | Multicast event delegate OnEnemySpawned. |
| AFlyingEnemyPawn | OnEnemyDied | AFlyingEnemyPawn*, DeadEnemy | Multicast event delegate OnEnemyDied broadcast when enemy died occurs. |
| AFlyingEnemyPawn | OnEnemyDamaged | float, Damage, bool, bWasCrit, bool, bDodged | Multicast event delegate OnEnemyDamaged. |
| AFlyingEnemyPawn | OnStateChanged | EFlyingEnemyState, NewState, float, Duration | Multicast event delegate OnStateChanged. |
| AFlyingEnemyPawn | OnAttackTelegraph | EFlyingAttackTelegraph, Type, float, Duration | Multicast event delegate OnAttackTelegraph. |
| AGun | OnRecoilFinished | void | Multicast event delegate OnRecoilFinished broadcast when recoil finished occurs. |
| UGunComponent | OnPlayerShot | void | Multicast event delegate OnPlayerShot broadcast when player shot occurs. |
| UGunComponent | OnGunStateChanged | FGameplayTag, NewState | Multicast event delegate OnGunStateChanged broadcast when gun state changed occurs. |
| UHealthComponent | OnTookDamage | float, DamageTaken, bool, bDodged, bool, bWasCrit, bool, bHitArmor, float, NewHealth, float, MaxHealth | Multicast event delegate OnTookDamage broadcast when took damage occurs. |
| UHealthComponent | OnDied | void | Multicast event delegate OnDied broadcast when died occurs. |
| UHealthComponent | OnHealed | float, NewHealth, float, MaxHealth, bool, bDidHeal | Multicast event delegate OnHealed broadcast when healed occurs. |
| UHealthComponent | OnHealthChanged | float, NewHealth, float, MaxHealth | Multicast event delegate OnHealthChanged broadcast when health changed occurs. |
| UHealthComponent | OnInitUI | float, NewHealth, float, MaxHealth | Multicast event delegate OnInitUI broadcast when init ui occurs. |
| UHitFlashComponent | OnHitFlashTriggered | float, HitTime | Multicast event delegate OnHitFlashTriggered broadcast when hit flash triggered occurs. |
| UMeleeComponent | OnMeleeHit | AActor*, HitActor, float, DamageApplied | Multicast event delegate OnMeleeHit broadcast when melee hit occurs. |
| APlayerShell | OnPlayerDied | void | Multicast event delegate OnPlayerDied broadcast when player died occurs. |
| APlayerShell | OnPlayerTookDamage | float, DamageTaken, float, NewHealth, float, MaxHealth | Multicast event delegate OnPlayerTookDamage broadcast when player took damage occurs. |

## Blueprint & C++ Interfaces

| Interface | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| ICombatTarget | TakeCombatDamage | BlueprintCallable, BlueprintNativeEvent | In: float Damage<br>In: float Knockback<br>In: bool bWasCrit<br>In: FVector HitLocation | Executes take combat damage for the owning actor or component. |
| IDamageDisplay | DisplayDamageTaken | BlueprintCallable, BlueprintNativeEvent | In: const FTookDamagePopup& DamageStats | Executes display damage taken for the owning actor or component. |
| IStatModifier | ModifyStat | BlueprintCallable, BlueprintNativeEvent | In: FGameplayTag StatTag<br>In: float BaseValue<br>Return: float | Executes modify stat for the owning actor or component. |
| IFlyingEnemyLogic | ShootBullet | BlueprintCallable, BlueprintNativeEvent | None | Executes shoot bullet for the owning actor or component. |
| IFlyingEnemyLogic | EnterNewMovementState | BlueprintCallable, BlueprintNativeEvent | In: EFlyingEnemyState NewState | Executes enter new movement state for the owning actor or component. |
| IFlyingEnemyLogic | TryHitPlayer | BlueprintCallable, BlueprintNativeEvent | In: FVector HitLocation<br>In: AActor* HitActor | Executes try hit player for the owning actor or component. |

## Structs

| Struct | Header | Description |
| --- | --- | --- |
| FFlyingStateToDuration | CombatTypes.h | State duration and automatic next-state transition entry. |
| FFlyingArchetypeTuning | CombatTypes.h | Per-archetype AI tuning; use -1 on floats (or -1,-1 on AttackRotationSpeedRange) to keep the archetype default. |
| FFlyingMovementConfig | CombatTypes.h | Floating movement parameters applied to UFloatingPawnMovement. |
| FHealthStats | CombatTypes.h | Health, armor, dodge, knockback resistance, and regeneration attributes. |
| FBulletExtras | CombatTypes.h | Optional gameplay tags carried by bullets for downstream extension. |
| FBulletAttributes | CombatTypes.h | Projectile flight, damage, pierce, ricochet, and explosion attributes. |
| FGunAttributes | CombatTypes.h | Weapon firing profile with projectile class, fire rate, spread cone, and split fan. |
| FMeleeAttributes | CombatTypes.h | Enemy contact melee damage profile. |
| FTookDamagePopup | CombatTypes.h | Payload sent to UDamageHUDWidget / IDamageDisplay when a target takes damage. |
| FDamagePopupRecord | DamageHUDWidget.h | Recorded popup layout values exposed for Blueprint inspection and headless automation tests. |
| FEnemyWaveEntry | EnemyWaveSpawner.h | Data structure FEnemyWaveEntry storing configuration and runtime state. |
| FEnemyWave | EnemyWaveSpawner.h | Data structure FEnemyWave storing configuration and runtime state. |
| FFlyingThrusterAttachment | FlyingEnemyPawn.h | Relative thruster attachment configuration used by Persistor and BombBot presets. |

## Enums

| Enum | Values | Description |
| --- | --- | --- |
| EDamageOutcome | Applied, Dodged, Ignored | Outcome returned by UHealthComponent::ApplyDamageDetailed. |
| EFlyingEnemyArchetype | Custom, Persistor, BombBot, MachineGunner, NailGunner, Stalker, LaserBallBot | Built-in flying enemy archetype options matching the 6 stylized enemy behaviors. |
| EFlyingEnemyState | None, Attacking, CharginUpAttack, Positioning, Retreating, Idle, Wandering, Intercepting, Stunned | Behavioral states driven by UFlyingEnemyStateMachine. |
| EExplosionFalloff | None, Linear | Enumeration EExplosionFalloff defining modes and states. |
| EFlyingAttackTelegraph | GunnerWindUp, LaserCharge, BombPowerUp | Enumeration EFlyingAttackTelegraph defining modes and states. |
