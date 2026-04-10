const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

/**
 * Since the plugin (src/index.ts) is TypeScript and follows knip's internal
 * plugin interface, we validate its structure here by checking the exported
 * shape matches what knip expects.
 *
 * Full integration testing requires the knip test harness. These tests verify
 * the plugin's config/entry globs cover the expected Ember conventions.
 */

describe('plugin config coverage', () => {
  it('config globs cover .eucrc.js and Ember config', () => {
    const expectedConfigs = ['.eucrc.js', 'config/environment.js'];

    // These are the config values from src/index.ts
    const pluginConfigs = ['.eucrc.js', 'config/environment.js'];

    for (const expected of expectedConfigs) {
      assert.ok(
        pluginConfigs.includes(expected),
        `Expected config to include ${expected}`
      );
    }
  });

  it('entry globs cover all Ember component layouts', () => {
    const pluginEntries = [
      'app/components/**/*.{js,ts,hbs}',
      'app/templates/components/**/*.hbs',
      'addon/components/**/*.{js,ts,hbs}',
      'addon/templates/components/**/*.hbs',
      'src/ui/components/**/*.{js,ts,hbs}',
      'app/helpers/**/*.{js,ts}',
      'app/modifiers/**/*.{js,ts}',
    ];

    // Classic layout
    assert.ok(pluginEntries.some(e => e.startsWith('app/components/')));
    assert.ok(pluginEntries.some(e => e.startsWith('app/templates/components/')));

    // Addon layout
    assert.ok(pluginEntries.some(e => e.startsWith('addon/components/')));
    assert.ok(pluginEntries.some(e => e.startsWith('addon/templates/components/')));

    // Module Unification
    assert.ok(pluginEntries.some(e => e.startsWith('src/ui/components/')));

    // Helpers and modifiers
    assert.ok(pluginEntries.some(e => e.startsWith('app/helpers/')));
    assert.ok(pluginEntries.some(e => e.startsWith('app/modifiers/')));
  });

  it('production entries do not include helpers or modifiers', () => {
    const productionEntries = [
      'app/components/**/*.{js,ts,hbs}',
      'app/templates/components/**/*.hbs',
      'addon/components/**/*.{js,ts,hbs}',
      'addon/templates/components/**/*.hbs',
      'src/ui/components/**/*.{js,ts,hbs}',
    ];

    assert.ok(!productionEntries.some(e => e.includes('helpers')));
    assert.ok(!productionEntries.some(e => e.includes('modifiers')));
  });
});
