// Règles de tajwid (lecture de Hafs d'après 'Asim).
// color : [clair, sombre] — présent si la règle est colorée dans le texte du Coran.
// ex : [texte, 'sourate:verset', [début, fin]] en millisecondes dans la récitation de Mishary Alafasy (0 = jusqu'à la fin) — la partie entre crochets est celle qui illustre la règle.

export const CATEGORIES = [
  { id: 'nun', fr: 'Noun sakina et tanwin', ar: 'أحكام النون الساكنة والتنوين' },
  { id: 'mim', fr: 'Mim sakina', ar: 'أحكام الميم الساكنة' },
  { id: 'ghunna', fr: 'Nasalisation et rebond', ar: 'الغنة والقلقلة' },
  { id: 'idgham', fr: 'Assimilation de deux lettres', ar: 'إدغام المتماثلين والمتجانسين والمتقاربين' },
  { id: 'madd', fr: 'Prolongations', ar: 'أحكام المدود' },
  { id: 'lam', fr: 'Lam et lettres muettes', ar: 'أحكام اللام والحروف غير المنطوقة' },
  { id: 'weight', fr: 'Lettres lourdes et légères', ar: 'التفخيم والترقيق' },
  { id: 'waqf', fr: 'Signes d’arrêt', ar: 'علامات الوقف' },
  { id: 'makharij', fr: 'Points de sortie des lettres', ar: 'مخارج الحروف' },
];

export const RULES = [
  /* ---------- Noun sakina et tanwin ---------- */
  {
    id: 'izhar_halqi', cat: 'nun', color: ['#66731c', '#b9c96a'],
    fr: 'Izhar halqi', sub: 'Prononciation claire', ar: 'الإظهار الحلقي', letters: 'ء ه ع ح غ خ',
    dfr: 'Quand une noun sakina ou un tanwin est suivi d’une lettre de la gorge, le son « n » se prononce clairement, sans nasalisation prolongée.',
    dar: 'إذا جاء بعد النون الساكنة أو التنوين حرف من حروف الحلق الستة، تُنطق النون واضحةً من غير زيادة في الغنة.',
    ex: [['أَ[نْ]عَمْتَ', '1:7', [1710, 2620]], ['مِ[نْ] خَوْفٍ', '106:4', [9490, 0]]],
  },
  {
    id: 'idgham_ghunnah', cat: 'nun', color: ['#0a8a4a', '#45cf8b'],
    fr: 'Idgham avec ghunna', sub: 'Assimilation nasalisée', ar: 'الإدغام بغنة', letters: 'ي ن م و', beats: '2 temps',
    dfr: 'La noun sakina ou le tanwin se fond dans la lettre qui suit, avec une nasalisation de 2 temps. Cela ne vaut qu’entre deux mots : dans دُنْيَا، بُنْيَان، صِنْوَان، قِنْوَان, la noun reste claire (izhar mutlaq).',
    dar: 'تُدغم النون الساكنة أو التنوين في الحرف الذي بعدها مع غنة بمقدار حركتين، بشرط أن يكونا في كلمتين. أما في كلمة واحدة مثل: دنيا، بنيان، صنوان، قنوان، فتُظهر النون إظهارًا مطلقًا.',
    ex: [['مَ[ن ي]َقُولُ', '2:8', [1910, 3470]], ['مِ[ن و]َالٍ', '13:11', [40590, 0]]],
  },
  {
    id: 'idgham_wo_ghunnah', cat: 'nun', color: ['#007f94', '#4cc9dc'],
    fr: 'Idgham sans ghunna', sub: 'Assimilation complète', ar: 'الإدغام بغير غنة', letters: 'ل ر',
    dfr: 'Devant lam ou ra, la noun sakina ou le tanwin disparaît entièrement dans la lettre suivante, qui est doublée. Aucune nasalisation.',
    dar: 'إذا جاء بعد النون الساكنة أو التنوين لام أو راء، أُدغمت فيهما إدغامًا كاملًا من غير غنة.',
    ex: [['يَكُ[ن ل]َّهُ', '112:4', [660, 2040]], ['مِّ[ن ر]َّبِّهِمْ', '2:5', [3490, 5490]]],
  },
  {
    id: 'iqlab', cat: 'nun', color: ['#0b84d8', '#62b8ff'],
    fr: 'Iqlab', sub: 'Conversion en mim', ar: 'الإقلاب', letters: 'ب', beats: '2 temps',
    dfr: 'Devant un ba, la noun sakina ou le tanwin se transforme en mim légèrement voilé, avec une nasalisation de 2 temps. Le mushaf le signale par un petit mim.',
    dar: 'تُقلب النون الساكنة أو التنوين ميمًا مخفاةً مع غنة بمقدار حركتين إذا جاء بعدها حرف الباء.',
    ex: [['مِ[نۢ ب]َعْدِ', '2:27', [4220, 5790]], ['أَ[نۢب]ِئْهُم', '2:33', [3260, 5590]]],
  },
  {
    id: 'ikhafa', cat: 'nun', color: ['#d97a00', '#ffa531'],
    fr: 'Ikhfa haqiqi', sub: 'Dissimulation', ar: 'الإخفاء الحقيقي', letters: 'ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك', beats: '2 temps',
    dfr: 'Devant ces quinze lettres, le « n » se prononce entre la clarté et l’assimilation : la langue ne se pose pas, et l’on garde une nasalisation de 2 temps.',
    dar: 'تُنطق النون الساكنة أو التنوين بحالة بين الإظهار والإدغام، من غير تشديد، مع بقاء الغنة بمقدار حركتين، عند خمسة عشر حرفًا.',
    ex: [['مِ[ن ق]َبْلِكَ', '2:4', [9030, 10640]], ['أَ[نف]ُسَهُمْ', '2:9', [6760, 9550]]],
  },

  /* ---------- Mim sakina ---------- */
  {
    id: 'izhar_shafawi', cat: 'mim', color: ['#86684a', '#cdb092'],
    fr: 'Izhar chafawi', sub: 'Mim claire', ar: 'الإظهار الشفوي', letters: 'toutes sauf م ب',
    lettersAr: 'جميع الحروف ما عدا الميم والباء',
    dfr: 'La mim sakina se prononce clairement devant toutes les lettres autres que mim et ba. On y veille surtout devant waw et fa.',
    dar: 'تُنطق الميم الساكنة واضحةً عند جميع الحروف ما عدا الميم والباء، ويُعتنى بإظهارها خاصةً عند الواو والفاء.',
    ex: [['أَلَ[مْ] تَرَ', '105:1', [50, 1030]], ['أَنْعَ[مْ]تَ', '1:7', [1710, 2620]]],
  },
  {
    id: 'idgham_shafawi', cat: 'mim', color: ['#6a9a00', '#a4e632'],
    fr: 'Idgham chafawi', sub: 'Mim dans mim', ar: 'الإدغام الشفوي', letters: 'م', beats: '2 temps',
    dfr: 'Une mim sakina suivie d’une autre mim se fond en elle : on prononce une seule mim doublée, nasalisée 2 temps.',
    dar: 'إذا جاءت ميم متحركة بعد الميم الساكنة، أُدغمت الأولى في الثانية فصارتا ميمًا واحدة مشددة مع غنة بمقدار حركتين.',
    ex: [['أَطْعَمَهُ[م م]ِّن', '106:4', [2290, 5400]]],
  },
  {
    id: 'ikhafa_shafawi', cat: 'mim', color: ['#a07800', '#e6c044'],
    fr: 'Ikhfa chafawi', sub: 'Mim voilée', ar: 'الإخفاء الشفوي', letters: 'ب', beats: '2 temps',
    dfr: 'Devant un ba, la mim sakina se voile légèrement entre les lèvres, avec une nasalisation de 2 temps.',
    dar: 'إذا جاء حرف الباء بعد الميم الساكنة، أُخفيت الميم مع غنة بمقدار حركتين.',
    ex: [['تَرْمِيهِ[م ب]ِحِجَارَةٍ', '105:4', [30, 4620]]],
  },

  /* ---------- Ghunna et qalqala ---------- */
  {
    id: 'ghunnah', cat: 'ghunna', color: ['#a01ab4', '#e07cf0'],
    fr: 'Ghunna', sub: 'Noun ou mim doublée', ar: 'النون والميم المشددتان', letters: 'نّ مّ', beats: '2 temps',
    dfr: 'Toute noun ou mim portant une chadda se prononce avec une nasalisation de 2 temps, produite par la cavité nasale.',
    dar: 'كل نون أو ميم مشددة تجب فيها الغنة بمقدار حركتين، ومخرجها الخيشوم.',
    ex: [['ثُ[مَّ] عَرَضَهُمْ', '2:31', [4960, 6840]], ['ٱل[نَّ]اسِ', '114:1', [2060, 0]]],
  },
  {
    id: 'qalaqah', cat: 'ghunna', color: ['#1a45d0', '#7f9dff'],
    fr: 'Qalqala', sub: 'Rebond', ar: 'القلقلة', letters: 'ق ط ب ج د',
    dfr: 'Ces cinq lettres, quand elles portent un soukoun, se prononcent avec un léger rebond. Il est discret au milieu de la lecture (soughra) et plus marqué quand on s’arrête sur la lettre (koubra).',
    dar: 'اضطراب الصوت عند النطق بأحد حروف (قطب جد) ساكنًا حتى يُسمع له نبرة. وتكون صغرى في وسط الكلام، وكبرى عند الوقف على الحرف.',
    ex: [['قَ[بْ]لِكَ', '2:4', [9840, 10640]], ['يَلِ[دْ]', '112:3', [400, 1000]]],
  },

  /* ---------- Idgham de deux lettres ---------- */
  {
    id: 'idgham_mutamathilayn', cat: 'idgham', color: ['#2f5d50', '#a5d6c0'],
    fr: 'Idgham mutamathilayn', sub: 'Deux lettres identiques', ar: 'إدغام المتماثلين',
    dfr: 'La première lettre est sakina et la seconde, identique, porte une voyelle : on les prononce comme une seule lettre doublée.',
    dar: 'أن يلتقي حرفان متحدان مخرجًا وصفةً، الأول ساكن والثاني متحرك، فيُدغم الأول في الثاني.',
    ex: [['ٱضْرِ[ب] بِّعَصَاكَ', '2:60', [4290, 5950]]],
  },
  {
    id: 'idgham_mutajanisayn', cat: 'idgham', color: ['#4b1fa8', '#a07bff'],
    fr: 'Idgham mutajanisayn', sub: 'Même point de sortie', ar: 'إدغام المتجانسين', letters: 'ت د ط · ث ذ ظ · ب م',
    dfr: 'Les deux lettres sortent du même endroit mais diffèrent par leurs qualités. La première, sakina, s’assimile à la seconde.',
    dar: 'أن يتفق الحرفان مخرجًا ويختلفا صفةً، فيُدغم الأول الساكن في الثاني المتحرك.',
    ex: [['قَ[د] تَّبَيَّنَ', '2:256', [5740, 7000]]],
  },
  {
    id: 'idgham_mutaqaribayn', cat: 'idgham', color: ['#8f5be0', '#c9a8ff'],
    fr: 'Idgham mutaqaribayn', sub: 'Points de sortie proches', ar: 'إدغام المتقاربين', letters: 'ل ر · ق ك',
    dfr: 'Les deux lettres ont des points de sortie et des qualités proches. La première, sakina, s’assimile à la seconde.',
    dar: 'أن يتقارب الحرفان مخرجًا وصفةً، فيُدغم الأول الساكن في الثاني المتحرك.',
    ex: [['نَخْلُ[ق]كُّم', '77:20', [510, 2440]]],
  },

  /* ---------- Madd ---------- */
  {
    id: 'madda_normal', cat: 'madd', color: ['#e5533f', '#ff8a70'],
    fr: 'Madd tabi‘i', sub: 'Prolongation naturelle', ar: 'المد الطبيعي', letters: 'ا و ي', beats: '2 temps',
    dfr: 'Prolongation de base : 2 temps, sans hamza ni soukoun après la lettre. Dans le texte, seules les petites lettres ajoutées (alif suscrit, petit waw, petit ya) sont colorées ; les lettres pleines se prolongent de la même façon.',
    dar: 'هو المد الأصلي الذي لا يتوقف على سبب من همز أو سكون، ويُمد بمقدار حركتين. ويُلوَّن في النص ما كان بحروف صغيرة فقط، وحكم الحروف المكتوبة كاملةً واحد.',
    ex: [['ٱلْعَ[ـٰ]لَمِينَ', '1:2', [2470, 0]], ['كِتَ[ـٰ]بَهُۥ', '69:19', [3350, 4670]]],
  },
  {
    id: 'madda_obligatory', cat: 'madd', color: ['#d0112f', '#ff6b7f'],
    fr: 'Madd muttasil', sub: 'Lié, obligatoire', ar: 'المد الواجب المتصل', letters: 'ا و ي + ء', beats: '4 ou 5 temps',
    dfr: 'La lettre de prolongation et la hamza sont dans le même mot. La prolongation est obligatoire : 4 ou 5 temps.',
    dar: 'أن يأتي بعد حرف المد همزة في الكلمة نفسها، ويُمد وجوبًا أربع حركات أو خمسًا.',
    ex: [['ٱلسَّمَ[آ]ءِ', '2:19', [2520, 4600]], ['أُو۟لَ[ـٰٓ]ئِكَ', '2:5', [70, 2490]]],
  },
  {
    id: 'madda_munfasil', cat: 'madd', color: ['#9c4a63', '#c7788f'],
    fr: 'Madd munfasil', sub: 'Séparé, permis', ar: 'المد الجائز المنفصل', letters: 'ا و ي ، ء', beats: '4 ou 5 temps',
    dfr: 'La lettre de prolongation termine un mot et la hamza commence le suivant. 4 ou 5 temps par la voie de la Chatibiyya ; 2 temps sont admis par d’autres voies de Hafs. Le vocatif يَا et le هَا d’attention, même écrits attachés, suivent cette règle.',
    dar: 'أن يأتي حرف المد في آخر الكلمة والهمزة في أول الكلمة التالية، ويُمد أربع حركات أو خمسًا من طريق الشاطبية، ويجوز قصره حركتين من طرق أخرى. ومنه يا النداء وها التنبيه وإن اتصلتا رسمًا.',
    ex: [['بِمَ[آ] أُنزِلَ', '2:4', [2200, 5250]], ['يَ[ـٰٓ]أَيُّهَا', '2:21', [200, 2790]]],
  },
  {
    id: 'madda_necessary', cat: 'madd', color: ['#7d0a1e', '#ff3d5e'],
    fr: 'Madd lazim', sub: 'Nécessaire', ar: 'المد اللازم', letters: 'ا و ي + soukoun fixe', lettersAr: 'ا و ي + سكون أصلي', beats: '6 temps',
    dfr: 'Un soukoun permanent (ou une chadda) suit la lettre de prolongation. On prolonge toujours de 6 temps, dans un mot comme dans les lettres isolées qui ouvrent certaines sourates.',
    dar: 'أن يأتي بعد حرف المد سكون أصلي في الوصل والوقف، في كلمة أو في حرف من فواتح السور، ويُمد ست حركات لزومًا.',
    ex: [['ٱلضَّ[آ]لِّينَ', '1:7', [6640, 0]], ['ا[لٓمٓ]', '2:1', [30, 0]]],
  },
  {
    id: 'madda_permissible', cat: 'madd', color: ['#e8489a', '#ff9acb'],
    fr: 'Madd ‘arid et madd lin', sub: 'À l’arrêt', ar: 'المد العارض للسكون ومد اللين', letters: 'ا و ي + arrêt', lettersAr: 'ا و ي + سكون الوقف', beats: '2, 4 ou 6 temps',
    dfr: 'En s’arrêtant sur le mot, la dernière lettre devient sakina : on peut prolonger de 2, 4 ou 6 temps, en gardant la même durée dans toute la lecture. Même règle pour waw et ya sakina précédés d’une fatha (madd lin).',
    dar: 'أن يأتي بعد حرف المد أو حرف اللين حرف متحرك يُوقف عليه بالسكون، فيجوز مده حركتين أو أربعًا أو ستًا، مع التزام مقدار واحد في التلاوة.',
    ex: [['ٱلْعَـٰلَمِ[ي]نَ', '1:2', [2470, 0]], ['خَ[وْ]فٍۭ', '106:4', [9850, 0]]],
  },
  {
    id: 'madd_badal', cat: 'madd',
    fr: 'Madd badal', sub: 'De substitution', ar: 'مد البدل', letters: 'ء + ا و ي', beats: '2 temps',
    dfr: 'La hamza précède la lettre de prolongation. Chez Hafs, on prolonge de 2 temps.',
    dar: 'أن تتقدم الهمزة على حرف المد، ويُمد عند حفص بمقدار حركتين.',
    ex: [['[ءَا]مَنُوا۟', '2:9', [3180, 4170]], ['[ءَا]دَمَ', '2:31', [1080, 1780]]],
  },
  {
    id: 'madd_iwad', cat: 'madd',
    fr: 'Madd ‘iwad', sub: 'De compensation', ar: 'مد العوض', letters: 'ـًا', beats: '2 temps',
    dfr: 'En s’arrêtant sur un tanwin fatha, on remplace le tanwin par un alif prolongé de 2 temps. Exception : sur un ta marbouta, on s’arrête avec un ha.',
    dar: 'الوقف على تنوين النصب بإبداله ألفًا تُمد حركتين، ما عدا التاء المربوطة فيُوقف عليها بالهاء.',
    ex: [['أَفْوَا[جًا]', '110:2', [5930, 0]], ['تَوَّا[بًۢا]', '110:3', [7080, 0]]],
  },
  {
    id: 'madd_silah', cat: 'madd',
    fr: 'Madd silah', sub: 'Liaison du pronom', ar: 'مد الصلة', letters: 'ـهُۥ ـهِۦ', beats: '2 temps, ou 4 à 5 devant hamza',
    dfr: 'Le ha du pronom, placé entre deux lettres voyellées, se prolonge en liaison : 2 temps (soughra), ou comme le munfasil si une hamza suit (koubra). À l’arrêt, la prolongation disparaît.',
    dar: 'تُمد هاء الضمير الواقعة بين متحركين عند الوصل حركتين (صغرى)، فإن جاء بعدها همز مُدّت كالمنفصل (كبرى)، وتسقط الصلة عند الوقف.',
    ex: [['لَهُ[ۥ] مُعَقِّبَـٰتٌ', '13:11', [70, 3130]], ['رَّبِّهِ[ۦ] وَٱلْمُؤْمِنُونَ', '2:285', [5920, 10290]]],
  },

  /* ---------- Lam et lettres muettes ---------- */
  {
    id: 'laam_shamsiyah', cat: 'lam', color: ['#6a7fae', '#a3b4dc'],
    fr: 'Lam chamsiyya', sub: 'Lam solaire', ar: 'اللام الشمسية', letters: 'ت ث د ذ ر ز س ش ص ض ط ظ ل ن',
    dfr: 'Devant une lettre solaire, le lam de l’article ne se prononce pas : la lettre qui suit est doublée.',
    dar: 'لام التعريف إذا جاء بعدها حرف من الحروف الشمسية، تُدغم فيه فلا تُنطق ويُشدد ما بعدها.',
    ex: [['ٱ[ل]رَّحْمَـٰنِ', '1:1', [1320, 2450]], ['ٱ[ل]نَّاسِ', '114:1', [2060, 0]]],
  },
  {
    id: 'laam_qamariyah', cat: 'lam',
    fr: 'Lam qamariyya', sub: 'Lam lunaire', ar: 'اللام القمرية', letters: 'ا ب غ ح ج ك و خ ف ع ق ي م ه',
    dfr: 'Devant une lettre lunaire, le lam de l’article se prononce clairement, avec son soukoun.',
    dar: 'لام التعريف إذا جاء بعدها حرف من حروف (ابغ حجك وخف عقيمه)، تُنطق ظاهرةً ساكنة.',
    ex: [['ٱ[لْ]حَمْدُ', '1:2', [80, 960]], ['ٱ[لْ]فِيلِ', '105:1', [4530, 0]]],
  },
  {
    id: 'ham_wasl', cat: 'lam', color: ['#93897d', '#978c80'],
    fr: 'Hamzat al-wasl', sub: 'Hamza de liaison', ar: 'همزة الوصل', letters: 'ٱ',
    dfr: 'Se prononce quand on commence la lecture par ce mot, et disparaît en liaison avec le mot précédent.',
    dar: 'همزة تثبت نطقًا في الابتداء وتسقط في الوصل.',
    ex: [['بِسْمِ [ٱ]للَّهِ', '1:1', [60, 1310]]],
  },
  {
    id: 'slnt', cat: 'lam', color: ['#5e544a', '#cfc4b6'],
    fr: 'Lettre muette', sub: 'Écrite, non prononcée', ar: 'حرف لا يُنطق',
    dfr: 'La lettre fait partie de la graphie du mushaf mais ne se prononce pas, comme l’alif après le waw du pluriel.',
    dar: 'حرف يُكتب في رسم المصحف ولا يُنطق، كالألف بعد واو الجماعة.',
    ex: [['ءَامَنُو[ا۟]', '2:9', [3180, 4170]], ['أُ[و۟]لَـٰٓئِكَ', '2:5', [70, 2490]]],
  },

  /* ---------- Lourdes et légères ---------- */
  {
    id: 'tafkhim', cat: 'weight',
    fr: 'Tafkhim', sub: 'Lettres toujours lourdes', ar: 'حروف الاستعلاء', letters: 'خ ص ض غ ط ق ظ',
    dfr: 'Ces sept lettres se prononcent toujours emphatiques : le fond de la langue s’élève et la bouche se remplit. L’effet est le plus fort avec une fatha suivie d’un alif, et le plus faible avec une kasra.',
    dar: 'حروف (خص ضغط قظ) تُفخم دائمًا بارتفاع أقصى اللسان وامتلاء الفم بالصوت، وأقواها المفتوح الذي بعده ألف وأضعفها المكسور.',
    ex: [['[قَ]الَ', '2:33', [150, 610]], ['[طَ]يْرًا', '105:3', [2110, 2930]]],
  },
  {
    id: 'lam_allah', cat: 'weight',
    fr: 'Lam du nom Allah', sub: 'Lourd ou léger', ar: 'لام لفظ الجلالة',
    dfr: 'Le lam est lourd après une fatha ou une damma, et léger après une kasra. Partout ailleurs, le lam est léger.',
    dar: 'تُفخم لام لفظ الجلالة إذا سبقها فتح أو ضم، وتُرقق إذا سبقها كسر، وهي في غيره مرققة.',
    ex: [['هُوَ ٱ[للَّ]هُ', '112:1', [400, 1640]], ['بِسْمِ ٱ[للَّ]هِ', '1:1', [60, 1310]]],
  },
  {
    id: 'ra_heavy', cat: 'weight',
    fr: 'Ra lourd', sub: 'Tafkhim du ra', ar: 'تفخيم الراء', letters: 'رَ رُ',
    dfr: 'Le ra est lourd avec une fatha ou une damma, ou s’il est sakin après l’une d’elles. Il l’est aussi quand il est sakin après une kasra, si une lettre lourde non kasrée le suit dans le même mot.',
    dar: 'تُفخم الراء إذا كانت مفتوحة أو مضمومة، أو ساكنة بعد فتح أو ضم، أو ساكنة بعد كسر أصلي وبعدها حرف استعلاء غير مكسور في الكلمة نفسها.',
    ex: [['[رَ]بِّ', '1:2', [1810, 2460]], ['تَ[رْ]مِيهِم', '105:4', [30, 2080]]],
  },
  {
    id: 'ra_light', cat: 'weight',
    fr: 'Ra léger', sub: 'Tarqiq du ra', ar: 'ترقيق الراء', letters: 'رِ',
    dfr: 'Le ra est léger avec une kasra, ou s’il est sakin après une kasra d’origine sans lettre lourde à sa suite. À l’arrêt, il l’est aussi après un ya sakin.',
    dar: 'تُرقق الراء إذا كانت مكسورة، أو ساكنة بعد كسر أصلي وليس بعدها حرف استعلاء، أو ساكنة للوقف بعد ياء ساكنة.',
    ex: [['غَيْ[رِ]', '1:7', [3600, 4210]], ['ٱلْمَصِي[رُ]', '2:285', [29360, 0]]],
  },

  /* ---------- Signes d'arrêt ---------- */
  {
    id: 'waqf_lazim', cat: 'waqf', sign: 'مـ',
    fr: 'Arrêt obligatoire', ar: 'الوقف اللازم',
    dfr: 'Il faut s’arrêter : enchaîner pourrait fausser le sens.',
    dar: 'يلزم الوقف، لأن الوصل قد يوهم معنى غير مراد.', ex: [['[يَسْمَعُونَ ۘ] وَٱلْمَوْتَىٰ', '6:36', [4280, 9030]]],
  },
  {
    id: 'waqf_qali', cat: 'waqf', sign: 'قلى',
    fr: 'Arrêt préférable', ar: 'الوقف أولى',
    dfr: 'On peut enchaîner, mais il vaut mieux s’arrêter.',
    dar: 'يجوز الوصل، والوقف أولى.', ex: [['[قَلِيلٌۭ ۗ] فَلَا', '18:22', [28890, 32290]]],
  },
  {
    id: 'waqf_jaiz', cat: 'waqf', sign: 'ج',
    fr: 'Arrêt permis', ar: 'الوقف الجائز',
    dfr: 'S’arrêter ou continuer : les deux se valent.',
    dar: 'يجوز الوقف والوصل على السواء.', ex: [['[وَٱلْأَرْضِ ۚ] مَثَلُ', '24:35', [3330, 5730]]],
  },
  {
    id: 'waqf_sali', cat: 'waqf', sign: 'صلى',
    fr: 'Continuer de préférence', ar: 'الوصل أولى',
    dfr: 'On peut s’arrêter, mais il vaut mieux enchaîner.',
    dar: 'يجوز الوقف، والوصل أولى.', ex: [['[رَّبِّهِمْ ۖ] وَأُو۟لَـٰٓئِكَ', '2:5', [4250, 7970]]],
  },
  {
    id: 'waqf_la', cat: 'waqf', sign: 'لا',
    fr: 'Ne pas s’arrêter', ar: 'الوقف الممنوع',
    dfr: 'Le sens n’est pas complet : si l’on doit reprendre son souffle, on revient en arrière avant de continuer.',
    dar: 'لا يُوقف هنا لعدم تمام المعنى، ومن اضطر إلى الوقف أعاد من قبله.', ex: [['[طَيِّبِينَ ۙ] يَقُولُونَ', '16:32', [6190, 9060]]],
  },
  {
    id: 'waqf_muanaqah', cat: 'waqf', sign: '∴ ∴',
    fr: 'Arrêts jumelés', ar: 'وقف المعانقة',
    dfr: 'Deux groupes de trois points proches : on s’arrête à l’un des deux, pas aux deux.',
    dar: 'إذا وُقف على أحد الموضعين لم يُوقف على الآخر.', ex: [['[رَيْبَ ۛ فِيهِ ۛ] هُدًۭى', '2:2', [2140, 5180]]],
  },
  {
    id: 'sakt', cat: 'waqf', sign: 'س',
    fr: 'Sakta', sub: 'Pause sans respirer', ar: 'السكت', beats: '2 temps',
    dfr: 'On coupe la voix un court instant sans reprendre son souffle, puis on continue. Hafs en compte quatre par la Chatibiyya : 18:1, 36:52, 75:27 et 83:14.',
    dar: 'قطع الصوت زمنًا يسيرًا من غير تنفس ثم المتابعة، ولحفص أربع سكتات: الكهف ١، يس ٥٢، القيامة ٢٧، المطففين ١٤.',
    ex: [['مَنْ[ۜ] رَاقٍ', '75:27', [860, 0]]],
  },

  /* ---------- Makharij ---------- */
  {
    id: 'makhraj_jawf', cat: 'makharij',
    fr: 'Al-jawf', sub: 'Le vide de la bouche et de la gorge', ar: 'الجوف', letters: 'ا و ي',
    dfr: 'Les trois lettres de prolongation sortent avec l’air, sans appui sur un point précis.',
    dar: 'تخرج منه حروف المد الثلاثة مع الهواء من غير اعتماد على موضع محدد.', ex: [['قَ[ا]لَ', '2:33', [150, 610]], ['يَقُ[و]لُ', '2:8', [2890, 3470]], ['ٱلْعَـٰلَمِ[ي]نَ', '1:2', [2470, 0]]],
  },
  {
    id: 'makhraj_halq', cat: 'makharij',
    fr: 'Al-halq', sub: 'La gorge', ar: 'الحلق', letters: 'ء ه · ع ح · غ خ',
    dfr: 'Trois zones : le fond de la gorge (ء ه), le milieu (ع ح), puis le haut, près de la bouche (غ خ).',
    dar: 'فيه ثلاثة مخارج: أقصى الحلق (ء هـ)، ووسطه (ع ح)، وأدناه (غ خ).', ex: [['ٱلْ[حَ]مْدُ', '1:2', [80, 960]], ['[عَ]رَضَهُمْ', '2:31', [5890, 6840]], ['[خَ]وْفٍ', '106:4', [9850, 0]]],
  },
  {
    id: 'makhraj_lisan', cat: 'makharij',
    fr: 'Al-lisan', sub: 'La langue', ar: 'اللسان', letters: 'ق ك ج ش ي ض ل ن ر ط د ت ص ز س ظ ذ ث',
    dfr: 'La langue compte dix points de sortie pour dix-huit lettres : du fond (ق ك), du milieu (ج ش ي), des bords (ض ل) et de la pointe.',
    dar: 'فيه عشرة مخارج لثمانية عشر حرفًا: من أقصاه (ق ك)، ووسطه (ج ش ي)، وحافتيه (ض ل)، وطرفه.', ex: [['[قَ]الَ', '2:33', [150, 610]], ['ٱل[ضَّ]آلِّينَ', '1:7', [6640, 0]], ['[طَ]يْرًا', '105:3', [2110, 2930]]],
  },
  {
    id: 'makhraj_shafatan', cat: 'makharij',
    fr: 'Ach-chafatan', sub: 'Les lèvres', ar: 'الشفتان', letters: 'ف · ب م و',
    dfr: 'Le fa sort de l’intérieur de la lèvre inférieure contre les incisives du haut ; ba, mim et waw sortent d’entre les deux lèvres.',
    dar: 'تخرج الفاء من بطن الشفة السفلى مع أطراف الثنايا العليا، والباء والميم والواو من بين الشفتين.', ex: [['[بِ]سْمِ', '1:1', [60, 610]], ['خَوْ[فٍ]', '106:4', [9850, 0]]],
  },
  {
    id: 'makhraj_khayshum', cat: 'makharij',
    fr: 'Al-khaychoum', sub: 'La cavité nasale', ar: 'الخيشوم', letters: 'الغنة',
    dfr: 'C’est de là que vient la ghunna, le son nasal de la noun et de la mim.',
    dar: 'هو أقصى الأنف، ومنه تخرج الغنة.', ex: [['ثُ[مَّ]', '2:31', [4960, 5880]], ['ٱل[نَّ]اسِ', '114:1', [2060, 0]]],
  },
];

for (const r of RULES) r.beatsFr = r.beats; // sert à écrire la durée en arabe

export const RULE_BY_ID = Object.fromEntries(RULES.map((r) => [r.id, r]));

/** Injecte une variable CSS --tj-<id> par règle colorée, pour les thèmes clair et sombre. */
export function installColors() {
  const vars = (i) => RULES.filter((r) => r.color).map((r) => `--tj-${r.id}:${r.color[i]};`).join('');
  const style = document.createElement('style');
  style.textContent = `:root{${vars(0)}}[data-theme=dark]{${vars(1)}}`;
  document.head.append(style);
}
