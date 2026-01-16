#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const parser_1 = require("../parser");
const generator_1 = require("../generator");
const server_1 = require("../server");
const program = new commander_1.Command();
program
    .name('endpoint-generator')
    .description('Generate mock endpoints from Smithy definitions')
    .version('1.0.0');
program
    .command('generate')
    .description('Generate mock data JSON files from Smithy definitions')
    .requiredOption('-f, --smithy-file <path>', 'Path to Smithy file')
    .option('-o, --output-dir <path>', 'Output directory for mock data', './mock-data')
    .action(async (options) => {
    try {
        console.log(`Reading Smithy file: ${options.smithyFile}`);
        const content = fs_1.default.readFileSync(options.smithyFile, 'utf-8');
        const parsed = (0, parser_1.parseSmithyFile)(content);
        // Create output directory
        if (!fs_1.default.existsSync(options.outputDir)) {
            fs_1.default.mkdirSync(options.outputDir, { recursive: true });
        }
        // Generate mock data for each operation
        for (const operation of parsed.operations) {
            if (operation.output) {
                const mockData = generator_1.MockDataGenerator.generateMockResponse(operation.output, parsed.structures);
                const outputFile = path_1.default.join(options.outputDir, `${operation.name}.json`);
                fs_1.default.writeFileSync(outputFile, JSON.stringify(mockData, null, 2));
                console.log(`Generated: ${outputFile}`);
            }
        }
        // Generate index file
        const index = {
            service: parsed.service,
            operations: parsed.operations.map(op => ({
                name: op.name,
                httpMethod: op.httpMethod,
                uri: op.uri,
                mockFile: op.output ? `${op.name}.json` : null,
            })),
            generatedAt: new Date().toISOString(),
        };
        fs_1.default.writeFileSync(path_1.default.join(options.outputDir, 'index.json'), JSON.stringify(index, null, 2));
        console.log(`\nGenerated ${parsed.operations.length} mock data files in ${options.outputDir}`);
        console.log(`Service: ${parsed.service.name} v${parsed.service.version}`);
    }
    catch (error) {
        console.error('Error generating mock data:', error);
        process.exit(1);
    }
});
program
    .command('serve')
    .description('Start mock server from Smithy definitions')
    .requiredOption('-f, --smithy-file <path>', 'Path to Smithy file')
    .option('-p, --port <number>', 'Port to run server on', '3000')
    .option('-d, --delay <ms>', 'Simulated delay range (min-max)', '50-500')
    .action(async (options) => {
    try {
        console.log(`Starting mock server from: ${options.smithyFile}`);
        const content = fs_1.default.readFileSync(options.smithyFile, 'utf-8');
        const parsed = (0, parser_1.parseSmithyFile)(content);
        const server = new server_1.MockServer(parsed);
        server.start(parseInt(options.port, 10));
    }
    catch (error) {
        console.error('Error starting mock server:', error);
        process.exit(1);
    }
});
program
    .command('validate')
    .description('Validate Smithy file syntax')
    .argument('<smithy-file>', 'Path to Smithy file')
    .action((smithyFile) => {
    try {
        console.log(`Validating Smithy file: ${smithyFile}`);
        const content = fs_1.default.readFileSync(smithyFile, 'utf-8');
        const parsed = (0, parser_1.parseSmithyFile)(content);
        console.log('✅ Smithy file is valid!');
        console.log(`Service: ${parsed.service.name} v${parsed.service.version}`);
        console.log(`Operations: ${parsed.operations.length}`);
        console.log(`Structures: ${parsed.structures.length}`);
        console.log('\nOperations:');
        parsed.operations.forEach(op => {
            console.log(`  ${op.httpMethod} ${op.uri} -> ${op.name}`);
        });
    }
    catch (error) {
        console.error('❌ Smithy file validation failed:', error);
        process.exit(1);
    }
});
program
    .command('list')
    .description('List endpoints from Smithy file')
    .requiredOption('-f, --smithy-file <path>', 'Path to Smithy file')
    .action((options) => {
    try {
        const content = fs_1.default.readFileSync(options.smithyFile, 'utf-8');
        const parsed = (0, parser_1.parseSmithyFile)(content);
        console.log(`Service: ${parsed.service.name} v${parsed.service.version}`);
        console.log(`Total endpoints: ${parsed.operations.length}\n`);
        console.log('Endpoints:');
        parsed.operations.forEach((op, index) => {
            console.log(`${index + 1}. ${op.httpMethod} ${op.uri}`);
            console.log(`   Name: ${op.name}`);
            if (op.input)
                console.log(`   Input: ${op.input}`);
            if (op.output)
                console.log(`   Output: ${op.output}`);
            if (op.documentation)
                console.log(`   Docs: ${op.documentation}`);
            console.log();
        });
    }
    catch (error) {
        console.error('Error listing endpoints:', error);
        process.exit(1);
    }
});
program.parse();
//# sourceMappingURL=index.js.map