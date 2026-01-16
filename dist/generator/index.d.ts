import { SmithyStructure, SmithyField } from '../types/smithy';
export declare class MockDataGenerator {
    private static typeMappings;
    static generateForStructure(structure: SmithyStructure): Record<string, any>;
    static generateForField(field: SmithyField): any;
    static generateMockResponse(outputStructureName: string, structures: SmithyStructure[]): Record<string, any>;
    static generateMockOperationResponse(operationName: string, outputStructureName: string, structures: SmithyStructure[]): Record<string, any>;
}
//# sourceMappingURL=index.d.ts.map