// A light story told by Granny Salma between worlds (like the stories in Merge Gardens / Merge Mansion,
// but short and gentle). Each beat shows once; it can be replayed from the Album screen.
import { load, save } from './save';

export interface Beat {
  id: string;
  when: 'before' | 'after';   // before playing the level, or after winning it
  level: number;
  emoji: string;              // who is speaking / the scene
  pages: { en: string; ar: string }[];
}

export const STORY: Beat[] = [
  { id: 'w1-start', when: 'before', level: 1, emoji: '👵', pages: [
    { en: 'Hello, little gardener! I\'m Granny Salma. My old garden has gone quiet and empty…',
      ar: 'أهلًا أيها البستاني الصغير! أنا الجدة سلمى. حديقتي القديمة أصبحت هادئة وفارغة…' },
    { en: 'Put two seeds together and they grow. Will you help me bring the meadow back to life?',
      ar: 'ضع بذرتين معًا فتكبران. هل تساعدني في إعادة الحياة إلى المرج؟' }
  ] },
  { id: 'w1-end', when: 'after', level: 10, emoji: '🌻', pages: [
    { en: 'Look at the meadow! Bees are humming again. Thank you!',
      ar: 'انظر إلى المرج! النحل يطن من جديد. شكرًا لك!' },
    { en: 'But behind the hill, my rock garden is full of stones. Shall we go and see?',
      ar: 'لكن خلف التل، حديقة الصخور مليئة بالحجارة. هل نذهب لنرى؟' }
  ] },
  { id: 'w2-start', when: 'before', level: 11, emoji: '👵', pages: [
    { en: 'These rocks are too heavy to move. We\'ll have to grow our plants around them.',
      ar: 'هذه الصخور ثقيلة جدًا ولا يمكن تحريكها. سنزرع نباتاتنا حولها.' }
  ] },
  { id: 'w2-end', when: 'after', level: 20, emoji: '🌳', pages: [
    { en: 'Trees between the rocks! It looks wonderful, even the snails are happy.',
      ar: 'أشجار بين الصخور! يبدو المكان رائعًا، حتى الحلزونات سعيدة.' },
    { en: 'Brrr… the wind is getting cold. My pond garden must be frozen by now.',
      ar: 'برررر… الرياح أصبحت باردة. لا بد أن حديقة البركة تجمدت الآن.' }
  ] },
  { id: 'w3-start', when: 'before', level: 21, emoji: '❄️', pages: [
    { en: 'Oh dear, my best plants are stuck in the ice! Grow something right next to them to warm them up.',
      ar: 'يا إلهي، أفضل نباتاتي عالقة في الجليد! ازرع شيئًا بجانبها مباشرة لتدفئها.' }
  ] },
  { id: 'w3-end', when: 'after', level: 30, emoji: '🍎', pages: [
    { en: 'The ice is gone and the apple trees are blooming! You did it!',
      ar: 'ذاب الجليد وأزهرت أشجار التفاح! لقد نجحت!' },
    { en: 'My whole garden is alive again, thanks to you… but wait, what is growing in the old orchard?',
      ar: 'حديقتي كلها عادت للحياة بفضلك… لكن انتظر، ما الذي ينمو في البستان القديم؟' }
  ] },
  { id: 'w4-start', when: 'before', level: 31, emoji: '🌿', pages: [
    { en: 'Weeds! They spread a little every few moves. Grow your plants right next to them to pull them out.',
      ar: 'أعشاب ضارة! تنتشر قليلًا كل بضع حركات. ازرع نباتاتك بجانبها مباشرة لتقتلعها.' }
  ] },
  { id: 'w4-end', when: 'after', level: 40, emoji: '👵', pages: [
    { en: 'Not a single weed left, and the orchard is full of apples! You are a true master gardener.',
      ar: 'لم تبق عشبة واحدة، والبستان مليء بالتفاح! أنت بستاني ماهر حقًا.' },
    { en: 'Wait… do you hear that? Something is digging little tunnels under the garden!',
      ar: 'انتظر… هل تسمع ذلك؟ شيء ما يحفر أنفاقًا صغيرة تحت الحديقة!' }
  ] },
  { id: 'w5-start', when: 'before', level: 41, emoji: '🐹', pages: [
    { en: 'Hamsters! They are sweet, but they hop all over my seedbeds. Box one in and it will curl up for a nap… and leave a sprout as thanks.',
      ar: 'هامستر! إنها لطيفة لكنها تقفز فوق أحواض البذور. حاصر واحدًا فينام… ويترك برعمًا شكرًا لك.' }
  ] },
  { id: 'w5-end', when: 'after', level: 50, emoji: '👵', pages: [
    { en: 'The hamsters have a cosy home now, and the garden is in full bloom. You really are a master gardener!',
      ar: 'أصبح للهامستر بيت دافئ، والحديقة مزهرة بالكامل. أنت حقًا بستاني ماهر!' },
    { en: 'Feel that breeze? Up on the hills the wind is blowing my seedlings all over the place!',
      ar: 'هل تشعر بالنسيم؟ فوق التلال تبعثر الرياح شتلاتي في كل مكان!' }
  ] },
  { id: 'w6-start', when: 'before', level: 51, emoji: '🌬️', pages: [
    { en: 'Hold on to your hat! Every few moves a gust pushes all the plants one way. Watch the arrow and let the wind do some merging for you.',
      ar: 'تمسك بقبعتك! كل بضع حركات تدفع الرياح كل النباتات في اتجاه واحد. راقب السهم ودع الرياح تدمج بعض النباتات لك.' }
  ] },
  { id: 'w6-end', when: 'after', level: 60, emoji: '👵', pages: [
    { en: 'Apple trees on the windy hills! Now even the butterflies come to dance in the breeze.',
      ar: 'أشجار تفاح على التلال العاصفة! حتى الفراشات جاءت لترقص مع النسيم.' },
    { en: 'The wind has calmed down. Shall we climb up to my old terraces, where the sun shines all day?',
      ar: 'هدأت الرياح. هل نصعد إلى مدرّجاتي القديمة حيث تشرق الشمس طوال اليوم؟' }
  ] },
  { id: 'w7-start', when: 'before', level: 61, emoji: '☀️', pages: [
    { en: 'See the golden patches? When the sun shines, the plant on each patch grows a stage all by itself. Move the right plants into the sunshine!',
      ar: 'هل ترى البقع الذهبية؟ عندما تشرق الشمس تكبر النبتة التي فوق كل بقعة مرحلة وحدها. ضع النباتات المناسبة تحت الشمس!' }
  ] },
  { id: 'w7-end', when: 'after', level: 70, emoji: '👵', pages: [
    { en: 'My golden terraces are full of fruit again! Even a little lizard has come to warm up in the sun.',
      ar: 'امتلأت مدرّجاتي الذهبية بالثمار من جديد! حتى سحلية صغيرة جاءت لتتدفأ في الشمس.' },
    { en: 'The sun is setting... Have you ever seen my garden by moonlight? Bring a lantern!',
      ar: 'الشمس تغرب... هل رأيت حديقتي في ضوء القمر؟ أحضر فانوسًا!' }
  ] },
  { id: 'w8-start', when: 'before', level: 71, emoji: '🌙', pages: [
    { en: 'At night the dark squares hide their plants. Merge next to them and my fireflies will light them up, one by one.',
      ar: 'في الليل تخفي المربعات المظلمة نباتاتها. ادمج بجانبها وستضيئها اليراعات واحدًا تلو الآخر.' }
  ] },
  { id: 'w8-end', when: 'after', level: 80, emoji: '👵', pages: [
    { en: 'The whole garden glows! Listen... an owl has come to say goodnight.',
      ar: 'الحديقة كلها تتوهج! اسمع... جاءت بومة لتقول تصبح على خير.' },
    { en: 'Tomorrow I will show you the woods behind my house. Strange little mushrooms grow there in circles...',
      ar: 'غدًا سأريك الغابة خلف بيتي. هناك فطر صغير غريب ينمو في دوائر...' }
  ] },
  { id: 'w9-start', when: 'before', level: 81, emoji: '🍄', pages: [
    { en: 'These are fairy rings! Rings of the same colour are twins. Merge on one, and the plant on the other grows too.',
      ar: 'هذه حلقات الجنيات! الحلقات ذات اللون نفسه توائم. ادمج على واحدة وستكبر النبتة على الأخرى أيضًا.' }
  ] },
  { id: 'w9-end', when: 'after', level: 90, emoji: '👵', pages: [
    { en: 'The woods are blooming! A little hedgehog has come out to sniff the flowers.',
      ar: 'الغابة تزهر! خرج قنفذ صغير ليشم الأزهار.' },
    { en: 'Can you hear water? Past the woods there is a valley with a river. Let us plant along its banks!',
      ar: 'هل تسمع صوت الماء؟ بعد الغابة يوجد وادٍ فيه نهر. لنزرع على ضفافه!' }
  ] },
  { id: 'w10-start', when: 'before', level: 91, emoji: '🌊', pages: [
    { en: 'The river never stops! After every move, plants in the water drift one square along. Let it carry matching plants together.',
      ar: 'النهر لا يتوقف! بعد كل حركة تنجرف النباتات في الماء مربعًا واحدًا. دعه يحمل النباتات المتشابهة لتلتقي.' }
  ] },
  { id: 'w10-end', when: 'after', level: 100, emoji: '👵', pages: [
    { en: 'One hundred gardens! The whole valley is green, and a duck family has come to swim in the river.',
      ar: 'مئة حديقة! الوادي كله أخضر، وجاءت عائلة بط لتسبح في النهر.' },
    { en: 'Thank you for helping me, my dear. Come and visit My Garden any time. I will always have tea ready. 💚',
      ar: 'شكرًا لمساعدتي يا عزيزي. تعال وزر حديقتي في أي وقت. سيكون الشاي جاهزًا دائمًا. 💚' }
  ] }
];

export const beatFor = (when: Beat['when'], level: number) => STORY.find(b => b.when === when && b.level === level);

export function seen(id: string): boolean { return (load().story ?? []).includes(id); }

export function markSeen(id: string) {
  const d = load();
  d.story = [...new Set([...(d.story ?? []), id])];
  save(d);
}
