-- Insert dummy categories
INSERT INTO categories (id, name, slug, description) VALUES
('cat_1', 'Birthday Cakes', 'birthday-cakes', 'Perfect cakes for birthdays'),
('cat_2', 'Wedding Cakes', 'wedding-cakes', 'Elegant cakes for your special day'),
('cat_3', 'Bento Cakes', 'bento-cakes', 'Cute and small bento cakes');

-- Insert dummy products
INSERT INTO products (id, category_id, name, slug, description, base_price, image_url) VALUES
('prod_1', 'cat_1', 'Strawberry Dream Cake', 'strawberry-dream', 'A beautiful pink strawberry cake with fresh cream.', 3500.00, '/images/strawberry_dream_cake_1790580134016.jpg'),
('prod_2', 'cat_1', 'Chocolate Truffle Cake', 'chocolate-truffle', 'Rich chocolate layers covered in ganache.', 4200.00, '/images/chocolate_truffle_cake_1790580187766.jpg'),
('prod_3', 'cat_3', 'Mini Heart Bento', 'mini-heart-bento', 'Cute heart-shaped bento cake perfect for a gift.', 1500.00, '/images/bento_cake_1790580260808.jpg'),
('prod_4', 'cat_2', 'Classic White Wedding', 'classic-white-wedding', 'Three-tier elegant white wedding cake.', 15000.00, '/images/wedding_cake_1790580287448.jpg');
