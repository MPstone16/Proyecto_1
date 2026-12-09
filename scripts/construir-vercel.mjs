// Arma el despliegue precompilado de Vercel (Build Output API v3) en .vercel/output:
//   static/          → el frontend compilado por Vite (dist/)
//   functions/servidor.func/ → el servidor Express empaquetado en un solo archivo
//   config.json      → rutas: /api, /tareas y /estado-llamada van al servidor; el resto, a la SPA.
// Uso: npm run build:vercel  (después: vercel deploy --prebuilt --prod)
import { build } from 'esbuild'
import { cpSync, mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs'

const SALIDA = '.vercel/output'
if (!existsSync('dist/index.html')) throw new Error('Falta dist/: ejecute primero "npm run build".')
rmSync(SALIDA, { recursive: true, force: true })

cpSync('dist', `${SALIDA}/static`, { recursive: true })

const funcion = `${SALIDA}/functions/servidor.func`
mkdirSync(funcion, { recursive: true })
await build({
  entryPoints: ['server/src/vercel.ts'],
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'cjs',
  outfile: `${funcion}/index.js`,
  nodePaths: ['server/node_modules'],
  logLevel: 'warning',
})
// El paquete es CommonJS aunque el proyecto use "type": "module".
writeFileSync(`${funcion}/package.json`, JSON.stringify({ type: 'commonjs' }))
writeFileSync(`${funcion}/.vc-config.json`, JSON.stringify({
  runtime: 'nodejs22.x',
  handler: 'index.js',
  launcherType: 'Nodejs',
  shouldAddHelpers: true,
  maxDuration: 30,
}, null, 2))

writeFileSync(`${SALIDA}/config.json`, JSON.stringify({
  version: 3,
  routes: [
    { handle: 'filesystem' },
    { src: '^/(api|tareas)(/.*)?$', dest: '/servidor' },
    { src: '^/estado-llamada$', dest: '/servidor' },
    { src: '^/(.*)$', dest: '/index.html' },
  ],
}, null, 2))

console.log('Despliegue precompilado listo en', SALIDA)
