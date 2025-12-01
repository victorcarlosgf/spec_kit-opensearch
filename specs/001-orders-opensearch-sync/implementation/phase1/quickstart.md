# Orders OpenSearch System - Quickstart Guide

This guide will help you get started with the Orders OpenSearch system, which consists of three main components:
1. MySQL database with order data and a data generator
2. OpenSearch sync service
3. REST API for querying orders

## Prerequisites

- Docker
- Docker Compose
- Git

## Getting Started

1. Clone the repository and navigate to the implementation directory:
```bash
cd specs/001-orders-opensearch-sync/implementation
```

2. Start the system using Docker Compose:
```bash
docker-compose up -d
```

This will start:
- MySQL database (port 3306)
- OpenSearch (port 9200)
- Orders sync service
- Orders REST API (port 8000)
- Data generator

3. Monitor the services:
```bash
docker-compose logs -f
```

4. Access the API documentation:
```
http://localhost:8000/docs
```

## Testing the System

1. Check if data is being generated:
```bash
docker-compose exec orders-db mysql -u orders_user -porders_pass orders -e "SELECT COUNT(*) FROM orders"
```

2. Check OpenSearch indexing:
```bash
curl http://localhost:9200/orders/_count
```

3. Try the API:
```bash
# Get total count
curl http://localhost:8000/orders

# Search by customer
curl http://localhost:8000/orders?customer_id=YOUR_CUSTOMER_ID

# Get specific order
curl http://localhost:8000/orders/YOUR_ORDER_ID
```

## Component Details

### MySQL (orders-db)
- Database: orders
- User: orders_user
- Password: orders_pass
- Tables: orders, order_items

### OpenSearch
- Index: orders
- No authentication (as per requirements)
- Single node setup for development

### Orders API
- Node.js / TypeScript (Express) REST API
- OpenAPI contract available at `implementation/phase1/contracts/openapi.yaml` (you can serve it with `swagger-ui-express` or import into tools)
- No authentication required (as per requirements)

## Monitoring

- Each component exposes Prometheus metrics
- MySQL: Various performance metrics
- OpenSearch: Cluster health and indexing metrics
- API: Request latency and error rates

## Common Operations

### Restart a component:
```bash
docker-compose restart [component-name]
```

### View logs for a specific component:
```bash
docker-compose logs -f [component-name]
```

### Stop all components:
```bash
docker-compose down
```

### Reset all data:
```bash
docker-compose down -v
docker-compose up -d
```

## Troubleshooting

1. If the sync service fails to start:
   - Check MySQL connectivity
   - Verify MySQL binlog configuration
   - Check OpenSearch availability

2. If the API returns errors:
   - Verify OpenSearch is running
   - Check OpenSearch index exists
   - Monitor API logs for specific errors

3. If data generation seems slow:
   - Check MySQL performance metrics
   - Monitor system resources
   - Adjust batch size in generator configuration