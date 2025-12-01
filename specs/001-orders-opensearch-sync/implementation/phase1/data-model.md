# Data Models & Contracts

## Domain Models

### Order
```python
@dataclass
class OrderItem:
    product_id: str
    quantity: int
    unit_price: Decimal
    total: Decimal
    metadata: Dict[str, Any]

@dataclass
class Order:
    id: str
    customer_id: str
    items: List[OrderItem]
    total_amount: Decimal
    currency: str
    status: str
    created_at: datetime
    updated_at: datetime
    metadata: Dict[str, Any]
```

## Database Schema (MySQL)

### orders table
```sql
CREATE TABLE orders (
    id VARCHAR(36) PRIMARY KEY,
    customer_id VARCHAR(36) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    metadata JSON,
    INDEX idx_customer (customer_id),
    INDEX idx_status (status),
    INDEX idx_created (created_at)
);

CREATE TABLE order_items (
    id VARCHAR(36) PRIMARY KEY,
    order_id VARCHAR(36) NOT NULL,
    product_id VARCHAR(36) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    metadata JSON,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    INDEX idx_order (order_id)
);
```

## OpenSearch Mapping

### orders index
```json
{
  "mappings": {
    "properties": {
      "id": { "type": "keyword" },
      "customer_id": { "type": "keyword" },
      "items": {
        "type": "nested",
        "properties": {
          "product_id": { "type": "keyword" },
          "quantity": { "type": "integer" },
          "unit_price": { "type": "float" },
          "total": { "type": "float" },
          "metadata": { "type": "object", "enabled": false }
        }
      },
      "total_amount": { "type": "float" },
      "currency": { "type": "keyword" },
      "status": { "type": "keyword" },
      "created_at": { "type": "date" },
      "updated_at": { "type": "date" },
      "metadata": { "type": "object", "enabled": false }
    }
  },
  "settings": {
    "number_of_shards": 3,
    "number_of_replicas": 1,
    "refresh_interval": "1s"
  }
}
```

## Data Validation Rules

1. Order IDs must be valid UUIDs
2. Customer IDs must be valid UUIDs
3. Total amount must match sum of item totals
4. Currency must be valid ISO code
5. Status must be one of: PENDING, PAID, SHIPPED, DELIVERED, CANCELLED
6. Created/updated timestamps must be valid ISO dates
7. Item quantities must be positive integers
8. Prices must be positive decimals with 2 decimal places