// Builds the renderer into renderer/dist/:
//   root.js + root.css + fonts/   esbuild: React/JSX bundle and the bundled @fontsource fonts
//   styles.css                    Tailwind CLI: design tokens + utility classes
// Run by the forge generateAssets hook before `npm start` / `npm run package`,
// or directly: `node scripts/build-renderer.js [--watch] [--production]`.
const fs = require('fs')
const path = require('path')
const { spawn } = require('child_process')

const root = path.join(__dirname, '..')
const outdir = path.join(root, 'renderer', 'dist')

async function buildScripts({ watch, production }) {
  const esbuild = require('esbuild')
  const options = {
    entryPoints: [path.join(root, 'renderer', 'root.jsx')],
    outfile: path.join(outdir, 'root.js'),
    bundle: true,
    format: 'esm',
    jsx: 'automatic',
    target: 'chrome140',
    loader: { '.woff': 'file', '.woff2': 'file' },
    assetNames: 'fonts/[name]-[hash]',
    minify: production,
    sourcemap: !production,
    define: { 'process.env.NODE_ENV': JSON.stringify(production ? 'production' : 'development') },
    logLevel: 'info'
  }
  if (!watch) return esbuild.build(options)
  const ctx = await esbuild.context(options)
  await ctx.watch()
  return ctx
}

function buildStyles({ watch, production }) {
  const cliDir = path.dirname(require.resolve('@tailwindcss/cli/package.json'))
  const cli = path.join(cliDir, require('@tailwindcss/cli/package.json').bin.tailwindcss)
  const args = [
    cli,
    '--input',
    path.join(root, 'renderer', 'styles.css'),
    '--output',
    path.join(outdir, 'styles.css')
  ]
  if (production) args.push('--minify')
  if (watch) args.push('--watch=always')

  const child = spawn(process.execPath, args, { cwd: root, stdio: 'inherit' })
  return new Promise((resolve, reject) => {
    if (watch) return resolve(child)
    child.on('error', reject)
    child.on('exit', (code) => {
      if (code === 0) resolve()
      else reject(new Error('tailwindcss exited with code ' + code))
    })
  })
}

async function build({ watch = false, production = false } = {}) {
  // Start clean so a dev build's source map never ends up in a package.
  fs.rmSync(outdir, { recursive: true, force: true })
  await Promise.all([buildScripts({ watch, production }), buildStyles({ watch, production })])
}

module.exports = build

if (require.main === module) {
  const watch = process.argv.includes('--watch')
  const production = process.argv.includes('--production')
  build({ watch, production }).catch((err) => {
    console.error(err.message)
    process.exit(1)
  })
}
