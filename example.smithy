$version: "2.0"

namespace com.ai.agent

/// AI Agent Service for business process automation
/// Provides AI capabilities including code generation, data transformation,
/// MCP integration, and customizable prompts/formatters.
service AIAgentService {
    version: "2025-01-14",
    resources: [Prompt, Formatter, MCPServer, Transformation],
    operations: [
        // Core AI Operations
        ProcessRequest,
        GenerateCode,
        ExecuteCode,
        TransformData,
        
        // Customization Operations
        CreatePrompt,
        GetPrompt,
        UpdatePrompt,
        DeletePrompt,
        ListPrompts,
        
        CreateFormatter,
        GetFormatter,
        UpdateFormatter,
        DeleteFormatter,
        ListFormatters,
        
        // MCP Operations
        RegisterMCPServer,
        GetMCPServer,
        UpdateMCPServer,
        DeleteMCPServer,
        ListMCPServers,
        ExecuteMCPTool,
        GetMCPResource,
        
        // System Operations
        HealthCheck,
        GetServiceInfo
    ]
}

// === Core Structures ===

/// Request for AI processing
structure ProcessRequestInput {
    @required
    prompt: String,
    
    @required
    context: Context,
    
    formatterId: String,
    
    transformationAdjustments: TransformationAdjustments,
    
    mcpToolIds: StringList,
    
    @required
    aiProvider: AIProvider
}

/// Context for AI processing
structure Context {
    data: Document,
    metadata: Document,
    userId: String,
    workflowId: String,
    sessionId: String
}

/// AI Provider configuration
structure AIProvider {
    @required
    provider: AIProviderType,
    
    model: String,
    
    parameters: AIParameters
}

enum AIProviderType {
    OPENAI,
    ANTHROPIC,
    BEDROCK,
    AZURE_OPENAI,
    CUSTOM
}

structure AIParameters {
    temperature: Double,
    maxTokens: Integer,
    topP: Double,
    frequencyPenalty: Double,
    presencePenalty: Double
}

structure ProcessRequestOutput {
    @required
    result: Document,
    
    @required
    success: Boolean,
    
    error: ErrorDetail,
    
    usage: UsageMetrics,
    
    processingTime: Long
}

// === Code Generation & Execution ===

structure GenerateCodeInput {
    @required
    description: String,
    
    @required
    language: ProgrammingLanguage,
    
    context: Context,
    
    aiProvider: AIProvider
}

enum ProgrammingLanguage {
    JAVASCRIPT,
    TYPESCRIPT,
    PYTHON,
    JAVA,
    GO,
    RUST,
    SQL,
    BASH
}

structure GenerateCodeOutput {
    @required
    code: String,
    
    explanation: String,
    
    tests: String,
    
    usage: UsageMetrics
}

structure ExecuteCodeInput {
    @required
    code: String,
    
    @required
    language: ProgrammingLanguage,
    
    inputData: Document,
    
    timeoutSeconds: Integer = 30,
    
    environmentVariables: StringMap
}

structure ExecuteCodeOutput {
    @required
    output: String,
    
    error: String,
    
    executionTime: Long,
    
    exitCode: Integer
}

// === Data Transformation ===

structure TransformDataInput {
    @required
    data: Document,
    
    @required
    transformationType: TransformationType,
    
    parameters: Document,
    
    adjustmentRules: AdjustmentRuleList
}

enum TransformationType {
    JSON_TO_CSV,
    CSV_TO_JSON,
    XML_TO_JSON,
    JSON_TO_XML,
    DATA_VALIDATION,
    DATA_ENRICHMENT,
    DATA_FILTERING,
    DATA_AGGREGATION,
    CUSTOM
}

structure TransformDataOutput {
    @required
    transformedData: Document,
    
    metrics: TransformationMetrics
}

// === Customization Resources ===

@resource("prompts")
resource Prompt {
    identifiers: { id: String },
    create: CreatePrompt,
    read: GetPrompt,
    update: UpdatePrompt,
    delete: DeletePrompt,
    list: ListPrompts
}

structure PromptTemplate {
    @required
    id: String,
    
    @required
    name: String,
    
    @required
    template: String,
    
    description: String,
    
    variables: StringList,
    
    version: String,
    
    metadata: Document,
    
    @required
    createdAt: Timestamp,
    
    updatedAt: Timestamp
}

structure CreatePromptInput {
    @required
    name: String,
    
    @required
    template: String,
    
    description: String,
    
    variables: StringList,
    
    metadata: Document
}

structure CreatePromptOutput {
    @required
    prompt: PromptTemplate
}

structure GetPromptInput {
    @required
    id: String
}

structure GetPromptOutput {
    @required
    prompt: PromptTemplate
}

structure UpdatePromptInput {
    @required
    id: String,
    
    name: String,
    
    template: String,
    
    description: String,
    
    variables: StringList,
    
    metadata: Document
}

structure UpdatePromptOutput {
    @required
    prompt: PromptTemplate
}

structure DeletePromptInput {
    @required
    id: String
}

structure DeletePromptOutput {
    @required
    success: Boolean
}

structure ListPromptsInput {
    limit: Integer = 100,
    nextToken: String
}

structure ListPromptsOutput {
    @required
    prompts: PromptTemplateList,
    
    nextToken: String
}

// === Formatter Resources ===

@resource("formatters")
resource Formatter {
    identifiers: { id: String },
    create: CreateFormatter,
    read: GetFormatter,
    update: UpdateFormatter,
    delete: DeleteFormatter,
    list: ListFormatters
}

structure FormatterDefinition {
    @required
    id: String,
    
    @required
    name: String,
    
    @required
    type: FormatterType,
    
    @required
    configuration: Document,
    
    description: String,
    
    @required
    createdAt: Timestamp,
    
    updatedAt: Timestamp
}

enum FormatterType {
    JSON,
    XML,
    CSV,
    YAML,
    MARKDOWN,
    HTML,
    CUSTOM
}

// === MCP Resources ===

@resource("mcp-servers")
resource MCPServer {
    identifiers: { id: String },
    create: RegisterMCPServer,
    read: GetMCPServer,
    update: UpdateMCPServer,
    delete: DeleteMCPServer,
    list: ListMCPServers
}

structure MCPServerConfig {
    @required
    id: String,
    
    @required
    name: String,
    
    @required
    url: String,
    
    @required
    type: MCPServerType,
    
    authentication: MCPServerAuth,
    
    capabilities: Document,
    
    @required
    status: MCPServerStatus,
    
    @required
    createdAt: Timestamp,
    
    updatedAt: Timestamp
}

enum MCPServerType {
    HTTP,
    STDIO,
    SSE
}

enum MCPServerStatus {
    CONNECTED,
    DISCONNECTED,
    ERROR
}

structure MCPServerAuth {
    type: AuthType,
    token: String,
    username: String,
    password: String
}

enum AuthType {
    NONE,
    BEARER,
    BASIC,
    API_KEY
}

// === Transformation Resources ===

@resource("transformations")
resource Transformation {
    identifiers: { id: String },
    // Operations would be similar to Prompt/Formatter
}

// === Common Types ===

structure ErrorDetail {
    @required
    code: String,
    
    @required
    message: String,
    
    details: Document
}

structure UsageMetrics {
    promptTokens: Integer,
    completionTokens: Integer,
    totalTokens: Integer,
    cost: Double
}

structure TransformationMetrics {
    inputRecords: Integer,
    outputRecords: Integer,
    processingTime: Long,
    errors: Integer
}

list StringList {
    member: String
}

list PromptTemplateList {
    member: PromptTemplate
}

list AdjustmentRuleList {
    member: AdjustmentRule
}

map StringMap {
    key: String,
    value: String
}

structure AdjustmentRule {
    condition: String,
    action: String,
    parameters: Document
}

structure TransformationAdjustments {
    rules: AdjustmentRuleList,
    parameters: Document
}

// === Operation Definitions ===

@http(method: "POST", uri: "/api/v1/process")
@documentation("Process a request using AI capabilities")
operation ProcessRequest {
    input: ProcessRequestInput,
    output: ProcessRequestOutput,
    errors: [ServiceError, ValidationError, AIProviderError]
}

@http(method: "POST", uri: "/api/v1/code/generate")
operation GenerateCode {
    input: GenerateCodeInput,
    output: GenerateCodeOutput,
    errors: [ServiceError, ValidationError]
}

@http(method: "POST", uri: "/api/v1/code/execute")
operation ExecuteCode {
    input: ExecuteCodeInput,
    output: ExecuteCodeOutput,
    errors: [ServiceError, ValidationError, ExecutionError]
}

@http(method: "POST", uri: "/api/v1/transform")
operation TransformData {
    input: TransformDataInput,
    output: TransformDataOutput,
    errors: [ServiceError, ValidationError]
}

@http(method: "POST", uri: "/api/v1/prompts")
operation CreatePrompt {
    input: CreatePromptInput,
    output: CreatePromptOutput,
    errors: [ServiceError, ValidationError]
}

@http(method: "GET", uri: "/api/v1/prompts/{id}")
operation GetPrompt {
    input: GetPromptInput,
    output: GetPromptOutput,
    errors: [ServiceError, ResourceNotFoundError]
}

@http(method: "PUT", uri: "/api/v1/prompts/{id}")
operation UpdatePrompt {
    input: UpdatePromptInput,
    output: UpdatePromptOutput,
    errors: [ServiceError, ValidationError, ResourceNotFoundError]
}

@http(method: "DELETE", uri: "/api/v1/prompts/{id}")
operation DeletePrompt {
    input: DeletePromptInput,
    output: DeletePromptOutput,
    errors: [ServiceError, ResourceNotFoundError]
}

@http(method: "GET", uri: "/api/v1/prompts")
operation ListPrompts {
    input: ListPromptsInput,
    output: ListPromptsOutput,
    errors: [ServiceError]
}

// Similar operation definitions for Formatter, MCPServer, etc.

@http(method: "GET", uri: "/health")
operation HealthCheck {
    output: HealthCheckOutput
}

structure HealthCheckOutput {
    @required
    status: String,
    
    @required
    timestamp: Timestamp,
    
    version: String,
    
    uptime: Long,
    
    dependencies: DependencyStatusList
}

list DependencyStatusList {
    member: DependencyStatus
}

structure DependencyStatus {
    @required
    name: String,
    
    @required
    status: String,
    
    latency: Long
}

@http(method: "GET", uri: "/info")
operation GetServiceInfo {
    output: ServiceInfoOutput
}

structure ServiceInfoOutput {
    @required
    name: String,
    
    @required
    version: String,
    
    @required
    description: String,
    
    capabilities: StringList,
    
    supportedAIProviders: StringList,
    
    supportedLanguages: StringList
}

// === Error Definitions ===

@error("client")
@httpError(400)
structure ValidationError {
    @required
    message: String,
    
    fieldErrors: FieldErrorList
}

list FieldErrorList {
    member: FieldError
}

structure FieldError {
    @required
    field: String,
    
    @required
    message: String
}

@error("client")
@httpError(404)
structure ResourceNotFoundError {
    @required
    message: String,
    
    resourceType: String,
    
    resourceId: String
}

@error("server")
@httpError(500)
structure ServiceError {
    @required
    message: String,
    
    errorCode: String,
    
    requestId: String
}

@error("client")
@httpError(429)
structure RateLimitError {
    @required
    message: String,
    
    retryAfter: Integer
}

@error("client")
@httpError(502)
structure AIProviderError {
    @required
    message: String,
    
    provider: String,
    
    providerError: Document
}

@error("client")
@httpError(400)
structure ExecutionError {
    @required
    message: String,
    
    stderr: String,
    
    exitCode: Integer
}
