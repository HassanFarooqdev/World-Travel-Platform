"""
Seed the database with demo data — international + Pakistan tours.
Safe to re-run: every insert checks for existing records first.
"""
import os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))

from app.database import engine, Base, SessionLocal
from app.models.user import User
from app.models.tour import Tour, TourCategory, TourImage
from app.models.booking import Booking
from app.models.payment import Payment
from app.models.payment import Review
from app.core.security import hash_password

Base.metadata.create_all(bind=engine)
db = SessionLocal()

# ─── Admin user ────────────────────────────────────────────────────────────────
if not db.query(User).filter(User.email == "admin@travel.com").first():
    admin = User(
        first_name="Admin", last_name="User",
        email="admin@travel.com", phone="+923001234567",
        password_hash=hash_password("Admin@123"),
        role="super_admin", is_active=True, is_email_verified=True
    )
    db.add(admin)
    db.commit()
    print("Admin user created: admin@travel.com / Admin@123")

# ─── Categories ────────────────────────────────────────────────────────────────
cats = [
    ("Adventure",     "adventure",    "🧗"),
    ("Cultural",      "cultural",     "🏛️"),
    ("Beach & Island","beach-island", "🏝️"),
    ("Mountain",      "mountain",     "⛰️"),
    ("City Tours",    "city-tours",   "🏙️"),
    ("Wildlife",      "wildlife",     "🦁"),
    ("Honeymoon",     "honeymoon",    "💑"),
    ("Family",        "family",       "👨‍👩‍👧‍👦"),
    ("Pakistan",      "pakistan",     "🇵🇰"),
]
cat_map = {}
for name, slug, icon in cats:
    c = db.query(TourCategory).filter(TourCategory.slug == slug).first()
    if not c:
        c = TourCategory(name=name, slug=slug, icon=icon, is_active=True)
        db.add(c); db.commit(); db.refresh(c)
    cat_map[slug] = c.id
print(f"{len(cats)} categories ready")

# ─── Tours ─────────────────────────────────────────────────────────────────────
tours_data = [

    # ── International tours ────────────────────────────────────────────────────
    {
        "title": "Bali Paradise Explorer",
        "slug": "bali-paradise-explorer",
        "description": "Experience the magical island of Bali with its stunning temples, lush rice terraces, vibrant culture, and pristine beaches. This 7-day journey takes you through the spiritual heart of Bali, including visits to ancient temples, traditional villages, and world-class beach resorts.",
        "short_description": "Discover Bali's temples, rice terraces & beaches in 7 magical days.",
        "category_id": cat_map["beach-island"],
        "destination": "Bali", "country": "Indonesia",
        "duration_days": 7, "duration_nights": 6,
        "price": 1299.00, "discounted_price": 999.00, "discount_percentage": 23,
        "max_participants": 20, "available_seats": 15,
        "featured": True, "status": "active",
        "cover_image_url": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800",
        "includes": '["Airport transfers","6 nights hotel","Daily breakfast","English guide","Entrance fees","Snorkeling equipment"]',
        "highlights": '["Tanah Lot Temple sunset","Ubud Monkey Forest","Tegalalang Rice Terrace","Mount Batur sunrise","Nusa Penida tour"]',
        "difficulty_level": "easy", "tour_type": "group",
    },
    {
        "title": "Swiss Alps Adventure",
        "slug": "swiss-alps-adventure",
        "description": "Embark on an unforgettable journey through the majestic Swiss Alps. Experience world-class skiing and breathtaking mountain views.",
        "short_description": "Conquer the Swiss Alps with skiing, hiking & stunning panoramas.",
        "category_id": cat_map["mountain"],
        "destination": "Swiss Alps", "country": "Switzerland",
        "duration_days": 10, "duration_nights": 9,
        "price": 3499.00, "discounted_price": 2999.00, "discount_percentage": 14,
        "max_participants": 15, "available_seats": 8,
        "featured": True, "status": "active",
        "cover_image_url": "https://images.unsplash.com/photo-1531310197839-ccf54634509e?w=800",
        "includes": '["Round-trip flights","9 nights luxury hotel","All meals","Ski equipment rental","Ski instructor","Mountain railway passes"]',
        "highlights": '["Jungfraujoch - Top of Europe","Skiing in Verbier","Grindelwald glacier walk","Interlaken paragliding","Lucerne city tour"]',
        "difficulty_level": "moderate", "tour_type": "group",
    },
    {
        "title": "Egyptian Wonders Tour",
        "slug": "egyptian-wonders-tour",
        "description": "Journey back in time to explore the ancient wonders of Egypt. Visit the Pyramids of Giza, the Sphinx, Valley of the Kings, and cruise the Nile River.",
        "short_description": "Uncover Egypt's ancient mysteries — pyramids, Nile cruise & more.",
        "category_id": cat_map["cultural"],
        "destination": "Cairo & Luxor", "country": "Egypt",
        "duration_days": 8, "duration_nights": 7,
        "price": 1899.00, "discounted_price": None, "discount_percentage": 0,
        "max_participants": 25, "available_seats": 20,
        "featured": False, "status": "active",
        "cover_image_url": "https://images.unsplash.com/photo-1539768942893-daf53e448371?w=800",
        "includes": '["International flights","7 nights hotel + Nile cruise","All meals","Private guide","All entrance fees","Air-conditioned transport"]',
        "highlights": '["Pyramids of Giza & Sphinx","Valley of the Kings","Karnak Temple","Nile cruise","Egyptian Museum","Abu Simbel temples"]',
        "difficulty_level": "easy", "tour_type": "group",
    },
    {
        "title": "Tokyo & Kyoto Cultural Journey",
        "slug": "tokyo-kyoto-cultural-journey",
        "description": "Immerse yourself in the fascinating blend of ultra-modern and ancient Japan. From Tokyo's neon-lit streets to Kyoto's serene temples.",
        "short_description": "Experience the perfect blend of modern Tokyo and ancient Kyoto.",
        "category_id": cat_map["cultural"],
        "destination": "Tokyo & Kyoto", "country": "Japan",
        "duration_days": 9, "duration_nights": 8,
        "price": 2799.00, "discounted_price": 2499.00, "discount_percentage": 11,
        "max_participants": 18, "available_seats": 12,
        "featured": True, "status": "active",
        "cover_image_url": "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800",
        "includes": '["Return flights","8 nights hotels","Daily breakfast","JR Rail Pass","English guide","Tea ceremony experience"]',
        "highlights": '["Shibuya crossing & Harajuku","Mount Fuji day trip","Kyoto temples & geisha district","Osaka street food","Bullet train experience"]',
        "difficulty_level": "easy", "tour_type": "group",
    },
    {
        "title": "Maldives Honeymoon Escape",
        "slug": "maldives-honeymoon-escape",
        "description": "Celebrate your love in the world's most romantic destination. Overwater bungalows, crystal-clear lagoons, private beach dinners.",
        "short_description": "Romantic overwater bungalow escape in paradise — just for two.",
        "category_id": cat_map["honeymoon"],
        "destination": "Male Atoll", "country": "Maldives",
        "duration_days": 6, "duration_nights": 5,
        "price": 4599.00, "discounted_price": 3999.00, "discount_percentage": 13,
        "max_participants": 10, "available_seats": 5,
        "featured": True, "status": "active",
        "cover_image_url": "https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800",
        "includes": '["Return flights","5 nights overwater bungalow","All-inclusive meals","Snorkeling equipment","Sunset cruise","Couples spa"]',
        "highlights": '["Private overwater bungalow","Coral reef snorkeling","Sunset dolphin cruise","Private beach dinner","Couples spa","Island hopping"]',
        "difficulty_level": "easy", "tour_type": "private",
    },
    {
        "title": "African Safari Expedition",
        "slug": "african-safari-expedition",
        "description": "Witness the raw beauty of Africa on this ultimate safari expedition through Kenya and Tanzania. See the Big Five and Great Migration.",
        "short_description": "Witness the Big Five and Great Migration on an epic African safari.",
        "category_id": cat_map["wildlife"],
        "destination": "Masai Mara & Serengeti", "country": "Kenya & Tanzania",
        "duration_days": 12, "duration_nights": 11,
        "price": 5999.00, "discounted_price": 5499.00, "discount_percentage": 8,
        "max_participants": 12, "available_seats": 7,
        "featured": False, "status": "active",
        "cover_image_url": "https://images.unsplash.com/photo-1523805009345-7448845a9e53?w=800",
        "includes": '["Return international flights","11 nights luxury camps","All meals & park fees","Professional safari guide","Game drives twice daily","Visa assistance"]',
        "highlights": '["Big Five game viewing","Great Wildebeest Migration","Masai village visit","Hot air balloon safari","Ngorongoro Crater","Lake Nakuru flamingos"]',
        "difficulty_level": "moderate", "tour_type": "group",
    },

    # ── Pakistan Tours ─────────────────────────────────────────────────────────
    {
        "title": "Naran Kaghan Valley Adventure",
        "slug": "naran-kaghan-valley-adventure",
        "description": "Explore the breathtaking Kaghan Valley — one of Pakistan's most beautiful mountain destinations. Journey from Balakot through lush green forests to the stunning Saif-ul-Mulook Lake at 3,224m elevation, passing crystal-clear rivers, thundering waterfalls, and snow-capped peaks. The valley is dotted with traditional Gujjar villages, alpine meadows full of wildflowers, and abundant wildlife.",
        "short_description": "Trek to Saif-ul-Mulook Lake through Pakistan's most scenic mountain valley.",
        "category_id": cat_map["pakistan"],
        "destination": "Naran, Kaghan Valley", "country": "Pakistan",
        "duration_days": 5, "duration_nights": 4,
        "price": 199.00, "discounted_price": 159.00, "discount_percentage": 20,
        "max_participants": 20, "available_seats": 16,
        "featured": True, "status": "active",
        "cover_image_url": "https://images.unsplash.com/photo-1586348943529-beaae6c28db9?w=800",
        "includes": '["4 nights hotel/guesthouse","Daily breakfast & dinner","4WD jeep transport","Local guide","National Park entry fee","Emergency first aid"]',
        "excludes": '["Personal expenses","Lunch","Travel insurance","Horse riding fees"]',
        "highlights": '["Saif-ul-Mulook Lake at 3224m","Lulusar Lake and Dodipatsar","Babusar Top (4170m)","Ansoo Lake hike","Local Gujjar village visit","Night sky photography"]',
        "difficulty_level": "moderate", "tour_type": "group",
    },
    {
        "title": "Hunza Valley Silk Road Explorer",
        "slug": "hunza-valley-silk-road-explorer",
        "description": "Discover the legendary Hunza Valley — a paradise hidden among the world's highest mountain ranges. Drive the famous Karakoram Highway (KKH), the 8th wonder of the world, flanked by Rakaposhi (7,788m), Ultar Sar, and Lady Finger peaks. Visit the ancient Baltit Fort, Altit Fort, and the famous Eagles Nest viewpoint for a panoramic view of five valleys. Experience the unique Burusho culture, famous cherry blossoms (spring), and golden autumn foliage.",
        "short_description": "Drive the legendary KKH to Hunza — forts, glaciers & towering peaks.",
        "category_id": cat_map["pakistan"],
        "destination": "Hunza Valley, Gilgit-Baltistan", "country": "Pakistan",
        "duration_days": 7, "duration_nights": 6,
        "price": 299.00, "discounted_price": 249.00, "discount_percentage": 17,
        "max_participants": 18, "available_seats": 14,
        "featured": True, "status": "active",
        "cover_image_url": "https://images.unsplash.com/photo-1606820854416-439b3305ff39?w=800",
        "includes": '["6 nights hotel in Hunza","All meals","Karakoram Highway transport","Local expert guide","Baltit & Altit Fort tickets","Attabad Lake boat ride"]',
        "excludes": '["Airfare to Gilgit","Personal expenses","Optional activities","Travel insurance"]',
        "highlights": '["Eagles Nest panoramic viewpoint","Baltit Fort (900 years old)","Attabad Lake boat cruise","Rakaposhi viewpoint","Borith Lake trek","Passu Cones & Glacier"]',
        "difficulty_level": "easy", "tour_type": "group",
    },
    {
        "title": "Skardu & Deosai Plains Expedition",
        "slug": "skardu-deosai-plains-expedition",
        "description": "Venture into the Skardu valley — gateway to K2, the world's second-highest peak — and the magical Deosai National Park, the world's second-highest plateau. Visit the ancient Kharpocho Fort overlooking the mighty Indus River, cruise the turquoise Satpara Lake, and spend a night under a billion stars on the vast Deosai Plains where Himalayan brown bears roam free.",
        "short_description": "K2 base camp gateway — Deosai Plains, Satpara Lake & Kharpocho Fort.",
        "category_id": cat_map["pakistan"],
        "destination": "Skardu, Gilgit-Baltistan", "country": "Pakistan",
        "duration_days": 8, "duration_nights": 7,
        "price": 349.00, "discounted_price": 299.00, "discount_percentage": 14,
        "max_participants": 15, "available_seats": 10,
        "featured": True, "status": "active",
        "cover_image_url": "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800",
        "includes": '["7 nights accommodation","All meals","Jeep transfers","Expert mountain guide","Deosai Plains camping gear","Satpara Lake boat ride","Park permits"]',
        "excludes": '["Airfare to Skardu","Travel insurance","Personal trekking gear","Alcoholic beverages"]',
        "highlights": '["Deosai Plains (world 2nd highest plateau)","Kharpocho Fort","Satpara Lake","Sheosar Lake at 4142m","Blind Lake","Himalayan brown bear sighting","K2 & Broad Peak views"]',
        "difficulty_level": "moderate", "tour_type": "group",
    },
    {
        "title": "Swat Valley — Switzerland of Pakistan",
        "slug": "swat-valley-switzerland-pakistan",
        "description": "Called the 'Switzerland of Asia,' Swat Valley offers lush green meadows, rushing rivers, pine forests, and snow-capped peaks. Visit the ancient Buddhist ruins of Butkara Stupa, the bustling bazaars of Mingora, the crystal-clear Mahodand Lake, and the scenic Ushu Forest. In winter the valley transforms into a snowy wonderland perfect for skiing at Malam Jabba.",
        "short_description": "Lush valleys, Buddhist ruins & alpine lakes — Pakistan's Switzerland.",
        "category_id": cat_map["pakistan"],
        "destination": "Swat Valley, KPK", "country": "Pakistan",
        "duration_days": 4, "duration_nights": 3,
        "price": 149.00, "discounted_price": 119.00, "discount_percentage": 20,
        "max_participants": 25, "available_seats": 20,
        "featured": False, "status": "active",
        "cover_image_url": "https://images.unsplash.com/photo-1598091383021-15ddea10925d?w=800",
        "includes": '["3 nights hotel in Mingora/Kalam","Daily breakfast","Transport by AC coach","Local guide","Mahodand Lake jeep trip","Museum entry fees"]',
        "excludes": '["Lunch & dinner (except breakfast)","Personal expenses","Skiing charges at Malam Jabba"]',
        "highlights": '["Mahodand Lake hike","Ushu Forest walk","Butkara Stupa Buddhist ruins","Malam Jabba ski resort","Kalam village & waterfall","White River Swat"]',
        "difficulty_level": "easy", "tour_type": "group",
    },
    {
        "title": "Lahore Heritage & Food Trail",
        "slug": "lahore-heritage-food-trail",
        "description": "Explore the cultural heart of Pakistan — Lahore, the city of gardens, mughals, and incredible food. Walk through the magnificent Badshahi Mosque, the Lahore Fort (a UNESCO World Heritage Site), and the vibrant Walled City bazaars. End each evening at the legendary Gawalmandi Food Street tasting world-famous Pakistani cuisine — from Nihari and Haleem to Lahori fish.",
        "short_description": "Mughal forts, UNESCO sites & world-famous Lahori cuisine in 3 days.",
        "category_id": cat_map["cultural"],
        "destination": "Lahore, Punjab", "country": "Pakistan",
        "duration_days": 3, "duration_nights": 2,
        "price": 89.00, "discounted_price": 69.00, "discount_percentage": 22,
        "max_participants": 30, "available_seats": 25,
        "featured": True, "status": "active",
        "cover_image_url": "https://images.unsplash.com/photo-1567604130959-7b2c8ae7b74d?w=800",
        "includes": '["2 nights 4-star hotel","Daily breakfast","All monument entry fees","Expert heritage guide","Gawalmandi food tour","Tonga (horse-carriage) ride in Walled City","Airport transfers"]',
        "excludes": '["Lunch & dinner (food tour included one evening)","Shopping","Personal expenses"]',
        "highlights": '["Badshahi Mosque (17th century)","Lahore Fort & Sheesh Mahal (UNESCO)","Walled City of Lahore","Shalimar Gardens","Gawalmandi Food Street","Anarkali Bazaar shopping"]',
        "difficulty_level": "easy", "tour_type": "group",
    },
    {
        "title": "Fairy Meadows & Nanga Parbat Base Camp",
        "slug": "fairy-meadows-nanga-parbat",
        "description": "Trek to Fairy Meadows — voted one of the world's most beautiful camping spots — and stand at the base of Nanga Parbat (8,126m), the Killer Mountain and the 9th highest peak on Earth. The trail winds through dense pine forests, wildflower meadows, and glacial moraines offering some of the most spectacular mountain scenery on the planet. This is a true bucket-list adventure.",
        "short_description": "Camp at the world's most beautiful meadow below Nanga Parbat (8,126m).",
        "category_id": cat_map["adventure"],
        "destination": "Fairy Meadows, Gilgit-Baltistan", "country": "Pakistan",
        "duration_days": 6, "duration_nights": 5,
        "price": 259.00, "discounted_price": 219.00, "discount_percentage": 15,
        "max_participants": 12, "available_seats": 8,
        "featured": True, "status": "active",
        "cover_image_url": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800",
        "includes": '["5 nights camping with tents & sleeping bags","All meals (camp-cooked)","Jeep transfer to Raikot Bridge","Expert trekking guide & porter","First aid kit","Permits"]',
        "excludes": '["Personal trekking gear","Travel insurance","Tips for guide & porter","Transport to Chilas/Raikot Bridge"]',
        "highlights": '["Fairy Meadows campsite","Nanga Parbat Base Camp (3600m)","Raikot Glacier view","Sunrise over Nanga Parbat","Pine forest trail","Stargazing at altitude"]',
        "difficulty_level": "challenging", "tour_type": "group",
    },
    {
        "title": "Neelum Valley & Shounter Lake",
        "slug": "neelum-valley-shounter-lake",
        "description": "The Neelum Valley in Azad Kashmir is a hidden gem — 245 km of pristine river, dense forests, and mountain hamlets. The river Neelum flows the entire length of the valley, flanked by forested mountains on both sides. Visit Keran, Sharda, Kel, and the remote Shounter Lake accessible only by a challenging mountain trek. Experience authentic Kashmiri hospitality and cuisine.",
        "short_description": "Azad Kashmir's hidden gem — 245km of river, forests & remote lakes.",
        "category_id": cat_map["pakistan"],
        "destination": "Neelum Valley, Azad Kashmir", "country": "Pakistan",
        "duration_days": 5, "duration_nights": 4,
        "price": 179.00, "discounted_price": 149.00, "discount_percentage": 17,
        "max_participants": 20, "available_seats": 15,
        "featured": False, "status": "active",
        "cover_image_url": "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800",
        "includes": '["4 nights guesthouses","Daily breakfast & dinner","4WD jeep on valley roads","Local AJK guide","Shounter Lake jeep/horse arrangement","Keran bridge visit"]',
        "excludes": '["Personal expenses","Lunch","Horse riding fees at Shounter","Travel insurance"]',
        "highlights": '["Shounter Lake remote trek","Sharda Fort & ancient university ruins","Kel village & suspension bridge","Keran twin villages across LoC","Ratti Gali Lake (optional)","Trout fishing"]',
        "difficulty_level": "moderate", "tour_type": "group",
    },
    {
        "title": "Chitral & Kalash Valley Cultural Tour",
        "slug": "chitral-kalash-valley-cultural-tour",
        "description": "Journey to the ancient Kalash tribe — one of the world's last remaining pagan civilizations — living in the remote valleys of Chitral. The Kalash people have their own unique language, religion, and colorful festivals. Visit all three Kalash valleys (Bumburet, Rumbur, and Birir), the magnificent Chitral Fort, and the high Shandur Pass — known as the roof of the world — where the world's highest polo tournament is held.",
        "short_description": "Meet the ancient Kalash tribe — a unique living civilization in Chitral.",
        "category_id": cat_map["cultural"],
        "destination": "Chitral & Kalash Valleys, KPK", "country": "Pakistan",
        "duration_days": 7, "duration_nights": 6,
        "price": 279.00, "discounted_price": 239.00, "discount_percentage": 14,
        "max_participants": 15, "available_seats": 12,
        "featured": False, "status": "active",
        "cover_image_url": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
        "includes": '["6 nights hotel & guesthouses","All meals","Private van transport","Cultural expert guide","Chitral Fort entry","Kalash Museum visit"]',
        "excludes": '["Airfare to Chitral","Personal expenses","Traditional Kalash dress rental","Travel insurance"]',
        "highlights": '["Kalash Valleys (Bumburet, Rumbur, Birir)","Kalash Festival if in season","Chitral Fort & Shahi Mosque","Shandur Pass (3734m)","Tirich Mir (7708m) viewpoint","Kafir Kalash dance & music"]',
        "difficulty_level": "moderate", "tour_type": "group",
    },
    {
        "title": "Murree & Patriata Family Getaway",
        "slug": "murree-patriata-family-getaway",
        "description": "Pakistan's most beloved hill station — Murree — offers cool mountain air, colonial-era charm, and stunning views of the Himalayas, just 69km from Islamabad. Walk the famous Mall Road lined with colorful shops, take the Patriata (New Murree) chairlift and cable car, and explore the surrounding Galyat area — Nathia Gali, Ayubia, and Dungagali. Perfect for families and couples.",
        "short_description": "Pakistan's favourite hill station — cool air, cable cars & Mall Road.",
        "category_id": cat_map["family"],
        "destination": "Murree & Galyat, Punjab", "country": "Pakistan",
        "duration_days": 3, "duration_nights": 2,
        "price": 99.00, "discounted_price": 79.00, "discount_percentage": 20,
        "max_participants": 30, "available_seats": 22,
        "featured": False, "status": "active",
        "cover_image_url": "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800",
        "includes": '["2 nights hotel on Mall Road","Daily breakfast","AC transport from Islamabad","Patriata cable car tickets","Ayubia chairlift","Local guide"]',
        "excludes": '["Lunch & dinner","Personal shopping","Horse riding"]',
        "highlights": '["Patriata cable car & chairlift","Pindi Point panoramic view","Ayubia National Park walk","Nathia Gali pine forest","Mall Road shopping & local food","Bhurban Palace viewpoint"]',
        "difficulty_level": "easy", "tour_type": "family",
    },
    {
        "title": "Gilgit-Baltistan 14-Day Grand Tour",
        "slug": "gilgit-baltistan-grand-tour",
        "description": "The ultimate Pakistan adventure — a 14-day grand circuit through the entire Gilgit-Baltistan region covering Gilgit, Hunza, Gulmit, Passu, Khunjerab Pass (4,693m — the world's highest paved international border crossing), Shimshal Valley, Skardu, Deosai, and the mighty Karakoram range. Drive the full length of the Karakoram Highway and witness four 8000m peaks in one tour.",
        "short_description": "14 days across GB — KKH, Khunjerab Pass, Hunza, Skardu & Deosai.",
        "category_id": cat_map["adventure"],
        "destination": "Gilgit-Baltistan", "country": "Pakistan",
        "duration_days": 14, "duration_nights": 13,
        "price": 649.00, "discounted_price": 549.00, "discount_percentage": 15,
        "max_participants": 12, "available_seats": 8,
        "featured": True, "status": "active",
        "cover_image_url": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
        "includes": '["13 nights hotels & guesthouses","All meals","4WD jeep + KKH bus transport","Senior mountain guide","All permits & park fees","Khunjerab border crossing","Deosai camping"]',
        "excludes": '["Airfare to Gilgit","Personal trekking gear","Travel insurance","Optional activities"]',
        "highlights": '["Khunjerab Pass (4693m)","Attabad Lake","Eagles Nest Hunza","Passu Cones & Batura Glacier","Deosai Plains camping","Satpara Lake","Shangrila Resort","Kharpocho Fort","K2 viewpoint from Concordia (optional)"]',
        "difficulty_level": "challenging", "tour_type": "group",
    },
    {
        "title": "Islamabad & Rawalpindi City Tour",
        "slug": "islamabad-rawalpindi-city-tour",
        "description": "Explore the capital city of Pakistan — Islamabad, one of the most planned and beautiful capitals in Asia — alongside its twin city Rawalpindi. Visit the stunning Faisal Mosque (the 4th largest in the world), Daman-e-Koh viewpoint, Margalla Hills, the ancient Rawat Fort, and the bustling Raja Bazaar. A perfect short city break packed with history, nature, and culture.",
        "short_description": "Pakistan's green capital — Faisal Mosque, Margalla Hills & Rawalpindi bazaars.",
        "category_id": cat_map["city-tours"],
        "destination": "Islamabad & Rawalpindi", "country": "Pakistan",
        "duration_days": 2, "duration_nights": 1,
        "price": 59.00, "discounted_price": 49.00, "discount_percentage": 17,
        "max_participants": 30, "available_seats": 25,
        "featured": False, "status": "active",
        "cover_image_url": "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800",
        "includes": '["1 night hotel","Breakfast","AC transport throughout","City guide","Faisal Mosque visit","Lok Virsa Museum entry"]',
        "excludes": '["Lunch & dinner","Personal expenses","Shopping"]',
        "highlights": '["Faisal Mosque (4th largest in world)","Daman-e-Koh & Margalla Hills","Pakistan Monument","Shakarparian viewpoint","Raja Bazaar Rawalpindi","Rawat Fort ruins"]',
        "difficulty_level": "easy", "tour_type": "group",
    },
]

added = 0
for td in tours_data:
    if not db.query(Tour).filter(Tour.slug == td["slug"]).first():
        t = Tour(**td)
        db.add(t); db.commit()
        added += 1

total = db.query(Tour).count()
print(f"{added} new tours added — {total} total tours in database")

db.close()
print("\nDatabase seeded successfully!")
print("  Admin : admin@travel.com / Admin@123")
print(f"  Tours : {total} (including {sum(1 for t in tours_data if 'Pakistan' in t['country'])} Pakistan tours)")
