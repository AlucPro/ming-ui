// Build publishable tarballs without changing workspace entry points.
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const output = resolve('artifacts')
mkdirSync(output, { recursive: true })
mkdirSync('.local', { recursive: true })
const temp = mkdtempSync(resolve('.local/pack-'))
try {
  for (const name of ['ui-core', 'ui-react']) {
    const src = join('packages', name)
    const dest = join(temp, name)
    const pkg = JSON.parse(readFileSync(join(src, 'package.json'), 'utf8'))
    mkdirSync(dest)
    cpSync('LICENSE', join(dest, 'LICENSE'))
    for (const file of pkg.files) {
      if (file !== 'src' || name === 'ui-core') cpSync(join(src, file), join(dest, file), { recursive: true })
    }
    if (name === 'ui-react') {
      execFileSync('tsc', ['-p', join(src, 'tsconfig.build.json'), '--outDir', join(dest, 'dist')], { stdio: 'inherit' })
      pkg.files = pkg.files.map(file => file === 'src' ? 'dist' : file)
      pkg.exports['.'] = { types: './dist/index.d.ts', import: './dist/index.js' }
      delete pkg.devDependencies
    }
    // Keep workspace projects private. Only the compiled archives can be published.
    delete pkg.private
    pkg.license = 'MIT'
    pkg.repository = { type: 'git', url: 'git+https://github.com/AlucPro/ming-ui.git', directory: src }
    pkg.publishConfig = { access: 'public', registry: 'https://registry.npmjs.org/' }
    writeFileSync(join(dest, 'package.json'), JSON.stringify(pkg, null, 2) + '\n')
    execFileSync('npm', ['pack', '--silent', '--ignore-scripts', '--pack-destination', output], { cwd: dest, stdio: 'inherit' })
  }
} finally {
  rmSync(temp, { recursive: true, force: true })
}
