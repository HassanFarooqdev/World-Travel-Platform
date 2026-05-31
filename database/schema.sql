-- ============================================================
-- TRAVEL AND TOUR MANAGEMENT SYSTEM - DATABASE SCHEMA
-- ============================================================

CREATE DATABASE IF NOT EXISTS travel_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE travel_db;

-- ============================================================
-- TABLE: tour_categories
-- ============================================================
CREATE TABLE tour_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(100),
    image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- TABLE: users
-- ============================================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin', 'super_admin') DEFAULT 'user',
    avatar_url VARCHAR(500),
    date_of_birth DATE,
    gender ENUM('male', 'female', 'other'),
    nationality VARCHAR(100),
    passport_number VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    is_email_verified BOOLEAN DEFAULT FALSE,
    email_verification_token VARCHAR(255),
    password_reset_token VARCHAR(255),
    password_reset_expires DATETIME,
    last_login DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);

-- ============================================================
-- TABLE: tours
-- ============================================================
CREATE TABLE tours (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT NOT NULL,
    short_description VARCHAR(500),
    category_id INT,
    destination VARCHAR(255) NOT NULL,
    country VARCHAR(100) NOT NULL,
    duration_days INT NOT NULL,
    duration_nights INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    discounted_price DECIMAL(10,2),
    discount_percentage INT DEFAULT 0,
    max_participants INT DEFAULT 20,
    available_seats INT DEFAULT 20,
    difficulty_level ENUM('easy', 'moderate', 'challenging', 'extreme') DEFAULT 'moderate',
    tour_type ENUM('group', 'private', 'custom') DEFAULT 'group',
    status ENUM('active', 'inactive', 'sold_out', 'cancelled') DEFAULT 'active',
    featured BOOLEAN DEFAULT FALSE,
    cover_image_url VARCHAR(500),
    departure_city VARCHAR(100),
    includes TEXT COMMENT 'JSON array of included services',
    excludes TEXT COMMENT 'JSON array of excluded services',
    itinerary TEXT COMMENT 'JSON array of day-by-day itinerary',
    highlights TEXT COMMENT 'JSON array of tour highlights',
    requirements TEXT COMMENT 'JSON array of requirements',
    languages VARCHAR(255),
    rating_avg DECIMAL(3,2) DEFAULT 0.00,
    rating_count INT DEFAULT 0,
    views_count INT DEFAULT 0,
    bookings_count INT DEFAULT 0,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES tour_categories(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_destination (destination),
    INDEX idx_price (price),
    INDEX idx_status (status),
    INDEX idx_featured (featured),
    FULLTEXT INDEX idx_search (title, description, destination)
);

-- ============================================================
-- TABLE: tour_images
-- ============================================================
CREATE TABLE tour_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tour_id INT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    caption VARCHAR(255),
    is_primary BOOLEAN DEFAULT FALSE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tour_id) REFERENCES tours(id) ON DELETE CASCADE,
    INDEX idx_tour_id (tour_id)
);

-- ============================================================
-- TABLE: tour_schedules
-- ============================================================
CREATE TABLE tour_schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tour_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    available_seats INT NOT NULL,
    booked_seats INT DEFAULT 0,
    price_override DECIMAL(10,2) NULL COMMENT 'Override price for specific dates',
    status ENUM('available', 'limited', 'sold_out', 'cancelled') DEFAULT 'available',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tour_id) REFERENCES tours(id) ON DELETE CASCADE,
    INDEX idx_tour_dates (tour_id, start_date)
);

-- ============================================================
-- TABLE: bookings
-- ============================================================
CREATE TABLE bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_reference VARCHAR(20) NOT NULL UNIQUE,
    user_id INT NOT NULL,
    tour_id INT NOT NULL,
    schedule_id INT,
    num_adults INT DEFAULT 1,
    num_children INT DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    final_amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status ENUM('pending', 'confirmed', 'cancelled', 'completed', 'refunded') DEFAULT 'pending',
    payment_status ENUM('unpaid', 'partial', 'paid', 'refunded') DEFAULT 'unpaid',
    special_requests TEXT,
    admin_notes TEXT,
    booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    travel_date DATE,
    cancelled_at DATETIME,
    cancellation_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (tour_id) REFERENCES tours(id) ON DELETE CASCADE,
    FOREIGN KEY (schedule_id) REFERENCES tour_schedules(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_tour_id (tour_id),
    INDEX idx_status (status),
    INDEX idx_booking_ref (booking_reference)
);

-- ============================================================
-- TABLE: booking_passengers
-- ============================================================
CREATE TABLE booking_passengers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    gender ENUM('male', 'female', 'other'),
    passport_number VARCHAR(50),
    nationality VARCHAR(100),
    type ENUM('adult', 'child') DEFAULT 'adult',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- ============================================================
-- TABLE: payments
-- ============================================================
CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    payment_reference VARCHAR(50) NOT NULL UNIQUE,
    booking_id INT NOT NULL,
    user_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method ENUM('stripe', 'paypal', 'bank_transfer', 'cash') NOT NULL,
    payment_intent_id VARCHAR(255) COMMENT 'Stripe payment intent ID',
    transaction_id VARCHAR(255),
    status ENUM('pending', 'processing', 'succeeded', 'failed', 'refunded', 'cancelled') DEFAULT 'pending',
    stripe_charge_id VARCHAR(255),
    card_last_four VARCHAR(4),
    card_brand VARCHAR(50),
    receipt_url VARCHAR(500),
    failure_message TEXT,
    metadata TEXT COMMENT 'JSON extra data',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_booking_id (booking_id),
    INDEX idx_status (status)
);

-- ============================================================
-- TABLE: reviews
-- ============================================================
CREATE TABLE reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tour_id INT NOT NULL,
    user_id INT NOT NULL,
    booking_id INT,
    rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title VARCHAR(255),
    comment TEXT NOT NULL,
    photos TEXT COMMENT 'JSON array of photo URLs',
    is_verified BOOLEAN DEFAULT FALSE,
    is_published BOOLEAN DEFAULT TRUE,
    helpful_count INT DEFAULT 0,
    admin_reply TEXT,
    admin_reply_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (tour_id) REFERENCES tours(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
    UNIQUE KEY unique_user_tour (user_id, tour_id),
    INDEX idx_tour_id (tour_id),
    INDEX idx_rating (rating)
);

-- ============================================================
-- TABLE: newsletter_subscribers
-- ============================================================
CREATE TABLE newsletter_subscribers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(200),
    is_active BOOLEAN DEFAULT TRUE,
    subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    unsubscribed_at DATETIME,
    INDEX idx_email (email)
);

-- ============================================================
-- TABLE: faqs
-- ============================================================
CREATE TABLE faqs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    category VARCHAR(100),
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- TABLE: chatbot_logs
-- ============================================================
CREATE TABLE chatbot_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(100) NOT NULL,
    user_id INT,
    user_message TEXT NOT NULL,
    bot_response TEXT NOT NULL,
    intent VARCHAR(100),
    confidence DECIMAL(5,4),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_session (session_id),
    INDEX idx_user_id (user_id)
);

-- ============================================================
-- TABLE: site_settings
-- ============================================================
CREATE TABLE site_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT,
    setting_type ENUM('text', 'number', 'boolean', 'json', 'image') DEFAULT 'text',
    description VARCHAR(255),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- SEED DATA: Default admin user
-- ============================================================
INSERT INTO users (first_name, last_name, email, phone, password_hash, role, is_active, is_email_verified)
VALUES ('Admin', 'User', 'admin@travel.com', '+1234567890',
        '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewLyOKCPZC8G2g6q', -- Admin@123
        'admin', TRUE, TRUE);

-- ============================================================
-- SEED DATA: Tour categories
-- ============================================================
INSERT INTO tour_categories (name, slug, description, icon) VALUES
('Adventure', 'adventure', 'Thrilling outdoor adventures and extreme sports', '🧗'),
('Cultural', 'cultural', 'Explore rich cultures, history and heritage', '🏛️'),
('Beach & Island', 'beach-island', 'Relaxing beach getaways and island hopping', '🏝️'),
('Mountain', 'mountain', 'Scenic mountain treks and highland experiences', '⛰️'),
('City Tours', 'city-tours', 'Urban exploration and city discovery tours', '🏙️'),
('Wildlife', 'wildlife', 'Safari and wildlife encounters in nature', '🦁'),
('Honeymoon', 'honeymoon', 'Romantic getaways for couples', '💑'),
('Family', 'family', 'Fun-filled family vacation packages', '👨‍👩‍👧‍👦');

-- ============================================================
-- SEED DATA: Sample tours
-- ============================================================
INSERT INTO tours (title, slug, description, short_description, category_id, destination, country,
    duration_days, duration_nights, price, discounted_price, discount_percentage,
    max_participants, available_seats, featured, cover_image_url,
    includes, highlights, difficulty_level, tour_type, status) VALUES

('Bali Paradise Explorer', 'bali-paradise-explorer',
'Experience the magical island of Bali with its stunning temples, lush rice terraces, vibrant culture, and pristine beaches. This comprehensive tour covers the best of Bali including Ubud, Seminyak, and Nusa Penida.',
'Discover Bali''s temples, rice terraces & beaches in 7 magical days.',
3, 'Bali', 'Indonesia', 7, 6, 1299.00, 999.00, 23,
20, 15, TRUE,
'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
'["Airport transfers", "6 nights hotel accommodation", "Daily breakfast", "English speaking guide", "All entrance fees", "Snorkeling equipment"]',
'["Tanah Lot Temple sunset", "Ubud Monkey Forest", "Tegalalang Rice Terrace", "Mount Batur sunrise hike", "Nusa Penida island tour", "Traditional Kecak dance show"]',
'easy', 'group', 'active'),

('Swiss Alps Adventure', 'swiss-alps-adventure',
'Embark on an unforgettable journey through the majestic Swiss Alps. Experience world-class skiing, breathtaking mountain views, charming Swiss villages, and luxury mountain lodges.',
'Conquer the Swiss Alps with skiing, hiking & stunning panoramas.',
4, 'Swiss Alps', 'Switzerland', 10, 9, 3499.00, 2999.00, 14,
15, 8, TRUE,
'https://images.unsplash.com/photo-1531310197839-ccf54634509e?w=800',
'["Round-trip flights", "9 nights luxury hotel", "All meals included", "Ski equipment rental", "Professional ski instructor", "Mountain railway passes"]',
'["Jungfraujoch - Top of Europe", "Skiing in Verbier", "Grindelwald glacier walk", "Interlaken paragliding", "Lucerne city tour", "Swiss chocolate factory visit"]',
'moderate', 'group', 'active'),

('Egyptian Wonders Tour', 'egyptian-wonders-tour',
'Journey back in time to explore the ancient wonders of Egypt. Visit the magnificent Pyramids of Giza, the Sphinx, Valley of the Kings, and cruise the legendary Nile River.',
'Uncover Egypt''s ancient mysteries — pyramids, Nile cruise & more.',
2, 'Cairo & Luxor', 'Egypt', 8, 7, 1899.00, NULL, 0,
25, 20, FALSE,
'https://images.unsplash.com/photo-1539768942893-daf53e448371?w=800',
'["International flights", "7 nights hotel + Nile cruise", "All meals", "Private guide", "All entrance fees", "Air-conditioned transport"]',
'["Pyramids of Giza & Sphinx", "Valley of the Kings", "Karnak Temple", "Nile cruise", "Egyptian Museum", "Abu Simbel temples"]',
'easy', 'group', 'active'),

('Tokyo & Kyoto Cultural Journey', 'tokyo-kyoto-cultural-journey',
'Immerse yourself in the fascinating blend of ultra-modern and ancient Japan. From Tokyo''s neon-lit streets to Kyoto''s serene temples and traditional geisha districts.',
'Experience the perfect blend of modern Tokyo and ancient Kyoto.',
2, 'Tokyo & Kyoto', 'Japan', 9, 8, 2799.00, 2499.00, 11,
18, 12, TRUE,
'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
'["Return flights", "8 nights hotels", "Daily breakfast", "JR Rail Pass", "English guide", "Tea ceremony experience"]',
'["Shibuya crossing & Harajuku", "Mount Fuji day trip", "Kyoto temples & geisha district", "Osaka street food tour", "Bullet train experience", "Traditional ryokan stay"]',
'easy', 'group', 'active'),

('Maldives Honeymoon Escape', 'maldives-honeymoon-escape',
'Celebrate your love in the world''s most romantic destination. Overwater bungalows, crystal-clear lagoons, private beach dinners, and world-class diving in the Maldives.',
'Romantic overwater bungalow escape in paradise — just for two.',
7, 'Malé Atoll', 'Maldives', 6, 5, 4599.00, 3999.00, 13,
10, 5, TRUE,
'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800',
'["Return flights", "5 nights overwater bungalow", "All-inclusive meals", "Snorkeling equipment", "Sunset cruise", "Couples spa treatment"]',
'["Private overwater bungalow", "Coral reef snorkeling", "Sunset dolphin cruise", "Private beach dinner", "Couples spa", "Island hopping"]',
'easy', 'private', 'active'),

('African Safari Expedition', 'african-safari-expedition',
'Witness the raw beauty of Africa on this ultimate safari expedition through Kenya and Tanzania. See the Big Five, witness the Great Migration, and stay in luxury tented camps.',
'Witness the Big Five and Great Migration on an epic African safari.',
6, 'Masai Mara & Serengeti', 'Kenya & Tanzania', 12, 11, 5999.00, 5499.00, 8,
12, 7, FALSE,
'https://images.unsplash.com/photo-1523805009345-7448845a9e53?w=800',
'["Return international flights", "11 nights luxury camps", "All meals & park fees", "Professional safari guide", "Game drives twice daily", "Visa assistance"]',
'["Big Five game viewing", "Great Wildebeest Migration", "Masai village visit", "Hot air balloon safari", "Ngorongoro Crater", "Lake Nakuru flamingos"]',
'moderate', 'group', 'active');

-- ============================================================
-- SEED DATA: Tour images
-- ============================================================
INSERT INTO tour_images (tour_id, image_url, caption, is_primary, sort_order) VALUES
(1, 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800', 'Bali Rice Terraces', TRUE, 1),
(1, 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=800', 'Tanah Lot Temple', FALSE, 2),
(1, 'https://images.unsplash.com/photo-1604999333679-b86d54738315?w=800', 'Bali Beach', FALSE, 3),
(2, 'https://images.unsplash.com/photo-1531310197839-ccf54634509e?w=800', 'Swiss Alps', TRUE, 1),
(2, 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800', 'Mountain Village', FALSE, 2),
(3, 'https://images.unsplash.com/photo-1539768942893-daf53e448371?w=800', 'Pyramids of Giza', TRUE, 1),
(4, 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800', 'Tokyo Skyline', TRUE, 1),
(5, 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800', 'Maldives Bungalow', TRUE, 1),
(6, 'https://images.unsplash.com/photo-1523805009345-7448845a9e53?w=800', 'African Safari', TRUE, 1);

-- ============================================================
-- SEED DATA: FAQs
-- ============================================================
INSERT INTO faqs (question, answer, category, sort_order) VALUES
('What is included in the tour packages?', 'Most packages include accommodation, transportation, guided tours, and some meals. Each package has a detailed list of inclusions on its page.', 'General', 1),
('How do I make a booking?', 'Simply browse our tours, select your preferred package, choose a date, fill in passenger details, and complete the secure online payment.', 'Booking', 2),
('Can I cancel my booking?', 'Yes, cancellations are accepted up to 7 days before departure for a full refund. Cancellations within 7 days may incur charges. Please review our cancellation policy.', 'Booking', 3),
('Is travel insurance included?', 'Travel insurance is not included by default but we strongly recommend purchasing it. We can recommend reputable insurance providers.', 'General', 4),
('Do you offer group discounts?', 'Yes! Groups of 10 or more receive a 10% discount, and groups of 20+ receive a 15% discount. Contact us for custom group packages.', 'Pricing', 5),
('What payment methods do you accept?', 'We accept all major credit/debit cards (Visa, MasterCard, American Express) and PayPal through our secure Stripe payment gateway.', 'Payment', 6),
('How will I receive my booking confirmation?', 'An automatic email confirmation with your booking reference and itinerary details is sent immediately after successful payment.', 'Booking', 7),
('Are meals included?', 'Meal inclusions vary by package — check the "What''s Included" section of each tour. Generally, breakfasts are included in most packages.', 'General', 8);

-- ============================================================
-- SEED DATA: Site settings
-- ============================================================
INSERT INTO site_settings (setting_key, setting_value, setting_type, description) VALUES
('site_name', 'TravelWorld', 'text', 'Website name'),
('site_tagline', 'Discover the World with Us', 'text', 'Website tagline'),
('contact_email', 'info@travelworld.com', 'text', 'Contact email address'),
('contact_phone', '+1 (555) 123-4567', 'text', 'Contact phone number'),
('whatsapp_number', '+15551234567', 'text', 'WhatsApp number for contact'),
('currency', 'USD', 'text', 'Default currency'),
('stripe_mode', 'test', 'text', 'Stripe mode: test or live'),
('booking_confirmation_required', 'true', 'boolean', 'Require admin confirmation for bookings');
