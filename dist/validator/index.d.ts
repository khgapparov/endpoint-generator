import { SmithyStructure } from '../types/smithy';
export declare class RequestValidator {
    private ajv;
    constructor();
    convertStructureToSchema(structure: SmithyStructure): any;
    private convertFieldToSchema;
    private convertTypeToSchema;
    validateRequest(data: any, structure: SmithyStructure): {
        valid: boolean;
        errors?: string[];
    };
    validatePathParams(params: Record<string, string>, structure: SmithyStructure): {
        valid: boolean;
        errors?: string[];
    };
}
//# sourceMappingURL=index.d.ts.map