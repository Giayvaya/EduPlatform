// Vercel Function. It answers "not open" until ACCOUNTS_OPEN=1 is set, even when a database
// is connected, so publishing the site does not switch accounts on by accident.
let app

export default async function handler(req, res) {
  if (process.env.ACCOUNTS_OPEN !== '1' || !process.env.DATABASE_URL || !process.env.APP_SECRET) {
    res.writeHead(503, { 'Content-Type': 'application/json' })
    return res.end(JSON.stringify({ error: { code: 'not_open' } }))
  }
  app ??= import('../server/config.js').then(({ startApp }) => startApp())
  try {
    return (await app)(req, res)
  } catch (error) {
    app = undefined
    console.error(error)
    res.writeHead(500, { 'Content-Type': 'application/json' })
    return res.end(JSON.stringify({ error: { code: 'server_error' } }))
  }
}
