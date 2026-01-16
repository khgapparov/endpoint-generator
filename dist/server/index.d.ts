import { Express } from 'express';
import { ParsedSmithy } from '../types/smithy';
export declare class MockServer {
    private app;
    private parsedSmithy;
    private validator;
    constructor(parsedSmithy: ParsedSmithy);
    private setupMiddleware;
    private setupRoutes;
    private setupOperationRoute;
    private convertSmithyUriToExpressPath;
    private simulateDelay;
    start(port?: number): void;
    getApp(): Express;
}
//# sourceMappingURL=index.d.ts.map