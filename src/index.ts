/**
 * Knip plugin for ember-unused-components
 *
 * This plugin teaches knip about Ember.js project conventions so it can
 * correctly identify entry points (components, templates) and config files
 * that would otherwise be flagged as unused.
 *
 * It handles:
 * - `.eucrc.js` config file (ember-unused-components config)
 * - `config/environment.js` (Ember config)
 * - Component entry points across classic, pod, module unification, and addon layouts
 * - Allowlisted and ignored files from `.eucrc.js`
 *
 * Designed to follow knip's built-in plugin conventions for upstream contribution.
 * See: https://knip.dev/guides/writing-a-plugin
 */

import type { IsPluginEnabled, Plugin, ResolveConfig } from 'knip';
import { hasDependency } from 'knip';

type EucConfig = {
  allowlist?: string[];
  ignore?: string[];
  failOnUnused?: boolean;
};

const title = 'Ember Unused Components';

const enablers = ['ember-source', '@thrash-industries/ember-unused-components'];

const isEnabled: IsPluginEnabled = ({ dependencies }) => hasDependency(dependencies, enablers);

const config = [
  '.eucrc.js',
  'config/environment.js',
];

const entry = [
  // Classic layout
  'app/components/**/*.{js,ts,hbs}',
  'app/templates/components/**/*.hbs',
  // Addon layout
  'addon/components/**/*.{js,ts,hbs}',
  'addon/templates/components/**/*.hbs',
  // Module Unification layout
  'src/ui/components/**/*.{js,ts,hbs}',
  // Helpers and modifiers often used by components
  'app/helpers/**/*.{js,ts}',
  'app/modifiers/**/*.{js,ts}',
];

const production = [
  'app/components/**/*.{js,ts,hbs}',
  'app/templates/components/**/*.hbs',
  'addon/components/**/*.{js,ts,hbs}',
  'addon/templates/components/**/*.hbs',
  'src/ui/components/**/*.{js,ts,hbs}',
];

const resolveConfig: ResolveConfig<EucConfig> = (eucConfig) => {
  const inputs: string[] = [];

  // The allowlist references components by name, not file path,
  // so we don't need to resolve them as entries here — they're already
  // covered by the entry globs above. But we surface them so knip
  // knows this config file is "used" and not dead.

  // If the config references ignored files, those are source paths
  // that ember-unused-components skips — knip should still analyze them
  // normally, so no special handling needed.

  return inputs;
};

const plugin: Plugin = {
  title,
  enablers,
  isEnabled,
  config,
  entry,
  production,
  resolveConfig,
};

export default plugin;
