# Mobile OS Core (v1.1.0) - Detailed API Reference

By **Twikia Studios** · UE 5.5 - 5.8 · Development: Windows · Target: Android (intended runtime) with Win64/iOS Editor safe stubs

## Dependencies & Module Setup

- **Required Engine Plugin:** `AndroidPermission` (Android builds).
- **Runtime Module:** `MobileOSCoreRuntime` (`PublicDependencyModuleNames.Add("MobileOSCoreRuntime");`)
- **Runtime Module:** `MobileOSCore` (`Core`, `CoreUObject`, `Engine`; Private on Android: `Launch`, `ApplicationCore`, `AndroidPermission`).

## Nice to Knows

- **Android 13+ Notifications & 12+ Exact Alarms** (`UMobileOSCoreSubsystem`): `RequestNotificationPermission()` handles Android 13+ `POST_NOTIFICATIONS`, while `CanScheduleExactAlarms()` / `OpenExactAlarmPermissionSettings()` handle Android 12+ exact alarms separately with automatic inexact fallback.
- **Cold-Start Deep Link Consumption** (`UMobileOSCoreSubsystem`): Cold-start launch URIs are buffered before your UI opens and returned once by `ConsumeColdStartDeepLink()` (or broadcast via `OnDeepLinkReceived`), so call it after your HUD/menu binds its listener.
- **Safe Desktop & PIE Stubs + mosc.* Commands** (`UMobileOSCoreSubsystem`): Every Blueprint node and C++ method runs safe no-op stubs on Win64/Editor without needing `#if PLATFORM_ANDROID` guards, and `MobileOSCoreDemo` exposes `mosc.*` console commands to exercise every flow.
- **Thermal & Low-Battery Alert Thresholds** (`UMobileOSCoreSubsystem`): Use `SetBatteryAlertThresholds()` to configure Celsius overheat and low-battery warning thresholds without polling Tick in Blueprints.

## 1. Architecture & Feature Breakdown

### Notifications, Badges & Deep Links

UMobileOSCoreSubsystem exposes reboot-persistent local notifications (with Android 13+ POST_NOTIFICATIONS and Android 12+ exact-alarm permission helpers), launcher icon badge clearing, and unified cold-start / warm deep-link URI capture and query-parameter decoding.

### Native OS UI & Battery Telemetry

Trigger native modal alert dialogs (ShowNativeAlertDialog), OS share sheets (ShowNativeShareSheet), and native toasts (ShowNativeToast) directly from Blueprint or C++.

Monitor live battery percentage, temperature in Celsius, charging state (EMobileBatteryChargeState), overheat alerts, and low-battery alerts via GetBatteryState(), SetBatteryAlertThresholds(), and OnBatteryStateChanged.

## 2. Classes, Components & Subsystems

| Class | Inherits From | Header | Description |
| --- | --- | --- | --- |
| UMobileOSCoreSettings | public UDeveloperSettings | MobileOSCoreSettings.h | Controls Mobile OS Core's Android packaging options. |
| UMobileOSCoreSubsystem | public UGameInstanceSubsystem | MobileOSCoreSubsystem.h | GameInstanceSubsystem providing unified local notifications, launcher badges, cold/warm deep links, native OS alerts/share sheets/toasts, and battery telemetry for Android and iOS. |

## 3. Complete Details Panel Configuration & Properties

| Owner | Property | Type | Category | Default | Description |
| --- | --- | --- | --- | --- | --- |
| UMobileOSCoreSettings | bEnableExactAlarms | bool | Android | false | Adds Android's exact-alarm permission to new packages. Enable this only for time-critical reminders. |
| FMobileBatteryState | BatteryPercent | float | MobileOSCore\|Battery | 100.0f | Battery charge percentage from 0 to 100. |
| FMobileBatteryState | TemperatureCelsius | float | MobileOSCore\|Battery | 25.0f | Battery temperature in degrees Celsius. |
| FMobileBatteryState | ChargeState | EMobileBatteryChargeState | MobileOSCore\|Battery | EMobileBatteryChargeState::Unknown | Current charging state reported by the OS. |
| FMobileBatteryState | bIsOverheating | bool | MobileOSCore\|Battery | false | True when the OS reports overheating or temperature is at or above the overheat threshold. |
| FMobileBatteryState | bIsLowBattery | bool | MobileOSCore\|Battery | false | True when the charge percentage is at or below the low-battery threshold. |
| FMobileDeepLinkPayload | RawURI | FString | MobileOSCore\|DeepLink | - | Full raw URI or payload string. |
| FMobileDeepLinkPayload | NotificationId | int32 | MobileOSCore\|DeepLink | -1 | Notification id when launched from a local notification. -1 for an external URI. |
| FMobileDeepLinkPayload | QueryParameters | TMap<FString, FString> | MobileOSCore\|DeepLink | - | Parsed query parameters from the URI. |

## 4. Complete Methods & Functions Reference

| Owner | Method | Specifiers | Inputs / Outputs | Functionality |
| --- | --- | --- | --- | --- |
| UMobileOSCoreSubsystem | HasNotificationPermission | BlueprintPure | Return: bool | Returns true when the app is currently permitted by the OS to post local notifications. |
| UMobileOSCoreSubsystem | RequestNotificationPermission | BlueprintCallable | None | Requests POST_NOTIFICATIONS on Android 13 and later, then broadcasts OnNotificationPermissionResult. |
| UMobileOSCoreSubsystem | CanScheduleExactAlarms | BlueprintPure | Return: bool | Returns true when exact alarms are allowed (Android 12 and later may return false until granted in system settings). |
| UMobileOSCoreSubsystem | OpenExactAlarmPermissionSettings | BlueprintCallable | None | Opens the OS system settings screen where the user can allow exact alarms for this app. |
| UMobileOSCoreSubsystem | OpenAppSystemSettings | BlueprintCallable | None | Opens this app's page in the OS application settings. |
| UMobileOSCoreSubsystem | ScheduleLocalNotification | BlueprintCallable | In: int32 NotificationId<br>In: const FString& Title<br>In: const FString& Body<br>In: const FString& DeepLinkURI<br>In: int64 DelaySeconds<br>In: int32 BadgeCount = 1<br>In: bool bRequireExact = false | Schedules a reboot-persistent local notification with optional deep-link URI and badge count. DelaySeconds is clamped at 0; Title and Body are limited to 512 characters. |
| UMobileOSCoreSubsystem | CancelLocalNotification | BlueprintCallable | In: int32 NotificationId | Cancels a single scheduled local notification by its NotificationId. |
| UMobileOSCoreSubsystem | CancelAllLocalNotifications | BlueprintCallable | None | Cancels every scheduled local notification registered by this app. |
| UMobileOSCoreSubsystem | ClearAllNotificationsAndBadges | BlueprintCallable | None | Clears all active notifications from the shade and resets the launcher icon badge count. |
| UMobileOSCoreSubsystem | ConsumeColdStartDeepLink | BlueprintCallable | Out: FMobileDeepLinkPayload& OutPayload<br>Return: bool | Consumes and outputs the pending cold-start deep link or notification tap once, and broadcasts OnDeepLinkReceived. |
| UMobileOSCoreSubsystem | ParseURIQueryParameters | BlueprintPure | In: const FString& URI<br>Return: TMap<FString, FString> | Parses a URI query string into percent-decoded key-value pairs. |
| UMobileOSCoreSubsystem | ShowNativeAlertDialog | BlueprintCallable | In: const FString& Title<br>In: const FString& Message<br>In: const FString& PositiveButtonText<br>In: const FString& NegativeButtonText = TEXT("" | Displays a native modal alert dialog. OnAlertButtonClicked receives 0 for positive, 1 for negative, and 2 for neutral. |
| UMobileOSCoreSubsystem | ShowNativeShareSheet | BlueprintCallable | In: const FString& ShareText<br>In: const FString& ShareSubject = TEXT("" | Opens the native OS share sheet with the provided text, optional subject, and chooser title. |
| UMobileOSCoreSubsystem | ShowNativeToast | BlueprintCallable | In: const FString& Message<br>In: bool bLongDuration = false | Displays a short native OS toast message. Set bLongDuration to true to keep it visible longer. |
| UMobileOSCoreSubsystem | GetBatteryState | BlueprintPure | Return: FMobileBatteryState | Returns the latest cached battery percentage, temperature in Celsius, charge state, and alert flags. |
| UMobileOSCoreSubsystem | SetBatteryAlertThresholds | BlueprintCallable | In: float OverheatCelsius = 42.0f<br>In: float LowBatteryPercent = 15.0f | Configures the Celsius and percent thresholds used to compute bIsOverheating and bIsLowBattery flags. |

## 5. Complete Event Delegates & Callbacks

| Owner | Delegate | Signature / Parameters | Description |
| --- | --- | --- | --- |
| UMobileOSCoreSubsystem | OnNotificationPermissionResult | bool, bGranted | Broadcast after a notification permission request completes. |
| UMobileOSCoreSubsystem | OnExactAlarmPermissionResult | bool, bGranted | Broadcast after returning from the exact-alarm settings page. |
| UMobileOSCoreSubsystem | OnDeepLinkReceived | const FMobileDeepLinkPayload&, DeepLinkPayload | Broadcast for a warm deep link, a notification tap, or a consumed cold-start link. |
| UMobileOSCoreSubsystem | OnAlertButtonClicked | int32, ButtonIndex | Broadcast with the button index from the native alert dialog. |
| UMobileOSCoreSubsystem | OnBatteryStateChanged | const FMobileBatteryState&, BatteryState | Broadcast whenever the OS reports a battery change. |

## Structs

| Struct | Header | Description |
| --- | --- | --- |
| FMobileBatteryState | MobileOSCoreTypes.h | Snapshot of battery charge percentage, temperature in Celsius, charging state, and threshold alert flags. |
| FMobileDeepLinkPayload | MobileOSCoreTypes.h | Decoded deep-link or notification-tap payload delivered on cold start or warm resume. |

## Enums

| Enum | Values | Description |
| --- | --- | --- |
| EMobileBatteryChargeState | Unknown, Discharging, Charging, Full, NotCharging | Battery charging state reported by the native OS. |
