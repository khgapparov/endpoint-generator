"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockServer = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const generator_1 = require("../generator");
const validator_1 = require("../validator");
class MockServer {
    app;
    parsedSmithy;
    validator;
    constructor(parsedSmithy) {
        this.app = (0, express_1.default)();
        this.parsedSmithy = parsedSmithy;
        this.validator = new validator_1.RequestValidator();
        this.setupMiddleware();
        this.setupRoutes();
    }
    setupMiddleware() {
        this.app.use((0, helmet_1.default)());
        this.app.use((0, cors_1.default)());
        this.app.use(express_1.default.json());
        this.app.use(express_1.default.urlencoded({ extended: true }));
    }
    setupRoutes() {
        // Health check endpoint
        this.app.get('/health', (_req, res) => {
            res.json({
                status: 'healthy',
                timestamp: new Date().toISOString(),
                service: this.parsedSmithy.service.name,
                version: this.parsedSmithy.service.version,
            });
        });
        // Setup routes for each operation
        for (const operation of this.parsedSmithy.operations) {
            this.setupOperationRoute(operation);
        }
        // 404 handler
        this.app.use((_req, res) => {
            res.status(404).json({
                error: 'Not Found',
                message: `Endpoint ${_req.method} ${_req.path} not found`,
            });
        });
        // Error handler
        this.app.use((err, _req, res, _next) => {
            console.error('Server error:', err);
            res.status(500).json({
                error: 'Internal Server Error',
                message: err.message,
            });
        });
    }
    setupOperationRoute(operation) {
        const { httpMethod, uri, name, input, output } = operation;
        // Convert Smithy URI to Express route path
        const expressPath = this.convertSmithyUriToExpressPath(uri);
        // Get input/output structures
        const inputStructure = input
            ? this.parsedSmithy.structures.find(s => s.name === input)
            : undefined;
        const outputStructure = output
            ? this.parsedSmithy.structures.find(s => s.name === output)
            : undefined;
        // Route handler
        const handler = async (req, res) => {
            try {
                // Validate request if input structure exists
                if (inputStructure) {
                    const validation = this.validator.validateRequest(req.body, inputStructure);
                    if (!validation.valid) {
                        res.status(400).json({
                            error: 'ValidationError',
                            message: 'Invalid request body',
                            details: validation.errors,
                        });
                        return;
                    }
                }
                // Validate path parameters
                const pathParams = req.params;
                if (inputStructure && Object.keys(pathParams).length > 0) {
                    const pathValidation = this.validator.validatePathParams(pathParams, inputStructure);
                    if (!pathValidation.valid) {
                        res.status(400).json({
                            error: 'ValidationError',
                            message: 'Invalid path parameters',
                            details: pathValidation.errors,
                        });
                        return;
                    }
                }
                // Generate mock response
                let responseData;
                if (outputStructure) {
                    responseData = generator_1.MockDataGenerator.generateMockResponse(outputStructure.name, this.parsedSmithy.structures);
                }
                else {
                    responseData = { success: true, message: 'Operation executed successfully' };
                }
                // Add operation-specific wrapping
                const wrappedResponse = {
                    ...responseData,
                    operation: name,
                    timestamp: new Date().toISOString(),
                };
                // Simulate processing delay
                await this.simulateDelay();
                res.json(wrappedResponse);
            }
            catch (error) {
                console.error(`Error handling ${name}:`, error);
                res.status(500).json({
                    error: 'InternalServerError',
                    message: error instanceof Error ? error.message : 'Unknown error',
                });
            }
        };
        // Register route based on HTTP method
        switch (httpMethod.toUpperCase()) {
            case 'GET':
                this.app.get(expressPath, handler);
                break;
            case 'POST':
                this.app.post(expressPath, handler);
                break;
            case 'PUT':
                this.app.put(expressPath, handler);
                break;
            case 'DELETE':
                this.app.delete(expressPath, handler);
                break;
            case 'PATCH':
                this.app.patch(expressPath, handler);
                break;
            default:
                console.warn(`Unsupported HTTP method ${httpMethod} for operation ${name}`);
        }
        console.log(`Registered route: ${httpMethod} ${expressPath} -> ${name}`);
    }
    convertSmithyUriToExpressPath(uri) {
        // Convert Smithy path parameters {param} to Express :param
        return uri.replace(/{(\w+)}/g, ':$1');
    }
    async simulateDelay() {
        // Random delay between 50-500ms to simulate real API
        const delay = Math.floor(Math.random() * 450) + 50;
        await new Promise(resolve => setTimeout(resolve, delay));
    }
    start(port = 3000) {
        this.app.listen(port, () => {
            console.log(`Mock server running on http://localhost:${port}`);
            console.log(`Service: ${this.parsedSmithy.service.name} v${this.parsedSmithy.service.version}`);
            console.log(`Endpoints registered: ${this.parsedSmithy.operations.length}`);
            console.log('Available endpoints:');
            this.parsedSmithy.operations.forEach(op => {
                console.log(`  ${op.httpMethod} ${op.uri} -> ${op.name}`);
            });
            console.log(`Health check: GET http://localhost:${port}/health`);
        });
    }
    getApp() {
        return this.app;
    }
}
exports.MockServer = MockServer;
//# sourceMappingURL=index.js.map