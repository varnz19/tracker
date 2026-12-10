// PIXEL CAFÉ — Catalog & Achievement Definitions (Zero Hardcoded User Data)

export const CAT_PRESETS = [
  {
    id: 'cream_puff',
    name: 'Dewdrop Cream',
    goalCategory: 'health',
    furColor: '#B5C99A',
    furPattern: 'tabby',
    eyeColor: '#8DA885',
    earStyle: 'folded',
    tailStyle: 'fluffy',
    expression: 'happy',
    personality: 'Calm wellness companion fueled by hydration and rest',
  },
  {
    id: 'ginger_biscuit',
    name: 'Artisan Ginger',
    goalCategory: 'productivity',
    furColor: '#E29578',
    furPattern: 'stripes',
    eyeColor: '#F4A261',
    earStyle: 'pointed',
    tailStyle: 'fluffy',
    expression: 'content',
    personality: 'Focused daily planner keeping every routine warm',
  },
  {
    id: 'earl_grey',
    name: 'Earl Grey',
    goalCategory: 'personal',
    furColor: '#9FA5B5',
    furPattern: 'solid',
    eyeColor: '#70A9A1',
    earStyle: 'pointed',
    tailStyle: 'bobtail',
    expression: 'content',
    personality: 'Thoughtful reader curled by the quiet window',
  },
  {
    id: 'midnight_velvet',
    name: 'Midnight Velvet',
    goalCategory: 'finance',
    furColor: '#2B2B36',
    furPattern: 'tuxedo',
    eyeColor: '#F2C94C',
    earStyle: 'pointed',
    tailStyle: 'sleek',
    expression: 'playful',
    personality: 'Mindful keeper of budgets and rainy-day savings',
  },
  {
    id: 'strawberry_calico',
    name: 'Strawberry Calico',
    goalCategory: 'personal',
    furColor: '#F7CAD0',
    furPattern: 'calico',
    eyeColor: '#E68385',
    earStyle: 'folded',
    tailStyle: 'fluffy',
    expression: 'happy',
    personality: 'Gentle mindfulness cat celebrating small daily wins',
  },
  {
    id: 'starlight_lavender',
    name: 'Starlight Scholar',
    goalCategory: 'study',
    furColor: '#CDB4DB',
    furPattern: 'spots',
    eyeColor: '#7D6B91',
    earStyle: 'round',
    tailStyle: 'star',
    expression: 'playful',
    personality: 'Curious study partner thriving on deep focus blocks',
  },
];

export const CATALOG_ITEMS = [
  // Wardrobe - Clothing
  {
    id: 'cafe_apron',
    type: 'wardrobe',
    category: 'clothing',
    name: 'Barista Apron',
    description: 'A classic brown canvas café apron with a tiny paw pocket.',
    costPaws: 0,
    rarity: 'common',
    isStarter: true,
  },
  {
    id: 'strawberry_hoodie',
    type: 'wardrobe',
    category: 'clothing',
    name: 'Strawberry Hoodie',
    description: 'Soft pink knit hoodie embroidered with fresh wild strawberries.',
    costPaws: 50,
    rarity: 'rare',
    isStarter: false,
  },
  {
    id: 'cozy_knit_sweater',
    type: 'wardrobe',
    category: 'clothing',
    name: 'Oat Cream Sweater',
    description: 'Chunky warm cable knit sweater for chilly mornings.',
    costPaws: 0,
    rarity: 'common',
    isStarter: true,
  },
  {
    id: 'matcha_overalls',
    type: 'wardrobe',
    category: 'clothing',
    name: 'Matcha Dungarees',
    description: 'Sage green denim dungarees with brass buckles.',
    costPaws: 60,
    rarity: 'rare',
    isStarter: false,
  },
  {
    id: 'starlight_robe',
    type: 'wardrobe',
    category: 'clothing',
    name: 'Starlight Wizard Cape',
    description: 'Midnight blue robe sprinkled with shimmering gold stars.',
    costPaws: 120,
    rarity: 'epic',
    isStarter: false,
  },
  {
    id: 'striped_sailor',
    type: 'wardrobe',
    category: 'clothing',
    name: 'Cozy Sailor Tee',
    description: 'Striped navy and white tee with a tiny red scarf.',
    costPaws: 40,
    rarity: 'common',
    isStarter: false,
  },

  // Wardrobe - Headwear & Bows
  {
    id: 'strawberry_beret',
    type: 'wardrobe',
    category: 'headwear',
    name: 'Strawberry Beret',
    description: 'A hand-felted French beret with a tiny green stem.',
    costPaws: 0,
    rarity: 'common',
    isStarter: true,
  },
  {
    id: 'baker_chef_hat',
    type: 'wardrobe',
    category: 'headwear',
    name: 'Pastry Chef Toque',
    description: 'Crisp white chef hat for master biscuit bakers.',
    costPaws: 45,
    rarity: 'common',
    isStarter: false,
  },
  {
    id: 'frog_beanie',
    type: 'wardrobe',
    category: 'headwear',
    name: 'Cozy Frog Beanie',
    description: 'Charming sage crochet beanie with tiny round frog eyes.',
    costPaws: 55,
    rarity: 'rare',
    isStarter: false,
  },
  {
    id: 'flower_crown',
    type: 'wardrobe',
    category: 'headwear',
    name: 'Wildflower Blossom Halo',
    description: 'Handmade daisy and lavender floral garland.',
    costPaws: 70,
    rarity: 'rare',
    isStarter: false,
  },
  {
    id: 'royal_golden_crown',
    type: 'wardrobe',
    category: 'headwear',
    name: 'Petite Golden Crown',
    description: 'Solid gold mini crown fit for café nobility.',
    costPaws: 150,
    rarity: 'legendary',
    isStarter: false,
  },
  {
    id: 'witch_hat_mini',
    type: 'wardrobe',
    category: 'headwear',
    name: 'Lavender Witch Hat',
    description: 'Pointed velvety hat with a buckle and silver moon.',
    costPaws: 90,
    rarity: 'epic',
    isStarter: false,
  },

  // Wardrobe - Accessories
  {
    id: 'bell_collar',
    type: 'wardrobe',
    category: 'accessory',
    name: 'Jingle Bell Collar',
    description: 'Crimson velvet collar with a jingling brass bell.',
    costPaws: 0,
    rarity: 'common',
    isStarter: true,
  },
  {
    id: 'heart_glasses',
    type: 'wardrobe',
    category: 'accessory',
    name: 'Rose Heart Spectacles',
    description: 'Thin wire spectacles with retro rose-tinted lenses.',
    costPaws: 40,
    rarity: 'rare',
    isStarter: false,
  },
  {
    id: 'plaid_scarf',
    type: 'wardrobe',
    category: 'accessory',
    name: 'Autumn Plaid Scarf',
    description: 'Warm wool scarf with frayed tassels.',
    costPaws: 30,
    rarity: 'common',
    isStarter: false,
  },
  {
    id: 'sparkle_aura',
    type: 'wardrobe',
    category: 'accessory',
    name: 'Floating Fairy Dust',
    description: 'Glittering pink and gold sparkles that follow you.',
    costPaws: 100,
    rarity: 'epic',
    isStarter: false,
  },
  {
    id: 'angel_wings',
    type: 'wardrobe',
    category: 'accessory',
    name: 'Fluffy Feather Wings',
    description: 'Gentle white cloud-like wings.',
    costPaws: 160,
    rarity: 'legendary',
    isStarter: false,
  },

  // Café Decor Items
  {
    id: 'espresso_bar',
    type: 'decor',
    category: 'counter',
    name: 'Mahogany Espresso Bar',
    description: 'Artisan dark wood counter with shiny bronze portafilter.',
    costPaws: 0,
    rarity: 'common',
    isStarter: true,
  },
  {
    id: 'wooden_booth',
    type: 'decor',
    category: 'table',
    name: 'Cozy Corner Booth',
    description: 'Warm cedar table with padded dusty rose cushions.',
    costPaws: 0,
    rarity: 'common',
    isStarter: true,
  },
  {
    id: 'cat_cushion_pink',
    type: 'decor',
    category: 'cushion',
    name: 'Pink Velvet Donut Bed',
    description: 'Ultra-soft memory foam pet donut cushion.',
    costPaws: 0,
    rarity: 'common',
    isStarter: true,
  },
  {
    id: 'monstera_pot',
    type: 'decor',
    category: 'plant',
    name: 'Potted Monstera Deliciosa',
    description: 'Lush split-leaf monstera in a terracotta clay pot.',
    costPaws: 0,
    rarity: 'common',
    isStarter: true,
  },
  {
    id: 'pastry_shelf',
    type: 'decor',
    category: 'shelf',
    name: 'Glass Pastry Cloche Stand',
    description: 'Warm shelf displaying fresh croissants and berry tarts.',
    costPaws: 60,
    rarity: 'rare',
    isStarter: false,
  },
  {
    id: 'fairy_lamps',
    type: 'decor',
    category: 'lighting',
    name: 'Hanging Woven Lanterns',
    description: 'Amber incandescent globes that cast a honey glow.',
    costPaws: 0,
    rarity: 'common',
    isStarter: true,
  },
  {
    id: 'cat_tree_deluxe',
    type: 'decor',
    category: 'cushion',
    name: 'Multi-Tier Birch Cat Tree',
    description: 'Sisal scratching tree with hammock and climbing ramps.',
    costPaws: 110,
    rarity: 'epic',
    isStarter: false,
  },
  {
    id: 'grand_fireplace',
    type: 'decor',
    category: 'shelf',
    name: 'Brick Hearth Fireplace',
    description: 'Crackle of gentle embers radiating warmth across the café.',
    costPaws: 180,
    rarity: 'legendary',
    isStarter: false,
  },
  {
    id: 'vintage_gramophone',
    type: 'decor',
    category: 'shelf',
    name: 'Brass Gramophone',
    description: 'Spins gentle lofi café beats and vinyl jazz melodies.',
    costPaws: 95,
    rarity: 'rare',
    isStarter: false,
  },
  {
    id: 'woven_paw_rug',
    type: 'decor',
    category: 'rug',
    name: 'Braided Paw Print Rug',
    description: 'Soft braided jute carpet shaped like a cat paw.',
    costPaws: 0,
    rarity: 'common',
    isStarter: true,
  },
];

export const ACHIEVEMENTS = [
  {
    key: 'first_sip',
    title: 'First Sip of Coffee',
    description: 'Completed your very first task in the café!',
    icon: 'Coffee',
    rewardPaws: 20,
  },
  {
    key: 'streak_paws_7',
    title: '7-Day Purrfection',
    description: 'Maintained a 7-day habit streak.',
    icon: 'Flame',
    rewardPaws: 50,
  },
  {
    key: 'fashion_icon',
    title: 'Haute Catture',
    description: 'Equipped a customized outfit and headwear.',
    icon: 'Sparkles',
    rewardPaws: 30,
  },
  {
    key: 'study_paws',
    title: 'Distinguished Scholar Cat',
    description: 'Completed a 25-minute Pomodoro focus study session.',
    icon: 'GraduationCap',
    rewardPaws: 25,
  },
  {
    key: 'hydrated_kitten',
    title: 'Hydrated Little Bean',
    description: 'Drank 8 cups of water in a single day.',
    icon: 'Droplet',
    rewardPaws: 25,
  },
  {
    key: 'interior_designer',
    title: 'Café Architect',
    description: 'Customized 3 furniture slots in the shared café.',
    icon: 'Home',
    rewardPaws: 40,
  },
  {
    key: 'twin_paws',
    title: 'Inseparable Duo',
    description: 'Completed a shared challenge together with your partner.',
    icon: 'HeartHandshake',
    rewardPaws: 80,
  },
  {
    key: 'savings_piggy',
    title: 'Thrifty Purrse',
    description: 'Logged a savings deposit or no-spend milestone.',
    icon: 'PiggyBank',
    rewardPaws: 20,
  },
];

/**
 * Generates cozy café dialogues dynamically from real resident names, cat names, and tracked progress.
 */
export function buildCatDialogues({
  currentUser,
  partnerUser,
  currentCat,
  partnerCat,
  habitsCount = 0,
  completedTasksCount = 0,
  highestStreak = 0,
}) {
  const myCatName = currentCat?.name || 'Your Cat';
  const myName = currentUser?.name || 'Friend';
  const lines = [
    {
      speaker: myCatName,
      text: `“Welcome back, ${myName}! ${
        currentCat?.goalMotto
          ? `Let’s stay close to our goal: ${currentCat.goalMotto}! ♡`
          : 'Ready to track today’s habits together? ♡'
      }”`,
    },
    {
      speaker: myCatName,
      text:
        habitsCount > 0
          ? `“You are tracking ${habitsCount} habit${habitsCount > 1 ? 's' : ''}${
              highestStreak > 0 ? ` with a ${highestStreak}-day streak` : ''
            }! Keep purring along! 🐾”`
          : '“Add a daily habit in Trackers to help me grow and unlock new styles! 🌱”',
    },
    {
      speaker: myCatName,
      text:
        completedTasksCount > 0
          ? `“${completedTasksCount} task${completedTasksCount > 1 ? 's' : ''} checked off already — warm oat latte coming right up! ☕”`
          : '“Check off a task or sip some water whenever you’re ready for Paw Points! ✨”',
    },
  ];

  if (partnerUser && partnerCat) {
    lines.push({
      speaker: partnerCat.name || `${partnerUser.name}'s Cat`,
      text: `“Purrrr... ${partnerUser.name} and ${myName} make the coziest café duo! 💕”`,
    });
  } else {
    lines.push({
      speaker: myCatName,
      text: '“Share your invite code from the Shared tab when your partner signs in with Google! 🏡”',
    });
  }

  return lines;
}
