// Works around the Windows 260-character path limit in the Android C++ build.
//
// The app's autolinked codegen build nests absolute source paths under
// android/app/.cxx, producing object paths of 300+ characters that Ninja cannot
// create on Windows without system-wide long-path support. CMake shortens long
// object paths with a hash once they exceed CMAKE_OBJECT_PATH_MAX, but the
// Android toolchain never sets that limit. Setting it keeps every object path
// below MAX_PATH. It is harmless on macOS/Linux.
const { withAppBuildGradle } = require('expo/config-plugins');

const OBJECT_PATH_MAX = 240;
const MARKER = 'CMAKE_OBJECT_PATH_MAX';

function withCMakeObjectPathMax(config) {
  return withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== 'groovy') {
      throw new Error('with-cmake-object-path-max: expected a Groovy app/build.gradle');
    }
    const { contents } = cfg.modResults;
    if (contents.includes(MARKER)) return cfg;

    const pattern = /defaultConfig\s*\{/;
    if (!pattern.test(contents)) {
      throw new Error('with-cmake-object-path-max: defaultConfig block not found in app/build.gradle');
    }
    cfg.modResults.contents = contents.replace(
      pattern,
      [
        'defaultConfig {',
        '        externalNativeBuild {',
        '            cmake {',
        '                // Keeps C++ object paths under the Windows path limit (see plugins/).',
        `                arguments "-D${MARKER}=${OBJECT_PATH_MAX}"`,
        '            }',
        '        }',
      ].join('\n'),
    );
    return cfg;
  });
}

module.exports = withCMakeObjectPathMax;
