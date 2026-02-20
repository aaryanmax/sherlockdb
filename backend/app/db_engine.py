import duckdb
import os


def setup_mock_db():
    conn = duckdb.connect(database=':memory:')

    # 1. Safely locate the data directory
    base_dir = os.path.dirname(__file__)
    # Checks both backend/app/data AND backend/data to prevent pathing crashes
    data_dir_app = os.path.join(base_dir, 'data')
    data_dir_root = os.path.join(base_dir, '..', 'data')

    data_dir = data_dir_root if os.path.exists(data_dir_root) else data_dir_app

    # Ensure the folder exists to avoid crashes
    if os.path.exists(data_dir) and len(os.listdir(data_dir)) > 0:
        # Loop through the Kaggle folder, read every CSV, and turn them into tables
        for filename in os.listdir(data_dir):
            if filename.endswith('.csv'):
                # Clean up the table names (e.g., 'olist_orders_dataset.csv' -> 'orders')
                table_name = filename.replace('.csv', '').replace(
                    'olist_', '').replace('_dataset', '')
                file_path = os.path.join(data_dir, filename)

                # Create tables dynamically from the CSV files
                conn.execute(
                    f"CREATE TABLE IF NOT EXISTS {table_name} AS SELECT * FROM read_csv_auto('{file_path}')")

    # 2. Re-add our Mock Query Logs (Crucial for FinOps/Detective features)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS query_logs (
            query_text VARCHAR, execution_count INT, avg_scan_bytes BIGINT
        );
        
        INSERT INTO query_logs VALUES 
        ('SELECT * FROM orders', 1420, 15000000000), 
        ('SELECT * FROM order_items', 850, 2000000000),
        ('SELECT geolocation_lat FROM geolocation', 0, 0); 
    """)

    return conn


# Export the active connection
db = setup_mock_db()
