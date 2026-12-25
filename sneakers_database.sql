CREATE DATABASE IF NOT EXISTS sneakers_catalog_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sneakers_catalog_db;

CREATE TABLE IF NOT EXISTS sneakers_products (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  price DECIMAL(10, 2) UNSIGNED NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sneakers_orders (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  total DECIMAL(10, 2) UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sneakers_order_items (
  order_id BIGINT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  product_name VARCHAR(180) NOT NULL,
  unit_price DECIMAL(10, 2) UNSIGNED NOT NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (order_id, product_id),
  CONSTRAINT fk_sneakers_order_items_order
    FOREIGN KEY (order_id) REFERENCES sneakers_orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_sneakers_order_items_product
    FOREIGN KEY (product_id) REFERENCES sneakers_products(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO sneakers_products (id, name, price, image_url) VALUES
  (1, 'Мужские Кроссовки Nike Blazer Mid Suede', 12999, 'public/sneakers/sneakers-1.jpg'),
  (2, 'Мужские Кроссовки Nike Air Max 270', 12999, 'public/sneakers/sneakers-2.jpg'),
  (3, 'Мужские Кроссовки Nike Blazer Mid Suede', 8499, 'public/sneakers/sneakers-3.jpg'),
  (4, 'Кроссовки Puma X Aka Boku Future Rider', 8999, 'public/sneakers/sneakers-4.jpg'),
  (5, 'Мужские Кроссовки Under Armour Curry 8', 15199, 'public/sneakers/sneakers-5.jpg'),
  (6, 'Мужские Кроссовки Nike Kyrie 7', 11299, 'public/sneakers/sneakers-6.jpg'),
  (7, 'Мужские Кроссовки Jordan Air Jordan 11', 10799, 'public/sneakers/sneakers-7.jpg'),
  (8, 'Мужские Кроссовки Nike LeBron XVIII', 16499, 'public/sneakers/sneakers-8.jpg'),
  (9, 'Мужские Кроссовки Nike Lebron XVIII Low', 13999, 'public/sneakers/sneakers-9.jpg'),
  (10, 'Мужские Кроссовки Nike Blazer Mid Suede', 8499, 'public/sneakers/sneakers-10.jpg'),
  (11, 'Кроссовки Puma X Aka Boku Future Rider', 8999, 'public/sneakers/sneakers-11.jpg'),
  (12, 'Мужские Кроссовки Nike Kyrie 7', 11299, 'public/sneakers/sneakers-12.jpg')
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  price = VALUES(price),
  image_url = VALUES(image_url);
