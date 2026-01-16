$version: "2"

namespace unified.workflow.api

use alloy#simpleRestJson
use alloy#uuidFormat
use smithy.framework#ValidationException

/// Workflow API Service
@simpleRestJson
service WorkflowApi {
    version: "2024-01-13",
    resources: [Workflow, Execution],
    operations: [
        ListWorkflows,
        CreateWorkflow,
        GetWorkflow,
        DeleteWorkflow,
        ExecuteWorkflow,
        ListExecutions,
        GetExecutionStatus,
        CancelExecution,
        PauseExecution,
        ResumeExecution,
        RetryExecution,
        GetExecutionData,
        GetExecutionMetrics
    ]
}

/// Workflow resource
resource Workflow {
    identifiers: { workflowId: WorkflowId },
    read: GetWorkflow,
    delete: DeleteWorkflow,
    operations: [ExecuteWorkflow],
    collectionOperations: [ListWorkflows, CreateWorkflow]
}

/// Execution resource
resource Execution {
    identifiers: { runId: RunId },
    read: GetExecutionStatus,
    operations: [
        CancelExecution,
        PauseExecution,
        ResumeExecution,
        RetryExecution,
        GetExecutionData,
        GetExecutionMetrics
    ],
    collectionOperations: [ListExecutions]
}

// ============ COMMON TYPES ============

/// Workflow ID
@uuidFormat
string WorkflowId

/// Execution Run ID
@uuidFormat
string RunId

/// Workflow status
enum WorkflowStatus {
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"
    PAUSED = "paused"
}

/// Step information
structure StepInfo {
    @required
    name: String,

    @required
    childStepCount: Integer,

    @required
    isParallel: Boolean
}

/// Workflow information
structure WorkflowInfo {
    @required
    workflowId: WorkflowId,

    @required
    name: String,

    @required
    description: String,

    @required
    stepCount: Integer,

    steps: StepInfoList
}

list WorkflowInfoList {
    member: WorkflowInfo
}

list StepInfoList {
    member: StepInfo
}

/// Execution information
structure ExecutionInfo {
    @required
    runId: RunId,

    @required
    workflowId: WorkflowId,

    @required
    status: WorkflowStatus,

    @required
    currentStepIndex: Integer,

    @required
    currentChildStepIndex: Integer,

    startTime: Timestamp,
    endTime: Timestamp,
    errorMessage: String,
    lastAttemptedStep: String,

    @required
    isTerminal: Boolean,

    @required
    isRunning: Boolean,

    @required
    isPending: Boolean,

    @required
    createdAt: Timestamp,

    @required
    updatedAt: Timestamp
}

list ExecutionInfoList {
    member: ExecutionInfo
}

/// Execution status
structure ExecutionStatus {
    @required
    runId: RunId,

    @required
    workflowId: WorkflowId,

    @required
    status: WorkflowStatus,

    currentStep: String,
    
    @required
    currentStepIndex: Integer,

    @required
    currentChildStepIndex: Integer,

    @required
    progress: Float,

    startTime: Timestamp,
    endTime: Timestamp,
    errorMessage: String,
    lastAttemptedStep: String,

    @required
    isTerminal: Boolean,

    metadata: Document
}

/// Execution metrics
structure ExecutionMetrics {
    @required
    runId: RunId,

    @required
    workflowId: WorkflowId,

    workflowMetrics: Document,
    stepMetrics: Document,
    childStepMetrics: Document,

    @required
    totalSteps: Integer,

    @required
    completedSteps: Integer,

    @required
    failedSteps: Integer,

    @required
    totalChildSteps: Integer,

    @required
    completedChildSteps: Integer,

    @required
    failedChildSteps: Integer,

    @required
    totalDurationMillis: Long,

    @required
    averageStepDuration: Float,

    @required
    successRate: Float
}

/// Execution filters
structure ExecutionFilters {
    workflowId: WorkflowId,
    status: WorkflowStatus,
    limit: Integer = 50,
    offset: Integer = 0
}

/// Create workflow request
structure CreateWorkflowRequest {
    @required
    name: String,

    description: String
}

/// Create workflow response
structure CreateWorkflowResponse {
    @required
    workflowId: WorkflowId,

    @required
    name: String,

    @required
    description: String,

    @required
    message: String
}

/// Execute workflow response
structure ExecuteWorkflowResponse {
    @required
    runId: RunId,

    @required
    message: String,

    @required
    statusUrl: String
}

/// Execution data response
structure ExecutionDataResponse {
    @required
    runId: RunId,

    @required
    data: Document
}

/// List workflows response
structure ListWorkflowsResponse {
    @required
    workflows: WorkflowInfoList,

    @required
    count: Integer
}

/// List executions response
structure ListExecutionsResponse {
    @required
    executions: ExecutionInfoList,

    @required
    count: Integer,

    @required
    limit: Integer,

    @required
    offset: Integer
}

/// Success response
structure SuccessResponse {
    @required
    message: String
}

// ============ OPERATIONS ============

/// List all workflows
@http(method: "GET", uri: "/api/v1/workflows")
@readonly
operation ListWorkflows {
    input := {}
    output: ListWorkflowsResponse
    errors: [ValidationException]
}

/// Get workflow details
@http(method: "GET", uri: "/api/v1/workflows/{workflowId}")
@readonly
operation GetWorkflow {
    input: GetWorkflowInput
    output: WorkflowInfo
    errors: [ValidationException, WorkflowNotFoundError]
}

structure GetWorkflowInput {
    @httpLabel
    @required
    workflowId: WorkflowId
}

/// Create a new workflow
@http(method: "POST", uri: "/api/v1/workflows")
operation CreateWorkflow {
    input: CreateWorkflowRequest
    output: CreateWorkflowResponse
    errors: [ValidationException]
}

/// Delete a workflow
@http(method: "DELETE", uri: "/api/v1/workflows/{workflowId}")
operation DeleteWorkflow {
    input: DeleteWorkflowInput
    output: SuccessResponse
    errors: [ValidationException, WorkflowNotFoundError]
}

structure DeleteWorkflowInput {
    @httpLabel
    @required
    workflowId: WorkflowId
}

/// Execute a workflow
@http(method: "POST", uri: "/api/v1/workflows/{workflowId}/execute")
operation ExecuteWorkflow {
    input: ExecuteWorkflowInput
    output: ExecuteWorkflowResponse
    errors: [ValidationException, WorkflowNotFoundError]
}

structure ExecuteWorkflowInput {
    @httpLabel
    @required
    workflowId: WorkflowId
}

/// List executions
@http(method: "GET", uri: "/api/v1/executions")
@readonly
operation ListExecutions {
    input: ListExecutionsInput
    output: ListExecutionsResponse
    errors: [ValidationException]
}

structure ListExecutionsInput {
    @httpQuery("workflow_id")
    workflowId: WorkflowId,

    @httpQuery("status")
    status: WorkflowStatus,

    @httpQuery("limit")
    limit: Integer,

    @httpQuery("offset")
    offset: Integer
}

/// Get execution status
@http(method: "GET", uri: "/api/v1/executions/{runId}")
@readonly
operation GetExecutionStatus {
    input: GetExecutionStatusInput
    output: ExecutionStatus
    errors: [ValidationException, ExecutionNotFoundError]
}

structure GetExecutionStatusInput {
    @httpLabel
    @required
    runId: RunId
}

/// Cancel execution
@http(method: "POST", uri: "/api/v1/executions/{runId}/cancel")
operation CancelExecution {
    input: CancelExecutionInput
    output: SuccessResponse
    errors: [ValidationException, ExecutionNotFoundError]
}

structure CancelExecutionInput {
    @httpLabel
    @required
    runId: RunId
}

/// Pause execution
@http(method: "POST", uri: "/api/v1/executions/{runId}/pause")
operation PauseExecution {
    input: PauseExecutionInput
    output: SuccessResponse
    errors: [ValidationException, ExecutionNotFoundError]
}

structure PauseExecutionInput {
    @httpLabel
    @required
    runId: RunId
}

/// Resume execution
@http(method: "POST", uri: "/api/v1/executions/{runId}/resume")
operation ResumeExecution {
    input: ResumeExecutionInput
    output: SuccessResponse
    errors: [ValidationException, ExecutionNotFoundError]
}

structure ResumeExecutionInput {
    @httpLabel
    @required
    runId: RunId
}

/// Retry execution
@http(method: "POST", uri: "/api/v1/executions/{runId}/retry")
operation RetryExecution {
    input: RetryExecutionInput
    output: SuccessResponse
    errors: [ValidationException, ExecutionNotFoundError]
}

structure RetryExecutionInput {
    @httpLabel
    @required
    runId: RunId
}

/// Get execution data
@http(method: "GET", uri: "/api/v1/executions/{runId}/data")
@readonly
operation GetExecutionData {
    input: GetExecutionDataInput
    output: ExecutionDataResponse
    errors: [ValidationException, ExecutionNotFoundError]
}

structure GetExecutionDataInput {
    @httpLabel
    @required
    runId: RunId
}

/// Get execution metrics
@http(method: "GET", uri: "/api/v1/executions/{runId}/metrics")
@readonly
operation GetExecutionMetrics {
    input: GetExecutionMetricsInput
    output: ExecutionMetrics
    errors: [ValidationException, ExecutionNotFoundError]
}

structure GetExecutionMetricsInput {
    @httpLabel
    @required
    runId: RunId
}

// ============ ERRORS ============

/// Workflow not found error
@httpError(404)
@error("client")
structure WorkflowNotFoundError {
    @required
    error: String,

    @required
    details: String
}

/// Execution not found error
@httpError(404)
@error("client")
structure ExecutionNotFoundError {
    @required
    error: String,

    @required
    details: String
}

/// Internal server error
@httpError(500)
@error("server")
structure InternalServerError {
    @required
    error: String,

    @required
    details: String
}
