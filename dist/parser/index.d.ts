import { ParsedSmithy } from '../types/smithy';
export declare class SmithyParser {
    private content;
    constructor(content: string);
    parse(): ParsedSmithy;
    private parseService;
    private parseOperations;
    private parseStructures;
    private parseStructureFields;
}
export declare function parseSmithyFile(content: string): ParsedSmithy;
//# sourceMappingURL=index.d.ts.map