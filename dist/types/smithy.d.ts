export interface SmithyOperation {
    name: string;
    httpMethod: string;
    uri: string;
    input?: string;
    output?: string;
    errors?: string[];
    documentation?: string;
}
export interface SmithyStructure {
    name: string;
    fields: SmithyField[];
}
export interface SmithyField {
    name: string;
    type: string;
    required: boolean;
    documentation?: string;
}
export interface SmithyService {
    name: string;
    version: string;
    operations: string[];
}
export interface ParsedSmithy {
    service: SmithyService;
    operations: SmithyOperation[];
    structures: SmithyStructure[];
}
export interface HttpEndpoint {
    method: string;
    path: string;
    operationName: string;
    inputStructure?: SmithyStructure;
    outputStructure?: SmithyStructure;
}
//# sourceMappingURL=smithy.d.ts.map