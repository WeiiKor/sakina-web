// Jours importants de l'année hégirienne : sens, origine et preuves. Textes : [français, turc, anglais, arabe].
// Les hadiths ont été contrôlés (numéro, texte arabe, degré) dans la même base que la rubrique Prière.

/** Trois familles, montrées séparément dans le calendrier. */
export const KINDS = {
  fast: ['Jours de jeûne', 'Oruç günleri', 'Days of fasting', 'أيام الصيام'],
  feast: ['Fêtes', 'Bayramlar', 'Festivals', 'الأعياد'],
  date: ['Autres dates', 'Diğer tarihler', 'Other dates', 'مناسبات أخرى'],
};

const arafatAshura = {
  h: ['Interrogé sur le jeûne du jour de Arafat, le Prophète ﷺ dit : « Il expie l’année passée et l’année à venir. » Et sur celui de Achoura : « Il expie l’année passée. »', 'Peygamber’e ﷺ arefe günü orucu sorulunca “Geçmiş ve gelecek yılın günahlarına kefaret olur” buyurdu. Aşure orucu için de “Geçmiş yılın günahlarına kefaret olur” buyurdu.', 'Asked about fasting the day of Arafah, the Prophet ﷺ said: “It expiates the past year and the coming one.” And about Ashura: “It expiates the past year.”', 'وسئل عن صوم يوم عرفة فقال «يكفر السنة الماضية والباقية». وسئل عن صوم يوم عاشوراء فقال «يكفر السنة الماضية»'],
  s: ['m', 1162], g: 'sahih',
};
const twoFeasts = {
  h: ['Le Prophète ﷺ arriva à Médine où les gens avaient deux jours de jeux. Il dit : « Allah vous les a remplacés par deux jours meilleurs : le jour du sacrifice et le jour de la rupture du jeûne. »', 'Peygamber ﷺ Medine’ye geldiğinde halkın eğlendiği iki gün vardı. “Allah onların yerine size daha hayırlısını verdi: kurban günü ve fıtır günü” buyurdu.', 'The Prophet ﷺ came to Madinah, where people had two days of games. He said: “Allah has replaced them with two better days: the day of sacrifice and the day of breaking the fast.”', '«إن الله قد أبدلكم بهما خيرا منهما يوم الأضحى ويوم الفطر»'],
  s: ['d', 1134], g: 'sahih',
};
const noFastFeast = {
  h: ['‘Omar a dit : « Voici deux jours que le Messager d’Allah ﷺ a interdit de jeûner : celui où vous rompez votre jeûne, et l’autre où vous mangez de vos sacrifices. »', 'Ömer (r.a.) dedi ki: “Resûlullah ﷺ şu iki günde oruç tutmayı yasakladı: orucunuzu bitirdiğiniz gün ve kurbanlarınızdan yediğiniz gün.”', '‘Umar said: “These are two days the Messenger of Allah ﷺ forbade fasting: the day you break your fast, and the other day, when you eat from your sacrifices.”', '«هذان يومان نهى رسول الله صلى الله عليه وسلم عن صيامهما يوم فطركم من صيامكم، واليوم الآخر تأكلون فيه من نسككم»'],
  s: ['b', 1990], g: 'sahih',
};

/**
 * m/d : mois et premier jour hégiriens ; days : durée ; monthly : tous les mois ; weekly : jours de la semaine (0 = dimanche).
 * what : ce que c'est ; from : d'où ça vient ; act : ce que l'on fait.
 */
export const EVENTS = [
  {
    id: 'weekly', kind: 'fast', weekly: [1, 4],
    name: ['Lundi et jeudi', 'Pazartesi ve perşembe', 'Monday and Thursday', 'الاثنين والخميس'],
    what: ['Deux jours de la semaine où le Prophète ﷺ jeûnait volontiers.', 'Peygamber’in ﷺ oruç tutmayı sevdiği iki gün.', 'Two days of the week on which the Prophet ﷺ liked to fast.', 'يومان من الأسبوع كان النبي ﷺ يحب صيامهما.'],
    from: ['Les œuvres sont présentées à Allah ces deux jours. Le lundi est aussi le jour où il est né.', 'Ameller bu iki günde Allah’a arz edilir. Pazartesi aynı zamanda doğduğu gündür.', 'Deeds are presented to Allah on these two days. Monday is also the day he was born.', 'تُعرض الأعمال على الله في هذين اليومين، والاثنين يوم مولده.'],
    act: ['Jeûne recommandé, sans obligation.', 'Oruç tavsiye edilir, zorunlu değildir.', 'Fasting is recommended, not obligatory.', 'يستحب صيامهما وليس بواجب.'],
    p: [{ h: ['« Les œuvres sont présentées le lundi et le jeudi, et j’aime que les miennes soient présentées pendant que je jeûne. »', '“Ameller pazartesi ve perşembe günleri arz edilir; amelimin ben oruçluyken arz edilmesini severim.”', '“Deeds are presented on Monday and Thursday, and I love for mine to be presented while I am fasting.”', '«تعرض الأعمال يوم الاثنين والخميس فأحب أن يعرض عملي وأنا صائم»'], s: ['t', 747], g: 'sahih' }],
  },
  {
    id: 'white', kind: 'fast', monthly: true, d: 13, days: 3,
    name: ['Jours blancs', 'Eyyâm-ı bîd (beyaz günler)', 'The white days', 'الأيام البيض'],
    what: ['Les 13, 14 et 15 de chaque mois lunaire.', 'Her kamerî ayın 13, 14 ve 15. günleri.', 'The 13th, 14th and 15th of every lunar month.', 'الثالث عشر والرابع عشر والخامس عشر من كل شهر قمري.'],
    from: ['On les dit « blancs » parce que la pleine lune éclaire alors leurs nuits.', 'Dolunay geceleri aydınlattığı için “beyaz” denir.', 'They are called “white” because the full moon lights up their nights.', 'سُميت بيضًا لأن القمر يضيء لياليها.'],
    act: ['Jeûne recommandé. Pas pendant les jours de tachriq, les 11, 12 et 13 de Dhoul-Hijja.', 'Oruç tavsiye edilir. Zilhicce’nin 11, 12 ve 13. günleri (teşrik) hariç.', 'Fasting is recommended, except during the days of tashriq, the 11th to 13th of Dhul-Hijjah.', 'يستحب صيامها، إلا أيام التشريق وهي 11 و12 و13 من ذي الحجة.'],
    p: [{ h: ['« Abou Dharr, si tu jeûnes trois jours du mois, jeûne le treize, le quatorze et le quinze. »', '“Ey Ebû Zer! Aydan üç gün oruç tutarsan on üç, on dört ve on beşinde tut.”', '“Abu Dharr, if you fast three days of the month, fast the thirteenth, the fourteenth and the fifteenth.”', '«يا أبا ذر إذا صمت من الشهر ثلاثة أيام فصم ثلاث عشرة وأربع عشرة وخمس عشرة»'], s: ['t', 761], g: 'hasan' }],
  },
  {
    id: 'tasua', kind: 'fast', m: 1, d: 9,
    name: ['Tassou‘a', 'Tâsûâ', 'Tasu‘a', 'تاسوعاء'],
    what: ['Le 9 de Mouharram, veille de Achoura.', 'Muharrem’in 9’u, aşureden bir gün önce.', 'The 9th of Muharram, the day before Ashura.', 'التاسع من المحرم، قبل عاشوراء بيوم.'],
    from: ['Mouharram est appelé « le mois d’Allah », le meilleur pour jeûner après le Ramadan. Beaucoup de savants recommandent de joindre le 9 au 10.', 'Muharrem “Allah’ın ayı”dır; Ramazan’dan sonra oruç için en faziletli aydır. Birçok âlim 9’u 10’a eklemeyi tavsiye eder.', 'Muharram is called “the month of Allah”, the best for fasting after Ramadan. Many scholars recommend adding the 9th to the 10th.', 'المحرم شهر الله، وهو أفضل الصيام بعد رمضان، ويستحب كثير من العلماء ضم التاسع إلى العاشر.'],
    act: ['Jeûne recommandé.', 'Oruç tavsiye edilir.', 'Fasting is recommended.', 'يستحب صيامه.'],
    p: [{ h: ['« Le meilleur jeûne après le Ramadan est celui du mois d’Allah, Mouharram. »', '“Ramazan’dan sonra en faziletli oruç, Allah’ın ayı Muharrem’de tutulan oruçtur.”', '“The best fast after Ramadan is in the month of Allah, Muharram.”', '«أفضل الصيام بعد رمضان شهر الله المحرم»'], s: ['m', 1163], g: 'sahih' }],
  },
  {
    id: 'ashura', kind: 'fast', m: 1, d: 10,
    name: ['Achoura', 'Aşure günü', 'Ashura', 'عاشوراء'],
    what: ['Le 10 de Mouharram.', 'Muharrem’in 10. günü.', 'The 10th of Muharram.', 'العاشر من المحرم.'],
    from: ['Allah y a sauvé Moussa et les fils d’Israël de leur ennemi. Moussa jeûna ce jour, et le Prophète ﷺ le jeûna à son tour. Pour les musulmans, c’est aussi le jour où al-Houssayn, petit-fils du Prophète ﷺ, fut tué à Karbala.', 'Allah bu günde Mûsâ’yı ve İsrailoğullarını düşmanlarından kurtardı. Mûsâ o gün oruç tuttu, Peygamber ﷺ de tuttu. Peygamber’in ﷺ torunu Hüseyin de bu gün Kerbelâ’da şehit edildi.', 'On this day Allah saved Musa and the Children of Israel from their enemy. Musa fasted it, and the Prophet ﷺ fasted it too. It is also the day al-Husayn, the Prophet’s ﷺ grandson, was killed at Karbala.', 'يوم نجّى الله فيه موسى وبني إسرائيل من عدوهم، فصامه موسى وصامه النبي ﷺ. وفيه أيضًا استشهد الحسين سبط النبي ﷺ بكربلاء.'],
    act: ['Jeûne recommandé, de préférence avec la veille.', 'Oruç tavsiye edilir, tercihen bir gün öncesiyle birlikte.', 'Fasting is recommended, preferably with the day before.', 'يستحب صيامه مع اليوم الذي قبله.'],
    p: [arafatAshura, { h: ['Les juifs de Médine dirent : « C’est le jour où Allah a sauvé les fils d’Israël de leur ennemi, alors Moussa l’a jeûné. » Le Prophète ﷺ dit : « J’ai plus de droit sur Moussa que vous. » Il le jeûna et ordonna de le jeûner.', 'Medine Yahudileri “Allah bu günde İsrailoğullarını düşmanlarından kurtardı, Mûsâ da oruç tuttu” dediler. Peygamber ﷺ “Mûsâ’ya ben sizden daha yakınım” buyurdu, o gün oruç tuttu ve tutulmasını emretti.', 'The Jews of Madinah said: “On this day Allah saved the Children of Israel from their enemy, so Musa fasted it.” The Prophet ﷺ said: “I have more right to Musa than you.” He fasted it and ordered it to be fasted.', '«فأنا أحق بموسى منكم» فصامه وأمر بصيامه'], s: ['b', 2004], g: 'sahih' }],
  },
  {
    id: 'shaban', kind: 'fast', m: 8, d: 1, days: 14,
    name: ['Mois de Cha‘ban', 'Şaban ayı', 'Month of Sha‘ban', 'شهر شعبان'],
    what: ['Le mois qui précède le Ramadan.', 'Ramazan’dan önceki ay.', 'The month before Ramadan.', 'الشهر الذي يسبق رمضان.'],
    from: ['C’est le mois où le Prophète ﷺ jeûnait le plus, hors Ramadan.', 'Peygamber’in ﷺ Ramazan dışında en çok oruç tuttuğu aydır.', 'It is the month in which the Prophet ﷺ fasted most, outside Ramadan.', 'أكثر شهر كان النبي ﷺ يصوم فيه بعد رمضان.'],
    act: ['Jeûner souvent, surtout pendant la première moitié. Sur la seconde moitié, les avis diffèrent pour qui n’a pas l’habitude de jeûner.', 'Özellikle ilk yarısında çokça oruç tutmak. İkinci yarı için, oruç alışkanlığı olmayanlar hakkında görüşler farklıdır.', 'Fast often, especially in the first half. For the second half, scholars differ for those not used to fasting.', 'الإكثار من الصيام خاصة في نصفه الأول، واختلف العلماء في النصف الثاني لمن لا عادة له.'],
    p: [{ h: ['‘Aïcha a dit : « Je n’ai jamais vu le Messager d’Allah ﷺ jeûner un mois entier, sauf le Ramadan, et je ne l’ai jamais vu jeûner autant qu’en Cha‘ban. »', 'Âişe (r.a.) dedi ki: “Resûlullah’ın ﷺ Ramazan dışında bir ayı tam oruçla geçirdiğini görmedim; Şaban’daki kadar çok oruç tuttuğunu da görmedim.”', '‘A’ishah said: “I never saw the Messenger of Allah ﷺ fast a whole month except Ramadan, nor did I see him fast more than in Sha‘ban.”', '«فما رأيت رسول الله صلى الله عليه وسلم استكمل صيام شهر إلا رمضان، وما رأيته أكثر صياما منه في شعبان»'], s: ['b', 1969], g: 'sahih' }],
  },
  {
    id: 'ramadan', kind: 'fast', m: 9, d: 1, days: 30, month: true, duty: true,
    name: ['Ramadan', 'Ramazan', 'Ramadan', 'رمضان'],
    what: ['Le mois du jeûne obligatoire, un des cinq piliers de l’islam.', 'Farz orucun ayı; İslâm’ın beş şartından biri.', 'The month of obligatory fasting, one of the five pillars of Islam.', 'شهر الصيام المفروض، أحد أركان الإسلام الخمسة.'],
    from: ['C’est le mois où le Coran a été révélé.', 'Kur’an’ın indirildiği aydır.', 'It is the month in which the Quran was revealed.', 'هو الشهر الذي أُنزل فيه القرآن.'],
    act: ['Jeûner du Fajr au Maghrib, prier le tarawih, lire le Coran.', 'Sabahtan akşama kadar oruç tutmak, teravih kılmak, Kur’an okumak.', 'Fast from Fajr to Maghrib, pray tarawih, read the Quran.', 'الصيام من الفجر إلى المغرب وصلاة التراويح وتلاوة القرآن.'],
    p: [{ q: '2:183' }, { q: '2:185' }],
  },
  {
    id: 'shawwal', kind: 'fast', m: 10, d: 2, days: 28, month: true,
    name: ['Six jours de Chawwal', 'Şevval orucu (6 gün)', 'Six days of Shawwal', 'ست من شوال'],
    what: ['Six jours à jeûner après le Ramadan, à la suite ou séparés, jusqu’à la fin du mois de Chawwal.', 'Ramazan’dan sonra Şevval ayı içinde peş peşe veya ayrı ayrı tutulan altı gün.', 'Six days to fast after Ramadan, together or apart, until the end of Shawwal.', 'ستة أيام تُصام بعد رمضان متتابعة أو متفرقة خلال شوال.'],
    from: ['Le Prophète ﷺ a dit qu’ajoutés au Ramadan, ils valent un jeûne continu.', 'Peygamber ﷺ, Ramazan’a eklendiğinde bunların sürekli oruç gibi olduğunu bildirdi.', 'The Prophet ﷺ said that, added to Ramadan, they are like fasting continuously.', 'أخبر النبي ﷺ أنها مع رمضان كصيام الدهر.'],
    act: ['Jeûne recommandé, à partir du lendemain de l’Aïd.', 'Bayramın ertesi gününden itibaren oruç tavsiye edilir.', 'Fasting is recommended, from the day after Eid.', 'يستحب صيامها ابتداء من ثاني أيام العيد.'],
    p: [{ h: ['« Celui qui jeûne le Ramadan puis le fait suivre de six jours de Chawwal, c’est comme s’il jeûnait toujours. »', '“Kim Ramazan orucunu tutar, ardından Şevval’den altı gün eklerse bütün yıl oruç tutmuş gibi olur.”', '“Whoever fasts Ramadan and then follows it with six days of Shawwal, it is like fasting continuously.”', '«من صام رمضان ثم أتبعه ستا من شوال كان كصيام الدهر»'], s: ['m', 1164], g: 'sahih' }],
  },
  {
    id: 'ten', kind: 'fast', m: 12, d: 1, days: 8,
    name: ['Premiers jours de Dhoul-Hijja', 'Zilhicce’nin ilk günleri', 'First days of Dhul-Hijjah', 'أوائل ذي الحجة'],
    what: ['Les dix premiers jours du mois du pèlerinage. Les neuf premiers peuvent être jeûnés.', 'Hac ayının ilk on günü. İlk dokuzunda oruç tutulabilir.', 'The first ten days of the month of pilgrimage. The first nine may be fasted.', 'العشر الأوائل من شهر الحج، وتُصام التسع الأولى.'],
    from: ['Aucune autre période de l’année ne rend les bonnes œuvres plus aimées d’Allah.', 'Salih amellerin Allah’a en sevimli olduğu günlerdir.', 'At no other time of the year are good deeds dearer to Allah.', 'ليس في السنة أيام العمل الصالح فيها أحب إلى الله منها.'],
    act: ['Multiplier les bonnes œuvres : jeûne, prière, aumône, évocation d’Allah.', 'Oruç, namaz, sadaka ve zikri artırmak.', 'Do more good deeds: fasting, prayer, charity, remembrance of Allah.', 'الإكثار من العمل الصالح: صيام وصلاة وصدقة وذكر.'],
    p: [{ h: ['« Aucune œuvre n’est meilleure que celles faites pendant ces dix jours. » On demanda : « Pas même le jihad ? » Il dit : « Pas même le jihad, sauf un homme qui sort en risquant sa vie et ses biens et n’en revient avec rien. »', '“Bu on günde yapılan amelden daha faziletlisi yoktur.” “Cihad da mı?” dediler. “Cihad da; ancak canını ve malını tehlikeye atıp hiçbir şeyle dönmeyen kimse müstesna” buyurdu.', '“No deeds are better than those done in these ten days.” They asked: “Not even jihad?” He said: “Not even jihad, except a man who goes out risking his life and wealth and returns with nothing.”', '«ما العمل في أيام العشر أفضل من العمل في هذه» قالوا ولا الجهاد قال «ولا الجهاد، إلا رجل خرج يخاطر بنفسه وماله فلم يرجع بشيء»'], s: ['b', 969], g: 'sahih' }],
  },
  {
    id: 'arafat', kind: 'fast', m: 12, d: 9,
    name: ['Jour de Arafat', 'Arefe günü', 'Day of Arafah', 'يوم عرفة'],
    what: ['Le 9 de Dhoul-Hijja, sommet du pèlerinage : les pèlerins se tiennent dans la plaine de Arafat.', 'Zilhicce’nin 9’u, haccın zirvesi: hacılar Arafat’ta vakfe yapar.', 'The 9th of Dhul-Hijjah, the height of Hajj: pilgrims stand on the plain of Arafah.', 'التاسع من ذي الحجة، ركن الحج الأعظم حيث يقف الحجاج بعرفة.'],
    from: ['La station à Arafat est le rite central du hajj. Ceux qui ne sont pas en pèlerinage s’y associent par le jeûne.', 'Arafat vakfesi haccın temel rüknüdür. Hacda olmayanlar oruçla bu güne katılır.', 'Standing at Arafah is the central rite of Hajj. Those not on pilgrimage join in by fasting.', 'الوقوف بعرفة ركن الحج، ويشارك غير الحاج بصيامه.'],
    act: ['Jeûne très recommandé pour qui n’est pas en pèlerinage.', 'Hacda olmayanlara oruç kuvvetle tavsiye edilir.', 'Fasting is strongly recommended for those not on pilgrimage.', 'صيامه مؤكد لغير الحاج.'],
    p: [arafatAshura],
  },
  {
    id: 'fitr', kind: 'feast', m: 10, d: 1,
    name: ['Aïd al-Fitr', 'Ramazan Bayramı', 'Eid al-Fitr', 'عيد الفطر'],
    what: ['La fête de la rupture du jeûne, le 1er Chawwal.', 'Orucun tamamlandığı bayram, 1 Şevval.', 'The festival of breaking the fast, on 1 Shawwal.', 'عيد انتهاء الصيام، أول شوال.'],
    from: ['Le Prophète ﷺ l’a instituée à Médine, avec l’Aïd al-Adha, à la place des fêtes d’avant l’islam.', 'Peygamber ﷺ Medine’de, İslâm öncesi bayramların yerine Kurban Bayramı ile birlikte belirledi.', 'The Prophet ﷺ established it in Madinah, with Eid al-Adha, in place of the festivals from before Islam.', 'شرعه النبي ﷺ بالمدينة مع عيد الأضحى بدل أعياد الجاهلية.'],
    act: ['Donner la zakat al-fitr avant la prière, prier l’Aïd en groupe. Jeûner ce jour est interdit.', 'Namazdan önce fıtır sadakası vermek, bayram namazını cemaatle kılmak. Bu gün oruç tutmak yasaktır.', 'Give zakat al-fitr before the prayer and pray Eid together. Fasting on this day is forbidden.', 'إخراج زكاة الفطر قبل الصلاة وأداء صلاة العيد، ويحرم صيامه.'],
    p: [twoFeasts, noFastFeast],
  },
  {
    id: 'adha', kind: 'feast', m: 12, d: 10,
    name: ['Aïd al-Adha', 'Kurban Bayramı', 'Eid al-Adha', 'عيد الأضحى'],
    what: ['La fête du sacrifice, le 10 de Dhoul-Hijja.', 'Kurban Bayramı, 10 Zilhicce.', 'The festival of sacrifice, on 10 Dhul-Hijjah.', 'عيد النحر، العاشر من ذي الحجة.'],
    from: ['Elle rappelle Ibrahim, prêt à sacrifier son fils par obéissance, et qu’Allah remplaça par une bête.', 'İbrahim’in, oğlunu kurban etmeye hazır oluşunu ve Allah’ın onun yerine bir kurban vermesini hatırlatır.', 'It recalls Ibrahim, ready to sacrifice his son in obedience, and how Allah replaced him with an animal.', 'يذكّر بإبراهيم عليه السلام حين همّ بذبح ابنه طاعة لله ففداه الله بذبح عظيم.'],
    act: ['Prier l’Aïd, sacrifier une bête si on en a les moyens, partager la viande. Jeûner ce jour est interdit.', 'Bayram namazı kılmak, imkânı olan için kurban kesmek ve etini paylaşmak. Bu gün oruç tutmak yasaktır.', 'Pray Eid, sacrifice an animal if you can afford it, share the meat. Fasting on this day is forbidden.', 'صلاة العيد والأضحية لمن قدر وتوزيع اللحم، ويحرم صيامه.'],
    p: [{ q: '37:107' }, twoFeasts, noFastFeast],
  },
  {
    id: 'tashriq', kind: 'feast', m: 12, d: 11, days: 3,
    name: ['Jours de tachriq', 'Teşrik günleri', 'Days of tashriq', 'أيام التشريق'],
    what: ['Les trois jours qui suivent l’Aïd al-Adha.', 'Kurban Bayramı’nı izleyen üç gün.', 'The three days after Eid al-Adha.', 'الأيام الثلاثة بعد عيد الأضحى.'],
    from: ['Les pèlerins y lapident les stèles à Mina. Le nom vient de la viande que l’on faisait sécher au soleil.', 'Hacılar Mina’da şeytan taşlar. Adı, etin güneşte kurutulmasından gelir.', 'Pilgrims stone the pillars at Mina. The name comes from drying meat in the sun.', 'يرمي فيها الحجاج الجمار بمنى، وسُميت بذلك لتشريق اللحم أي تجفيفه في الشمس.'],
    act: ['Manger, boire et évoquer Allah : on ne jeûne pas ces jours-là.', 'Yemek, içmek ve Allah’ı anmak: bu günlerde oruç tutulmaz.', 'Eat, drink and remember Allah: there is no fasting on these days.', 'أيام أكل وشرب وذكر لله، فلا تُصام.'],
    p: [{ h: ['« Les jours de tachriq sont des jours où l’on mange et l’on boit. »', '“Teşrik günleri yeme ve içme günleridir.”', '“The days of tashriq are days of eating and drinking.”', '«أيام التشريق أيام أكل وشرب»'], s: ['m', 1141], g: 'sahih' }],
  },
  {
    id: 'newyear', kind: 'date', m: 1, d: 1,
    name: ['Nouvel an hégirien', 'Hicrî yılbaşı', 'Hijri New Year', 'رأس السنة الهجرية'],
    what: ['Le premier jour de Mouharram, début de l’année lunaire.', 'Muharrem’in ilk günü, kamerî yılın başlangıcı.', 'The first day of Muharram, the start of the lunar year.', 'أول المحرم، بداية السنة القمرية.'],
    from: ['Les compagnons, sous le califat de ‘Omar, ont compté les années à partir de l’émigration du Prophète ﷺ de La Mecque à Médine.', 'Sahâbe, Ömer’in halifeliğinde yılları Peygamber’in ﷺ Mekke’den Medine’ye hicretinden itibaren saydı.', 'The companions, under the caliphate of ‘Umar, counted the years from the Prophet’s ﷺ emigration from Makkah to Madinah.', 'جعل الصحابة في خلافة عمر هجرة النبي ﷺ من مكة إلى المدينة مبدأ التأريخ.'],
    act: ['Aucun acte d’adoration particulier n’est rapporté pour ce jour.', 'Bu güne özel bir ibadet rivayet edilmemiştir.', 'No specific act of worship is reported for this day.', 'لم يرد في هذا اليوم عبادة مخصوصة.'],
    p: [{ h: ['Sahl ibn Sa‘d a dit : « Ils n’ont compté ni depuis l’envoi du Prophète ﷺ ni depuis sa mort : ils ont compté depuis son arrivée à Médine. »', 'Sehl b. Sa‘d dedi ki: “Tarihi ne Peygamber’in ﷺ gönderilişinden ne de vefatından başlattılar; Medine’ye gelişinden başlattılar.”', 'Sahl ibn Sa‘d said: “They did not count from the Prophet’s ﷺ mission nor from his death, but from his arrival in Madinah.”', '«ما عدوا من مبعث النبي صلى الله عليه وسلم ولا من وفاته، ما عدوا إلا من مقدمه المدينة»'], s: ['b', 3934], g: 'sahih' }],
  },
  {
    id: 'mawlid', kind: 'date', m: 3, d: 12, debated: true,
    name: ['Naissance du Prophète ﷺ', 'Mevlid Kandili', 'Birth of the Prophet ﷺ', 'المولد النبوي'],
    what: ['Le 12 de Rabi‘ al-Awwal, date traditionnelle de sa naissance.', '12 Rebîülevvel, doğumunun geleneksel tarihi.', 'The 12th of Rabi‘ al-Awwal, the traditional date of his birth.', '12 ربيع الأول، التاريخ المشهور لمولده.'],
    from: ['Il est né un lundi, c’est établi. Le jour exact du mois est discuté par les historiens.', 'Pazartesi doğduğu sabittir. Ayın kesin günü tarihçiler arasında tartışmalıdır.', 'He was born on a Monday, that is established. Historians differ on the exact day of the month.', 'ثبت أنه وُلد يوم الاثنين، واختلف المؤرخون في تحديد اليوم من الشهر.'],
    act: ['Le célébrer est un point de divergence : des savants l’acceptent, d’autres y voient une innovation.', 'Kutlanması ihtilaflıdır: bazı âlimler caiz görür, bazıları bid‘at sayar.', 'Celebrating it is debated: some scholars accept it, others consider it an innovation.', 'الاحتفال به محل خلاف: أجازه بعض العلماء وعدّه آخرون بدعة.'],
    p: [{ h: ['Interrogé sur le jeûne du lundi, il dit : « C’est le jour où je suis né, et le jour où j’ai été envoyé, ou celui où la révélation est descendue sur moi. »', 'Pazartesi orucu sorulunca “O, doğduğum ve peygamber olarak gönderildiğim, yahut bana vahiy indirildiği gündür” buyurdu.', 'Asked about fasting on Monday, he said: “That is the day I was born, and the day I was sent, or the day revelation came down to me.”', '«ذاك يوم ولدت فيه ويوم بعثت أو أنزل علي فيه»'], s: ['m', 1162], g: 'sahih' }],
  },
  {
    id: 'isra', kind: 'date', m: 7, d: 27, debated: true,
    name: ['Isra et Mi‘raj', 'Miraç Kandili', 'Isra and Mi‘raj', 'الإسراء والمعراج'],
    what: ['Le voyage nocturne du Prophète ﷺ de La Mecque à Jérusalem, puis son ascension.', 'Peygamber’in ﷺ Mekke’den Kudüs’e gece yolculuğu ve göğe yükselişi.', 'The Prophet’s ﷺ night journey from Makkah to Jerusalem, then his ascension.', 'رحلة النبي ﷺ ليلًا من مكة إلى بيت المقدس ثم عروجه إلى السماء.'],
    from: ['L’événement est dans le Coran, et les cinq prières y ont été prescrites. Sa date du 27 Rajab est traditionnelle, pas établie.', 'Olay Kur’an’da geçer; beş vakit namaz o gece farz kılındı. 27 Receb tarihi gelenekseldir, kesin değildir.', 'The event is in the Quran, and the five prayers were prescribed then. Its date of 27 Rajab is traditional, not established.', 'الحدث ثابت في القرآن وفيه فُرضت الصلوات الخمس، أما تاريخ 27 رجب فمشهور غير ثابت.'],
    act: ['Aucun acte d’adoration particulier n’est établi pour cette nuit.', 'Bu geceye özel sabit bir ibadet yoktur.', 'No specific act of worship is established for this night.', 'لم تثبت لهذه الليلة عبادة مخصوصة.'],
    p: [{ q: '17:1' }],
  },
  {
    id: 'midshaban', kind: 'date', m: 8, d: 15, debated: true,
    name: ['Mi-Cha‘ban', 'Berat Kandili', 'Mid-Sha‘ban', 'النصف من شعبان'],
    what: ['La nuit du 15 de Cha‘ban, qui commence la veille au soir.', 'Şaban’ın 15. gecesi; bir önceki akşam başlar.', 'The night of the 15th of Sha‘ban, which starts the evening before.', 'ليلة الخامس عشر من شعبان، وتبدأ من مساء اليوم السابق.'],
    from: ['Plusieurs récits parlent du pardon accordé cette nuit-là. Celui-ci est faible ; des savants acceptent l’idée par l’ensemble des récits, d’autres non.', 'Birçok rivayet bu gecedeki bağışlanmadan söz eder. Buradaki rivayet zayıftır; bazı âlimler rivayetlerin toplamına dayanarak kabul eder, bazıları etmez.', 'Several reports mention forgiveness on that night. This one is weak; some scholars accept the idea from the reports as a whole, others do not.', 'وردت روايات في مغفرة تلك الليلة، وهذه الرواية ضعيفة، فقبل بعض العلماء المعنى بمجموعها ولم يقبله آخرون.'],
    act: ['Pas de prière ni de jeûne propres à cette date qui soient solidement établis. Le 15 fait partie des jours blancs.', 'Bu tarihe özel sağlam şekilde sabit bir namaz veya oruç yoktur. 15’i beyaz günlerdendir.', 'No prayer or fast specific to this date is firmly established. The 15th is one of the white days.', 'لم تثبت لها صلاة ولا صيام مخصوص، واليوم الخامس عشر من الأيام البيض.'],
    p: [{ h: ['« Allah descend la nuit de la mi-Cha‘ban vers le ciel le plus proche et pardonne à plus de gens qu’il n’y a de poils sur les moutons de Kalb. »', '“Allah, Şaban’ın yarısı gecesinde dünya semasına iner ve Kelb kabilesinin koyunlarının tüylerinden daha çok kişiyi bağışlar.”', '“Allah descends on the night of mid-Sha‘ban to the lowest heaven and forgives more people than there are hairs on the sheep of Kalb.”', '«إن الله عز وجل ينزل ليلة النصف من شعبان إلى السماء الدنيا فيغفر لأكثر من عدد شعر غنم كلب»'], s: ['t', 739], g: 'weak' }],
  },
  {
    id: 'qadr', kind: 'date', m: 9, d: 27, debated: true,
    name: ['27e nuit du Ramadan', 'Kadir Gecesi (27. gece)', '27th night of Ramadan', 'ليلة السابع والعشرين من رمضان'],
    what: ['Une des nuits où l’on cherche la Nuit du Destin (Laylat al-Qadr). Elle commence la veille au soir.', 'Kadir Gecesi’nin arandığı gecelerden biri; bir önceki akşam başlar.', 'One of the nights on which the Night of Decree (Laylat al-Qadr) is sought. It starts the evening before.', 'من الليالي التي تُلتمس فيها ليلة القدر، وتبدأ من مساء اليوم السابق.'],
    from: ['Le Coran y est descendu, et elle vaut mieux que mille mois. Sa date exacte est inconnue : le 27 est l’avis le plus répandu, pas une certitude.', 'Kur’an o gece indirildi; bin aydan hayırlıdır. Kesin tarihi bilinmez: 27. gece en yaygın görüştür, kesin değildir.', 'The Quran came down on it, and it is better than a thousand months. Its exact date is unknown: the 27th is the most common view, not a certainty.', 'أُنزل فيها القرآن وهي خير من ألف شهر، وتاريخها غير معلوم، والسابع والعشرون أشهر الأقوال وليس بيقين.'],
    act: ['Prier et invoquer pendant toutes les nuits impaires des dix dernières.', 'Son on günün bütün tek gecelerinde namaz kılmak ve dua etmek.', 'Pray and supplicate on all the odd nights of the last ten.', 'القيام والدعاء في جميع الليالي الوترية من العشر الأواخر.'],
    p: [{ q: '97:1' }, { q: '97:3' }, { h: ['« Cherchez la Nuit du Destin parmi les nuits impaires des dix dernières du Ramadan. »', '“Kadir Gecesi’ni Ramazan’ın son on gününün tek gecelerinde arayın.”', '“Seek the Night of Decree among the odd nights of the last ten of Ramadan.”', '«تحروا ليلة القدر في الوتر من العشر الأواخر من رمضان»'], s: ['b', 2017], g: 'sahih' }],
  },
];
