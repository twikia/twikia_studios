# GeoLocation (v1.2.0) - Detailed API Reference

By **Twikia Studios** · UE 5.5 - 5.8 · Development: Windows, Mac · Target: Windows (PIE simulation), Android, iOS · Single-Player / Client-Side

## Dependencies & Module Setup

- **Required Engine Plugin:** `AndroidPermission` (Android) and `CoreLocation` framework (iOS).
- **Runtime Module:** `GeoLocationRuntime` (`PublicDependencyModuleNames.Add("GeoLocationRuntime");`)
- **Runtime Module:** `GeoLocationRuntime` (`Core`, `CoreUObject`, `Engine`, `GameplayTags`; Private: `Json`, `JsonUtilities`).

## Nice to Knows

- **Desktop PIE Simulation via SimulateFix** (`UGeoLocationLibrary`): You do not need an Android or iOS device to test gameplay logic. Call `SimulateFix` in PIE or use `GeoLocationDemo` to inject synthetic WGS-84 coordinates and trigger geofences immediately on Win64.
- **Android Permissions vs iOS Usage Strings** (`UGeoLocationSubsystem`): Android 13+ requires runtime notification and location prompts (handled by `AndroidPermission`), whereas iOS requires `NSLocationWhenInUseUsageDescription` / `NSLocationAlwaysAndWhenInUseUsageDescription` in Project Settings.
- **Advisory Spoof-Risk Scoring** (`GeoMath::Assess`): `FGeoRisk` computes an advisory `0..100` score and Gameplay Tags from speed, accuracy, mock-provider, and root signals so your game server or policy layer makes the final decision.
- **GameInstance Lifetime Across Level Loads** (`UGeoLocationSubsystem`): Because `UGeoLocationSubsystem` is a `UGameInstanceSubsystem`, active tracking and registered geofences persist seamlessly across seamless travel and map loads.

## 1. Architecture & Feature Breakdown

### Subsystem, Async Requests & Listener

UGeoLocationSubsystem is a UGameInstanceSubsystem implementing IGeoLocationAccess for unified permission requests, continuous GPS/network location tracking, circular geofence registration, and Play Integrity checks across Android, iOS (experimental), and Win64 editor stubs.

Use UGeoLocationAsync::RequestLocationOperation in Blueprints for latent request-completion flows, or attach UGeoLocationListener to any actor to receive OnLocation, OnGeofence, and OnError broadcasts automatically.

### Spoof-Risk Scoring & Math

GeoMath::Assess evaluates each incoming FGeoFix against FGeoRiskConfig thresholds (MaximumSpeed, MaximumAccuracy, MockWeight, RootWeight, SpeedWeight) and outputs an FGeoRisk score plus FGameplayTagContainer reasons.

UGeoLocationLibrary::SimulateFix allows development-only synthetic fix injection directly in PIE without a physical mobile device.

## 2. Classes, Components & Subsystems

| Class | Inherits From | Header | Description |
| --- | --- | --- | --- |
| UGeoLocationAsync | public UBlueprintAsyncActionBase | GeoLocationAsync.h | Latent Blueprint async node that submits an FGeoRequest to UGeoLocationSubsystem and fires Completed when finished. |
| UGeoLocationLibrary | public UBlueprintFunctionLibrary | GeoLocationLibrary.h | Blueprint function library providing version queries, GeoLocation service lookup, and development-only fix simulation. |
| UGeoLocationListener | public UActorComponent | GeoLocationListener.h | ActorComponent that automatically subscribes to UGeoLocationSubsystem and forwards OnLocation, OnGeofence, and OnError events to the owning actor. |
| UGeoLocationSettings | public UDeveloperSettings | GeoLocationSettings.h | Mobile packaging options. |
| UGeoLocationSubsystem | public UGameInstanceSubsystem,public IGeoLocationAccess | GeoLocationSubsystem.h | GameInstanceSubsystem implementing IGeoLocationAccess for background location tracking, circular geofences, and spoof-risk assessment. |

## 3. Complete Details Panel Configuration & Properties

| Owner | Property | Type | Category | Default | Description |
| --- | --- | --- | --- | --- | --- |
| UGeoLocationSettings | bEnableBackgroundLocation | bool | Mobile | false | Include Android foreground service and iOS background location capability. |
| UGeoLocationSettings | bEnableGeofencing | bool | Mobile | false | Include Android geofence receivers and enable iOS geofencing. |
| UGeoLocationSubsystem | RiskConfig | FGeoRiskConfig | Risk | - | Thresholds and weights used to score incoming location fixes for spoof/mock/speed anomalies. |
| FGeoFix | Latitude | double | GeoLocation | 0 | Latitude in WGS84 decimal degrees [-90, 90]. |
| FGeoFix | Longitude | double | GeoLocation | 0 | Longitude in WGS84 decimal degrees [-180, 180]. |
| FGeoFix | Accuracy | float | GeoLocation | 0 | Horizontal accuracy radius in meters (smaller values indicate higher precision). |
| FGeoFix | TimestampSeconds | double | GeoLocation | 0 | Unix epoch timestamp of the fix in seconds. |
| FGeoFix | MonotonicSeconds | double | GeoLocation | 0 | Monotonic elapsed clock time in seconds since device boot for tamper-resistant delta calculations. |
| FGeoFix | bHasAltitude | bool | GeoLocation | false | True when Altitude contains a valid elevation reading. |
| FGeoFix | Altitude | double | GeoLocation | 0 | Altitude in meters above the WGS84 reference ellipsoid. |
| FGeoFix | bHasSpeed | bool | GeoLocation | false | True when Speed contains a valid ground speed reading. |
| FGeoFix | Speed | float | GeoLocation | 0 | Ground speed in meters per second (m/s). |
| FGeoFix | bHasBearing | bool | GeoLocation | false | True when Bearing contains a valid heading reading. |
| FGeoFix | Bearing | float | GeoLocation | 0 | Heading in degrees clockwise from true north [0, 360). |
| FGeoFix | bRootEvidence | bool | GeoLocation | false | Advisory flag indicating root/jailbreak evidence was detected on the device. |
| FGeoFix | bMock | bool | GeoLocation | false | True when the OS flagged this fix as originating from a mock location provider. |
| FGeoFix | bAccessory | bool | GeoLocation | false | True when the fix originated from an external Bluetooth/accessory GPS receiver. |
| FGeoFix | bSimulated | bool | GeoLocation | false | True when the fix was injected via UGeoLocationLibrary::SimulateFix in development builds. |
| FGeoRisk | Score | int32 | GeoLocation | 0 | Cumulative risk score (0 = clean; higher values indicate stronger spoof/anomaly signals). |
| FGeoRisk | bMotionEvaluated | bool | GeoLocation | false | True when a previous fix was available to evaluate inter-fix speed and motion consistency. |
| FGeoRisk | Reasons | FGameplayTagContainer | GeoLocation | - | Gameplay tags identifying each triggered risk signal (e.g. GeoLocation.Risk.Mock, GeoLocation.Risk.Speed). |
| FGeoFence | Id | FString | GeoLocation | - | Unique identifier string for this geofence region. |
| FGeoFence | Latitude | double | GeoLocation | 0 | Center latitude in WGS84 decimal degrees. |
| FGeoFence | Longitude | double | GeoLocation | 0 | Center longitude in WGS84 decimal degrees. |
| FGeoFence | Radius | float | GeoLocation | 100 | Geofence trigger radius in meters. |
| FGeoFence | Transitions | int32 | GeoLocation | 3 | Bitmask of transitions to monitor (1 = Enter, 2 = Exit, 4 = Dwell; default 3 = Enter \| Exit). |
| FGeoFence | DwellMilliseconds | int32 | GeoLocation | 30000 | Dwell duration in milliseconds required before firing a Dwell transition. |
| FGeoTrackingConfig | Mode | EGeoTrackingMode | GeoLocation | EGeoTrackingMode::ForegroundOnly | Foreground-only updates pause when the app is not visible. |
| FGeoTrackingConfig | IntervalMilliseconds | int32 | GeoLocation | 10000 | Desired update interval in milliseconds between location fixes. |
| FGeoTrackingConfig | MinimumDistance | float | GeoLocation | 0 | Minimum displacement in meters before a new update is delivered. |
| FGeoTrackingConfig | bHighAccuracy | bool | GeoLocation | false | Requests high-accuracy GPS power mode when true instead of balanced/battery-saving updates. |
| FGeoTrackingConfig | NotificationTitle | FString | GeoLocation | TEXT("Location tracking active") | Foreground service notification title displayed on Android while background tracking is active. |
| FGeoResult | RequestId | FGuid | GeoLocation | - | Unique GUID identifying the originating request. |
| FGeoResult | bSuccess | bool | GeoLocation | false | True when the operation succeeded without errors. |
| FGeoResult | Error | FString | GeoLocation | - | Human-readable error description when bSuccess is false. |
| FGeoResult | NativeCode | int32 | GeoLocation | 0 | Platform-specific native status or error code. |
| FGeoResult | Token | FString | GeoLocation | - | Integrity or attestation token returned by Play Integrity requests when available. |
| FGeoResult | Payload | FString | GeoLocation | - | Raw JSON or platform payload returned by the operation. |
| FGeoRequest | Operation | EGeoOperation | GeoLocation | EGeoOperation::Status | Which GeoLocation operation to execute. |
| FGeoRequest | Config | FGeoTrackingConfig | GeoLocation | - | Tracking configuration used when Operation is Start. |
| FGeoRequest | Fences | TArray<FGeoFence> | GeoLocation | - | Geofence definitions used when Operation is Register. |
| FGeoRequest | Ids | TArray<FString> | GeoLocation | - | Geofence IDs used when Operation is Remove. |
| FGeoRequest | bRationaleAccepted | bool | GeoLocation | false | Set true after showing your app's permission rationale UI to the user. |
| FGeoRequest | bCheckRoot | bool | GeoLocation | false | Enables optional root/jailbreak evidence checks during status or integrity operations. |
| FGeoRequest | CloudProjectNumber | int64 | GeoLocation | 0 | Google Cloud project number used for Android Play Integrity requests. |
| FGeoRequest | RequestHash | FString | GeoLocation | - | Nonce/request hash string passed to Play Integrity attestation. |
| FGeoStatus | bForeground | bool | GeoLocation | false | True when foreground location permission is granted. |
| FGeoStatus | bPrecise | bool | GeoLocation | false | True when fine/precise GPS location permission is granted. |
| FGeoStatus | bBackground | bool | GeoLocation | false | True when background ("Always") location permission is granted. |
| FGeoStatus | bNotifications | bool | GeoLocation | false | True when notification permission is granted (required for Android foreground tracking service). |
| FGeoStatus | bLocationEnabled | bool | GeoLocation | false | True when device-level location services are enabled. |
| FGeoStatus | bTracking | bool | GeoLocation | false | True while active location tracking is running. |
| FGeoStatus | GeofenceLimit | int32 | GeoLocation | 0 | Maximum simultaneous geofences supported by the current OS platform. |
| FGeoStatus | DroppedFixes | int32 | GeoLocation | 0 | Number of queued location fixes dropped due to buffer limits. |
| FGeoStatus | DroppedEvents | int32 | GeoLocation | 0 | Number of queued geofence events dropped due to buffer limits. |
| FGeoStatus | Capabilities | FGameplayTagContainer | GeoLocation | - | Gameplay tags listing active platform capabilities. |
| FGeoRiskConfig | MaximumSpeed | double | GeoLocation | 100 | Maximum plausible ground speed in m/s between consecutive fixes before flagging a speed anomaly. |
| FGeoRiskConfig | MaximumAccuracy | float | GeoLocation | 50 | Maximum horizontal accuracy radius in meters considered reliable for risk evaluation. |
| FGeoRiskConfig | MockWeight | int32 | GeoLocation | 100 | Risk score penalty added when a fix is flagged as a mock location. |
| FGeoRiskConfig | RootWeight | int32 | GeoLocation | 20 | Risk score penalty added when root/jailbreak evidence is present. |
| FGeoRiskConfig | SpeedWeight | int32 | GeoLocation | 50 | Risk score penalty added when inter-fix speed exceeds MaximumSpeed. |

## 4. Complete Methods & Functions Reference

| Owner | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| UGeoLocationAsync | RequestLocationOperation | BlueprintCallable | In: UObject* WorldContextObject<br>In: const FGeoRequest& Request<br>Return: UGeoLocationAsync* | Executes an asynchronous GeoLocation operation (permissions, tracking, geofences, or integrity) and outputs the result via Completed. |
| UGeoLocationLibrary | GetPluginVersion | BlueprintPure | Return: FString | Returns the GeoLocation plugin semantic version string. |
| UGeoLocationLibrary | GetLocationService | BlueprintPure | In: const UObject* WorldContextObject<br>Return: TScriptInterface<IGeoLocationAccess> | Returns the IGeoLocationAccess service interface from the active GameInstanceSubsystem. |
| UGeoLocationLibrary | SimulateFix | BlueprintCallable | In: const FGeoFix& Fix<br>Return: bool | Injects a synthetic FGeoFix in development/editor builds to test location callbacks and spoof-risk scoring without a physical GPS device. |
| UGeoLocationLibrary | MakeGeoFence | BlueprintPure | In: const FString& Id<br>In: double Latitude<br>In: double Longitude<br>In: float Radius = 100.0f<br>In: UPARAM(meta=(Bitmask, BitmaskEnum="/Script/GeoLocationRuntime.EGeoTransition"<br>Return: FGeoFence | Builds a circular fence. Coordinates use WGS84 decimal degrees, radius uses meters, and dwell uses milliseconds. Select the transition flags supported by your target platform. |

## 5. Complete Event Delegates & Callbacks

| Owner | Delegate | Signature / Parameters | Description |
| --- | --- | --- | --- |
| UGeoLocationAsync | Completed | FGeoCompletion | Fired when the asynchronous GeoLocation request completes with an FGeoResult. |
| UGeoLocationListener | OnLocation | FGeoLocationEvent | Broadcast whenever a new location fix and its computed spoof-risk assessment arrive. |
| UGeoLocationListener | OnGeofence | FGeoFenceEvent | Broadcast whenever the device enters, exits, or dwells inside a registered circular geofence. |
| UGeoLocationListener | OnError | FGeoError | Broadcast when a location, permission, or geofence operation reports an error message. |
| UGeoLocationSubsystem | OnLocation | FGeoFix, Fix, FGeoRisk, Risk | Broadcast whenever a new location fix and its computed spoof-risk assessment arrive. |
| UGeoLocationSubsystem | OnGeofence | FString, Id, int32, Transition, bool, bReplayed | Broadcast whenever the device enters, exits, or dwells inside a registered circular geofence. |
| UGeoLocationSubsystem | OnError | FString, Error | Broadcast when a location, permission, or geofence operation reports an error message. |
| UGeoLocationSubsystem | OnCompleted | FGeoResult, Result | Broadcast when an asynchronous Submit() request finishes with an FGeoResult. |
| UGeoLocationSubsystem | OnState | FGeoStatus, Status | Broadcast when permission or tracking state changes. |

## Blueprint & C++ Interfaces

| Interface | Header | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- | --- |
| IGeoLocationAccess | GeoLocationAccess.h | Submit | BlueprintCallable, BlueprintNativeEvent | In: const FGeoRequest& Request<br>Return: FGuid | Submits an asynchronous FGeoRequest (permissions, tracking, geofences, or integrity check) and returns its tracking GUID. |
| IGeoLocationAccess | GeoLocationAccess.h | GetStatus | BlueprintCallable, BlueprintNativeEvent | Return: FGeoStatus | Returns the current cached permission, tracking, and capability status snapshot. |
| IGeoLocationAccess | GeoLocationAccess.h | StartTracking | BlueprintCallable, BlueprintNativeEvent | In: const FGeoTrackingConfig& Config<br>Return: FGeoResult | Starts continuous location updates using the specified interval, distance filter, and accuracy config. |
| IGeoLocationAccess | GeoLocationAccess.h | StopTracking | BlueprintCallable, BlueprintNativeEvent | None | Stops active location tracking updates. |
| IGeoLocationAccess | GeoLocationAccess.h | RegisterGeofences | BlueprintCallable, BlueprintNativeEvent | In: const TArray<FGeoFence>& Fences<br>Return: FGeoResult | Registers an array of circular geofences with the native OS geofencing provider. |
| IGeoLocationAccess | GeoLocationAccess.h | ClearGeofences | BlueprintCallable, BlueprintNativeEvent | None | Unregisters all active geofences from the native OS geofencing provider. |

## Structs

| Struct | Header | Description |
| --- | --- | --- |
| FGeoFix | GeoLocationTypes.h | Geographic location fix delivered by the native OS provider or simulation helper. |
| FGeoRisk | GeoLocationTypes.h | Advisory spoof-risk assessment computed from a location fix and previous fix history. |
| FGeoFence | GeoLocationTypes.h | Circular geofence definition registered with the native OS geofencing API. |
| FGeoTrackingConfig | GeoLocationTypes.h | Data structure FGeoTrackingConfig storing configuration and runtime state. |
| FGeoResult | GeoLocationTypes.h | Result payload returned synchronously or asynchronously from GeoLocation operations. |
| FGeoRequest | GeoLocationTypes.h | Unified request descriptor passed to Submit() or RequestLocationOperation(). |
| FGeoStatus | GeoLocationTypes.h | Snapshot of current location permissions, tracking state, and platform capabilities. |
| FGeoRiskConfig | GeoLocationTypes.h | Configurable thresholds and score weights for spoof-risk evaluation. |

## Enums

| Enum | Values | Description |
| --- | --- | --- |
| EGeoTransition | None, Enter, Exit, Dwell | Native geofence transition flags. Enter, Exit, and Dwell may be combined on a fence. |
| EGeoTrackingMode | ForegroundOnly, BackgroundService | Configuration parameters for continuous location tracking. |
| EGeoOperation | Status, ForegroundPermission, BackgroundPermission, NotificationPermission, Start, Stop, Register, Remove, Clear, Drain, ClearRecovery, Integrity | Operation type dispatched through IGeoLocationAccess::Submit or UGeoLocationAsync::RequestLocationOperation. |
