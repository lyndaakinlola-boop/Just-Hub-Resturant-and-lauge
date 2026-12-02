-- ============================================================================
-- JUST EAT RESTAURANT & LOUNGE - Sample Seed Data
-- All menu & package prices are marked as sample demonstration prices until
-- confirmed by the restaurant administrator.
-- ============================================================================

insert into public.site_settings (id)
values (1)
on conflict (id) do nothing;

-- Menu Categories (A - I)
insert into public.menu_categories (slug, name, section_code, description, display_order, is_drink_category)
values
  ('nigerian-african-foods', 'Nigerian & African Foods', 'A', 'Authentic Nigerian classics, smoky party jollof, slow-simmered soups, swallows, and flame-grilled specialities.', 1, false),
  ('continental-meals', 'Continental Meals', 'B', 'Refined international favourites crafted with fresh herbs, succulent cuts, and rich sauces.', 2, false),
  ('confectionery-desserts', 'Confectionery & Desserts', 'C', 'Handcrafted cakes, warm pastries, chilled gelato, and seasonal fruit medleys.', 3, false),
  ('wines', 'Wines', 'D', 'Curated red, white, sparkling wines, and luxury champagne bottles served chilled or at cellar temperature.', 4, true),
  ('vodka', 'Vodka', 'E', 'Premium crisp and ultra-smooth vodkas available by the bottle for lounge tables.', 5, true),
  ('gin', 'Gin', 'F', 'Classic botanical and London dry gins paired with tonic, citrus, and aromatic garnishes.', 6, true),
  ('cocktails', 'Cocktails', 'G', 'Signature house-shaken cocktails balanced with fresh citrus, botanicals, and premium spirits.', 7, true),
  ('mocktails', 'Mocktails', 'H', 'Vibrant zero-proof fruit blends and refreshing botanical coolers.', 8, true),
  ('other-drinks', 'Other Drinks', 'I', 'Cold-pressed juices, classic Nigerian Chapman, milkshakes, soft drinks, and refreshments.', 9, true)
on conflict (slug) do nothing;

-- Seed Menu Items
with cats as (
  select id, slug from public.menu_categories
)
insert into public.menu_items (category_id, name, description, price_ngn, is_sample_price, image_url, is_popular, is_featured, is_available, display_order)
select c.id, v.name, v.description, v.price_ngn, true, v.image_url, v.is_popular, v.is_featured, true, v.display_order
from (
  values
    -- A. Nigerian & African Foods
    ('nigerian-african-foods', 'Jollof Rice', 'Smoky firewood-style Nigerian party jollof rice served with caramelized sweet plantain and aromatic spice.', 4500, '/images/food-jollof.jpg', true, true, 1),
    ('nigerian-african-foods', 'Fried Rice', 'Golden basmati fried rice tossed with sweet corn, carrots, green peas, diced liver, and savoury herbs.', 5000, '/images/food-jollof.jpg', true, false, 2),
    ('nigerian-african-foods', 'Ofada Rice and Sauce', 'Local unpolished Ofada rice paired with rich Ayamase green pepper sauce, assorted meats, and boiled egg.', 6500, '/images/food-nigerian-soups.jpg', true, true, 3),
    ('nigerian-african-foods', 'Egusi Soup', 'Richly simmered melon seed soup with spinach, stockfish, and tender beef (served separately from swallow).', 4500, '/images/food-nigerian-soups.jpg', true, false, 4),
    ('nigerian-african-foods', 'Efo Riro', 'Traditional Yoruba spinach stew cooked with palm oil, locust beans, bell peppers, and savoury seasoning.', 4500, '/images/food-nigerian-soups.jpg', false, false, 5),
    ('nigerian-african-foods', 'Vegetable Soup', 'Fresh fluted pumpkin and waterleaf medley simmered with traditional spices and succulent protein.', 4500, '/images/food-nigerian-soups.jpg', false, false, 6),
    ('nigerian-african-foods', 'Pounded Yam', 'Smooth, hand-pounded yam swallow served piping hot to pair with your favourite soup.', 2000, '/images/food-nigerian-soups.jpg', false, false, 7),
    ('nigerian-african-foods', 'Amala', 'Silky yam-flour swallow prepared to a light, airy finish.', 1500, '/images/food-nigerian-soups.jpg', false, false, 8),
    ('nigerian-african-foods', 'Fufu', 'Classic smooth fermented cassava swallow prepared fresh.', 1500, '/images/food-nigerian-soups.jpg', false, false, 9),
    ('nigerian-african-foods', 'Eba', 'Warm golden garri swallow crafted to pair effortlessly with rich Nigerian soups.', 1000, '/images/food-nigerian-soups.jpg', false, false, 10),
    ('nigerian-african-foods', 'Catfish Pepper Soup', 'Aromatic spiced broth brimming with fresh whole-cut catfish, scent leaf, and calabash nutmeg.', 8000, '/images/food-grilled-fish.jpg', true, true, 11),
    ('nigerian-african-foods', 'Assorted Meat Pepper Soup', 'Slow-simmered spicy herbal broth featuring tender beef, tripe, and cow foot.', 6000, '/images/food-nigerian-soups.jpg', false, false, 12),
    ('nigerian-african-foods', 'Grilled Chicken', 'Herb-and-pepper marinated quarter chicken flame-grilled to smoky perfection.', 6500, '/images/food-jollof.jpg', true, false, 13),
    ('nigerian-african-foods', 'Grilled Fish', 'Whole charcoal-grilled catfish or croaker basted with suya-herb oil, onions, and charred lime.', 8500, '/images/food-grilled-fish.jpg', true, true, 14),

    -- B. Continental Meals
    ('continental-meals', 'Chicken Alfredo Pasta', 'Silky fettuccine tossed in velvety parmesan cream sauce with seared herb chicken breast.', 9500, '/images/food-continental.jpg', true, true, 1),
    ('continental-meals', 'Spaghetti Bolognese', 'Al dente spaghetti coated in slow-braised minced beef and vine-ripened tomato ragù.', 8500, '/images/food-pasta.jpg', false, false, 2),
    ('continental-meals', 'Grilled Chicken and Chips', 'Juicy flame-grilled chicken breast paired with crisp golden French fries and house coleslaw.', 8000, '/images/food-steak.jpg', true, false, 3),
    ('continental-meals', 'Chicken Salad', 'Crisp romaine, cherry tomatoes, cucumber, sweet corn, and warm grilled chicken with honey-mustard dressing.', 6500, '/images/food-continental.jpg', false, false, 4),
    ('continental-meals', 'Beef Steak', 'Char-grilled tenderloin steak finished with garlic herb butter, roasted potatoes, and peppercorn jus.', 14500, '/images/food-steak.jpg', true, true, 5),
    ('continental-meals', 'Seafood Pasta', 'Tagliatelle simmered with jumbo prawns, calamari rings, garlic white-wine reduction, and parsley.', 13500, '/images/food-continental.jpg', false, true, 6),
    ('continental-meals', 'Grilled Fish and Vegetables', 'Pan-seared seasoned fish fillet accompanied by sautéed seasonal greens and lemon butter.', 11000, '/images/food-grilled-fish.jpg', false, false, 7),

    -- C. Confectionery & Desserts
    ('confectionery-desserts', 'Chocolate Cake', 'Decadent multi-layered dark chocolate sponge finished with silky ganache.', 4000, '/images/food-dessert.jpg', true, false, 1),
    ('confectionery-desserts', 'Red Velvet Cake', 'Classic cocoa-kissed crimson sponge layered with whipped cream-cheese frosting.', 4200, '/images/food-red-velvet.jpg', true, true, 2),
    ('confectionery-desserts', 'Cheesecake', 'Velvety baked New York style cheesecake over a buttery biscuit crust with berry compote.', 4800, '/images/food-dessert.jpg', false, false, 3),
    ('confectionery-desserts', 'Cupcakes', 'Box of freshly baked vanilla and chocolate swirl buttercream cupcakes.', 2500, '/images/food-red-velvet.jpg', false, false, 4),
    ('confectionery-desserts', 'Doughnuts', 'Warm glazed and sugar-dusted artisan ring doughnuts.', 2000, '/images/food-dessert.jpg', false, false, 5),
    ('confectionery-desserts', 'Pancakes', 'Fluffy golden buttermilk pancake stack served with maple syrup and fresh berries.', 4500, '/images/food-dessert.jpg', false, false, 6),
    ('confectionery-desserts', 'Ice Cream', 'Double scoop of creamy vanilla bean, rich chocolate, or strawberry gelato.', 3500, '/images/food-dessert.jpg', false, false, 7),
    ('confectionery-desserts', 'Fruit Salad', 'Chilled seasonal pineapple, watermelon, pawpaw, grapes, and mint medley.', 3800, '/images/drinks-juice.jpg', false, false, 8),

    -- D. Wines
    ('wines', 'Four Cousins', 'Sweet, approachable South African varietal bottle ideal for relaxed dinner conversations.', 18000, '/images/drinks-wines.jpg', true, false, 1),
    ('wines', 'Carlo Rossi', 'Smooth, fruit-forward California red or rosé bottle.', 16500, '/images/drinks-wines.jpg', false, false, 2),
    ('wines', 'Baron de Valls', 'Crisp Spanish table wine with balanced berry and citrus notes.', 15000, '/images/drinks-wines.jpg', false, false, 3),
    ('wines', 'Nederburg', 'Award-winning South African reserve wine with rich oak and dark fruit depth.', 28000, '/images/drinks-wines.jpg', false, false, 4),
    ('wines', 'Martini Asti', 'Chilled Italian sparkling wine bursting with sweet peach and floral aromatics.', 32000, '/images/drinks-champagne.jpg', true, false, 5),
    ('wines', 'Moët & Chandon', 'Iconic French champagne served chilled in a brushed brass ice bucket.', 145000, '/images/drinks-champagne.jpg', true, true, 6),

    -- E. Vodka
    ('vodka', 'Smirnoff', 'Triple-distilled classic vodka bottle served with ice and choice of mixers.', 22000, '/images/drinks-cocktails.jpg', false, false, 1),
    ('vodka', 'Absolut Vodka', 'Pure Swedish winter wheat vodka bottle with crisp, clean finish.', 38000, '/images/drinks-cocktails.jpg', false, false, 2),
    ('vodka', 'Grey Goose', 'Ultra-premium French vodka distilled from Picardy wheat for VIP lounge tables.', 85000, '/images/drinks-champagne.jpg', true, false, 3),
    ('vodka', 'Cîroc', 'Smooth grape-distilled luxury vodka bottle for celebrations.', 92000, '/images/drinks-champagne.jpg', true, false, 4),

    -- F. Gin
    ('gin', 'Gordon''s Gin', 'Crisp juniper-forward London dry gin served with chilled tonic and lime.', 20000, '/images/drinks-cocktails.jpg', false, false, 1),
    ('gin', 'Tanqueray', 'Iconic four-botanical London dry gin with bright citrus clarity.', 42000, '/images/drinks-cocktails.jpg', false, false, 2),
    ('gin', 'Bombay Sapphire', 'Vapour-infused botanical gin with delicate spice and floral notes.', 45000, '/images/drinks-cocktails.jpg', true, false, 3),
    ('gin', 'Beefeater', 'Classic bold London dry gin crafted with Seville orange and lemon peel.', 35000, '/images/drinks-cocktails.jpg', false, false, 4),

    -- G. Cocktails
    ('cocktails', 'Mojito', 'White rum muddled with garden mint, fresh lime juice, cane sugar, and sparkling soda.', 6500, '/images/drinks-cocktails.jpg', true, true, 1),
    ('cocktails', 'Margarita', 'Silver tequila shaken with triple sec and fresh lime in a sea-salt rimmed glass.', 7000, '/images/drinks-cocktails.jpg', false, false, 2),
    ('cocktails', 'Cosmopolitan', 'Citrus vodka, triple sec, cranberry juice, and fresh lime served in a chilled coupe.', 7000, '/images/drinks-cocktails.jpg', true, false, 3),
    ('cocktails', 'Long Island Iced Tea', 'Five-spirit signature house blend balanced with lemon juice and a splash of cola.', 8500, '/images/drinks-cocktails.jpg', true, false, 4),
    ('cocktails', 'Piña Colada', 'Creamy coconut cream, white rum, and chilled pineapple juice blended smooth.', 7500, '/images/drinks-cocktails.jpg', false, false, 5),
    ('cocktails', 'Sex on the Beach', 'Vodka, peach schnapps, orange juice, and cranberry layered over ice.', 7000, '/images/drinks-cocktails.jpg', false, false, 6),

    -- H. Mocktails
    ('mocktails', 'Virgin Mojito', 'Zero-proof garden mint, freshly squeezed lime, sugar syrup, and sparkling water.', 4500, '/images/drinks-cocktails.jpg', true, false, 1),
    ('mocktails', 'Shirley Temple', 'Chilled ginger ale kissed with grenadine syrup and maraschino cherry.', 4000, '/images/drinks-cocktails.jpg', false, false, 2),
    ('mocktails', 'Tropical Sunrise', 'Layered pineapple, orange, and mango nectars with a crimson grenadine sunset.', 4500, '/images/drinks-juice.jpg', true, false, 3),
    ('mocktails', 'Strawberry Lemonade', 'Crushed fresh strawberries shaken with zesty lemon juice and sparkling fizz.', 4200, '/images/drinks-juice.jpg', false, false, 4),
    ('mocktails', 'Pineapple Cooler', 'Cold-pressed sweet pineapple juice with cucumber ribbon and crushed mint.', 4000, '/images/drinks-juice.jpg', false, false, 5),

    -- I. Other Drinks
    ('other-drinks', 'Fresh Fruit Juice', '100% freshly pressed orange, pineapple, or watermelon juice with no added sugar.', 3500, '/images/drinks-juice.jpg', true, false, 1),
    ('other-drinks', 'Chapman', 'Nigeria''s beloved citrus, grenadine, cucumber, and bitters refreshment over ice.', 3500, '/images/drinks-cocktails.jpg', true, false, 2),
    ('other-drinks', 'Soft Drinks', 'Chilled Coca-Cola, Fanta, Sprite, or Malt served with ice.', 1200, '/images/drinks-juice.jpg', false, false, 3),
    ('other-drinks', 'Bottled Water', 'Chilled premium still spring water (75cl).', 800, '/images/drinks-juice.jpg', false, false, 4),
    ('other-drinks', 'Energy Drinks', 'Chilled Red Bull or Monster energy refreshment.', 2500, '/images/drinks-cocktails.jpg', false, false, 5),
    ('other-drinks', 'Milkshakes', 'Thick hand-spun vanilla bean, Belgian chocolate, or strawberry milkshake.', 5000, '/images/food-dessert.jpg', false, false, 6)
) as v(cat_slug, name, description, price_ngn, image_url, is_popular, is_featured, display_order)
join cats c on c.slug = v.cat_slug
where not exists (select 1 from public.menu_items m where m.name = v.name and m.category_id = c.id);

-- Lounge Packages
insert into public.lounge_packages (slug, name, description, capacity_text, max_guests, duration_hours, duration_label, facilities, price_ngn, is_sample_price, image_url, is_available, display_order)
values
  (
    'standard-lounge-package',
    'Standard Lounge Package',
    'Ideal for intimate birthday hangouts, relaxed weekend evenings, and small group celebrations with dedicated lounge seating.',
    'Up to 12 Guests',
    12,
    4,
    '4 Hours',
    array['Reserved Plush Booth Seating', 'Dedicated Lounge Host', 'Complimentary Welcome Chapman Pitcher', 'Ambient Music & Mood Lighting', 'Priority Kitchen Ordering'],
    150000,
    true,
    '/images/lounge-standard.jpg',
    true,
    1
  ),
  (
    'premium-lounge-package',
    'Premium Lounge Package',
    'Designed for milestone birthdays, anniversaries, and lively private gatherings with curated platters and elevated lounge service.',
    'Up to 25 Guests',
    25,
    5,
    '5 Hours',
    array['Semi-Private Lounge Wing', '2 Dedicated Waitstaff & Mixologist Access', 'Assorted Grills & Small Chops Platter', '2 Bottles of House Wine or Sparkling Juice', 'Custom Table Floral & Candle Styling', 'Dedicated Sound Zone'],
    320000,
    true,
    '/images/private-dining.jpg',
    true,
    2
  ),
  (
    'vip-private-lounge-package',
    'VIP Private Lounge Package',
    'Our flagship enclosed luxury suite for executive receptions, exclusive birthday soirées, and unforgettable private celebrations.',
    'Up to 45 Guests',
    45,
    6,
    '6 Hours',
    array['Fully Private Enclosed VIP Lounge', 'Private Bar & Dedicated Mixologist', '3-Course Custom Banquet or Buffet Spread', 'Premium Bottle & Champagne Ice Service', 'Private AV Screen & Custom DJ/Playlist Hookup', 'Red-Carpet Arrival & Event Coordinator'],
    550000,
    true,
    '/images/lounge-vip.jpg',
    true,
    3
  )
on conflict (slug) do nothing;

-- Gallery Items
insert into public.gallery_items (title, category, image_url, display_order)
select * from (
  values
    ('Candlelit Main Dining Room', 'Dining Room', '/images/hero-dining.jpg', 1),
    ('VIP Velvet Lounge Suite', 'Lounge', '/images/lounge-vip.jpg', 2),
    ('Smoky Firewood Jollof & Grill', 'Cuisine', '/images/food-jollof.jpg', 3),
    ('Intimate Celebration Table', 'Private Dining', '/images/private-dining.jpg', 4),
    ('Signature Craft Cocktails', 'Bar & Drinks', '/images/drinks-cocktails.jpg', 5),
    ('Charcoal Grilled Catfish Platter', 'Cuisine', '/images/food-grilled-fish.jpg', 6)
) as g(title, category, image_url, display_order)
where not exists (select 1 from public.gallery_items);

-- Testimonials
insert into public.testimonials (guest_name, occasion, rating, quote, is_published)
select * from (
  values
    ('Adaobi N.', 'Birthday Dinner', 5, 'The ambience at Just Eat Restaurant & Lounge feels genuinely special. Our birthday dinner in the private lounge was seamless, the jollof and grilled fish were unforgettable, and the staff treated every guest like royalty.', true),
    ('Tunde & Seyi A.', 'Anniversary Celebration', 5, 'Warm lighting, unhurried hospitality, and an impressive drinks list. It is rare to find a spot where both authentic Nigerian dishes and continental plates are executed at such a high level.', true),
    ('Chidi O.', 'Corporate Hosting', 5, 'We hosted our leadership dinner here and booked the lounge afterward. From table arrangement to bottle service, everything ran smoothly and felt effortlessly refined.', true)
) as t(guest_name, occasion, rating, quote, is_published)
where not exists (select 1 from public.testimonials);
