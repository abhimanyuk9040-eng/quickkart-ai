-- ============================================================================
-- QuickKart - Quick Commerce Grocery Delivery Database Schema & Seed Data
-- Database: quickkart_db (MySQL 8.0+)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `quickkart_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `quickkart_db`;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `inventory_logs`;
DROP TABLE IF EXISTS `reviews`;
DROP TABLE IF EXISTS `wishlist_items`;
DROP TABLE IF EXISTS `wishlists`;
DROP TABLE IF EXISTS `delivery_assignments`;
DROP TABLE IF EXISTS `delivery_partners`;
DROP TABLE IF EXISTS `coupon_usage`;
DROP TABLE IF EXISTS `coupons`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `cart_items`;
DROP TABLE IF EXISTS `carts`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `addresses`;
DROP TABLE IF EXISTS `store_settings`;
DROP TABLE IF EXISTS `users`;

SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------------------------------
-- 1. users
-- ----------------------------------------------------------------------------
CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(180) NOT NULL,
  `phone` VARCHAR(20) DEFAULT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('customer', 'admin', 'delivery_partner') NOT NULL DEFAULT 'customer',
  `avatar_url` VARCHAR(255) DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `last_login_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_role` (`role`),
  KEY `idx_users_active` (`is_active`),
  KEY `idx_users_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. addresses
-- ----------------------------------------------------------------------------
CREATE TABLE `addresses` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `label` VARCHAR(40) NOT NULL DEFAULT 'Home',
  `recipient_name` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(20) NOT NULL,
  `address_line1` VARCHAR(255) NOT NULL,
  `address_line2` VARCHAR(255) DEFAULT NULL,
  `landmark` VARCHAR(180) DEFAULT NULL,
  `city` VARCHAR(100) NOT NULL,
  `state` VARCHAR(100) NOT NULL,
  `pincode` VARCHAR(12) NOT NULL,
  `latitude` DECIMAL(10, 7) DEFAULT NULL,
  `longitude` DECIMAL(10, 7) DEFAULT NULL,
  `is_default` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_addresses_user` (`user_id`),
  KEY `idx_addresses_pincode` (`pincode`),
  CONSTRAINT `fk_addresses_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. categories
-- ----------------------------------------------------------------------------
CREATE TABLE `categories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `slug` VARCHAR(140) NOT NULL,
  `description` VARCHAR(255) DEFAULT NULL,
  `image_url` VARCHAR(255) DEFAULT NULL,
  `accent_color` VARCHAR(20) DEFAULT '#F7D51D',
  `display_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_slug` (`slug`),
  KEY `idx_categories_active_order` (`is_active`, `display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. products
-- ----------------------------------------------------------------------------
CREATE TABLE `products` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `category_id` INT UNSIGNED NOT NULL,
  `name` VARCHAR(180) NOT NULL,
  `slug` VARCHAR(200) NOT NULL,
  `brand` VARCHAR(120) NOT NULL,
  `description` TEXT,
  `unit` VARCHAR(60) NOT NULL,
  `sku` VARCHAR(64) DEFAULT NULL,
  `original_price` DECIMAL(10, 2) NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  `discount_percent` DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
  `stock_quantity` INT NOT NULL DEFAULT 0,
  `low_stock_threshold` INT NOT NULL DEFAULT 10,
  `image_url` VARCHAR(255) DEFAULT NULL,
  `rating_avg` DECIMAL(3, 2) NOT NULL DEFAULT 4.50,
  `rating_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `is_popular` TINYINT(1) NOT NULL DEFAULT 0,
  `is_bestseller` TINYINT(1) NOT NULL DEFAULT 0,
  `is_recommended` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_products_slug` (`slug`),
  UNIQUE KEY `uq_products_sku` (`sku`),
  KEY `idx_products_category` (`category_id`),
  KEY `idx_products_active_stock` (`is_active`, `stock_quantity`),
  KEY `idx_products_price` (`price`),
  KEY `idx_products_flags` (`is_popular`, `is_bestseller`, `is_recommended`),
  FULLTEXT KEY `ft_products_search` (`name`, `brand`, `description`),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. carts
-- ----------------------------------------------------------------------------
CREATE TABLE `carts` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `coupon_code` VARCHAR(40) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_carts_user` (`user_id`),
  CONSTRAINT `fk_carts_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. cart_items
-- ----------------------------------------------------------------------------
CREATE TABLE `cart_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `cart_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `quantity` INT UNSIGNED NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cart_product` (`cart_id`, `product_id`),
  KEY `idx_cart_items_product` (`product_id`),
  CONSTRAINT `fk_cart_items_cart` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cart_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. coupons
-- ----------------------------------------------------------------------------
CREATE TABLE `coupons` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(40) NOT NULL,
  `title` VARCHAR(120) NOT NULL,
  `description` VARCHAR(255) DEFAULT NULL,
  `discount_percent` DECIMAL(5, 2) NOT NULL,
  `min_order_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `max_discount_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `usage_limit` INT UNSIGNED DEFAULT NULL,
  `used_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `expires_at` DATETIME NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_coupons_code` (`code`),
  KEY `idx_coupons_active_expiry` (`is_active`, `expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. delivery_partners
-- ----------------------------------------------------------------------------
CREATE TABLE `delivery_partners` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `vehicle_type` VARCHAR(40) NOT NULL DEFAULT 'Electric Scooter',
  `vehicle_number` VARCHAR(32) NOT NULL,
  `license_number` VARCHAR(64) DEFAULT NULL,
  `is_online` TINYINT(1) NOT NULL DEFAULT 0,
  `current_lat` DECIMAL(10, 7) DEFAULT NULL,
  `current_lng` DECIMAL(10, 7) DEFAULT NULL,
  `rating` DECIMAL(3, 2) NOT NULL DEFAULT 4.80,
  `total_deliveries` INT UNSIGNED NOT NULL DEFAULT 0,
  `total_earnings` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_delivery_partners_user` (`user_id`),
  KEY `idx_delivery_partners_online` (`is_online`),
  CONSTRAINT `fk_delivery_partners_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 9. orders
-- ----------------------------------------------------------------------------
CREATE TABLE `orders` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_number` VARCHAR(40) NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  `address_id` INT UNSIGNED DEFAULT NULL,
  `delivery_partner_id` INT UNSIGNED DEFAULT NULL,
  `shipping_address_snapshot` JSON NOT NULL,
  `delivery_instructions` VARCHAR(255) DEFAULT NULL,
  `subtotal` DECIMAL(10, 2) NOT NULL,
  `product_discount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `coupon_id` INT UNSIGNED DEFAULT NULL,
  `coupon_code` VARCHAR(40) DEFAULT NULL,
  `coupon_discount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `delivery_fee` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `handling_fee` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `total_amount` DECIMAL(10, 2) NOT NULL,
  `payment_method` ENUM('cod', 'upi', 'razorpay') NOT NULL DEFAULT 'cod',
  `payment_status` ENUM('pending', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  `status` ENUM(
    'order_placed',
    'order_confirmed',
    'preparing_order',
    'packed',
    'out_for_delivery',
    'delivered',
    'cancelled'
  ) NOT NULL DEFAULT 'order_placed',
  `estimated_delivery_minutes` INT UNSIGNED NOT NULL DEFAULT 12,
  `cancel_reason` VARCHAR(255) DEFAULT NULL,
  `placed_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `confirmed_at` DATETIME DEFAULT NULL,
  `packed_at` DATETIME DEFAULT NULL,
  `out_for_delivery_at` DATETIME DEFAULT NULL,
  `delivered_at` DATETIME DEFAULT NULL,
  `cancelled_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_orders_number` (`order_number`),
  KEY `idx_orders_user` (`user_id`),
  KEY `idx_orders_status` (`status`),
  KEY `idx_orders_delivery_partner` (`delivery_partner_id`),
  KEY `idx_orders_created_at` (`created_at`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_orders_address` FOREIGN KEY (`address_id`) REFERENCES `addresses` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_orders_coupon` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_orders_delivery_partner` FOREIGN KEY (`delivery_partner_id`) REFERENCES `delivery_partners` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 10. order_items
-- ----------------------------------------------------------------------------
CREATE TABLE `order_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED DEFAULT NULL,
  `product_name` VARCHAR(180) NOT NULL,
  `product_brand` VARCHAR(120) DEFAULT NULL,
  `product_unit` VARCHAR(60) DEFAULT NULL,
  `product_image` VARCHAR(255) DEFAULT NULL,
  `original_price` DECIMAL(10, 2) NOT NULL,
  `unit_price` DECIMAL(10, 2) NOT NULL,
  `quantity` INT UNSIGNED NOT NULL,
  `total_price` DECIMAL(10, 2) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_order_items_order` (`order_id`),
  KEY `idx_order_items_product` (`product_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_order_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 11. payments
-- ----------------------------------------------------------------------------
CREATE TABLE `payments` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` INT UNSIGNED NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  `payment_method` ENUM('cod', 'upi', 'razorpay') NOT NULL,
  `amount` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(10) NOT NULL DEFAULT 'INR',
  `status` ENUM('pending', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  `razorpay_order_id` VARCHAR(120) DEFAULT NULL,
  `razorpay_payment_id` VARCHAR(120) DEFAULT NULL,
  `razorpay_signature` VARCHAR(255) DEFAULT NULL,
  `upi_id` VARCHAR(120) DEFAULT NULL,
  `transaction_ref` VARCHAR(120) DEFAULT NULL,
  `paid_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_payments_order` (`order_id`),
  KEY `idx_payments_user` (`user_id`),
  KEY `idx_payments_status` (`status`),
  KEY `idx_payments_rzp_order` (`razorpay_order_id`),
  CONSTRAINT `fk_payments_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_payments_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 12. coupon_usage
-- ----------------------------------------------------------------------------
CREATE TABLE `coupon_usage` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `coupon_id` INT UNSIGNED NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  `order_id` INT UNSIGNED NOT NULL,
  `discount_amount` DECIMAL(10, 2) NOT NULL,
  `used_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_coupon_usage_coupon` (`coupon_id`),
  KEY `idx_coupon_usage_user` (`user_id`),
  KEY `idx_coupon_usage_order` (`order_id`),
  CONSTRAINT `fk_coupon_usage_coupon` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_coupon_usage_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_coupon_usage_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 13. delivery_assignments
-- ----------------------------------------------------------------------------
CREATE TABLE `delivery_assignments` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` INT UNSIGNED NOT NULL,
  `delivery_partner_id` INT UNSIGNED NOT NULL,
  `status` ENUM('assigned', 'accepted', 'rejected', 'picked_up', 'out_for_delivery', 'delivered') NOT NULL DEFAULT 'assigned',
  `pickup_location` VARCHAR(255) NOT NULL DEFAULT 'QuickKart Dark Store #14, Koramangala 4th Block, Bengaluru',
  `delivery_earning` DECIMAL(10, 2) NOT NULL DEFAULT 35.00,
  `rejection_reason` VARCHAR(255) DEFAULT NULL,
  `assigned_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `accepted_at` DATETIME DEFAULT NULL,
  `picked_up_at` DATETIME DEFAULT NULL,
  `out_for_delivery_at` DATETIME DEFAULT NULL,
  `delivered_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_assignments_order` (`order_id`),
  KEY `idx_assignments_partner_status` (`delivery_partner_id`, `status`),
  CONSTRAINT `fk_assignments_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_assignments_partner` FOREIGN KEY (`delivery_partner_id`) REFERENCES `delivery_partners` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 14. wishlists
-- ----------------------------------------------------------------------------
CREATE TABLE `wishlists` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_wishlists_user` (`user_id`),
  CONSTRAINT `fk_wishlists_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 15. wishlist_items
-- ----------------------------------------------------------------------------
CREATE TABLE `wishlist_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `wishlist_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_wishlist_product` (`wishlist_id`, `product_id`),
  KEY `idx_wishlist_items_product` (`product_id`),
  CONSTRAINT `fk_wishlist_items_wishlist` FOREIGN KEY (`wishlist_id`) REFERENCES `wishlists` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_wishlist_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 16. reviews
-- ----------------------------------------------------------------------------
CREATE TABLE `reviews` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_id` INT UNSIGNED NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  `rating` TINYINT UNSIGNED NOT NULL,
  `title` VARCHAR(120) DEFAULT NULL,
  `comment` TEXT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_review_user_product` (`product_id`, `user_id`),
  KEY `idx_reviews_product` (`product_id`),
  CONSTRAINT `fk_reviews_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reviews_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 17. inventory_logs
-- ----------------------------------------------------------------------------
CREATE TABLE `inventory_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_id` INT UNSIGNED NOT NULL,
  `change_quantity` INT NOT NULL,
  `previous_stock` INT NOT NULL,
  `new_stock` INT NOT NULL,
  `reason` ENUM('order_placed', 'order_cancelled', 'restock', 'manual_adjustment', 'initial_stock') NOT NULL,
  `reference_id` INT UNSIGNED DEFAULT NULL,
  `note` VARCHAR(255) DEFAULT NULL,
  `performed_by` INT UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_inventory_product` (`product_id`),
  KEY `idx_inventory_reason` (`reason`),
  KEY `idx_inventory_created` (`created_at`),
  CONSTRAINT `fk_inventory_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_inventory_user` FOREIGN KEY (`performed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Store Settings (for Admin Settings panel)
-- ----------------------------------------------------------------------------
CREATE TABLE `store_settings` (
  `setting_key` VARCHAR(80) NOT NULL,
  `setting_value` VARCHAR(500) NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- SEED DATA
-- Password hashes below are placeholders replaced automatically when running
-- `npm run db:init` inside backend/, or replace with bcrypt hashes for:
--   admin@quickkart.in   -> Admin@123
--   rajesh@quickkart.in  -> Partner@123
--   vikram@quickkart.in  -> Partner@123
--   ananya@example.com   -> Customer@123
--   rohan@example.com    -> Customer@123
-- ============================================================================

INSERT INTO `store_settings` (`setting_key`, `setting_value`) VALUES
('store_name', 'QuickKart'),
('store_tagline', 'Groceries delivered in 10 minutes'),
('support_email', 'support@quickkart.in'),
('support_phone', '+91 80-4567-8900'),
('dark_store_address', 'QuickKart Dark Store #14, 80 Feet Road, Koramangala 4th Block, Bengaluru 560034'),
('delivery_fee', '25'),
('free_delivery_threshold', '299'),
('handling_fee', '5'),
('default_eta_minutes', '12'),
('delivery_partner_payout', '35');

INSERT INTO `users` (`id`, `name`, `email`, `phone`, `password_hash`, `role`, `is_active`) VALUES
(1, 'QuickKart Admin', 'admin@quickkart.in', '9876543210', '$2a$10$REPLACE_WITH_NODE_INIT_HASH_ADMIN', 'admin', 1),
(2, 'Rajesh Kumar', 'rajesh@quickkart.in', '9876543211', '$2a$10$REPLACE_WITH_NODE_INIT_HASH_PARTNER', 'delivery_partner', 1),
(3, 'Vikram Singh', 'vikram@quickkart.in', '9876543212', '$2a$10$REPLACE_WITH_NODE_INIT_HASH_PARTNER', 'delivery_partner', 1),
(4, 'Ananya Sharma', 'ananya@example.com', '9876543213', '$2a$10$REPLACE_WITH_NODE_INIT_HASH_CUSTOMER', 'customer', 1),
(5, 'Rohan Verma', 'rohan@example.com', '9876543214', '$2a$10$REPLACE_WITH_NODE_INIT_HASH_CUSTOMER', 'customer', 1);

INSERT INTO `addresses` (`id`, `user_id`, `label`, `recipient_name`, `phone`, `address_line1`, `address_line2`, `landmark`, `city`, `state`, `pincode`, `latitude`, `longitude`, `is_default`) VALUES
(1, 4, 'Home', 'Ananya Sharma', '9876543213', 'Flat 402, Palm Grove Residency', '12th Main, Koramangala 4th Block', 'Near Sony World Signal', 'Bengaluru', 'Karnataka', '560034', 12.9352240, 77.6244800, 1),
(2, 4, 'Work', 'Ananya Sharma', '9876543213', 'Tower B, 6th Floor, Prestige Tech Park', 'Outer Ring Road, Marathahalli', 'Opposite Bellandur Gate', 'Bengaluru', 'Karnataka', '560103', 12.9279230, 77.6844340, 0),
(3, 5, 'Home', 'Rohan Verma', '9876543214', 'House 18, 5th Cross, Indiranagar', '100 Feet Road', 'Near CMH Metro Station', 'Bengaluru', 'Karnataka', '560038', 12.9718910, 77.6411540, 1);

INSERT INTO `delivery_partners` (`id`, `user_id`, `vehicle_type`, `vehicle_number`, `license_number`, `is_online`, `current_lat`, `current_lng`, `rating`, `total_deliveries`, `total_earnings`) VALUES
(1, 2, 'Electric Scooter', 'KA-01-EQ-4821', 'KA0120200011223', 1, 12.9345000, 77.6228000, 4.90, 148, 5420.00),
(2, 3, 'Bike', 'KA-03-JK-7712', 'KA0320190044556', 1, 12.9682000, 77.6389000, 4.75, 92, 3310.00);

INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image_url`, `accent_color`, `display_order`, `is_active`) VALUES
(1, 'Fruits & Vegetables', 'fruits-vegetables', 'Farm-fresh seasonal fruits & crisp vegetables', '/uploads/categories/fruits-vegetables.svg', '#DCFCE7', 1, 1),
(2, 'Dairy, Bread & Eggs', 'dairy-bread-eggs', 'Fresh milk, artisanal breads, paneer & farm eggs', '/uploads/categories/dairy-bread-eggs.svg', '#FEF9C3', 2, 1),
(3, 'Snacks & Munchies', 'snacks-munchies', 'Chips, namkeen, roasted nuts & party bites', '/uploads/categories/snacks-munchies.svg', '#FFEDD5', 3, 1),
(4, 'Cold Drinks & Juices', 'cold-drinks-juices', 'Chilled sodas, juices, iced tea & energy drinks', '/uploads/categories/cold-drinks-juices.svg', '#DBEAFE', 4, 1),
(5, 'Breakfast & Instant Food', 'breakfast-instant-food', 'Oats, cereals, noodles & ready-to-eat meals', '/uploads/categories/breakfast-instant-food.svg', '#FEE2E2', 5, 1),
(6, 'Bakery & Biscuits', 'bakery-biscuits', 'Cookies, croissants, rusks & tea-time treats', '/uploads/categories/bakery-biscuits.svg', '#FDE68A', 6, 1),
(7, 'Atta, Rice & Dal', 'atta-rice-dal', 'Whole wheat flour, basmati rice & lentils', '/uploads/categories/atta-rice-dal.svg', '#FEF3C7', 7, 1),
(8, 'Masala & Dry Fruits', 'masala-dry-fruits', 'Whole spices, masalas, almonds & cashews', '/uploads/categories/masala-dry-fruits.svg', '#FFEDD5', 8, 1),
(9, 'Personal Care', 'personal-care', 'Skincare, haircare, bath & oral essentials', '/uploads/categories/personal-care.svg', '#E0E7FF', 9, 1),
(10, 'Household Essentials', 'household-essentials', 'Detergents, cleaners, tissues & home supplies', '/uploads/categories/household-essentials.svg', '#E0F2FE', 10, 1),
(11, 'Baby Care', 'baby-care', 'Diapers, wipes, baby food & gentle washes', '/uploads/categories/baby-care.svg', '#FCE7F3', 11, 1),
(12, 'Pet Care', 'pet-care', 'Dog & cat food, treats & grooming basics', '/uploads/categories/pet-care.svg', '#D1FAE5', 12, 1);

INSERT INTO `products`
  (`id`, `category_id`, `name`, `slug`, `brand`, `description`, `unit`, `sku`, `original_price`, `price`, `discount_percent`, `stock_quantity`, `low_stock_threshold`, `image_url`, `rating_avg`, `rating_count`, `is_popular`, `is_bestseller`, `is_recommended`, `is_active`)
VALUES
-- 1. Fruits & Vegetables
(1, 1, 'Fresh Alphonso Mangoes', 'fresh-alphonso-mangoes', 'FreshHarvest', 'Handpicked Ratnagiri Alphonso mangoes, naturally ripened with rich golden pulp and sweet aroma.', '1 kg', 'QK-FV-001', 420.00, 349.00, 17.00, 48, 10, '/uploads/products/fresh-alphonso-mangoes.svg', 4.9, 214, 1, 1, 1, 1),
(2, 1, 'Organic Red Tomatoes', 'organic-red-tomatoes', 'FarmRoots', 'Juicy, vine-ripened red tomatoes ideal for curries, salads, and fresh chutneys.', '500 g', 'QK-FV-002', 45.00, 32.00, 29.00, 120, 15, '/uploads/products/organic-red-tomatoes.svg', 4.6, 189, 1, 1, 0, 1),
(3, 1, 'Robusta Bananas', 'robusta-bananas', 'FreshHarvest', 'Naturally sweet potassium-rich bananas picked at optimal ripeness for daily snacking.', '6 pcs', 'QK-FV-003', 55.00, 42.00, 24.00, 95, 15, '/uploads/products/robusta-bananas.svg', 4.7, 302, 1, 0, 1, 1),
(4, 1, 'Baby Spinach Leaves', 'baby-spinach-leaves', 'GreenCrate', 'Triple-washed tender baby spinach leaves ready for smoothies, sautes, and salads.', '250 g', 'QK-FV-004', 60.00, 48.00, 20.00, 8, 12, '/uploads/products/baby-spinach-leaves.svg', 4.5, 76, 0, 0, 1, 1),
(5, 1, 'Crisp Shimla Apples', 'crisp-shimla-apples', 'OrchardGold', 'Fresh Himalayan Shimla apples with crisp snap and balanced sweet-tart flavour.', '4 pcs (500 g)', 'QK-FV-005', 165.00, 139.00, 16.00, 62, 10, '/uploads/products/crisp-shimla-apples.svg', 4.8, 145, 0, 1, 1, 1),

-- 2. Dairy, Bread & Eggs
(6, 2, 'Amul Taaza Toned Milk', 'amul-taaza-toned-milk', 'Amul', 'Pasteurised toned milk packed fresh every morning, rich in calcium and protein.', '1 L', 'QK-DB-001', 56.00, 54.00, 4.00, 150, 25, '/uploads/products/amul-taaza-toned-milk.svg', 4.8, 540, 1, 1, 1, 1),
(7, 2, 'Amul Malai Fresh Paneer', 'amul-malai-fresh-paneer', 'Amul', 'Soft and creamy cottage cheese cubes crafted from pure cow & buffalo milk.', '200 g', 'QK-DB-002', 95.00, 85.00, 11.00, 55, 12, '/uploads/products/amul-malai-fresh-paneer.svg', 4.7, 288, 1, 1, 0, 1),
(8, 2, 'Farm Fresh Brown Eggs', 'farm-fresh-brown-eggs', 'Eggoz', 'Nutritious free-range brown eggs rich in Omega-3, hygienically UV-sanitized.', '12 pcs', 'QK-DB-003', 130.00, 109.00, 16.00, 42, 10, '/uploads/products/farm-fresh-brown-eggs.svg', 4.8, 211, 1, 0, 1, 1),
(9, 2, 'Whole Wheat Sandwich Bread', 'whole-wheat-sandwich-bread', 'Modern Bake', 'Soft, fibre-rich 100% atta sandwich bread with zero maida and no artificial colours.', '400 g', 'QK-DB-004', 55.00, 49.00, 11.00, 68, 15, '/uploads/products/whole-wheat-sandwich-bread.svg', 4.5, 164, 0, 1, 0, 1),
(10, 2, 'Greek Style Natural Curd', 'greek-style-natural-curd', 'Epigamia', 'Thick, velvety high-protein natural Greek yogurt with active probiotics.', '400 g', 'QK-DB-005', 110.00, 92.00, 16.00, 7, 10, '/uploads/products/greek-style-natural-curd.svg', 4.7, 132, 0, 0, 1, 1),

-- 3. Snacks & Munchies
(11, 3, 'Salted Kettle Potato Chips', 'salted-kettle-potato-chips', 'CrunchCo', 'Thick-cut farm potatoes slow-cooked in sunflower oil with a sprinkle of sea salt.', '150 g', 'QK-SM-001', 90.00, 69.00, 23.00, 88, 15, '/uploads/products/salted-kettle-potato-chips.svg', 4.6, 193, 1, 1, 0, 1),
(12, 3, 'Peri Peri Roasted Makhana', 'peri-peri-roasted-makhana', 'NutriPop', 'Air-roasted lotus seeds dusted with zesty peri peri spice blend. Light and crunchy.', '80 g', 'QK-SM-002', 149.00, 119.00, 20.00, 64, 12, '/uploads/products/peri-peri-roasted-makhana.svg', 4.7, 148, 1, 0, 1, 1),
(13, 3, 'Bikaneri Bhujia Sev', 'bikaneri-bhujia-sev', 'Haldirams', 'Classic crispy moth-bean and gram-flour bhujia spiced with authentic Rajasthani masalas.', '400 g', 'QK-SM-003', 135.00, 115.00, 15.00, 92, 15, '/uploads/products/bikaneri-bhujia-sev.svg', 4.8, 326, 1, 1, 1, 1),
(14, 3, 'Nacho Cheese Tortilla Chips', 'nacho-cheese-tortilla-chips', 'Cornitos', 'Stone-ground corn tortilla crisps loaded with tangy cheddar cheese seasoning.', '150 g', 'QK-SM-004', 99.00, 79.00, 20.00, 70, 12, '/uploads/products/nacho-cheese-tortilla-chips.svg', 4.5, 112, 0, 0, 1, 1),
(15, 3, 'Classic Salted Peanuts', 'classic-salted-peanuts', 'Haldirams', 'Golden roasted peanuts with just the right crunch for evening chai and movie nights.', '200 g', 'QK-SM-005', 65.00, 55.00, 15.00, 110, 15, '/uploads/products/classic-salted-peanuts.svg', 4.6, 89, 0, 0, 0, 1),

-- 4. Cold Drinks & Juices
(16, 4, 'Cold Pressed Valencia Orange Juice', 'cold-pressed-valencia-orange-juice', 'RawPress', '100% cold-pressed Valencia oranges with zero added sugar or preservatives.', '1 L', 'QK-CD-001', 210.00, 169.00, 20.00, 44, 10, '/uploads/products/cold-pressed-valencia-orange-juice.svg', 4.8, 174, 1, 1, 1, 1),
(17, 4, 'Tender Coconut Water', 'tender-coconut-water', 'PaperBoat', 'Refreshing natural tender coconut water packed with electrolytes for instant hydration.', '200 ml x 4', 'QK-CD-002', 140.00, 118.00, 16.00, 76, 12, '/uploads/products/tender-coconut-water.svg', 4.7, 156, 1, 0, 1, 1),
(18, 4, 'Sparkling Classic Cola', 'sparkling-classic-cola', 'Coca-Cola', 'Ice-cold crisp sparkling cola beverage perfect for parties and chilled refreshments.', '750 ml', 'QK-CD-003', 45.00, 40.00, 11.00, 180, 25, '/uploads/products/sparkling-classic-cola.svg', 4.6, 412, 1, 1, 0, 1),
(19, 4, 'Peach Iced Tea', 'peach-iced-tea', 'Lipton', 'Cool brewed black tea blended with sweet summer peach flavour.', '500 ml', 'QK-CD-004', 60.00, 52.00, 13.00, 90, 15, '/uploads/products/peach-iced-tea.svg', 4.5, 98, 0, 0, 1, 1),
(20, 4, 'Nitro Cold Brew Coffee Can', 'nitro-cold-brew-coffee-can', 'SleepyOwl', 'Smooth dark-roast Arabica cold brew coffee ready to sip straight from the fridge.', '250 ml', 'QK-CD-005', 120.00, 99.00, 18.00, 6, 10, '/uploads/products/nitro-cold-brew-coffee-can.svg', 4.8, 84, 0, 1, 1, 1),

-- 5. Breakfast & Instant Food
(21, 5, 'Rolled Gluten-Free Oats', 'rolled-gluten-free-oats', 'Quaker', 'Hearty 100% wholegrain rolled oats for overnight oats, bowls, and smoothies.', '1 kg', 'QK-BI-001', 260.00, 215.00, 17.00, 74, 12, '/uploads/products/rolled-gluten-free-oats.svg', 4.7, 236, 1, 1, 1, 1),
(22, 5, 'Masala Instant Noodles Pack', 'masala-instant-noodles-pack', 'Maggi', 'Classic 2-minute masala noodles loved by everyone. Value family pack of 6.', '420 g (6 Pack)', 'QK-BI-002', 90.00, 82.00, 9.00, 160, 25, '/uploads/products/masala-instant-noodles-pack.svg', 4.9, 620, 1, 1, 0, 1),
(23, 5, 'Crunchy Peanut Butter', 'crunchy-peanut-butter', 'Pintola', 'High-protein unsweetened crunchy peanut butter made from roasted bold peanuts.', '510 g', 'QK-BI-003', 249.00, 199.00, 20.00, 58, 10, '/uploads/products/crunchy-peanut-butter.svg', 4.8, 275, 1, 1, 1, 1),
(24, 5, 'Almond & Honey Granola', 'almond-honey-granola', 'TrueElements', 'Baked whole oats clustered with roasted almonds, flax seeds, and wildflower honey.', '400 g', 'QK-BI-004', 295.00, 239.00, 19.00, 39, 10, '/uploads/products/almond-honey-granola.svg', 4.6, 118, 0, 0, 1, 1),
(25, 5, 'Instant Poha Cup', 'instant-poha-cup', 'MTR', 'Authentic Maharashtrian flattened rice breakfast cup ready in 3 minutes with hot water.', '60 g x 2', 'QK-BI-005', 110.00, 95.00, 14.00, 66, 12, '/uploads/products/instant-poha-cup.svg', 4.5, 92, 0, 0, 0, 1),

-- 6. Bakery & Biscuits
(26, 6, 'Belgian Choco Chip Cookies', 'belgian-choco-chip-cookies', 'BakeryCraft', 'Crisp golden cookies generously loaded with dark Belgian chocolate chunks.', '200 g', 'QK-BB-001', 160.00, 129.00, 19.00, 62, 10, '/uploads/products/belgian-choco-chip-cookies.svg', 4.8, 194, 1, 1, 1, 1),
(27, 6, 'Artisan Butter Croissants', 'artisan-butter-croissants', 'OvenFresh', 'Flaky, golden-brown French-style croissants layered with real cultured butter.', '2 pcs', 'QK-BB-002', 140.00, 115.00, 18.00, 24, 10, '/uploads/products/artisan-butter-croissants.svg', 4.7, 116, 1, 0, 1, 1),
(28, 6, 'Digestive High Fibre Biscuits', 'digestive-high-fibre-biscuits', 'Britannia', 'Wholesome wheat digestive biscuits crafted with extra dietary fibre for tea time.', '400 g', 'QK-BB-003', 100.00, 82.00, 18.00, 112, 15, '/uploads/products/digestive-high-fibre-biscuits.svg', 4.6, 205, 0, 1, 0, 1),
(29, 6, 'Cardamom Elaichi Rusk', 'cardamom-elaichi-rusk', 'Britannia', 'Twice-baked crispy toast rusks infused with aromatic green cardamom.', '300 g', 'QK-BB-004', 70.00, 58.00, 17.00, 85, 12, '/uploads/products/cardamom-elaichi-rusk.svg', 4.5, 134, 0, 0, 0, 1),
(30, 6, 'Garlic Herb Multigrain Lavash', 'garlic-herb-multigrain-lavash', 'OvenFresh', 'Crisp flatbread crackers seasoned with roasted garlic and Mediterranean herbs.', '120 g', 'QK-BB-005', 130.00, 105.00, 19.00, 46, 10, '/uploads/products/garlic-herb-multigrain-lavash.svg', 4.6, 68, 0, 0, 1, 1),

-- 7. Atta, Rice & Dal
(31, 7, 'Chakki Fresh Whole Wheat Atta', 'chakki-fresh-whole-wheat-atta', 'Aashirvaad', '100% MP sharbati wheat ground slow for soft, fluffy rotis that stay tender longer.', '5 kg', 'QK-AR-001', 285.00, 249.00, 13.00, 65, 12, '/uploads/products/chakki-fresh-whole-wheat-atta.svg', 4.8, 410, 1, 1, 1, 1),
(32, 7, 'Royal Aged Basmati Rice', 'royal-aged-basmati-rice', 'India Gate', 'Extra-long slender basmati grains aged 2 years for fragrant biryanis and pulaos.', '1 kg', 'QK-AR-002', 175.00, 145.00, 17.00, 84, 15, '/uploads/products/royal-aged-basmati-rice.svg', 4.8, 290, 1, 1, 1, 1),
(33, 7, 'Unpolished Toor Dal', 'unpolished-toor-dal', 'Tata Sampann', 'Protein-rich unpolished yellow pigeon peas with natural aroma and quick cooking time.', '1 kg', 'QK-AR-003', 210.00, 179.00, 15.00, 72, 12, '/uploads/products/unpolished-toor-dal.svg', 4.7, 198, 1, 0, 1, 1),
(34, 7, 'Organic Moong Dal Yellow', 'organic-moong-dal-yellow', '24 Mantra', 'Certified organic split yellow moong dal ideal for khichdi, dal tadka, and soups.', '500 g', 'QK-AR-004', 120.00, 99.00, 18.00, 54, 10, '/uploads/products/organic-moong-dal-yellow.svg', 4.6, 124, 0, 0, 0, 1),
(35, 7, 'Sona Masoori Steam Rice', 'sona-masoori-steam-rice', 'Daawat', 'Lightweight aromatic everyday rice cultivated in fertile southern river plains.', '5 kg', 'QK-AR-005', 410.00, 359.00, 12.00, 40, 10, '/uploads/products/sona-masoori-steam-rice.svg', 4.7, 162, 0, 1, 0, 1),

-- 8. Masala & Dry Fruits
(36, 8, 'California Raw Almonds', 'california-raw-almonds', 'Happilo', 'Premium crunchy California almonds packed fresh for daily nutrition and snacking.', '500 g', 'QK-MD-001', 540.00, 429.00, 21.00, 52, 10, '/uploads/products/california-raw-almonds.svg', 4.8, 318, 1, 1, 1, 1),
(37, 8, 'Whole W240 Cashews', 'whole-w240-cashews', 'Happilo', 'King-size creamy white whole cashews ideal for snacking, gifting, and rich gravies.', '250 g', 'QK-MD-002', 360.00, 289.00, 20.00, 48, 10, '/uploads/products/whole-w240-cashews.svg', 4.8, 201, 1, 1, 0, 1),
(38, 8, 'Lakadong Turmeric Powder', 'lakadong-turmeric-powder', 'Tata Sampann', 'High-curcumin pure golden turmeric powder sourced directly from Meghalaya farms.', '200 g', 'QK-MD-003', 110.00, 89.00, 19.00, 96, 15, '/uploads/products/lakadong-turmeric-powder.svg', 4.7, 144, 0, 1, 1, 1),
(39, 8, 'Kashmiri Red Chilli Powder', 'kashmiri-red-chilli-powder', 'Everest', 'Vibrant deep-red chilli powder delivering rich colour and gentle aromatic warmth.', '200 g', 'QK-MD-004', 155.00, 129.00, 17.00, 88, 12, '/uploads/products/kashmiri-red-chilli-powder.svg', 4.7, 172, 0, 0, 0, 1),
(40, 8, 'Royal Garam Masala Blend', 'royal-garam-masala-blend', 'MDH', 'Freshly roasted blend of cardamom, clove, cinnamon, and nutmeg for aromatic curries.', '100 g', 'QK-MD-005', 115.00, 98.00, 15.00, 9, 12, '/uploads/products/royal-garam-masala-blend.svg', 4.8, 224, 0, 0, 1, 1),

-- 9. Personal Care
(41, 9, 'Vitamin C Hydrating Face Wash', 'vitamin-c-hydrating-face-wash', 'Minimalist', 'Gentle sulphate-free gel cleanser enriched with Vitamin C and aloe for radiant skin.', '100 ml', 'QK-PC-001', 299.00, 249.00, 17.00, 56, 10, '/uploads/products/vitamin-c-hydrating-face-wash.svg', 4.7, 188, 1, 1, 1, 1),
(42, 9, 'Onion & Keratin Shampoo', 'onion-keratin-shampoo', 'Mamaearth', 'Nourishing anti-hairfall shampoo crafted with red onion oil and plant keratin.', '250 ml', 'QK-PC-002', 349.00, 279.00, 20.00, 45, 10, '/uploads/products/onion-keratin-shampoo.svg', 4.5, 154, 0, 1, 1, 1),
(43, 9, 'Total Care Mint Toothpaste', 'total-care-mint-toothpaste', 'Colgate', '12-hour germ shield with crisp cooling peppermint freshness for healthy gums.', '200 g', 'QK-PC-003', 140.00, 124.00, 11.00, 130, 20, '/uploads/products/total-care-mint-toothpaste.svg', 4.7, 342, 1, 1, 0, 1),
(44, 9, 'Shea Butter Body Lotion', 'shea-butter-body-lotion', 'Nivea', 'Deep-moisture fast-absorbing body lotion with pure shea butter for 48h softness.', '400 ml', 'QK-PC-004', 399.00, 319.00, 20.00, 38, 10, '/uploads/products/shea-butter-body-lotion.svg', 4.7, 167, 0, 0, 1, 1),
(45, 9, 'Lavender Refreshing Body Wash', 'lavender-refreshing-body-wash', 'Dove', 'Moisturising shower gel infused with calming French lavender and chamomile.', '250 ml', 'QK-PC-005', 225.00, 185.00, 18.00, 62, 10, '/uploads/products/lavender-refreshing-body-wash.svg', 4.6, 129, 0, 0, 0, 1),

-- 10. Household Essentials
(46, 10, 'Matic Front Load Liquid Detergent', 'matic-front-load-liquid-detergent', 'Surf Excel', 'Stain-busting liquid detergent formulated for high-efficiency front load machines.', '2 L', 'QK-HE-001', 495.00, 419.00, 15.00, 50, 10, '/uploads/products/matic-front-load-liquid-detergent.svg', 4.8, 286, 1, 1, 1, 1),
(47, 10, 'Lemon Dishwash Gel Bottle', 'lemon-dishwash-gel-bottle', 'Vim', 'Concentrated power of 100 lemons cuts tough grease effortlessly with sparkling finish.', '750 ml', 'QK-HE-002', 199.00, 165.00, 17.00, 84, 15, '/uploads/products/lemon-dishwash-gel-bottle.svg', 4.7, 250, 1, 1, 0, 1),
(48, 10, 'Ultra Soft Kitchen Towels', 'ultra-soft-kitchen-towels', 'Origami', 'Highly absorbent 2-ply embossed kitchen paper rolls for spills and cooking prep.', '4 Rolls', 'QK-HE-003', 260.00, 209.00, 20.00, 74, 12, '/uploads/products/ultra-soft-kitchen-towels.svg', 4.6, 118, 0, 0, 1, 1),
(49, 10, 'Citrus Floor Disinfectant', 'citrus-floor-disinfectant', 'Lizol', 'Kills 99.9% germs leaving floors gleaming with fresh citrus fragrance.', '1 L', 'QK-HE-004', 220.00, 189.00, 14.00, 68, 12, '/uploads/products/citrus-floor-disinfectant.svg', 4.7, 195, 0, 1, 0, 1),
(50, 10, 'Biodegradable Garbage Bags', 'biodegradable-garbage-bags', 'Shalimar', 'Leak-proof medium drawstring compostable trash liners for clean kitchens.', '30 Bags', 'QK-HE-005', 149.00, 119.00, 20.00, 5, 10, '/uploads/products/biodegradable-garbage-bags.svg', 4.5, 87, 0, 0, 1, 1),

-- 11. Baby Care
(51, 11, 'Ultra Soft Diaper Pants (M)', 'ultra-soft-diaper-pants-m', 'Pampers', 'Breathable cotton-soft diaper pants with 12-hour dryness and wetness indicator.', '50 pcs', 'QK-BC-001', 899.00, 749.00, 17.00, 34, 8, '/uploads/products/ultra-soft-diaper-pants-m.svg', 4.9, 264, 1, 1, 1, 1),
(52, 11, '99% Pure Water Baby Wipes', 'pure-water-baby-wipes', 'MotherSparsh', 'Unscented plant-derived water wipes gentle on newborn sensitive skin.', '72 Wipes', 'QK-BC-002', 249.00, 189.00, 24.00, 66, 12, '/uploads/products/pure-water-baby-wipes.svg', 4.8, 179, 0, 1, 1, 1),
(53, 11, 'Gentle Tear-Free Baby Wash', 'gentle-tear-free-baby-wash', 'Sebamed', 'pH 5.5 ultra-mild baby bath cleanser supporting delicate skin barrier development.', '200 ml', 'QK-BC-003', 420.00, 359.00, 15.00, 28, 8, '/uploads/products/gentle-tear-free-baby-wash.svg', 4.8, 122, 0, 0, 1, 1),
(54, 11, 'Organic Apple Oats Baby Cereal', 'organic-apple-oats-baby-cereal', 'Cerelac', 'Iron-fortified wholesome stage-2 cereal with real apple and toasted oats.', '300 g', 'QK-BC-004', 285.00, 249.00, 13.00, 42, 10, '/uploads/products/organic-apple-oats-baby-cereal.svg', 4.7, 146, 0, 0, 0, 1),
(55, 11, 'Soothing Baby Rash Cream', 'soothing-baby-rash-cream', 'Himalaya', 'Almond oil and zinc oxide formula protects and soothes delicate diaper area.', '100 g', 'QK-BC-005', 165.00, 139.00, 16.00, 54, 10, '/uploads/products/soothing-baby-rash-cream.svg', 4.6, 98, 0, 0, 0, 1),

-- 12. Pet Care
(56, 12, 'Adult Dog Chicken & Rice Food', 'adult-dog-chicken-rice-food', 'Pedigree', 'Balanced complete dry kibble rich in protein, omega fatty acids, and calcium.', '1.2 kg', 'QK-PT-001', 399.00, 339.00, 15.00, 44, 10, '/uploads/products/adult-dog-chicken-rice-food.svg', 4.8, 184, 1, 1, 1, 1),
(57, 12, 'Ocean Fish Cat Dry Food', 'ocean-fish-cat-dry-food', 'Whiskas', 'Crunchy fish-flavoured pockets formulated for glossy coat and bright eyes.', '1.2 kg', 'QK-PT-002', 440.00, 375.00, 15.00, 36, 10, '/uploads/products/ocean-fish-cat-dry-food.svg', 4.7, 138, 0, 1, 1, 1),
(58, 12, 'Peanut Butter Dog Dental Chews', 'peanut-butter-dog-dental-chews', 'Drools', 'Daily tartar-control chew sticks dogs love with refreshing mint & peanut flavour.', '180 g', 'QK-PT-003', 199.00, 159.00, 20.00, 62, 10, '/uploads/products/peanut-butter-dog-dental-chews.svg', 4.7, 112, 0, 0, 1, 1),
(59, 12, 'Clumping Bentonite Cat Litter', 'clumping-bentonite-cat-litter', 'PurePet', 'Fast-clumping odour-locking lavender scented natural bentonite cat litter.', '5 kg', 'QK-PT-004', 499.00, 399.00, 20.00, 8, 10, '/uploads/products/clumping-bentonite-cat-litter.svg', 4.6, 94, 0, 0, 0, 1),
(60, 12, 'Oatmeal Anti-Itch Pet Shampoo', 'oatmeal-anti-itch-pet-shampoo', 'CaptainZack', 'Tear-free soothing oatmeal & tea tree cleanser for shiny, tangle-free fur.', '200 ml', 'QK-PT-005', 325.00, 265.00, 18.00, 31, 8, '/uploads/products/oatmeal-anti-itch-pet-shampoo.svg', 4.7, 76, 0, 0, 0, 1);

INSERT INTO `coupons` (`id`, `code`, `title`, `description`, `discount_percent`, `min_order_amount`, `max_discount_amount`, `usage_limit`, `used_count`, `expires_at`, `is_active`) VALUES
(1, 'QUICK100', 'Flat 20% Off Welcome Offer', 'Get 20% off up to ₹100 on your first QuickKart order above ₹299.', 20.00, 299.00, 100.00, 500, 14, DATE_ADD(NOW(), INTERVAL 180 DAY), 1),
(2, 'FRESH15', '15% Off Fresh Groceries', 'Save 15% up to ₹150 on fresh essentials above ₹499.', 15.00, 499.00, 150.00, 300, 8, DATE_ADD(NOW(), INTERVAL 120 DAY), 1),
(3, 'WEEKEND25', 'Weekend Mega Saver', 'Flat 25% off up to ₹200 on orders above ₹799.', 25.00, 799.00, 200.00, 200, 5, DATE_ADD(NOW(), INTERVAL 90 DAY), 1),
(4, 'SNACK10', '10% Off Munchies', 'Enjoy 10% off up to ₹60 on quick snack runs above ₹199.', 10.00, 199.00, 60.00, 1000, 21, DATE_ADD(NOW(), INTERVAL 365 DAY), 1);

-- Seed Sample Orders (for rich Admin analytics, Customer history, and Delivery panel)
INSERT INTO `orders`
  (`id`, `order_number`, `user_id`, `address_id`, `delivery_partner_id`, `shipping_address_snapshot`, `delivery_instructions`, `subtotal`, `product_discount`, `coupon_id`, `coupon_code`, `coupon_discount`, `delivery_fee`, `handling_fee`, `total_amount`, `payment_method`, `payment_status`, `status`, `estimated_delivery_minutes`, `placed_at`, `confirmed_at`, `packed_at`, `out_for_delivery_at`, `delivered_at`, `created_at`)
VALUES
(1, 'QK-20261218-1001', 4, 1, 1,
 JSON_OBJECT('label','Home','recipient_name','Ananya Sharma','phone','9876543213','address_line1','Flat 402, Palm Grove Residency','address_line2','12th Main, Koramangala 4th Block','landmark','Near Sony World Signal','city','Bengaluru','state','Karnataka','pincode','560034'),
 'Leave at door, ring bell once.', 627.00, 117.00, 1, 'QUICK100', 100.00, 0.00, 5.00, 532.00, 'razorpay', 'paid', 'delivered', 12,
 DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(2, 'QK-20261219-1002', 5, 3, 2,
 JSON_OBJECT('label','Home','recipient_name','Rohan Verma','phone','9876543214','address_line1','House 18, 5th Cross, Indiranagar','address_line2','100 Feet Road','landmark','Near CMH Metro Station','city','Bengaluru','state','Karnataka','pincode','560038'),
 'Call when at gate.', 469.00, 88.00, NULL, NULL, 0.00, 0.00, 5.00, 474.00, 'upi', 'paid', 'delivered', 14,
 DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY)),
(3, 'QK-20261220-1003', 4, 1, 1,
 JSON_OBJECT('label','Home','recipient_name','Ananya Sharma','phone','9876543213','address_line1','Flat 402, Palm Grove Residency','address_line2','12th Main, Koramangala 4th Block','landmark','Near Sony World Signal','city','Bengaluru','state','Karnataka','pincode','560034'),
 'Hand over directly.', 511.00, 82.00, NULL, NULL, 0.00, 0.00, 5.00, 516.00, 'cod', 'pending', 'out_for_delivery', 10,
 DATE_SUB(NOW(), INTERVAL 18 MINUTE), DATE_SUB(NOW(), INTERVAL 15 MINUTE), DATE_SUB(NOW(), INTERVAL 10 MINUTE), DATE_SUB(NOW(), INTERVAL 6 MINUTE), NULL, DATE_SUB(NOW(), INTERVAL 18 MINUTE)),
(4, 'QK-20261215-1004', 5, 3, 1,
 JSON_OBJECT('label','Home','recipient_name','Rohan Verma','phone','9876543214','address_line1','House 18, 5th Cross, Indiranagar','address_line2','100 Feet Road','landmark','Near CMH Metro Station','city','Bengaluru','state','Karnataka','pincode','560038'),
 '', 843.00, 152.00, 2, 'FRESH15', 126.45, 0.00, 5.00, 721.55, 'razorpay', 'paid', 'delivered', 11,
 DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),
(5, 'QK-20261220-1005', 4, 2, NULL,
 JSON_OBJECT('label','Work','recipient_name','Ananya Sharma','phone','9876543213','address_line1','Tower B, 6th Floor, Prestige Tech Park','address_line2','Outer Ring Road, Marathahalli','landmark','Opposite Bellandur Gate','city','Bengaluru','state','Karnataka','pincode','560103'),
 'Drop at reception desk.', 268.00, 48.00, NULL, NULL, 0.00, 25.00, 5.00, 298.00, 'upi', 'paid', 'preparing_order', 12,
 DATE_SUB(NOW(), INTERVAL 5 MINUTE), DATE_SUB(NOW(), INTERVAL 3 MINUTE), NULL, NULL, NULL, DATE_SUB(NOW(), INTERVAL 5 MINUTE));

INSERT INTO `order_items` (`order_id`, `product_id`, `product_name`, `product_brand`, `product_unit`, `product_image`, `original_price`, `unit_price`, `quantity`, `total_price`) VALUES
(1, 1, 'Fresh Alphonso Mangoes', 'FreshHarvest', '1 kg', '/uploads/products/fresh-alphonso-mangoes.svg', 420.00, 349.00, 1, 349.00),
(1, 6, 'Amul Taaza Toned Milk', 'Amul', '1 L', '/uploads/products/amul-taaza-toned-milk.svg', 56.00, 54.00, 2, 108.00),
(1, 7, 'Amul Malai Fresh Paneer', 'Amul', '200 g', '/uploads/products/amul-malai-fresh-paneer.svg', 95.00, 85.00, 2, 170.00),
(2, 16, 'Cold Pressed Valencia Orange Juice', 'RawPress', '1 L', '/uploads/products/cold-pressed-valencia-orange-juice.svg', 210.00, 169.00, 1, 169.00),
(2, 23, 'Crunchy Peanut Butter', 'Pintola', '510 g', '/uploads/products/crunchy-peanut-butter.svg', 249.00, 199.00, 1, 199.00),
(2, 11, 'Salted Kettle Potato Chips', 'CrunchCo', '150 g', '/uploads/products/salted-kettle-potato-chips.svg', 90.00, 69.00, 1, 69.00),
(2, 2, 'Organic Red Tomatoes', 'FarmRoots', '500 g', '/uploads/products/organic-red-tomatoes.svg', 45.00, 32.00, 1, 32.00),
(3, 31, 'Chakki Fresh Whole Wheat Atta', 'Aashirvaad', '5 kg', '/uploads/products/chakki-fresh-whole-wheat-atta.svg', 285.00, 249.00, 1, 249.00),
(3, 13, 'Bikaneri Bhujia Sev', 'Haldirams', '400 g', '/uploads/products/bikaneri-bhujia-sev.svg', 135.00, 115.00, 1, 115.00),
(3, 22, 'Masala Instant Noodles Pack', 'Maggi', '420 g (6 Pack)', '/uploads/products/masala-instant-noodles-pack.svg', 90.00, 82.00, 1, 82.00),
(3, 11, 'Salted Kettle Potato Chips', 'CrunchCo', '150 g', '/uploads/products/salted-kettle-potato-chips.svg', 90.00, 65.00, 1, 65.00),
(4, 36, 'California Raw Almonds', 'Happilo', '500 g', '/uploads/products/california-raw-almonds.svg', 540.00, 429.00, 1, 429.00),
(4, 46, 'Matic Front Load Liquid Detergent', 'Surf Excel', '2 L', '/uploads/products/matic-front-load-liquid-detergent.svg', 495.00, 414.00, 1, 414.00),
(5, 8, 'Farm Fresh Brown Eggs', 'Eggoz', '12 pcs', '/uploads/products/farm-fresh-brown-eggs.svg', 130.00, 109.00, 1, 109.00),
(5, 27, 'Artisan Butter Croissants', 'OvenFresh', '2 pcs', '/uploads/products/artisan-butter-croissants.svg', 140.00, 115.00, 1, 115.00),
(5, 3, 'Robusta Bananas', 'FreshHarvest', '6 pcs', '/uploads/products/robusta-bananas.svg', 55.00, 44.00, 1, 44.00);

INSERT INTO `payments` (`order_id`, `user_id`, `payment_method`, `amount`, `currency`, `status`, `razorpay_order_id`, `razorpay_payment_id`, `upi_id`, `transaction_ref`, `paid_at`, `created_at`) VALUES
(1, 4, 'razorpay', 532.00, 'INR', 'paid', 'order_QK_test_1001', 'pay_QK_test_1001', NULL, 'TXN-QK-1001', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(2, 5, 'upi', 474.00, 'INR', 'paid', NULL, NULL, 'rohan@okaxis', 'UPI-QK-1002', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY)),
(3, 4, 'cod', 516.00, 'INR', 'pending', NULL, NULL, NULL, 'COD-QK-1003', NULL, DATE_SUB(NOW(), INTERVAL 18 MINUTE)),
(4, 5, 'razorpay', 721.55, 'INR', 'paid', 'order_QK_test_1004', 'pay_QK_test_1004', NULL, 'TXN-QK-1004', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),
(5, 4, 'upi', 298.00, 'INR', 'paid', NULL, NULL, 'ananya@ybl', 'UPI-QK-1005', DATE_SUB(NOW(), INTERVAL 5 MINUTE), DATE_SUB(NOW(), INTERVAL 5 MINUTE));

INSERT INTO `delivery_assignments` (`order_id`, `delivery_partner_id`, `status`, `delivery_earning`, `assigned_at`, `accepted_at`, `picked_up_at`, `out_for_delivery_at`, `delivered_at`) VALUES
(1, 1, 'delivered', 35.00, DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),
(2, 2, 'delivered', 35.00, DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY)),
(3, 1, 'out_for_delivery', 40.00, DATE_SUB(NOW(), INTERVAL 15 MINUTE), DATE_SUB(NOW(), INTERVAL 13 MINUTE), DATE_SUB(NOW(), INTERVAL 9 MINUTE), DATE_SUB(NOW(), INTERVAL 6 MINUTE), NULL),
(4, 1, 'delivered', 45.00, DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY));

INSERT INTO `coupon_usage` (`coupon_id`, `user_id`, `order_id`, `discount_amount`) VALUES
(1, 4, 1, 100.00),
(2, 5, 4, 126.45);

INSERT INTO `carts` (`id`, `user_id`) VALUES (1, 4), (2, 5);
INSERT INTO `wishlists` (`id`, `user_id`) VALUES (1, 4), (2, 5);
INSERT INTO `wishlist_items` (`wishlist_id`, `product_id`) VALUES (1, 1), (1, 16), (1, 36);

INSERT INTO `reviews` (`product_id`, `user_id`, `rating`, `title`, `comment`) VALUES
(1, 4, 5, 'Super sweet & fresh!', 'Arrived in 9 minutes and smelled amazing. Every mango was ripe and juicy.'),
(6, 5, 5, 'Always chilled', 'Delivered cold right on time for morning tea.'),
(16, 4, 5, 'Tastes freshly squeezed', 'Zero sugar taste, super refreshing after workouts.'),
(31, 5, 5, 'Softest rotis', 'Authentic chakki wheat, fresh pack date.'),
(36, 4, 4, 'Crunchy and clean', 'Very good quality almonds in resealable pouch.');

INSERT INTO `inventory_logs` (`product_id`, `change_quantity`, `previous_stock`, `new_stock`, `reason`, `note`, `performed_by`) VALUES
(1, 48, 0, 48, 'initial_stock', 'Initial dark store inventory load', 1),
(4, 8, 0, 8, 'initial_stock', 'Low stock alert item - restock soon', 1),
(10, 7, 0, 7, 'initial_stock', 'Low stock alert item - restock soon', 1),
(20, 6, 0, 6, 'initial_stock', 'Low stock alert item - restock soon', 1),
(40, 9, 0, 9, 'initial_stock', 'Low stock alert item - restock soon', 1),
(50, 5, 0, 5, 'initial_stock', 'Low stock alert item - restock soon', 1),
(59, 8, 0, 8, 'initial_stock', 'Low stock alert item - restock soon', 1);
