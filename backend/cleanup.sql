-- One-time database cleanup script (PostgreSQL)
-- Keeps: stones, products, users, and gold materials

-- Delete production_stones first (referenced by production_orders)
DELETE FROM production_stones;
DELETE FROM production_materials;
DELETE FROM phase_history;

-- Delete production phases before orders
DELETE FROM production_phases;
DELETE FROM production_orders;

-- Delete sales items before orders
DELETE FROM sales_order_items;
DELETE FROM sales_orders;

-- Delete invoice items before invoices
DELETE FROM invoice_items;
DELETE FROM invoices;

-- Clear inventory references to products first
DELETE FROM inventory_requests;
DELETE FROM admin_inventory;
DELETE FROM user_inventory;

-- Clear pricing and margins
DELETE FROM margin_settings;
DELETE FROM stone_pricing;
DELETE FROM material_pricing;

-- Clear suppliers (if no foreign key to materials)
DELETE FROM suppliers;

-- Clear customers (if no foreign key to invoices)
DELETE FROM customers;

-- Delete non-gold materials (keep gold)
DELETE FROM materials WHERE material_type != 'gold';

-- Delete designations
DELETE FROM designations;

-- Handle product_categories - set to null in products first, then delete
UPDATE products SET category_id = NULL;
DELETE FROM product_categories;

-- Show results
SELECT 'Tables cleared successfully!' as status;
SELECT COUNT(*) as remaining_stones FROM stones;
SELECT COUNT(*) as remaining_products FROM products;
SELECT COUNT(*) as remaining_users FROM users;
SELECT COUNT(*) as remaining_gold_materials FROM materials WHERE material_type = 'gold';