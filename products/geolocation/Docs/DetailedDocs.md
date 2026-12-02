# GeoLocation (v1.1.0) - Detailed API Reference

By **Twikia Studios** · UE 5.5 - 5.8 · Tested Platform: `Win64` · Single-Player Only (Not Network Replicated)

## Dependencies & Module Setup

- **Required Engine Plugins:** Standard UE5 runtime modules + GameplayTags.
- **Runtime Module:** `GeoLocationRuntime` (`PublicDependencyModuleNames.Add("GeoLocationRuntime");`)
- **Runtime Module:** `GeoLocation` (`Core`, `CoreUObject`, `Engine`, `GameplayTags`).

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
| UGeoLocationSubsystem | public UGameInstanceSubsystem,public IGeoLocationAccess | GeoLocationSubsystem.h | GameInstanceSubsystem implementing IGeoLocationAccess for background location tracking, circular geofences, and spoof-risk assessment. |

## 3. Complete Details Panel Configuration & Properties

| Owner | Property | Type | Category | Default | Description |
| --- | --- | --- | --- | --- | --- |
| UGeoLocationSubsystem | RiskConfig | FGeoRiskConfig | Risk | - | Thresholds and weights used to score incoming location fixes for spoof/mock/speed anomalies. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFix | Latitude | double | GeoLocation | 0 | Latitude in WGS84 decimal degrees [-90, 90]. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFix | Longitude | double | GeoLocation | 0 | Longitude in WGS84 decimal degrees [-180, 180]. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFix | Accuracy | float | GeoLocation | 0 | Horizontal accuracy radius in meters (smaller values indicate higher precision). User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFix | TimestampSeconds | double | GeoLocation | 0 | Unix epoch timestamp of the fix in seconds. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFix | MonotonicSeconds | double | GeoLocation | 0 | Monotonic elapsed clock time in seconds since device boot for tamper-resistant delta calculations. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFix | bHasAltitude | bool | GeoLocation | false | True when Altitude contains a valid elevation reading. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFix | Altitude | double | GeoLocation | 0 | Altitude in meters above the WGS84 reference ellipsoid. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFix | bHasSpeed | bool | GeoLocation | false | True when Speed contains a valid ground speed reading. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFix | Speed | float | GeoLocation | 0 | Ground speed in meters per second (m/s). User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFix | bHasBearing | bool | GeoLocation | false | True when Bearing contains a valid heading reading. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFix | Bearing | float | GeoLocation | 0 | Heading in degrees clockwise from true north [0, 360). User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFix | bRootEvidence | bool | GeoLocation | false | Advisory flag indicating root/jailbreak evidence was detected on the device. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFix | bMock | bool | GeoLocation | false | True when the OS flagged this fix as originating from a mock location provider. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFix | bAccessory | bool | GeoLocation | false | True when the fix originated from an external Bluetooth/accessory GPS receiver. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFix | bSimulated | bool | GeoLocation | false | True when the fix was injected via UGeoLocationLibrary::SimulateFix in development builds. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoRisk | Score | int32 | GeoLocation | 0 | Cumulative risk score (0 = clean; higher values indicate stronger spoof/anomaly signals). User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoRisk | bMotionEvaluated | bool | GeoLocation | false | True when a previous fix was available to evaluate inter-fix speed and motion consistency. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoRisk | Reasons | FGameplayTagContainer | GeoLocation | - | Gameplay tags identifying each triggered risk signal (e.g. GeoLocation.Risk.Mock, GeoLocation.Risk.Speed). User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFence | Id | FString | GeoLocation | - | Unique identifier string for this geofence region. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFence | Latitude | double | GeoLocation | 0 | Center latitude in WGS84 decimal degrees. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFence | Longitude | double | GeoLocation | 0 | Center longitude in WGS84 decimal degrees. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFence | Radius | float | GeoLocation | 100 | Geofence trigger radius in meters. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFence | Transitions | int32 | GeoLocation | 3 | Bitmask of transitions to monitor (1 = Enter, 2 = Exit, 4 = Dwell; default 3 = Enter \| Exit). User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoFence | DwellMilliseconds | int32 | GeoLocation | 30000 | Dwell duration in milliseconds required before firing a Dwell transition. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoTrackingConfig | IntervalMilliseconds | int32 | GeoLocation | 10000 | Desired update interval in milliseconds between location fixes. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoTrackingConfig | MinimumDistance | float | GeoLocation | 0 | Minimum displacement in meters before a new update is delivered. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoTrackingConfig | bHighAccuracy | bool | GeoLocation | false | Requests high-accuracy GPS power mode when true instead of balanced/battery-saving updates. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoTrackingConfig | NotificationTitle | FString | GeoLocation | TEXT("Location tracking active") | Foreground service notification title displayed on Android while background tracking is active. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoResult | RequestId | FGuid | GeoLocation | - | Unique GUID identifying the originating request. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoResult | bSuccess | bool | GeoLocation | false | True when the operation succeeded without errors. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoResult | Error | FString | GeoLocation | - | Human-readable error description when bSuccess is false. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoResult | NativeCode | int32 | GeoLocation | 0 | Platform-specific native status or error code. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoResult | Token | FString | GeoLocation | - | Integrity or attestation token returned by Play Integrity requests when available. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoResult | Payload | FString | GeoLocation | - | Raw JSON or platform payload returned by the operation. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoRequest | Operation | EGeoOperation | GeoLocation | EGeoOperation::Status | Which GeoLocation operation to execute. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoRequest | Config | FGeoTrackingConfig | GeoLocation | - | Tracking configuration used when Operation is Start. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoRequest | Fences | TArray<FGeoFence> | GeoLocation | - | Geofence definitions used when Operation is Register. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoRequest | Ids | TArray<FString> | GeoLocation | - | Geofence IDs used when Operation is Remove. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoRequest | bRationaleAccepted | bool | GeoLocation | false | Set true after showing your app's permission rationale UI to the user. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoRequest | bCheckRoot | bool | GeoLocation | false | Enables optional root/jailbreak evidence checks during status or integrity operations. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoRequest | CloudProjectNumber | int64 | GeoLocation | 0 | Google Cloud project number used for Android Play Integrity requests. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoRequest | RequestHash | FString | GeoLocation | - | Nonce/request hash string passed to Play Integrity attestation. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoStatus | bForeground | bool | GeoLocation | false | True when foreground location permission is granted. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoStatus | bPrecise | bool | GeoLocation | false | True when fine/precise GPS location permission is granted. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoStatus | bBackground | bool | GeoLocation | false | True when background ("Always") location permission is granted. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoStatus | bNotifications | bool | GeoLocation | false | True when notification permission is granted (required for Android foreground tracking service). User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoStatus | bLocationEnabled | bool | GeoLocation | false | True when device-level location services are enabled. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoStatus | bTracking | bool | GeoLocation | false | True while active location tracking is running. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoStatus | GeofenceLimit | int32 | GeoLocation | 0 | Maximum simultaneous geofences supported by the current OS platform. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoStatus | DroppedFixes | int32 | GeoLocation | 0 | Number of queued location fixes dropped due to buffer limits. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoStatus | DroppedEvents | int32 | GeoLocation | 0 | Number of queued geofence events dropped due to buffer limits. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoStatus | Capabilities | FGameplayTagContainer | GeoLocation | - | Gameplay tags listing active platform capabilities. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoRiskConfig | MaximumSpeed | double | GeoLocation | 100 | Maximum plausible ground speed in m/s between consecutive fixes before flagging a speed anomaly. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoRiskConfig | MaximumAccuracy | float | GeoLocation | 50 | Maximum horizontal accuracy radius in meters considered reliable for risk evaluation. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoRiskConfig | MockWeight | int32 | GeoLocation | 100 | Risk score penalty added when a fix is flagged as a mock location. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoRiskConfig | RootWeight | int32 | GeoLocation | 20 | Risk score penalty added when root/jailbreak evidence is present. User Guide: https://twikiastudios.com/products/geolocation/ |
| FGeoRiskConfig | SpeedWeight | int32 | GeoLocation | 50 | Risk score penalty added when inter-fix speed exceeds MaximumSpeed. User Guide: https://twikiastudios.com/products/geolocation/ |

## 4. Complete Methods & Functions Reference

| Owner | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| UGeoLocationAsync | RequestLocationOperation | BlueprintCallable | In: UObject* WorldContextObject<br>In: const FGeoRequest& Request<br>Return: UGeoLocationAsync* | Executes an asynchronous GeoLocation operation (permissions, tracking, geofences, or integrity) and outputs the result via Completed. User Guide: https://twikiastudios.com/products/geolocation/ |
| UGeoLocationAsync | Finish | UFUNCTION | In: FGeoResult Result | Executes finish. |
| UGeoLocationLibrary | GetPluginVersion | BlueprintPure | Return: FString | Returns the GeoLocation plugin semantic version string (e.g. v1.1.0). User Guide: https://twikiastudios.com/products/geolocation/ |
| UGeoLocationLibrary | GetLocationService | BlueprintPure | In: const UObject* WorldContextObject<br>Return: TScriptInterface<IGeoLocationAccess> | Returns the IGeoLocationAccess service interface from the active GameInstanceSubsystem. User Guide: https://twikiastudios.com/products/geolocation/ |
| UGeoLocationLibrary | SimulateFix | BlueprintCallable | In: const FGeoFix& Fix<br>Return: bool | Injects a synthetic FGeoFix in development/editor builds to test location callbacks and spoof-risk scoring without a physical GPS device. User Guide: https://twikiastudios.com/products/geolocation/ |
| UGeoLocationListener | Location | UFUNCTION | In: FGeoFix Fix<br>In: FGeoRisk Risk | Executes location. |
| UGeoLocationListener | Fence | UFUNCTION | In: FString Id<br>In: int32 Transition<br>In: bool bReplay | Executes fence. |
| UGeoLocationListener | Error | UFUNCTION | In: FString Message | Executes error. |

## 5. Complete Event Delegates & Callbacks

| Owner | Delegate | Signature / Parameters | Description |
| --- | --- | --- | --- |
| UGeoLocationAsync | Completed | FGeoCompletion | Fired when the asynchronous GeoLocation request completes with an FGeoResult. User Guide: https://twikiastudios.com/products/geolocation/ |
| UGeoLocationListener | OnLocation | FGeoLocationEvent | Broadcast whenever a new location fix and its computed spoof-risk assessment arrive. User Guide: https://twikiastudios.com/products/geolocation/ |
| UGeoLocationListener | OnGeofence | FGeoFenceEvent | Broadcast whenever the device enters, exits, or dwells inside a registered circular geofence. User Guide: https://twikiastudios.com/products/geolocation/ |
| UGeoLocationListener | OnError | FGeoError | Broadcast when a location, permission, or geofence operation reports an error message. User Guide: https://twikiastudios.com/products/geolocation/ |
| UGeoLocationSubsystem | OnLocation | FGeoFix, Fix, FGeoRisk, Risk | Broadcast whenever a new location fix and its computed spoof-risk assessment arrive. User Guide: https://twikiastudios.com/products/geolocation/ |
| UGeoLocationSubsystem | OnGeofence | FString, Id, int32, Transition, bool, bReplayed | Broadcast whenever the device enters, exits, or dwells inside a registered circular geofence. User Guide: https://twikiastudios.com/products/geolocation/ |
| UGeoLocationSubsystem | OnError | FString, Error | Broadcast when a location, permission, or geofence operation reports an error message. User Guide: https://twikiastudios.com/products/geolocation/ |
| UGeoLocationSubsystem | OnCompleted | FGeoResult, Result | Broadcast when an asynchronous Submit() request finishes with an FGeoResult. User Guide: https://twikiastudios.com/products/geolocation/ |
| UGeoLocationSubsystem | OnState | FGeoStatus, Status | Broadcast when permission or tracking state changes. User Guide: https://twikiastudios.com/products/geolocation/ |

## Blueprint & C++ Interfaces

| Interface | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| IGeoLocationAccess | Submit | BlueprintCallable, BlueprintNativeEvent | In: const FGeoRequest& Request<br>Return: FGuid | Submits an asynchronous FGeoRequest (permissions, tracking, geofences, or integrity check) and returns its tracking GUID. User Guide: https://twikiastudios.com/products/geolocation/ |
| IGeoLocationAccess | GetStatus | BlueprintCallable, BlueprintNativeEvent | Return: FGeoStatus | Returns the current cached permission, tracking, and capability status snapshot. User Guide: https://twikiastudios.com/products/geolocation/ |
| IGeoLocationAccess | StartTracking | BlueprintCallable, BlueprintNativeEvent | In: const FGeoTrackingConfig& Config<br>Return: FGeoResult | Starts continuous location updates using the specified interval, distance filter, and accuracy config. User Guide: https://twikiastudios.com/products/geolocation/ |
| IGeoLocationAccess | StopTracking | BlueprintCallable, BlueprintNativeEvent | None | Stops active location tracking updates. User Guide: https://twikiastudios.com/products/geolocation/ |
| IGeoLocationAccess | RegisterGeofences | BlueprintCallable, BlueprintNativeEvent | In: const TArray<FGeoFence>& Fences<br>Return: FGeoResult | Registers an array of circular geofences with the native OS geofencing provider. User Guide: https://twikiastudios.com/products/geolocation/ |
| IGeoLocationAccess | ClearGeofences | BlueprintCallable, BlueprintNativeEvent | None | Unregisters all active geofences from the native OS geofencing provider. User Guide: https://twikiastudios.com/products/geolocation/ |

## Structs

| Struct | Header | Description |
| --- | --- | --- |
| FGeoFix | GeoLocationTypes.h | Geographic location fix delivered by the native OS provider or simulation helper. |
| FGeoRisk | GeoLocationTypes.h | Advisory spoof-risk assessment computed from a location fix and previous fix history. |
| FGeoFence | GeoLocationTypes.h | Circular geofence definition registered with the native OS geofencing API. |
| FGeoTrackingConfig | GeoLocationTypes.h | Configuration parameters for continuous location tracking. |
| FGeoResult | GeoLocationTypes.h | Result payload returned synchronously or asynchronously from GeoLocation operations. |
| FGeoRequest | GeoLocationTypes.h | Unified request descriptor passed to Submit() or RequestLocationOperation(). |
| FGeoStatus | GeoLocationTypes.h | Snapshot of current location permissions, tracking state, and platform capabilities. |
| FGeoRiskConfig | GeoLocationTypes.h | Configurable thresholds and score weights for spoof-risk evaluation. |

## Enums

| Enum | Values | Description |
| --- | --- | --- |
| EGeoOperation | Status, ForegroundPermission, BackgroundPermission, NotificationPermission, Start, Stop, Register, Remove, Clear, Drain, ClearRecovery, Integrity | Operation type dispatched through IGeoLocationAccess::Submit or UGeoLocationAsync::RequestLocationOperation. |
