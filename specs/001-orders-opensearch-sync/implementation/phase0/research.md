# Research Document: Orders OpenSearch Sync

## Component Architecture

### 1. MySQL Source Component (orders-db)
- **Decision**: Use MySQL 8.0 with binlog enabled for CDC
- **Rationale**: MySQL 8.0 provides robust CDC capabilities via binlog and is widely supported
- **Alternatives considered**: 
  - PostgreSQL: Good option but MySQL is specified in requirements
  - MariaDB: Compatible but MySQL is industry standard

### 2. Data Sync Component (orders-sync)
- **Decision**: Use Debezium for CDC where appropriate; implement a TypeScript-based sync service (initially a polling-based worker with option to migrate to Debezium/Kafka later)
- **Rationale**: 
  - Debezium provides robust CDC capabilities and is recommended for production-grade CDC.
  - A TypeScript service keeps the stack homogenous with the API and is suitable for containerized deployments.
  - Starting with a polling-based TypeScript worker simplifies local development and testing; the design leaves room to switch to Debezium/Kafka without changing the domain logic.
- **Alternatives considered**:
  - Full Kafka/Debezium pipeline: more operational complexity but better scalability and exactly-once/streaming semantics.
  - Custom binlog reader: higher maintenance burden and reimplements functionality Debezium already provides.

### 3. OpenSearch Component
- **Decision**: OpenSearch 2.x with custom mapping
- **Rationale**:
  - Native support for complex queries
  - Good performance characteristics
  - Scalable cluster capabilities
- **Alternatives considered**:
  - Elasticsearch: Similar but OpenSearch specified in requirements
  - Solr: Less suitable for real-time updates

### 4. REST API Component (orders-api)
- **Decision**: Node.js (TypeScript) with Express (minimal) for the API surface
- **Rationale**:
  - The API MUST be in TypeScript per current requirements; Express is lightweight and widely adopted.
  - TypeScript provides strong typing for contracts and easier maintenance when paired with OpenAPI schemas.
  - Keeping both API and sync service in TypeScript reduces cognitive context and simplifies CI/CD.
- **Alternatives considered**:
  - Fastify or NestJS: good alternatives; Fastify offers better throughput, NestJS offers a more structured framework. We chose Express for minimal surface and easy customization.
  - Python/FastAPI: previously considered, but the project requirement moved the API to TypeScript.

## Technical Patterns

### CDC Pattern
- Use Debezium to capture MySQL changes
- Store offset tracking in separate table
- Implement dead letter queue for failed events
- Use batch processing for backfill operations

### Data Synchronization
- Implement at-least-once delivery
- Use idempotent operations for OpenSearch updates
- Implement retry with exponential backoff
- Monitor lag via timestamps

### API Design
- RESTful endpoints with an OpenAPI spec (an OpenAPI YAML is included in the contracts directory)
- Pagination using search_after for deep pagination
- Caching headers for immutable resources
- Structured error responses
- Serve or expose the OpenAPI contract (e.g., via `swagger-ui-express`) from the API or keep the YAML in `/contracts` for clients to use

## Performance Considerations

### MySQL
- Optimize binlog retention
- Monitor replication lag
- Implement connection pooling
- Index key lookup fields

### OpenSearch
- Use bulk operations for better throughput
- Implement optimal refresh_interval
- Configure sharding based on data volume
- Use ILM policies for old data

### API
- Implement result windowing
- Use connection pooling
- Add response caching where appropriate
- Monitor and limit query complexity

## Monitoring & Observability
- Prometheus metrics for all components
- OpenTelemetry for distributed tracing
- Structured logging with correlation IDs
- Health check endpoints

## Security
- Network isolation via Docker Compose
- No initial auth (as per FR-010)
- Prepare for future auth addition
- Secure internal communication