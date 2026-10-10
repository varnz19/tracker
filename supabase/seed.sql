-- ====================================================================
-- SAM & VARNZ ♡ PIXEL CAFÉ — Seed Catalog & Data
-- ====================================================================

-- Starter & Unlockable Wardrobe Items
INSERT INTO public.catalog_items (id, type, category, name, description, cost_paws, rarity, asset_id, is_starter) VALUES
-- Clothing
('cafe_apron', 'wardrobe', 'clothing', 'Barista Apron', 'A classic brown canvas café apron with a tiny paw pocket.', 0, 'common', 'cafe_apron', true),
('strawberry_hoodie', 'wardrobe', 'clothing', 'Strawberry Hoodie', 'Soft pink knit hoodie embroidered with fresh wild strawberries.', 50, 'rare', 'strawberry_hoodie', false),
('cozy_knit_sweater', 'wardrobe', 'clothing', 'Oat Cream Sweater', 'Chunky warm cable knit sweater for chilly mornings.', 35, 'common', 'cozy_knit_sweater', true),
('matcha_overalls', 'wardrobe', 'clothing', 'Matcha Dungarees', 'Sage green denim dungarees with brass buckles.', 60, 'rare', 'matcha_overalls', false),
('starlight_robe', 'wardrobe', 'clothing', 'Starlight Wizard Cape', 'Midnight blue robe sprinkled with shimmering gold stars.', 120, 'epic', 'starlight_robe', false),
('striped_sailor', 'wardrobe', 'clothing', 'Cozy Sailor Tee', 'Striped navy and white tee with a tiny red scarf.', 40, 'common', 'striped_sailor', false),

-- Headwear & Bows
('strawberry_beret', 'wardrobe', 'headwear', 'Strawberry Beret', 'A hand-felted French beret with a tiny green stem.', 0, 'common', 'strawberry_beret', true),
('baker_chef_hat', 'wardrobe', 'headwear', 'Pastry Chef Toque', 'Crisp white chef hat for master biscuit bakers.', 45, 'common', 'baker_chef_hat', false),
('frog_beanie', 'wardrobe', 'headwear', 'Cozy Frog Beanie', 'Charming sage crochet beanie with tiny round frog eyes.', 55, 'rare', 'frog_beanie', false),
('flower_crown', 'wardrobe', 'headwear', 'Wildflower Blossom Halo', 'Handmade daisy and lavender floral garland.', 70, 'rare', 'flower_crown', false),
('royal_golden_crown', 'wardrobe', 'headwear', 'Petite Golden Crown', 'Solid gold mini crown fit for café nobility.', 150, 'legendary', 'royal_golden_crown', false),
('witch_hat_mini', 'wardrobe', 'headwear', 'Lavender Witch Hat', 'Pointed velvety hat with a buckle and silver moon.', 90, 'epic', 'witch_hat_mini', false),

-- Accessories
('bell_collar', 'wardrobe', 'accessory', 'Jingle Bell Collar', 'Crimson velvet collar with a jingling brass bell.', 0, 'common', 'bell_collar', true),
('heart_glasses', 'wardrobe', 'accessory', 'Rose Heart Spectacles', 'Thin wire spectacles with retro rose-tinted lenses.', 40, 'rare', 'heart_glasses', false),
('plaid_scarf', 'wardrobe', 'accessory', 'Autumn Plaid Scarf', 'Warm wool scarf with frayed tassels.', 30, 'common', 'plaid_scarf', false),
('sparkle_aura', 'wardrobe', 'accessory', 'Floating Fairy Dust', 'Glittering pink and gold sparkles that follow you.', 100, 'epic', 'sparkle_aura', false),
('angel_wings', 'wardrobe', 'accessory', 'Fluffy Feather Wings', 'Gentle white cloud-like wings.', 160, 'legendary', 'angel_wings', false),

-- Café Decor Items
('espresso_bar', 'decor', 'counter', 'Mahogany Espresso Bar', 'Artisan dark wood counter with shiny bronze portafilter.', 0, 'common', 'espresso_bar', true),
('wooden_booth', 'decor', 'table', 'Cozy Corner Booth', 'Warm cedar table with padded dusty rose cushions.', 0, 'common', 'wooden_booth', true),
('cat_cushion_pink', 'decor', 'cushion', 'Pink Velvet Donut Bed', 'Ultra-soft memory foam pet donut cushion.', 0, 'common', 'cat_cushion_pink', true),
('monstera_pot', 'decor', 'plant', 'Potted Monstera Deliciosa', 'Lush split-leaf monstera in a terracotta clay pot.', 0, 'common', 'monstera_pot', true),
('pastry_shelf', 'decor', 'shelf', 'Glass Pastry Cloche Stand', 'Warm shelf displaying fresh croissants and berry tarts.', 60, 'rare', 'pastry_shelf', false),
('fairy_lamps', 'decor', 'lighting', 'Hanging Woven Lanterns', 'Amber incandescent globes that cast a honey glow.', 40, 'common', 'fairy_lamps', true),
('cat_tree_deluxe', 'decor', 'furniture', 'Multi-Tier Birch Cat Tree', 'Sisal scratching tree with hammock and climbing ramps.', 110, 'epic', 'cat_tree_deluxe', false),
('grand_fireplace', 'decor', 'furniture', 'Brick Hearth Fireplace', 'Crackle of gentle embers radiating warmth across the café.', 180, 'legendary', 'grand_fireplace', false),
('vintage_gramophone', 'decor', 'furniture', 'Brass Gramophone', 'Spins gentle lofi café beats and vinyl jazz melodies.', 95, 'rare', 'vintage_gramophone', false),
('woven_paw_rug', 'decor', 'rug', 'Braided Paw Print Rug', 'Soft braided jute carpet shaped like a cat paw.', 35, 'common', 'woven_paw_rug', true)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  cost_paws = EXCLUDED.cost_paws,
  rarity = EXCLUDED.rarity;
