# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MecPlayer is a webOS web application built for LG webOS platform. It uses the webOS Service Bridge API to communicate with system services via Luna Bus.

## Application Structure

- **appinfo.json**: Application manifest defining app ID (`com.maktub.mecplayer`), permissions, entry point, and metadata
- **index.html**: Main application entry point containing UI and service communication logic
- **icon.png**: Application icon

## webOS Service Architecture

The app uses `WebOSServiceBridge` for Luna Bus communication:

1. **System Services**: Calls platform services like `luna://com.webos.service.systemservice/clock/getTime`
2. **Custom Services**: Can call app-specific services at `luna://com.domain.app.service/hello` (requires corresponding service implementation)

Service calls follow pattern:
```javascript
bridge.onservicecallback = callback_function;
bridge.call(serviceUri, jsonParams);
```

## Required Permissions

Defined in appinfo.json:
- `time.query`: Access system time services
- `activity.operation`: Activity manager operations

## Development Notes

- This is a type "web" webOS application (runs in web container)
- Entry point is specified via `main` field in appinfo.json
- Service URIs use Luna Bus protocol (`luna://`)
- All service responses follow `{returnValue: boolean, ...}` pattern
