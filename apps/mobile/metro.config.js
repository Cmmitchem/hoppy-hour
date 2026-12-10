// Metro config: lets the app import the shared game logic in packages/game-core.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);
const gameCore = path.resolve(__dirname, '../../packages/game-core');

// Watch the shared package, which sits outside this app's folder.
config.watchFolders = [...(config.watchFolders ?? []), gameCore];

// Look for npm packages in this app's node_modules first. The shared game core
// imports no packages, so the web app's React (in the repo root) never enters
// the iPhone bundle. Nested lookup stays on: some packages keep their own
// dependencies (for example, react-native-reanimated/node_modules/semver).
config.resolver.nodeModulesPaths = [path.resolve(__dirname, 'node_modules')];

module.exports = config;
