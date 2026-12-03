// ─── ECO WORLD: Қазақстан даласы экожүйесі ───────────────────────

export type Trophic = "producer" | "herbivore" | "carnivore" | "decomposer";

export interface Organism {
  id: string;
  name: string;
  latin: string;
  emoji: string;
  trophic: Trophic;
}

export const ORGANISMS: Organism[] = [
  { id: "betege", name: "Бетеге", latin: "Festuca valesiaca", emoji: "🌾", trophic: "producer" },
  { id: "zhusan", name: "Жусан", latin: "Artemisia", emoji: "🌿", trophic: "producer" },
  { id: "tulip", name: "Қызғалдақ", latin: "Tulipa", emoji: "🌷", trophic: "producer" },
  { id: "shegirtke", name: "Шегіртке", latin: "Caelifera", emoji: "🦗", trophic: "herbivore" },
  { id: "tyshkan", name: "Дала тышқаны", latin: "Microtus", emoji: "🐭", trophic: "herbivore" },
  { id: "saryshunak", name: "Сарышұнақ", latin: "Spermophilus", emoji: "🐿️", trophic: "herbivore" },
  { id: "koyan", name: "Қоян", latin: "Lepus tolai", emoji: "🐇", trophic: "herbivore" },
  { id: "akboken", name: "Ақбөкен", latin: "Saiga tatarica", emoji: "🦌", trophic: "herbivore" },
  { id: "kesirtke", name: "Кесіртке", latin: "Eremias", emoji: "🦎", trophic: "carnivore" },
  { id: "zhylan", name: "Сұр жылан", latin: "Elaphe dione", emoji: "🐍", trophic: "carnivore" },
  { id: "tulki", name: "Қарсақ (түлкі)", latin: "Vulpes corsac", emoji: "🦊", trophic: "carnivore" },
  { id: "kaskyr", name: "Қасқыр", latin: "Canis lupus", emoji: "🐺", trophic: "carnivore" },
  { id: "kyran", name: "Дала қыраны", latin: "Aquila nipalensis", emoji: "🦅", trophic: "carnivore" },
  { id: "bacteria", name: "Шіріту бактериялары", latin: "Bacteria", emoji: "🦠", trophic: "decomposer" },
  { id: "fungi", name: "Саңырауқұлақтар", latin: "Fungi", emoji: "🍄", trophic: "decomposer" },
];

/** [қорек, жеуші] жұптары — «кім кімді жейді» */
export const FEEDING: [string, string][] = [
  ["betege", "shegirtke"], ["betege", "tyshkan"], ["betege", "saryshunak"], ["betege", "koyan"], ["betege", "akboken"],
  ["zhusan", "shegirtke"], ["zhusan", "koyan"], ["zhusan", "akboken"],
  ["tulip", "saryshunak"], ["tulip", "tyshkan"],
  ["shegirtke", "kesirtke"], ["shegirtke", "kyran"],
  ["tyshkan", "tulki"], ["tyshkan", "zhylan"], ["tyshkan", "kyran"],
  ["saryshunak", "tulki"], ["saryshunak", "zhylan"], ["saryshunak", "kyran"], ["saryshunak", "kaskyr"],
  ["kesirtke", "zhylan"], ["kesirtke", "kyran"],
  ["koyan", "tulki"], ["koyan", "kaskyr"], ["koyan", "kyran"],
  ["akboken", "kaskyr"],
  ["zhylan", "kyran"],
];

export function isFeeding(food: string, eater: string): boolean {
  return FEEDING.some(([f, e]) => f === food && e === eater);
}

export interface ChainCheck {
  ok: boolean;
  errors: { index: number; message: string }[];
  message: string;
}

/** Қоректік тізбекті тексеру */
export function validateChain(ids: string[]): ChainCheck {
  const errors: ChainCheck["errors"] = [];
  if (ids.length < 3) return { ok: false, errors, message: "Тізбекте кемінде 3 буын болуы керек." };
  const first = ORGANISMS.find((o) => o.id === ids[0]);
  if (first?.trophic !== "producer") errors.push({ index: 0, message: "Тізбек продуценттен (өсімдіктен) басталуы керек." });
  for (let i = 0; i < ids.length - 1; i++) {
    if (!isFeeding(ids[i], ids[i + 1])) {
      const a = ORGANISMS.find((o) => o.id === ids[i])?.name;
      const b = ORGANISMS.find((o) => o.id === ids[i + 1])?.name;
      errors.push({ index: i + 1, message: `${b} ${a?.toLowerCase()} жемейді.` });
    }
  }
  if (new Set(ids).size !== ids.length) errors.push({ index: -1, message: "Бір ағза тізбекте екі рет кездеспеуі керек." });
  return {
    ok: errors.length === 0,
    errors,
    message: errors.length === 0 ? `Тамаша! ${ids.length} буынды дұрыс қоректік тізбек.` : "Тізбекте қате бар — белгіленген буынды тексеріңіз.",
  };
}

export const RED_BOOK = [
  { name: "Ілбіс (барыс)", latin: "Panthera uncia", group: "Сүтқоректілер", where: "Тянь-Шань, Жоңғар Алатауы, Алтай", note: "Биік тау экожүйесінің басты жыртқышы. Браконьерлік пен қорек базасының азаюы — басты қатер." },
  { name: "Құлан", latin: "Equus hemionus kulan", group: "Сүтқоректілер", where: "Алтынемел ұлттық паркі, Барсакелмес", note: "Қазақстанда бір кезде жойылып кеткен, кейін Түрікменстаннан әкелініп, қайта жерсіндірілді." },
  { name: "Арқар", latin: "Ovis ammon", group: "Сүтқоректілер", where: "Тау мен ұсақ шоқылы аймақтар", note: "Әлемдегі ең ірі жабайы қой." },
  { name: "Қарақұйрық", latin: "Gazella subgutturosa", group: "Сүтқоректілер", where: "Шөл мен шөлейт аймақтар", note: "Тек құрғақ аймақтарға бейімделген жылдам бөкен." },
  { name: "Дала қыраны", latin: "Aquila nipalensis", group: "Құстар", where: "Дала және шөлейт аймақтар", note: "Электр желілеріне соғылу және мекен ортаның жойылуы — қатер." },
  { name: "Ителгі (ақсұңқар)", latin: "Falco cherrug", group: "Құстар", where: "Дала, тау етегі", note: "Заңсыз аулау салдарынан саны азайған." },
  { name: "Бұйра бірқазан", latin: "Pelecanus crispus", group: "Құстар", where: "Балқаш, Алакөл, Каспий маңы", note: "Су айдындарының азаюы мен мазасыздандыру әсер етеді." },
  { name: "Қызғылт қоқиқаз", latin: "Phoenicopterus roseus", group: "Құстар", where: "Қорғалжын көлдері (Теңіз)", note: "Әлемдегі ең солтүстік қоқиқаз ұялары Теңіз көлінде." },
  { name: "Грейг қызғалдағы", latin: "Tulipa greigii", group: "Өсімдіктер", where: "Қаратау, Батыс Тянь-Шань", note: "Гүлдері үшін жұлу және мал жаю — басты қатер." },
  { name: "Шренк қызғалдағы", latin: "Tulipa suaveolens", group: "Өсімдіктер", where: "Дала мен шөлейт", note: "Көктемгі эфемероид, гүл шоқтарына жинау қатер төндіреді." },
  { name: "Сиверс алмасы", latin: "Malus sieversii", group: "Өсімдіктер", where: "Іле және Жоңғар Алатауы", note: "Мәдени алманың ата-тегі; орманның қысқаруы қатер төндіреді." },
];

export const RESERVES = [
  { name: "Ақсу-Жабағылы", year: 1926, region: "Түркістан, Жамбыл обл.", note: "Орталық Азиядағы ең көне қорық; Грейг қызғалдағы, ілбіс." },
  { name: "Наурызым", year: 1931, region: "Қостанай обл.", note: "Дала және бор қарағайлы ормандар; ЮНЕСКО мұрасы (Сарыарқа)." },
  { name: "Барсакелмес", year: 1939, region: "Қызылорда обл.", note: "Бұрынғы Арал аралы; құлан мен қарақұйрық." },
  { name: "Алматы қорығы", year: 1931, region: "Алматы обл.", note: "Іле Алатауы; биік тау экожүйелері." },
  { name: "Марқакөл", year: 1976, region: "Шығыс Қазақстан обл.", note: "Таулы көл және тайга." },
  { name: "Үстірт", year: 1984, region: "Маңғыстау обл.", note: "Шөлді үстірт, арқар мен қарақұйрық." },
  { name: "Қорғалжын", year: 1968, region: "Ақмола обл.", note: "Теңіз-Қорғалжын көлдері; қоқиқаздар; ЮНЕСКО мұрасы." },
  { name: "Батыс Алтай", year: 1992, region: "Шығыс Қазақстан обл.", note: "Қара қылқанды тайга." },
];

export const CHALLENGES = [
  { id: "aral", title: "Арал теңізінің тартылуы", icon: "Waves",
    cause: "1960 жылдардан бастап Әмудария мен Сырдария суларын суармалы егістікке (негізінен мақта) көп алу.",
    effect: "Теңіз ауданы күрт азайды, тұзды шаң дауылдары, балық шаруашылығының құлдырауы, тұрғындар денсаулығының нашарлауы.",
    action: "2005 жылы Көкарал бөгеті салынып, Кіші Аралдың деңгейі көтерілді; балық қайта оралды.",
    quiz: { prompt: "Кіші Аралды сақтау үшін салынған бөгет:", options: ["Шардара", "Көкарал", "Қапшағай", "Бұқтырма"], answer: 1 } },
  { id: "balkhash", title: "Балқаш көлінің мәселелері", icon: "Droplets",
    cause: "Іле өзеніне су түсуінің азаюы, өнеркәсіптік ластану.",
    effect: "Көлдің шығыс бөлігінің тұздануы және экожүйенің өзгеруі қаупі.",
    action: "Трансшекаралық су ресурстарын бірлесіп басқару, су үнемдейтін суару технологиялары.",
    quiz: { prompt: "Балқашқа келетін судың негізгі көзі:", options: ["Ертіс", "Іле", "Жайық", "Сырдария"], answer: 1 } },
  { id: "saiga", title: "Ақбөкен популяциясы", icon: "Activity",
    cause: "1990 жылдардағы браконьерлік, 2015 жылы бактериялық инфекциядан жаппай қырылу.",
    effect: "Популяция бірнеше рет күрт азайды.",
    action: "Қорғау шаралары мен браконьерлікке қарсы күрестің нәтижесінде популяция айтарлықтай қалпына келді.",
    quiz: { prompt: "Ақбөкенді қорғаудың тиімді шарасы:", options: ["Аулауды көбейту", "Браконьерлікке қарсы күрес", "Мекен ортасын жырту", "Жыртқыштарды жою"], answer: 1 } },
  { id: "air", title: "Қалалардағы ауа ластануы", icon: "Factory",
    cause: "Көмірмен жылыту, көлік шығарындылары, өнеркәсіп.",
    effect: "Тыныс алу аурулары, түтін (смог), PM2.5 бөлшектері.",
    action: "Газға көшу, қоғамдық көлікті дамыту, жасыл аймақтар.",
    quiz: { prompt: "Ауа сапасын жақсартатын шара:", options: ["Көмір жағуды көбейту", "Қоғамдық көлікті дамыту", "Ағаштарды кесу", "Қоқысты өртеу"], answer: 1 } },
  { id: "desert", title: "Шөлейттену", icon: "Sun",
    cause: "Шамадан тыс мал жаю, жерді дұрыс пайдаланбау, құрғақшылық.",
    effect: "Топырақтың тозуы, жайылымның азаюы, шаңды дауылдар.",
    action: "Жайылымдарды кезектестіру, қорғаныш орман белдеулері, сексеуіл егу.",
    quiz: { prompt: "Құмды бекіту үшін Арал түбіне егілетін өсімдік:", options: ["Сексеуіл", "Қайың", "Емен", "Күріш"], answer: 0 } },
];

export const ECOSYSTEM_PRESETS = {
  steppe: { name: "Дала", plants: 700, herbivores: 120, predators: 18, desc: "Бетеге, жусан, сарышұнақ, қасқыр" },
  forest: { name: "Тау орманы", plants: 900, herbivores: 90, predators: 12, desc: "Шырша, марал, ілбіс" },
  lake: { name: "Көл", plants: 600, herbivores: 150, predators: 25, desc: "Балдыр, балық, бірқазан" },
} as const;
export type EcoPresetId = keyof typeof ECOSYSTEM_PRESETS;
