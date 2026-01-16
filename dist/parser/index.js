"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SmithyParser = void 0;
exports.parseSmithyFile = parseSmithyFile;
class SmithyParser {
    content;
    constructor(content) {
        this.content = content;
    }
    parse() {
        const service = this.parseService();
        const operations = this.parseOperations();
        const structures = this.parseStructures();
        return {
            service,
            operations,
            structures,
        };
    }
    parseService() {
        const serviceRegex = /service\s+(\w+)\s*\{([^}]+)\}/s;
        const match = this.content.match(serviceRegex);
        if (!match) {
            throw new Error('No service definition found in Smithy file');
        }
        const name = match[1];
        const serviceBody = match[2];
        // Extract version
        const versionMatch = serviceBody.match(/version:\s*"([^"]+)"/);
        const version = versionMatch ? versionMatch[1] : 'unknown';
        // Extract operations
        const operationsMatch = serviceBody.match(/operations:\s*\[([^\]]+)\]/);
        const operations = operationsMatch
            ? operationsMatch[1].split(',').map(op => op.trim()).filter(Boolean)
            : [];
        return {
            name,
            version,
            operations,
        };
    }
    parseOperations() {
        const operations = [];
        // Find operation definitions
        const operationRegex = /@http\(method:\s*"(\w+)",\s*uri:\s*"([^"]+)"\)\s*\noperation\s+(\w+)\s*\{([^}]+)\}/gs;
        let match;
        while ((match = operationRegex.exec(this.content)) !== null) {
            const httpMethod = match[1];
            const uri = match[2];
            const name = match[3];
            const body = match[4];
            // Extract input/output
            const inputMatch = body.match(/input:\s*(\w+)/);
            const outputMatch = body.match(/output:\s*(\w+)/);
            const errorsMatch = body.match(/errors:\s*\[([^\]]+)\]/);
            const errors = errorsMatch
                ? errorsMatch[1].split(',').map(err => err.trim()).filter(Boolean)
                : [];
            // Extract documentation
            const docRegex = /@documentation\("([^"]+)"\)/;
            const docMatch = body.match(docRegex);
            const documentation = docMatch ? docMatch[1] : undefined;
            operations.push({
                name,
                httpMethod,
                uri,
                input: inputMatch ? inputMatch[1] : undefined,
                output: outputMatch ? outputMatch[1] : undefined,
                errors,
                documentation,
            });
        }
        return operations;
    }
    parseStructures() {
        const structures = [];
        // Find structure definitions
        const structureRegex = /structure\s+(\w+)\s*\{([^}]+)\}/gs;
        let match;
        while ((match = structureRegex.exec(this.content)) !== null) {
            const name = match[1];
            const body = match[2];
            const fields = this.parseStructureFields(body);
            structures.push({ name, fields });
        }
        return structures;
    }
    parseStructureFields(body) {
        const fields = [];
        const lines = body.split('\n').map(line => line.trim()).filter(Boolean);
        for (const line of lines) {
            // Skip lines that are comments or metadata
            if (line.startsWith('///') || line.startsWith('@')) {
                continue;
            }
            // Match field definition: fieldName: Type
            const fieldRegex = /(\w+)\s*:\s*([^,\s]+)/;
            const match = line.match(fieldRegex);
            if (match) {
                const fieldName = match[1];
                const type = match[2];
                const required = line.includes('@required');
                fields.push({
                    name: fieldName,
                    type,
                    required,
                });
            }
        }
        return fields;
    }
}
exports.SmithyParser = SmithyParser;
function parseSmithyFile(content) {
    const parser = new SmithyParser(content);
    return parser.parse();
}
//# sourceMappingURL=index.js.map