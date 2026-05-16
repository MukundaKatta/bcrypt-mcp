# bcrypt-mcp

[![npm](https://img.shields.io/npm/v/@mukundakatta/bcrypt-mcp.svg)](https://www.npmjs.com/package/@mukundakatta/bcrypt-mcp)
[![mcp](https://img.shields.io/badge/protocol-MCP-blue.svg)](https://modelcontextprotocol.io)

MCP server: hash and verify passwords with bcrypt. Backed by `bcryptjs` so
there's no native build step.

## Tools

### `hash`

```json
{ "password": "correct horse battery staple", "cost": 10 }
```

→ `{ "hash": "$2a$10$..." }`

`cost` is the bcrypt work factor: 4-15, default 10. Each +1 doubles the
compute cost.

### `verify`

```json
{ "password": "correct horse battery staple", "hash": "$2a$10$..." }
```

→ `{ "match": true }`

## Configure

```json
{ "mcpServers": { "bcrypt": { "command": "npx", "args": ["-y", "@mukundakatta/bcrypt-mcp"] } } }
```

## License

MIT.
