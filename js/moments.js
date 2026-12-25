// Matin et soir : le chapitre 1 de Hisn al-Muslim réunit les deux. Ici chacun a sa liste, avec ses propres formules.
// Formules du soir : celles que le livre indique entre crochets (« le soir, on dit… »), écrites en entier.

/** Rang (dans le chapitre 1) des invocations qui ne se disent qu'à un moment. */
const ONLY = { 19: 'matin', 20: 'matin', 21: 'matin', 23: 'soir' };

const EVENING = {
  3: {
    ar: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ.',
    fr: 'Nous voici au soir, et la royauté appartient à Allah. Louange à Allah. Nulle divinité sauf Allah, Seul, sans associé. À Lui la royauté, à Lui la louange, et Il est capable de toute chose. Seigneur, je Te demande le bien de cette nuit et le bien de ce qui la suit, et je cherche protection auprès de Toi contre le mal de cette nuit et le mal de ce qui la suit. Seigneur, protège-moi de la paresse et des maux de la vieillesse. Seigneur, protège-moi d’un châtiment dans le Feu et d’un châtiment dans la tombe.',
    tr: 'Akşama erdik, mülk de Allah’ın olarak akşama erdi. Hamd Allah’a mahsustur. Allah’tan başka ilâh yoktur; O tektir, ortağı yoktur. Mülk O’nundur, hamd O’nadır ve O her şeye kadirdir. Rabbim, bu gecenin ve sonrasının hayrını Senden dilerim; bu gecenin ve sonrasının şerrinden Sana sığınırım. Rabbim, tembellikten ve yaşlılığın kötülüğünden Sana sığınırım. Rabbim, ateşteki ve kabirdeki azaptan Sana sığınırım.',
    en: 'We have reached the evening, and at this very time all sovereignty belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah, alone, without any partner. To Him belong all sovereignty and praise, and He is over all things omnipotent. My Lord, I ask You for the good of this night and the good of what follows it, and I take refuge in You from the evil of this night and the evil of what follows it. My Lord, I take refuge in You from laziness and senility. My Lord, I take refuge in You from torment in the Fire and punishment in the grave.',
  },
  4: {
    ar: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ.',
    fr: 'Ô Allah, c’est par Toi que nous atteignons le soir et par Toi que nous atteignons le matin. Par Toi nous vivons, par Toi nous mourons, et vers Toi est le retour.',
    tr: 'Allah’ım! Seninle akşama erdik, Seninle sabaha erdik. Seninle yaşar, Seninle ölürüz. Dönüş de Sanadır.',
    en: 'O Allah, by Your leave we have reached the evening and by Your leave we have reached the morning, by Your leave we live and die, and unto You is our return.',
  },
  6: {
    ar: 'اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلاَئِكَتِكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلاَّ أَنْتَ وَحْدَكَ لاَ شَرِيكَ لَكَ، وَأَنَّ مُحَمَّداً عَبْدُكَ وَرَسُولُكَ (أربعَ مَرَّاتٍ).',
    fr: 'Ô Allah, en ce soir je Te prends à témoin, et je prends à témoin les porteurs de Ton Trône, Tes anges et toutes Tes créatures, que Tu es Allah, nulle divinité sauf Toi, Seul, sans associé, et que Muhammad est Ton serviteur et Ton messager. (quatre fois)',
    tr: 'Allah’ım! Bu akşam Seni, Arş’ını taşıyanları, meleklerini ve bütün yarattıklarını şahit tutarım ki Sen Allah’sın; Senden başka ilâh yoktur, teksin, ortağın yoktur; Muhammed de Senin kulun ve resulündür. (dört defa)',
    en: 'O Allah, verily I have reached the evening and call on You, the bearers of Your throne, Your angels, and all of Your creation to witness that You are Allah, none has the right to be worshipped except You, alone, without partner, and that Muhammad is Your servant and messenger. (four times)',
  },
  7: {
    ar: 'اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لاَ شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ.',
    fr: 'Ô Allah, tout bienfait dont moi ou l’une de Tes créatures jouissons ce soir vient de Toi Seul, sans associé. À Toi la louange et à Toi la reconnaissance.',
    tr: 'Allah’ım! Bu akşam bana veya yarattıklarından birine ulaşan her nimet yalnız Sendendir, ortağın yoktur. Hamd Sana, şükür de Sanadır.',
    en: 'O Allah, whatever blessing I or any of Your creation have this evening is from You alone, without partner, so for You is all praise and unto You all thanks.',
  },
  15: {
    ar: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ، اللَّهُـمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذِهِ اللَّيْلَةِ: فَتْحَهَا، وَنَصْرَهَا، وَنُورَهَا، وَبَرَكَتَهَا، وَهُدَاهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِيهَا وَشَرِّ مَا بَعْدَهَا.',
    fr: 'Nous voici au soir, et la royauté appartient à Allah, Seigneur des mondes. Ô Allah, je Te demande le bien de cette nuit : son ouverture, son secours, sa lumière, sa bénédiction et sa guidée. Et je cherche protection auprès de Toi contre le mal qu’elle contient et le mal qui la suit.',
    tr: 'Akşama erdik, mülk de âlemlerin Rabbi Allah’ın olarak akşama erdi. Allah’ım! Senden bu gecenin hayrını; fethini, yardımını, nurunu, bereketini ve hidayetini dilerim. İçindeki ve sonrasındaki şerden Sana sığınırım.',
    en: 'We have reached the evening and at this very time all sovereignty belongs to Allah, Lord of the worlds. O Allah, I ask You for the good of tonight, its triumphs and its victories, its light and its blessings and its guidance, and I take refuge in You from the evil of tonight and the evil that follows it.',
  },
  16: {
    ar: 'أَمْسَيْنا عَلَى فِطْرَةِ الْإِسْلاَمِ، وَعَلَى كَلِمَةِ الْإِخْلاَصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ صلى الله عليه وسلم، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ، حَنِيفاً مُسْلِماً وَمَا كَانَ مِنَ الْمُشرِكِينَ.',
    fr: 'Nous voici au soir sur la nature première de l’islam, sur la parole de sincérité, sur la religion de notre prophète Muhammad ﷺ et sur la voie de notre père Ibrahim, qui était droit et soumis à Allah et n’était pas du nombre des associateurs.',
    tr: 'İslâm fıtratı, ihlâs kelimesi, Peygamberimiz Muhammed’in ﷺ dini ve hanif bir Müslüman olup müşriklerden olmayan babamız İbrahim’in milleti üzere akşama erdik.',
    en: 'We have reached the evening upon the fitrah of Islam, and the word of pure faith, and upon the religion of our Prophet Muhammad ﷺ and the religion of our forefather Ibraheem, who was a Muslim and of true faith and was not of those who associate others with Allah.',
  },
};

const TITLES = {
  matin: { ar: 'أذكار الصباح', fr: 'Adhkar du matin', tr: 'Sabah zikirleri', en: 'Morning adhkar' },
  soir: { ar: 'أذكار المساء', fr: 'Adhkar du soir', tr: 'Akşam zikirleri', en: 'Evening adhkar' },
};

/** Retire les consignes de l'autre moment, écrites entre crochets ou en note par le livre. */
const forMorning = (item) => ({
  ...item,
  ar: item.ar.replace(/\s*\[\s*وإذا أمسى[^\]]*\]/g, ''),
  fr: item.fr.replace(/\s*\[Le soir[^\]]*\]/g, ''),
  tr: item.tr.replace(/\s*\[Akşam[^\]]*\]/g, ''),
  en: item.en.replace(/\s*\[(In|For) the evening[^\]]*\]\s*\([^)]*\)/g, '').replace(/\s*\(Note: for the evening[^\n]*$/, ''),
});

export const isMoment = (id) => id in TITLES;

/** Le chapitre « matin » ou « soir ». rank garde la place de l'invocation dans le livre : les favoris s'en servent. */
export function momentChapter(chapter, id) {
  const items = chapter.items.map((item, i) => ({ item, rank: i + 1 }))
    .filter(({ rank }) => !ONLY[rank] || ONLY[rank] === id)
    // L'enregistrement dit la formule du matin : le soir, on ne le propose pas pour ces six-là.
    .map(({ item, rank }) => ({ ...(id === 'matin' ? forMorning(item) : EVENING[rank] ? { ...item, ...EVENING[rank], a: null } : item), rank }));
  return { id, ...TITLES[id], items };
}

/** Le moment en cours : matin de 3 h à 15 h, soir ensuite. */
export const momentNow = (hour = new Date().getHours()) => (hour >= 3 && hour < 15 ? 'matin' : 'soir');
/** Le moment où se dit une invocation du chapitre 1. */
export const momentOf = (rank) => ONLY[rank] || momentNow();
