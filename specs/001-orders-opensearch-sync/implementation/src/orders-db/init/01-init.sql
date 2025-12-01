-- Create orders schema
CREATE DATABASE IF NOT EXISTS orders;

USE orders;

-- Create orders table
CREATE TABLE orders (
    id VARCHAR(36) PRIMARY KEY,
    customer_id VARCHAR(36) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    metadata JSON,
    INDEX idx_customer (customer_id),
    INDEX idx_status (status),
    INDEX idx_created (created_at)
);

-- Create order_items table
CREATE TABLE order_items (
    id VARCHAR(36) PRIMARY KEY,
    order_id VARCHAR(36) NOT NULL,
    product_id VARCHAR(36) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    metadata JSON,
    FOREIGN KEY (order_id) REFERENCES orders (id),
    INDEX idx_order (order_id)
);

-- Create user for sync service (safe for re-runs)

DROP USER IF EXISTS 'orders_user' @'%';

CREATE USER IF NOT EXISTS 'orders_user' @'%' IDENTIFIED BY 'orders_pass';

GRANT
SELECT
,
    REPLICATION SLAVE,
    REPLICATION CLIENT ON *.* TO 'orders_user' @'%';

FLUSH PRIVILEGES;

-- Table to hold sync offsets (last updated timestamp processed)
CREATE TABLE IF NOT EXISTS sync_offsets (
    id INT PRIMARY KEY,
    last_updated_at TIMESTAMP NULL
);