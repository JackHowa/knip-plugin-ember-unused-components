/**
 * Knip configuration helper for Ember.js projects
 *
 * Since knip plugins must be built-in (contributed upstream), this helper
 * provides the same functionality as a reusable config preset that Ember
 * projects can use today in their knip.json or knip.ts.
 *
 * Usage in knip.json:
 *   Merge the output of getEmberKnipConfig() into your knip configuration.
 *
 * Usage in knip.ts:
 *   import { getEmberKnipConfig } from 'knip-plugin-ember-unused-components/config-helper';
 *   export default {
 *     ...getEmberKnipConfig(),
 *     // your other knip config
 *   };
 */

'use strict';

const fs = require('fs');
const path = require('path');

/**
 * Detects the Ember project layout and returns appropriate knip configuration.
 *
 * @param {object} [options]
 * @param {string} [options.cwd] - Project root directory (defaults to process.cwd())
 * @param {boolean} [options.isAddon] - Force addon detection
 * @returns {object} Knip-compatible configuration object
 */
function getEmberKnipConfig(options = {}) {
  const cwd = options.cwd || process.cwd();
  const isAddon = options.isAddon ?? fs.existsSync(path.join(cwd, 'addon'));

  const entry = [];
  const project = [];
  const ignore = [];

  // Core Ember entry points
  entry.push(
    'app/app.{js,ts}',
    'app/router.{js,ts}',
    'app/resolver.{js,ts}',
    'config/environment.js',
    'config/targets.js',
    'ember-cli-build.js',
  );

  // Classic component layout
  if (fs.existsSync(path.join(cwd, 'app/components'))) {
    entry.push('app/components/**/*.{js,ts,hbs}');
  }
  if (fs.existsSync(path.join(cwd, 'app/templates'))) {
    entry.push('app/templates/**/*.hbs');
  }

  // Ember conventional directories — all auto-resolved by the Ember resolver
  const resolverDirs = [
    'adapters', 'controllers', 'helpers', 'initializers',
    'instance-initializers', 'mixins', 'models', 'modifiers',
    'routes', 'serializers', 'services', 'transforms', 'utils',
  ];

  for (const dir of resolverDirs) {
    if (fs.existsSync(path.join(cwd, 'app', dir))) {
      entry.push(`app/${dir}/**/*.{js,ts}`);
    }
  }

  // Module Unification layout
  if (fs.existsSync(path.join(cwd, 'src/ui'))) {
    entry.push('src/ui/**/*.{js,ts,hbs}');
  }

  // Addon layout
  if (isAddon) {
    entry.push(
      'addon/**/*.{js,ts,hbs}',
      'app/**/*.{js,ts}', // addon re-exports
    );
  }

  // Project files
  project.push('app/**/*.{js,ts,hbs}');
  if (isAddon) {
    project.push('addon/**/*.{js,ts,hbs}');
  }
  if (fs.existsSync(path.join(cwd, 'src'))) {
    project.push('src/**/*.{js,ts,hbs}');
  }

  // Load .eucrc.js if present
  const eucrcPath = path.join(cwd, '.eucrc.js');
  if (fs.existsSync(eucrcPath)) {
    try {
      const eucConfig = require(eucrcPath);
      if (Array.isArray(eucConfig.ignore)) {
        ignore.push(...eucConfig.ignore);
      }
    } catch {
      // .eucrc.js couldn't be loaded — skip
    }
  }

  // Ignore common Ember build artifacts
  ignore.push('dist/**', 'tmp/**', 'node_modules/**');

  const config = {
    entry,
    project,
    ignore,
    ignoreDependencies: [
      // Ember addons that provide implicit imports (not statically analyzable)
      'ember-cli-*',
    ],
  };

  return config;
}

/**
 * Returns the list of Ember component entry point globs.
 * Useful for merging into an existing knip config's entry array.
 *
 * @param {object} [options]
 * @param {string} [options.cwd] - Project root directory
 * @returns {string[]}
 */
function getComponentEntries(options = {}) {
  const cwd = options.cwd || process.cwd();
  const entries = [];

  const componentDirs = [
    'app/components',
    'app/templates/components',
    'addon/components',
    'addon/templates/components',
    'src/ui/components',
  ];

  for (const dir of componentDirs) {
    if (fs.existsSync(path.join(cwd, dir))) {
      entries.push(`${dir}/**/*.{js,ts,hbs}`);
    }
  }

  return entries;
}

module.exports = { getEmberKnipConfig, getComponentEntries };
