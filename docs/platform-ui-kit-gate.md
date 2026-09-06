# Platform UI Kit Gate

Use this gate before a mobile rebuild can move from structural exploration to high-fidelity delivery.

## Target contract

- Platform: iOS, iPadOS, Android, or project-owned system
- Target OS version:
- Device and logical viewport:
- Figma UI kit name and version:
- Native implementation framework:
- Platform icon library:
- Project-owned UI kit, if any:

## iOS and iPadOS

- Figma uses the Apple UI Kit matching the target OS version.
- Code uses native SwiftUI or UIKit controls and SF Symbols where the source uses platform icons.
- Status bar, Dynamic Island, navigation bar, tab bar, home indicator, keyboard, alerts, sheets, and search controls are not hand-drawn approximations.
- Simulator or device evidence comes from the target OS version.

## Android

- Figma uses the Material Design Kit matching the target Android and Material version.
- Code uses Material components and Material Symbols.
- Status bar, navigation bar, app bars, navigation components, keyboards, dialogs, sheets, and search controls are not hand-drawn approximations.
- Emulator or device evidence comes from the target Android version.

## Project-owned systems

- The project UI kit is documented and named as the source of truth.
- Components, tokens, icons, and interaction states are internally consistent.
- Platform-owned system chrome still follows the target platform unless the operating system explicitly allows customization.

## Hard stop

Return `revise` when the official kit is missing, from the wrong OS version, detached into an untraceable approximation, or contradicted by the native implementation. Structural frames may remain as process evidence, but must be labeled `Structural Exploration / NOT FINAL`.
