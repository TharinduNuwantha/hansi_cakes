-- Seed Admin User (Password: admin)
INSERT INTO users (id, first_name, last_name, email, phone, password_hash, role, is_verified) VALUES
('admin_1', 'Hansi', 'Admin', 'admin@hansicakes.com', '0771234567', '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918', 'admin', 1);

-- Seed Categories
INSERT INTO categories (id, name, slug, description) VALUES
('cat_1', 'Birthday Cakes', 'birthday-cakes', 'Perfect cakes for birthdays'),
('cat_2', 'Wedding Cakes', 'wedding-cakes', 'Elegant cakes for your special day'),
('cat_3', 'Cupcakes', 'cupcakes', 'Sweet little treats'),
('cat_4', 'Anniversary', 'anniversary', 'Celebrate your love');

-- Seed Products
INSERT INTO products (id, category_id, name, slug, description, base_price, image_url) VALUES
('prod_1', 'cat_1', 'Classic Chocolate Ribbon', 'classic-chocolate-ribbon', 'Rich chocolate cake with ribbon decoration', 4500, 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80'),
('prod_2', 'cat_2', 'Elegant White Rose', 'elegant-white-rose', 'Beautiful white wedding cake', 12500, 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&q=80'),
('prod_3', 'cat_3', 'Strawberry Vanilla Cupcakes', 'strawberry-vanilla-cupcakes', 'Set of 6 cupcakes', 1800, 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&q=80'),
('prod_4', 'cat_1', 'Black Forest Deluxe', 'black-forest-deluxe', 'Classic black forest with cherries', 5500, 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&q=80');
