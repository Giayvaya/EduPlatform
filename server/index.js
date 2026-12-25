import { createServer } from 'node:http'
import { startApp } from './config.js'

const port = Number(process.env.PORT ?? 5210)
const handle = await startApp()

// Only this computer can reach the local server.
const server = createServer(handle).listen(port, '127.0.0.1', () => {
  console.log(`API ready on http://127.0.0.1:${port}/api`)
})
// Long uploads and AI drafts take longer than Node's default limit.
server.requestTimeout = 0
