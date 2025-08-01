# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MeetTogether is a React + TypeScript application that helps users find optimal meeting points by calculating geographic midpoints and searching for nearby venues using AMap (高德地图) API. The app features map integration, route planning, and location-based search functionality.

## Development Commands

- `npm run dev` - Start development server on port 3000
- `npm run build` - Build production version (runs TypeScript compilation first)
- `npm run lint` - Run ESLint with TypeScript/TSX support
- `npm run preview` - Preview production build

## Architecture

### Core Components
- **App.tsx** - Main application component with API key setup flow
- **MainLayout.tsx** - Primary layout wrapper
- **MapContainer.tsx** - AMap integration and map display
- **ControlPanel.tsx** - User input and controls
- **RouteDetails.tsx** - Travel information display

### Services Layer
- **AMapService** (src/services/amap.ts) - Singleton service for all AMap API operations including geocoding, place search, route planning, and geolocation

### Custom Hooks
- **useAMap** - Handles AMap initialization and state management
- **useMeetupCalculation** - Core business logic for midpoint calculation and venue search

### Key Features
1. **API Key Management**: Secure AMap API key configuration with security code setup
2. **Geographic Calculations**: Midpoint calculation between multiple user locations
3. **Venue Search**: Category-based place search (restaurants, shopping, entertainment, etc.)
4. **Multi-modal Routing**: Support for driving, walking, transit, and cycling directions
5. **Real-time Geolocation**: Browser-based position detection

## Technical Stack

- **Framework**: React 19.1.1 with TypeScript 5.8.3
- **Build Tool**: Vite 7.0.6 with React plugin
- **UI Library**: Ant Design 5.26.6 with icons
- **Map Service**: AMap JavaScript API 2.0 via @amap/amap-jsapi-loader
- **Development**: ESLint for code quality, strict TypeScript configuration

## API Integration

The application requires AMap (高德地图) API credentials:
- Web端 JavaScript API Key
- Security JavaScript Code (configured as window._AMapSecurityConfig)
- Required plugins: Geocoder, PlaceSearch, Driving/Walking/Transit/Riding, Geolocation

## Important Notes

- The app uses a singleton pattern for AMapService to ensure single API initialization
- All map operations are asynchronous and handle error states
- Chinese language support is built-in (place types, keywords, etc.)
- Responsive design with mobile-first approach using Ant Design components