import os
import time
import random
from datetime import datetime
import json
import mysql.connector
from faker import Faker
from ulid import ULID

# Configuration
MYSQL_CONFIG = {
    'host': os.getenv('MYSQL_HOST', 'localhost'),
    'user': os.getenv('MYSQL_USER', 'orders_user'),
    'password': os.getenv('MYSQL_PASSWORD', 'orders_pass'),
    'database': os.getenv('MYSQL_DATABASE', 'orders')
}

BATCH_SIZE = 10  # Number of orders to generate per batch
SLEEP_TIME = 1  # Time to sleep between batches (in seconds)
CURRENCIES = ['USD', 'EUR', 'BRL', 'GBP']
STATUSES = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED']

fake = Faker()

def generate_order():
    """Generate a random order with items."""
    order_id = str(ULID())
    customer_id = str(ULID())
    items = []
    total_amount = 0

    # Generate 1-5 items for the order
    num_items = random.randint(1, 5)
    for _ in range(num_items):
        item = {
            'id': str(ULID()),
            'product_id': str(ULID()),
            'quantity': random.randint(1, 10),
            'unit_price': round(random.uniform(10, 1000), 2),
        }
        item['total'] = round(item['quantity'] * item['unit_price'], 2)
        total_amount += item['total']
        items.append(item)

    return {
        'order': {
            'id': order_id,
            'customer_id': customer_id,
            'total_amount': total_amount,
            'currency': random.choice(CURRENCIES),
            'status': random.choice(STATUSES),
            'metadata': {'source': 'generator'}
        },
        'items': items
    }

def insert_batch(cursor, batch):
    """Insert a batch of orders and their items."""
    order_sql = """
    INSERT INTO orders (
        id, customer_id, total_amount, currency, status, metadata
    ) VALUES (
        %(id)s, %(customer_id)s, %(total_amount)s, %(currency)s, 
        %(status)s, %(metadata)s
    )
    """
    
    item_sql = """
    INSERT INTO order_items (
        id, order_id, product_id, quantity, unit_price, total
    ) VALUES (
        %(id)s, %(order_id)s, %(product_id)s, %(quantity)s, 
        %(unit_price)s, %(total)s
    )
    """

    for data in batch:
        # Insert order
        # Ensure JSON-like fields are serialized for MySQL
        if isinstance(data['order'].get('metadata'), (dict, list)):
            data['order']['metadata'] = json.dumps(data['order']['metadata'])
        cursor.execute(order_sql, data['order'])
        
        # Insert items
        for item in data['items']:
            item['order_id'] = data['order']['id']
            cursor.execute(item_sql, item)

def main():
    """Main loop to generate and insert orders."""
    print("Starting order generator...")
    
    while True:
        try:
            conn = mysql.connector.connect(**MYSQL_CONFIG)
            cursor = conn.cursor()
            
            print(f"{datetime.now()} - Connected to MySQL, starting generation loop")
            
            while True:
                # Generate batch of orders
                batch = [generate_order() for _ in range(BATCH_SIZE)]
                
                # Insert batch
                try:
                    insert_batch(cursor, batch)
                    conn.commit()
                    print(f"{datetime.now()} - Inserted {BATCH_SIZE} orders")
                except Exception as e:
                    print(f"Error inserting batch: {e}")
                    conn.rollback()
                
                time.sleep(SLEEP_TIME)

        except Exception as e:
            print(f"Connection error: {e}")
            time.sleep(5)  # Wait before retrying
            
        finally:
            try:
                cursor.close()
                conn.close()
            except:
                pass

if __name__ == '__main__':
    main()