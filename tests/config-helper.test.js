const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const fs = require('fs');
const os = require('os');

const { getEmberKnipConfig, getComponentEntries } = require('../src/config-helper');

function createTmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'knip-ember-test-'));
}

function mkdirs(base, dirs) {
  for (const dir of dirs) {
    fs.mkdirSync(path.join(base, dir), { recursive: true });
  }
}

describe('getEmberKnipConfig', () => {
  it('returns base Ember entry points', () => {
    const cwd = createTmpDir();
    const config = getEmberKnipConfig({ cwd });

    assert.ok(config.entry.includes('app/app.{js,ts}'));
    assert.ok(config.entry.includes('app/router.{js,ts}'));
    assert.ok(config.entry.includes('config/environment.js'));
    assert.ok(config.entry.includes('ember-cli-build.js'));
  });

  it('includes classic component paths when directories exist', () => {
    const cwd = createTmpDir();
    mkdirs(cwd, ['app/components', 'app/templates']);

    const config = getEmberKnipConfig({ cwd });

    assert.ok(config.entry.includes('app/components/**/*.{js,ts,hbs}'));
    assert.ok(config.entry.includes('app/templates/**/*.hbs'));
  });

  it('includes resolver directories when they exist', () => {
    const cwd = createTmpDir();
    mkdirs(cwd, ['app/routes', 'app/services', 'app/models']);

    const config = getEmberKnipConfig({ cwd });

    assert.ok(config.entry.includes('app/routes/**/*.{js,ts}'));
    assert.ok(config.entry.includes('app/services/**/*.{js,ts}'));
    assert.ok(config.entry.includes('app/models/**/*.{js,ts}'));
  });

  it('does not include resolver directories that do not exist', () => {
    const cwd = createTmpDir();
    const config = getEmberKnipConfig({ cwd });

    assert.ok(!config.entry.includes('app/routes/**/*.{js,ts}'));
    assert.ok(!config.entry.includes('app/services/**/*.{js,ts}'));
  });

  it('detects addon layout when addon/ directory exists', () => {
    const cwd = createTmpDir();
    mkdirs(cwd, ['addon']);

    const config = getEmberKnipConfig({ cwd });

    assert.ok(config.entry.includes('addon/**/*.{js,ts,hbs}'));
    assert.ok(config.project.includes('addon/**/*.{js,ts,hbs}'));
  });

  it('respects isAddon override', () => {
    const cwd = createTmpDir();
    // no addon/ dir, but force addon mode
    const config = getEmberKnipConfig({ cwd, isAddon: true });

    assert.ok(config.entry.includes('addon/**/*.{js,ts,hbs}'));
  });

  it('includes Module Unification paths when src/ui exists', () => {
    const cwd = createTmpDir();
    mkdirs(cwd, ['src/ui']);

    const config = getEmberKnipConfig({ cwd });

    assert.ok(config.entry.includes('src/ui/**/*.{js,ts,hbs}'));
    assert.ok(config.project.includes('src/**/*.{js,ts,hbs}'));
  });

  it('ignores dist, tmp, and node_modules', () => {
    const cwd = createTmpDir();
    const config = getEmberKnipConfig({ cwd });

    assert.ok(config.ignore.includes('dist/**'));
    assert.ok(config.ignore.includes('tmp/**'));
    assert.ok(config.ignore.includes('node_modules/**'));
  });

  it('loads ignore list from .eucrc.js when present', () => {
    const cwd = createTmpDir();
    fs.writeFileSync(
      path.join(cwd, '.eucrc.js'),
      `module.exports = { ignore: ['app/templates/freestyle.hbs'] };`
    );

    const config = getEmberKnipConfig({ cwd });

    assert.ok(config.ignore.includes('app/templates/freestyle.hbs'));
  });

  it('handles missing .eucrc.js gracefully', () => {
    const cwd = createTmpDir();
    const config = getEmberKnipConfig({ cwd });

    // Should not throw, and ignore should only have defaults
    assert.equal(config.ignore.length, 3); // dist, tmp, node_modules
  });
});

describe('getComponentEntries', () => {
  it('returns entries for existing component directories', () => {
    const cwd = createTmpDir();
    mkdirs(cwd, ['app/components', 'app/templates/components']);

    const entries = getComponentEntries({ cwd });

    assert.ok(entries.includes('app/components/**/*.{js,ts,hbs}'));
    assert.ok(entries.includes('app/templates/components/**/*.{js,ts,hbs}'));
  });

  it('skips directories that do not exist', () => {
    const cwd = createTmpDir();
    mkdirs(cwd, ['app/components']);

    const entries = getComponentEntries({ cwd });

    assert.ok(entries.includes('app/components/**/*.{js,ts,hbs}'));
    assert.ok(!entries.includes('addon/components/**/*.{js,ts,hbs}'));
    assert.ok(!entries.includes('src/ui/components/**/*.{js,ts,hbs}'));
  });

  it('includes addon component paths', () => {
    const cwd = createTmpDir();
    mkdirs(cwd, ['addon/components', 'addon/templates/components']);

    const entries = getComponentEntries({ cwd });

    assert.ok(entries.includes('addon/components/**/*.{js,ts,hbs}'));
    assert.ok(entries.includes('addon/templates/components/**/*.{js,ts,hbs}'));
  });

  it('includes Module Unification paths', () => {
    const cwd = createTmpDir();
    mkdirs(cwd, ['src/ui/components']);

    const entries = getComponentEntries({ cwd });

    assert.ok(entries.includes('src/ui/components/**/*.{js,ts,hbs}'));
  });
});
