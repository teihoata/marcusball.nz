---
summary: Native iOS and Android apps for running a Synology NAS's downloads and files from a phone.
---
## The problem

A Synology NAS can download, store and stream, but its controls are designed for a desktop browser. On a phone, away from home, starting a download or playing a file should take a few taps.

## Who it is for

People who already own a Synology NAS and use its Download Station and File Station.

## What was built

Two apps, SwiftUI on iOS and Jetpack Compose on Android. Both manage downloads, browse and edit files, and play video and audio straight from the NAS. They connect over the home network or through Synology's QuickConnect, trying direct routes first and falling back to its relay.

## Decisions

### Two native apps that share no code

Progress shows up where each platform expects it: a Live Activity on iOS, a home-screen widget on Android.

**Trade-off:** every feature is built twice, and the two drift. Offline downloads and smart-folder rules are on iOS only. The project page lists the differences instead of hiding them.

### A tiny local server inside the iOS app

Apple's video player cannot send the NAS's sign-in cookie, and the NAS's download addresses have no file extension for it to recognise. The app runs a small proxy on the phone itself that supplies both.

**Trade-off:** it is one more moving part between the player and the file. The Android player can be pointed straight at the NAS, so that app does without.

### Self-signed certificates, but only at home

Many home NAS boxes use a certificate no authority has signed. The iOS app can accept one, but only if the person turns that on and the address is on the local network.

**Trade-off:** someone who has put a self-signed NAS on a public address cannot connect, even with the setting on. That is the case where accepting it would be least safe.

## Where it stands

Pre-1.0 alpha. The iOS build is unsigned, so it has to be re-signed and sideloaded, and Android is a debug build. There is no store listing or public download, and the source is not public. SynoGet is independent and is not affiliated with Synology.
