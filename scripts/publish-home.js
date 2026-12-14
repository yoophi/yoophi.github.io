// VuePress generates a home page from README.md and Workbox precaches it.
// Publish the same redirect when rebuilding the blog or updating an existing build.
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

const root = path.resolve(__dirname, '..')
const output = process.argv[2] || path.join(root, '.vuepress', 'dist')
const html = fs.readFileSync(path.join(root, 'index.html'))
const workerPath = path.join(output, 'service-worker.js')
const worker = fs.readFileSync(workerPath, 'utf8')
const entry = /("url"\s*:\s*"index\.html"\s*,\s*"revision"\s*:\s*")[0-9a-f]+"/
if (!entry.test(worker)) throw new Error('Missing Workbox home page revision')

// Match the content hash used by the existing Workbox manifest.
const revision = crypto.createHash('md5').update(html).digest('hex')
const updated = worker.replace(entry, (_, prefix) => prefix + revision + '"')
const activate = 'self.skipWaiting();\n'
fs.writeFileSync(path.join(output, 'index.html'), html)
fs.writeFileSync(workerPath, updated.startsWith(activate) ? updated : activate + updated)
