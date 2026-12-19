const fs = require('fs');
const path = require('path');

function resolveAppBuilderLibRoot() {
  const electronBuilderPkg = require.resolve('electron-builder/package.json');
  const appBuilderLibPkg = require.resolve('app-builder-lib/package.json', {
    paths: [path.dirname(electronBuilderPkg)],
  });
  return path.dirname(appBuilderLibPkg);
}

function patchFile(filePath, from, to, label) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`[enable-nsis-details] missing ${label}: ${filePath}`);
  }

  const original = fs.readFileSync(filePath, 'utf8');
  if (!original.includes(from)) {
    if (original.includes(to)) {
      console.log(`[enable-nsis-details] already patched: ${label}`);
      return;
    }
    throw new Error(
      `[enable-nsis-details] pattern not found in ${label}: ${from}`
    );
  }

  fs.writeFileSync(filePath, original.replace(from, to), 'utf8');
  console.log(`[enable-nsis-details] patched: ${label}`);
}

/**
 * electron-builder hides the InstFiles log by default:
 * - common.nsh: ShowInstDetails nevershow
 * - installSection.nsh: SetDetailsPrint none
 * Under pnpm, app-builder-lib is not at node_modules/app-builder-lib — resolve via electron-builder.
 */
exports.default = async function enableNsisDetails() {
  const root = resolveAppBuilderLibRoot();
  const templates = path.join(root, 'templates', 'nsis');

  patchFile(
    path.join(templates, 'installSection.nsh'),
    'SetDetailsPrint none',
    'SetDetailsPrint both',
    'installSection.nsh'
  );

  patchFile(
    path.join(templates, 'common.nsh'),
    'ShowInstDetails nevershow',
    'ShowInstDetails show',
    'common.nsh'
  );

  patchFile(
    path.join(templates, 'common.nsh'),
    'ShowUninstDetails nevershow',
    'ShowUninstDetails show',
    'common.nsh (uninstall)'
  );
};
