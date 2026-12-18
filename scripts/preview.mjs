// Convert the single-entry Phase 3 build into an offline control check.
import { readFileSync, writeFileSync } from 'node:fs'

const read = path => readFileSync('dist' + path, 'utf8')
const data = (path, type) => 'data:' + type + ';base64,' + readFileSync('dist' + path).toString('base64')
const html = read('/controls.html')
  .replace(/<script [^>]*src="(\/assets\/[^"]+\.js)"><\/script>/, (_, file) =>
    '<script type="module">' + read(file).replaceAll('</script', '<\\/script') + '</script>')
  .replace(/<link rel="stylesheet" [^>]*href="(\/assets\/[^"]+\.css)">/g, (_, file) =>
    '<style>' + read(file).replace(/url\((\/assets\/[^)]+\.(woff2?))\)/g,
      (_, path, format) => 'url(' + data(path, 'font/' + format) + ')') + '</style>')
  .replaceAll('/face.svg', data('/face.svg', 'image/svg+xml'))
  .replaceAll('/mascot.svg', data('/mascot.svg', 'image/svg+xml'))
if (/\/assets\//.test(html)) throw new Error('Unexpected external asset in the preview')
const notices = ['inter', 'space-grotesk'].map(family =>
  readFileSync('node_modules/@fontsource/' + family + '/LICENSE', 'utf8'))
writeFileSync('dist/AppSnake-Controls.html', html + '\n<!--\n' + notices.join('\n') + '\n-->\n')
