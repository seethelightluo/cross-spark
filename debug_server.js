import http from 'http'

const server = http.createServer((req, res) => {
  // Handle CORS preflight
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    res.writeHead(200)
    res.end()
    return
  }

  if (req.method === 'POST' && req.url === '/error') {
    let body = ''
    req.on('data', chunk => {
      body += chunk.toString()
    })
    req.on('end', () => {
      try {
        const error = JSON.parse(body)
        console.log('\n\x1b[41m\x1b[37m==================== BROWSER ERROR CAPTURED ====================\x1b[0m')
        console.log(`\x1b[31m[${error.title}]\x1b[0m \x1b[1m${error.content}\x1b[0m`)
        console.log(`\x1b[90m${error.stack}\x1b[0m`)
        console.log('\x1b[41m\x1b[37m================================================================\x1b[0m\n')
      } catch (err) {
        console.log('Failed to parse error report:', body)
      }
      res.writeHead(200, { 'Content-Type': 'text/plain' })
      res.end('ok')
    })
  } else {
    res.writeHead(404)
    res.end()
  }
})

const PORT = 3005
server.listen(PORT, () => {
  console.log(`Debug HTTP Server is running on http://localhost:${PORT}`)
  console.log(`Waiting for frontend error reports...`)
})
