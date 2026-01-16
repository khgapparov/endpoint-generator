# Endpoint Generator

A tool to generate mock endpoints from Smithy API definitions. Parse Smithy files, generate realistic mock data, and run a mock server with validation.

## Features

- **Smithy Parser**: Extract operations, structures, and HTTP endpoints from Smithy files
- **Mock Data Generation**: Generate realistic JSON responses using Faker.js
- **Request Validation**: Validate incoming requests against Smithy shapes
- **Mock Server**: Express.js server with dynamic route registration
- **CLI Interface**: Multiple commands for generation, validation, and serving

## Installation

```bash
npm install -g .
# or use locally
npm install
npm run build
```

## Usage

### 1. Generate Mock Data Files

```bash
endpoint-generator generate --smithy-file ./example.smithy --output-dir ./mock-data
```

This creates JSON files for each operation's output structure in the specified directory.

### 2. Start Mock Server

```bash
endpoint-generator serve --smithy-file ./example.smithy --port 3000
```

Starts a mock server on port 3000 with endpoints defined in the Smithy file.

### 3. Validate Smithy File

```bash
endpoint-generator validate ./example.smithy
```

Validates the Smithy file syntax and displays parsed information.

### 4. List Endpoints

```bash
endpoint-generator list --smithy-file ./example.smithy
```

Lists all endpoints with their HTTP methods and paths.

## Example

Given a Smithy file with operations like:

```smithy
@http(method: "GET", uri: "/api/v1/prompts/{id}")
operation GetPrompt {
    input: GetPromptInput,
    output: GetPromptOutput
}
```

The mock server will:
- Register route `GET /api/v1/prompts/:id`
- Validate path parameter `id`
- Return mock `PromptTemplate` data

Example request:
```bash
curl http://localhost:3000/api/v1/prompts/prompt_123
```

Response:
```json
{
  "prompt": {
    "id": "prompt_123",
    "name": "Code Review Template",
    "template": "Please review this {{language}} code...",
    "description": "Template for code review requests",
    "variables": ["language", "complexity"],
    "version": "1.0.0",
    "metadata": {"category": "development"},
    "createdAt": "2025-01-15T20:03:51Z",
    "updatedAt": "2025-01-15T20:03:51Z"
  },
  "operation": "GetPrompt",
  "timestamp": "2025-01-15T20:03:51Z"
}
```

## Project Structure

```
src/
├── parser/           # Smithy file parser
├── generator/        # Mock data generator using Faker.js
├── validator/        # Request validation with AJV
├── server/           # Express mock server
├── cli/              # CLI commands
└── types/            # TypeScript interfaces
```

## Supported Smithy Features

- Service definitions with operations
- Structures with fields and `@required` trait
- HTTP operation annotations (`@http`)
- Basic type mapping (String, Integer, Boolean, Timestamp, etc.)
- Lists and Maps
- Path parameters (`{param}`)

## Limitations

- Does not support all Smithy traits and features
- Nested structure generation is basic
- No support for streaming operations
- Error simulation is limited

## Development

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run in development mode
npm run dev

# Run tests
npm test
```

## License

MIT
