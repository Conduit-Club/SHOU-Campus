import fs from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

// Read licences from exactly the versions installed by the locked pnpm tree.
const resolve = createRequire(import.meta.url)
const dom = createRequire(resolve.resolve('react-dom'))
async function notice(packageName) {
  const req = packageName === 'scheduler' ? dom : resolve
  let root = dirname(req.resolve(packageName))
  while (true) {
    const pkg = await fs
      .readFile(join(root, 'package.json'), 'utf8')
      .then(JSON.parse)
      .catch(() => null)
    if (pkg?.name === packageName) {
      const file = (await fs.readdir(root)).find((f) => /^licen[sc]e(\.txt|\.md)?$/i.test(f))
      if (!file) throw Error('Missing license for ' + packageName)
      const license = await fs.readFile(join(root, file), 'utf8')
      return [pkg.name + ' ' + pkg.version, 'https://www.npmjs.com/package/' + pkg.name, '', license.trim()].join(
        '\n'
      )
    }
    if (root === dirname(root)) throw Error('Missing package ' + packageName)
    root = dirname(root)
  }
}
const texts = await Promise.all(
  ['react', 'react-dom', 'scheduler', 'three', 'lucide-react', 'meshoptimizer'].map(notice)
)
const intro = [
  'SHOU Campus · 第三方许可',
  '',
  '© OpenStreetMap contributors. ODbL 1.0 · https://www.openstreetmap.org/copyright',
  'Map data · https://github.com/Conduit-Club/SHOU-Campus/tree/main/tools/bake/assets',
  'Sky imagery · CC0 · https://polyhaven.com/a/kloofendal_38d_partly_cloudy_puresky',
  'Sky imagery · CC0 · https://polyhaven.com/a/kloppenheim_01_puresky',
  'Full credits · https://github.com/Conduit-Club/SHOU-Campus/blob/main/docs/SOURCES.md',
].join('\n')
await fs.writeFile(
  'public/THIRD_PARTY_NOTICES.txt',
  [intro, ...texts].join('\n\n' + '-'.repeat(72) + '\n\n') + '\n'
)
console.log('Notices for', texts.length, 'runtime packages')
