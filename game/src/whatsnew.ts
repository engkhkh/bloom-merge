// "What's new" card shown once to returning players after an update (newest first; only [0] is shown)
import { load, save } from './save';

export interface News { version: string; en: string[]; ar: string[]; }

export const NEWS: News[] = [
  {
    version: '1.23.0',
    en: [
      '🌊 World 10: River Valley, 10 new levels (100 in all!)',
      '💧 After every move, plants in the river drift downstream, and twins that bump together merge',
      '🦆 A new Album friend, a new trophy, and the end of Granny Salma\'s story'
    ],
    ar: [
      '🌊 العالم 10: وادي النهر، 10 مراحل جديدة (100 مرحلة!)',
      '💧 بعد كل حركة تنجرف النباتات في النهر مع التيار، والمتشابهة إذا تلامست تندمج',
      '🦆 صديق جديد في الألبوم، وكأس جديدة، ونهاية حكاية الجدة سلمى'
    ]
  },
  {
    version: '1.22.0',
    en: [
      '🍄 Fairy rings in the Level Editor: tap a square past the dark square',
      '✨ Rings pair up in order and share a colour, up to 3 pairs',
      '🔑 Friends get the same fairy rings from your puzzle code'
    ],
    ar: [
      '🍄 حلقات الجنيات في محرر المراحل: المس المربع بعد المربع المظلم',
      '✨ تتزاوج الحلقات بالترتيب وبنفس اللون، حتى 3 أزواج',
      '🔑 أصدقاؤك يحصلون على نفس الحلقات من رمز لغزك'
    ]
  },
  {
    version: '1.21.0',
    en: [
      '🍄 World 9: Mushroom Woods, 10 new levels',
      '✨ Fairy rings come in pairs: merge on one and the plant on its twin grows too',
      '🦔 A new Album friend and a new trophy to find'
    ],
    ar: [
      '🍄 العالم 9: غابة الفطر، 10 مراحل جديدة',
      '✨ حلقات الجنيات أزواج: ادمج على واحدة وستكبر النبتة على توأمها',
      '🦔 صديق جديد في الألبوم وكأس جديدة'
    ]
  },
  {
    version: '1.20.0',
    en: [
      '🗺️ World Map: tap the world name on the menu to see all 8 worlds',
      '⭐ See your stars and progress in every world at a glance',
      '👆 Tap a world to jump straight to its levels'
    ],
    ar: [
      '🗺️ خريطة العوالم: المس اسم العالم في القائمة لترى العوالم الثمانية',
      '⭐ شاهد نجومك وتقدمك في كل عالم بنظرة واحدة',
      '👆 المس عالمًا لتنتقل مباشرة إلى مراحله'
    ]
  },
  {
    version: '1.19.0',
    en: [
      '🌙 Dark squares in the Level Editor: tap a square past the sunny patch',
      '🔑 Friends get the same night from your puzzle code',
      '🎀 From 2027 the Weekly Garden Show can be a night puzzle too'
    ],
    ar: [
      '🌙 مربعات مظلمة في محرر المراحل: المس المربع بعد البقعة المشمسة',
      '🔑 أصدقاؤك يحصلون على نفس الليل من رمز لغزك',
      '🎀 من 2027 قد يكون معرض الحديقة الأسبوعي لغزًا ليليًا أيضًا'
    ]
  },
  {
    version: '1.18.0',
    en: [
      '🌙 World 8: Moonlit Garden, 10 new levels',
      '❔ Plants on dark squares are hidden. Merge next to them and fireflies light them up',
      '🦉 A new Album friend and a new trophy to find'
    ],
    ar: [
      '🌙 العالم 8: حديقة القمر، 10 مراحل جديدة',
      '❔ النباتات على المربعات المظلمة مخفية. ادمج بجانبها لتضيئها اليراعات',
      '🦉 صديق جديد في الألبوم وكأس جديدة'
    ]
  },
  {
    version: '1.17.0',
    en: [
      '📊 My Stats: all your garden numbers on one page (open it from Trophies)',
      '🏆 The Trophies page now scrolls, so you can reach every trophy',
      '🎀 Your Garden Show ribbons are counted in My Stats'
    ],
    ar: [
      '📊 إحصائياتي: كل أرقام حديقتك في صفحة واحدة (افتحها من الكؤوس)',
      '🏆 صفحة الكؤوس أصبحت قابلة للتمرير لتصل إلى كل الكؤوس',
      '🎀 شرائط معرض الحديقة تظهر في إحصائياتي'
    ]
  },
  {
    version: '1.16.0',
    en: [
      '🎀 Weekly Garden Show: a new puzzle every week, next to the Play button',
      '🌬️☀️ Each week borrows a twist from another world: rocks and ice, weeds, wind or sunshine',
      '💧 Win it for a ribbon and 3 Magic Water, plus a new trophy'
    ],
    ar: [
      '🎀 معرض الحديقة الأسبوعي: لغز جديد كل أسبوع بجانب زر اللعب',
      '🌬️☀️ كل أسبوع فكرة من عالم آخر: صخور وجليد، أعشاب، رياح أو شمس',
      '💧 اربحه لتحصل على شريطة و3 من الماء السحري، وكأس جديدة'
    ]
  },
  {
    version: '1.15.0',
    en: [
      '☀️ Sunny patches in the Level Editor: tap a square until it turns golden',
      '🔑 Friends get the same sunshine from your puzzle code',
      '🌻 The sun shines every 3 moves in your own puzzles'
    ],
    ar: [
      '☀️ بقع مشمسة في محرر المراحل: المس المربع حتى يصبح ذهبيًا',
      '🔑 أصدقاؤك يحصلون على نفس الشمس من رمز لغزك',
      '🌻 تشرق الشمس كل 3 حركات في ألغازك'
    ]
  },
  {
    version: '1.14.0',
    en: [
      '☀️ World 7: Golden Terrace, 10 new levels',
      '🌞 Every few moves the sun shines and plants on golden patches grow a stage by themselves',
      '🦎 A new Album friend and a new trophy to find'
    ],
    ar: [
      '☀️ العالم 7: المدرّجات الذهبية، 10 مراحل جديدة',
      '🌞 كل بضع حركات تشرق الشمس وتكبر النباتات التي فوق البقع الذهبية مرحلة وحدها',
      '🦎 صديق جديد في الألبوم وكأس جديدة'
    ]
  },
  {
    version: '1.13.0',
    en: [
      '🌬️ Wind in the Level Editor: a gust every 2 to 6 moves, tap the arrows to pick the directions',
      '🔑 Friends get the same wind from your puzzle code',
      '📝 The What\'s new card no longer overlaps with Bigger text'
    ],
    ar: [
      '🌬️ الرياح في محرر المراحل: هبة كل 2 إلى 6 حركات، المس الأسهم لاختيار الاتجاهات',
      '🔑 أصدقاؤك يحصلون على نفس الرياح من رمز لغزك',
      '📝 بطاقة الجديد لم تعد تتداخل مع النص الأكبر'
    ]
  },
  {
    version: '1.12.0',
    en: [
      '🌬️ World 6: Windy Hills, 10 new levels',
      '💨 Every few moves the wind slides all plants one way. Matching plants that bump together merge!',
      '🦋 A new Album friend and a new trophy to find'
    ],
    ar: [
      '🌬️ العالم 6: التلال العاصفة، 10 مراحل جديدة',
      '💨 كل بضع حركات تدفع الرياح كل النباتات في اتجاه واحد. النباتات المتشابهة التي تتلامس تندمج!',
      '🦋 صديق جديد في الألبوم وكأس جديدة'
    ]
  },
  {
    version: '1.11.0',
    en: [
      '🔤 New in Settings: Bigger text for labels, tips and hints',
      '📋 Long quest names now fit neatly',
      '📖 18 animal friends in the Album (from 1.10)'
    ],
    ar: [
      '🔤 جديد في الإعدادات: نص أكبر للعناوين والتلميحات',
      '📋 أسماء المهام الطويلة تظهر بشكل مرتب',
      '📖 18 صديقًا من الحيوانات في الألبوم (من الإصدار 1.10)'
    ]
  },
  {
    version: '1.10.0',
    en: [
      '📖 6 new animal friends in the Album: Penguin, Sheep, Hamster, Panda, Hen and Koala',
      '🏡 They come to visit My Garden too',
      '🎵 Music for every world (from 1.9)'
    ],
    ar: [
      '📖 6 حيوانات جديدة في الألبوم: بطريق، خروف، هامستر، باندا، دجاجة وكوالا',
      '🏡 وتزور حديقتك أيضًا',
      '🎵 موسيقى لكل عالم (من الإصدار 1.9)'
    ]
  },
  {
    version: '1.9.0',
    en: [
      '🎵 Every world has its own music now',
      '🌙 A special Arabic-style tune for Ramadan and Eid',
      '🧘 Calm music for Zen Garden'
    ],
    ar: [
      '🎵 لكل عالم موسيقاه الخاصة الآن',
      '🌙 لحن عربي خاص لرمضان والعيد',
      '🧘 موسيقى هادئة للحديقة الهادئة'
    ]
  },
  {
    version: '1.8.0',
    en: [
      '🐹 World 5: Busy Burrow. Box in the hamsters!',
      '📤 Share your Daily and Zen results with friends',
      '🧱 Put rocks, weeds and ice in your own puzzles',
      '⭐ Star totals for every world'
    ],
    ar: [
      '🐹 العالم 5: الجحر المزدحم. حاصر الهامستر!',
      '📤 شارك نتائج تحدي اليوم والحديقة الهادئة مع أصدقائك',
      '🧱 ضع الصخور والأعشاب والجليد في ألغازك',
      '⭐ مجموع النجوم لكل عالم'
    ]
  }
];

export const CURRENT = NEWS[0].version;

/** The news to show now, or null. New players never see it (it is all new to them). */
export function pendingNews(): News | null {
  const d = load();
  if (d.seenVersion === CURRENT) return null;
  const returning = (d.unlocked ?? 1) > 1 || Object.keys(d.stars ?? {}).length > 0 || (d.stats?.merges ?? 0) > 0;
  if (!returning) { markNewsSeen(); return null; }
  return NEWS[0];
}

export function markNewsSeen() { const d = load(); d.seenVersion = CURRENT; save(d); }
