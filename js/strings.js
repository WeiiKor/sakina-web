// Textes de l'interface en anglais et en arabe (le turc historique est dans tr.js).

/** [français, anglais, arabe] */
export const EN_AR = [
  // Commun et rubriques
  ['Fermer', 'Close', 'إغلاق'], ['Chargement…', 'Loading…', 'جارٍ التحميل…'], ['Réessayer', 'Try again', 'إعادة المحاولة'],
  ['Les deux', 'Both', 'كلاهما'], ['Chercher', 'Search', 'بحث'], ['Ajouter', 'Add', 'إضافة'], ['Enregistrer', 'Save', 'حفظ'],
  ['Supprimer', 'Delete', 'حذف'], ['Utiliser', 'Use', 'استخدام'],
  ['Horaires', 'Times', 'المواقيت'], ['Mosquées', 'Mosques', 'المساجد'], ['Coran', 'Quran', 'القرآن'], ['Adhkar', 'Adhkar', 'الأذكار'],
  ['Tajwid', 'Tajweed', 'التجويد'], ['Tafsir', 'Tafsir', 'التفسير'], ['Rubriques', 'Sections', 'الأقسام'],

  // Prières
  ['Fajr', 'Fajr', 'الفجر'], ['Lever du soleil', 'Sunrise', 'الشروق'], ['Dhuhr', 'Dhuhr', 'الظهر'], ['Asr', 'Asr', 'العصر'], ['Maghrib', 'Maghrib', 'المغرب'], ['Isha', 'Isha', 'العشاء'],
  ['Jumu‘a', 'Jumu‘ah', 'الجمعة'], ['Jumu‘a à la mosquée', 'Jumu‘ah at the mosque', 'الجمعة في المسجد'],
  ['Le vendredi, à la place du Dhuhr', 'On Fridays, instead of Dhuhr', 'يوم الجمعة بدل الظهر'], ['Heure de la Jumu‘a', 'Jumu‘ah time', 'وقت الجمعة'],
  ['Prochaine prière', 'Next prayer', 'الصلاة القادمة'], ['Course du soleil aujourd’hui, avec les prières placées dessus', 'The sun’s path today, with the prayers placed on it', 'مسار الشمس اليوم وعليه مواقيت الصلاة'],
  ['Source des horaires', 'Source of the times', 'مصدر المواقيت'], ['Calcul', 'Calculated', 'حساب'], ['Mosquée', 'Mosque', 'المسجد'],
  ['Jour précédent', 'Previous day', 'اليوم السابق'], ['Jour suivant', 'Next day', 'اليوم التالي'], ['Revenir à aujourd’hui', 'Back to today', 'العودة إلى اليوم'],
  ['Les heures en clair sont calculées : ta mosquée n’a pas d’horaire renseigné pour elles.', 'The lighter times are calculated: no time has been entered for them at your mosque.', 'الأوقات الفاتحة محسوبة: لم تُدخل لها وقتًا في مسجدك.'],
  ['Choisis ta mosquée ci-dessous. En attendant, les heures affichées sont calculées.', 'Choose your mosque below. Until then, the times shown are calculated.', 'اختر مسجدك أدناه. إلى ذلك الحين، الأوقات المعروضة محسوبة.'],
  ['À cette latitude et à cette date, certains horaires ne peuvent pas être calculés. Fie-toi à ta mosquée ou choisis un ajustement pour les nuits courtes.', 'At this latitude and date, some times cannot be calculated. Follow your mosque or choose an adjustment for short nights.', 'عند خط العرض وفي هذا التاريخ يتعذر حساب بعض المواقيت. اعتمد على مسجدك أو اختر ضبطًا لليالي القصيرة.'],
  ['Choisir une mosquée voisine', 'Choose a nearby mosque', 'اختر مسجدًا قريبًا'], ['Langue', 'Language', 'اللغة'], ['Apparence', 'Appearance', 'المظهر'],
  ['Beige', 'Beige', 'بيج'], ['Marron', 'Brown', 'بني'], ['Auto', 'Auto', 'تلقائي'], ['Changer de lieu', 'Change location', 'تغيير المكان'],
  ['Les horaires dépendent de l’endroit où tu te trouves. Ta position reste sur cet appareil ; elle ne sert en ligne qu’à trouver le nom de ta ville et les mosquées voisines.', 'Prayer times depend on where you are. Your location stays on this device; it is only used online to find the name of your city and nearby mosques.', 'تعتمد المواقيت على مكانك. يبقى موقعك على هذا الجهاز، ولا يُستخدم عبر الإنترنت إلا لمعرفة اسم مدينتك والمساجد القريبة.'],
  ['Utiliser ma position', 'Use my location', 'استخدم موقعي'], ['Recherche de ta position…', 'Finding your location…', 'جارٍ تحديد موقعك…'], ['Recherche…', 'Searching…', 'جارٍ البحث…'],
  ['Recherche impossible sans connexion.', 'Search needs a connection.', 'البحث يحتاج إلى اتصال.'], ['Ou chercher une ville', 'Or search for a city', 'أو ابحث عن مدينة'], ['Ville', 'City', 'المدينة'], ['Ma position', 'My location', 'موقعي'],
  ['Localisation indisponible sur cet appareil.', 'Location is not available on this device.', 'تحديد الموقع غير متاح على هذا الجهاز.'],
  ['Localisation refusée. Autorise-la dans les réglages de l’appareil.', 'Location access was denied. Allow it in your device settings.', 'رُفض الوصول إلى الموقع. اسمح به من إعدادات الجهاز.'],
  ['Position introuvable pour le moment.', 'Your location cannot be found right now.', 'تعذر تحديد الموقع حاليًا.'],

  // Méthode de calcul
  ['Méthode de calcul', 'Calculation method', 'طريقة الحساب'], ['Aurore et crépuscule', 'Dawn and twilight', 'الفجر والشفق'],
  ['L’angle mesure la position du soleil sous l’horizon. Plus il est grand, plus le Fajr est tôt et l’Isha tard.', 'The angle measures how far the sun is below the horizon. The larger it is, the earlier Fajr and the later Isha.', 'تقيس الزاوية انخفاض الشمس تحت الأفق. كلما كبرت تقدم الفجر وتأخر العشاء.'],
  ['Aurore (Fajr), en degrés', 'Dawn (Fajr), in degrees', 'الفجر بالدرجات'], ['Fin du crépuscule (Isha), en degrés', 'End of twilight (Isha), in degrees', 'غياب الشفق (العشاء) بالدرجات'],
  ['Majorité des écoles', 'Most schools', 'جمهور المذاهب'], ['Hanafite', 'Hanafi', 'الحنفي'], ['Nuits courtes', 'Short nights', 'الليالي القصيرة'],
  ['L’été, loin de l’équateur, le ciel ne devient pas toujours assez sombre pour calculer le Fajr et l’Isha. Ce réglage fixe alors une limite.', 'In summer, far from the equator, the sky does not always get dark enough to calculate Fajr and Isha. This setting then sets a limit.', 'في الصيف بعيدًا عن خط الاستواء قد لا يظلم الليل بما يكفي لحساب الفجر والعشاء. يضع هذا الإعداد حدًّا حينها.'],
  ['Selon l’angle (conseillé)', 'Based on the angle (recommended)', 'حسب الزاوية (موصى به)'], ['Moitié de la nuit', 'Middle of the night', 'نصف الليل'], ['Septième de la nuit', 'One seventh of the night', 'سبع الليل'], ['Aucun ajustement', 'No adjustment', 'بدون ضبط'], ['Correction en minutes', 'Correction in minutes', 'تصحيح بالدقائق'],
  ['Musulmans de France (ex-UOIF)', 'Muslims of France (formerly UOIF)', 'مسلمو فرنسا (UOIF سابقًا)'], ['Ligue islamique mondiale', 'Muslim World League', 'رابطة العالم الإسلامي'], ['ISNA (Amérique du Nord)', 'ISNA (North America)', 'ISNA (أمريكا الشمالية)'], ['Autorité égyptienne', 'Egyptian Authority', 'الهيئة المصرية العامة للمساحة'],
  ['Umm al-Qura (La Mecque)', 'Umm al-Qura (Makkah)', 'أم القرى (مكة)'], ['Université de Karachi', 'University of Karachi', 'جامعة كراتشي'], ['Algérie', 'Algeria', 'الجزائر'], ['Maroc', 'Morocco', 'المغرب (الدولة)'], ['Tunisie', 'Tunisia', 'تونس'], ['Mes propres angles', 'My own angles', 'زواياي الخاصة'],

  // Horaires de la mosquée
  ['Les mosquées ne publient pas leurs horaires en accès libre : l’app ne peut pas les charger toute seule. Regarde-les, puis saisis-les ici une fois.', 'Mosques do not publish their times openly, so the app cannot load them on its own. Look them up, then enter them here once.', 'لا تنشر المساجد مواقيتها للاستخدام الحر، فلا يستطيع التطبيق تحميلها تلقائيًا. ابحث عنها ثم أدخلها هنا مرة واحدة.'],
  ['Chercher les horaires de cette mosquée', 'Look up this mosque’s times', 'ابحث عن مواقيت هذا المسجد'], ['Remplir les cinq d’un coup', 'Fill in all five at once', 'املأ الصلوات الخمس دفعة واحدة'],
  ['Un délai après l’heure calculée suit les saisons : rien à ressaisir. À vérifier auprès de ta mosquée.', 'A delay after the calculated time follows the seasons, so there is nothing to re-enter. Check it with your mosque.', 'المدة بعد الوقت المحسوب تتبع الفصول فلا حاجة لإعادة الإدخال. تحقق منها مع مسجدك.'],
  ['Heure calculée', 'Calculated time', 'الوقت المحسوب'], ['Non renseigné', 'Not set', 'غير محدد'], ['Heure fixe', 'Fixed time', 'وقت ثابت'], ['Après le calcul', 'After calculated', 'بعد المحسوب'], ['Horaires de la mosquée enregistrés.', 'Mosque times saved.', 'حُفظت مواقيت المسجد.'], ['Changer de mosquée', 'Change mosque', 'تغيير المسجد'],

  // Mosquées
  ['Mosquées voisines', 'Nearby mosques', 'المساجد القريبة'], ['Rayon', 'Radius', 'النطاق'], ['S’y rendre avec', 'Get there with', 'الذهاب عبر'], ['App de navigation', 'Navigation app', 'تطبيق الملاحة'], ['Plans', 'Apple Maps', 'خرائط Apple'], ['Y aller', 'Directions', 'الاتجاهات'],
  ['Recherche des mosquées…', 'Looking for mosques…', 'جارٍ البحث عن المساجد…'],
  ['Aucune mosquée répertoriée dans ce rayon. Élargis la recherche ou ajoute la tienne ci-dessous.', 'No mosque listed within this radius. Widen the search or add yours below.', 'لا يوجد مسجد مسجل في هذا النطاق. وسّع البحث أو أضف مسجدك أدناه.'],
  ['Le service principal est saturé : cette liste peut être incomplète.', 'The main service is busy: this list may be incomplete.', 'الخدمة الرئيسية مزدحمة: قد تكون القائمة ناقصة.'], ['Le service principal est saturé : cette liste peut être incomplète. Réessaie plus tard.', 'The main service is busy: this list may be incomplete. Try again later.', 'الخدمة الرئيسية مزدحمة: قد تكون القائمة ناقصة. حاول لاحقًا.'],
  ['La recherche n’a pas abouti. Le service est peut-être saturé.', 'The search failed. The service may be busy.', 'لم ينجح البحث. قد تكون الخدمة مزدحمة.'], ['La recherche n’a pas abouti. Vérifie ta connexion ; le service est peut-être saturé.', 'The search failed. Check your connection; the service may be busy.', 'لم ينجح البحث. تحقق من الاتصال؛ قد تكون الخدمة مزدحمة.'],
  ['Elle n’est pas listée ? Son nom', 'Not listed? Its name', 'غير موجود؟ اكتب اسمه'], ['Nom de la mosquée', 'Mosque name', 'اسم المسجد'], ['Mosquée sans nom', 'Unnamed mosque', 'مسجد بلا اسم'], ['Données © contributeurs OpenStreetMap.', 'Data © OpenStreetMap contributors.', 'البيانات © مساهمو OpenStreetMap.'],
  [' · Ma mosquée', ' · My mosque', ' · مسجدي'], ['Modifier ses horaires', 'Edit its times', 'تعديل مواقيته'], ['Saisir ses horaires', 'Enter its times', 'إدخال مواقيته'],
  ['Les horaires ne se chargent pas automatiquement : saisis ceux de ta mosquée, ils s’afficheront dans Horaires. Distances à vol d’oiseau. Données © contributeurs OpenStreetMap : une mosquée peut manquer ou avoir changé.', 'Times do not load automatically: enter those of your mosque and they will appear in Times. Straight-line distances. Data © OpenStreetMap contributors: a mosque may be missing or out of date.', 'لا تُحمَّل المواقيت تلقائيًا: أدخل مواقيت مسجدك لتظهر في قسم المواقيت. المسافات بخط مستقيم. البيانات © مساهمو OpenStreetMap: قد ينقص مسجد أو يتغير.'],
  ['Chargement de la carte…', 'Loading the map…', 'جارٍ تحميل الخريطة…'], ['La carte n’a pas pu se charger. La liste reste utilisable.', 'The map could not load. The list still works.', 'تعذر تحميل الخريطة. القائمة متاحة.'], ['Actualiser ma position', 'Refresh my location', 'تحديث موقعي'], ['Me localiser', 'Locate me', 'حدد موقعي'],
  ['Zoomer', 'Zoom in', 'تكبير'], ['Dézoomer', 'Zoom out', 'تصغير'], ['Remettre le nord en haut', 'Reset north', 'إعادة الشمال للأعلى'], ['Sources de la carte', 'Map sources', 'مصادر الخريطة'], ['Carte', 'Map', 'خريطة'], ['Point de départ', 'Starting point', 'نقطة الانطلاق'],

  // Coran
  ['Reprendre la lecture', 'Resume reading', 'متابعة القراءة'], ['Nom ou numéro de sourate', 'Surah name or number', 'اسم السورة أو رقمها'], ['Chercher une sourate', 'Search for a surah', 'ابحث عن سورة'], ['Toutes les sourates', 'All surahs', 'كل السور'],
  ['Affichage', 'Display', 'العرض'], ['Phonétique', 'Transliteration', 'النطق اللاتيني'], ['Prononciation approximative, en lettres latines', 'Approximate pronunciation in Latin letters', 'نطق تقريبي بالحروف اللاتينية'], ['Traduction', 'Translation', 'الترجمة'], ['Couleurs', 'Colours', 'الألوان'], ['Couleurs du tajwid', 'Tajweed colours', 'ألوان التجويد'],
  ['Réduire le texte', 'Smaller text', 'تصغير النص'], ['Agrandir le texte', 'Larger text', 'تكبير النص'], ['Que veulent dire les couleurs ?', 'What do the colours mean?', 'ماذا تعني الألوان؟'], ['Touche une couleur, ou une lettre colorée du texte, pour lire sa définition.', 'Tap a colour, or a coloured letter in the text, to read what it means.', 'المس لونًا أو حرفًا ملونًا في النص لقراءة معناه.'],
  ['Signification des couleurs', 'Meaning of the colours', 'معاني الألوان'], ['Langue des définitions', 'Language of the definitions', 'لغة التعريفات'], ['Règle de tajwid', 'Tajweed rule', 'حكم التجويد'], ['Voir toutes les couleurs', 'See all colours', 'عرض كل الألوان'], ['Sourates voisines', 'Neighbouring surahs', 'السور المجاورة'],
  ['Impossible de charger le texte. Vérifie la connexion ; une sourate déjà ouverte reste lisible hors ligne.', 'The text could not load. Check your connection; surahs you have already opened can be read offline.', 'تعذر تحميل النص. تحقق من الاتصال؛ السور التي فتحتها سابقًا متاحة دون اتصال.'],

  // Tajwid
  ['Langue des explications', 'Language of the explanations', 'لغة الشرح'], ['Légende des couleurs', 'Colour key', 'مفتاح الألوان'],
  ['Ces couleurs sont celles du texte dans la rubrique Coran. Les fiches sans pastille décrivent des règles non colorées dans le texte. Lecture de Hafs d’après ‘Asim.', 'These are the colours used in the Quran section. Cards without a swatch describe rules that are not coloured in the text. Recitation of Hafs from ‘Asim.', 'هذه ألوان النص في قسم القرآن. البطاقات التي بلا لون تشرح أحكامًا غير ملونة في النص. رواية حفص عن عاصم.'],
  ['Chercher une règle', 'Search for a rule', 'ابحث عن حكم'], ['Lettres', 'Letters', 'الحروف'], ['Durée', 'Length', 'المقدار'],
  ['2 temps', '2 counts', 'حركتان'], ['6 temps', '6 counts', '٦ حركات'], ['4 ou 5 temps', '4 or 5 counts', '٤ أو ٥ حركات'], ['2, 4 ou 6 temps', '2, 4 or 6 counts', '٢ أو ٤ أو ٦ حركات'], ['2 temps, ou 4 à 5 devant hamza', '2 counts, or 4 to 5 before hamza', 'حركتان، أو ٤ إلى ٥ قبل الهمز'],
  ['toutes sauf م ب', 'all except م ب', 'جميع الحروف ما عدا م ب'], ['ا و ي + soukoun fixe', 'ا و ي + permanent sukun', 'ا و ي + سكون أصلي'], ['ا و ي + arrêt', 'ا و ي + stop', 'ا و ي + سكون الوقف'],

  // Tafsir
  ['Français', 'French', 'الفرنسية'], ['Turc', 'Turkish', 'التركية'], ['Arabe', 'Arabic', 'العربية'], ['Anglais', 'English', 'الإنجليزية'],
  ['Choisis les commentaires à garder sur l’appareil. Pour lire celui d’un verset, touche « Tafsir » sous ce verset dans le Coran.', 'Choose the commentaries to keep on this device. To read one for a verse, tap “Tafsir” under that verse in the Quran.', 'اختر التفاسير التي تريد حفظها على الجهاز. لقراءة تفسير آية، المس «التفسير» تحتها في القرآن.'],
  ['Texte', 'Text', 'النص'], ['Le Coran complet', 'The complete Quran', 'القرآن كاملًا'], ['Disponible hors ligne', 'Available offline', 'متاح دون اتصال'], ['Télécharger', 'Download', 'تنزيل'], ['Téléchargement…', 'Downloading…', 'جارٍ التنزيل…'], ['Progression du téléchargement', 'Download progress', 'تقدم التنزيل'], ['Interrompre', 'Stop', 'إيقاف'], ['Confirmer la suppression', 'Confirm deletion', 'تأكيد الحذف'], ['Par défaut', 'Default', 'الافتراضي'],
  ['Coran disponible hors ligne.', 'The Quran is available offline.', 'القرآن متاح دون اتصال.'], ['Tafsir disponible hors ligne.', 'The tafsir is available offline.', 'التفسير متاح دون اتصال.'], ['Tafsir supprimé de l’appareil.', 'Tafsir removed from this device.', 'حُذف التفسير من الجهاز.'],
  ['Téléchargement interrompu. Il reprendra où il en était.', 'Download stopped. It will resume where it left off.', 'توقف التنزيل. سيُستأنف من حيث توقف.'], ['Le téléchargement a échoué. Vérifie la connexion, puis relance : il reprendra où il en était.', 'The download failed. Check your connection and start again: it will resume where it left off.', 'فشل التنزيل. تحقق من الاتصال ثم أعد التشغيل: سيُستأنف من حيث توقف.'], ['Le téléchargement a échoué. Vérifie la connexion, puis réessaie.', 'The download failed. Check your connection and try again.', 'فشل التنزيل. تحقق من الاتصال وحاول مجددًا.'],
  ['Court et accessible', 'Short and accessible', 'مختصر وميسر'], ['Bref, mot à mot', 'Brief, word by word', 'موجز كلمة بكلمة'], ['Intermédiaire', 'Intermediate', 'متوسط'], ['Détaillé', 'Detailed', 'مفصل'], ['Très détaillé', 'Very detailed', 'مفصل جدًا'],
  ['Centre Tafsir des études coraniques', 'Tafsir Center for Quranic Studies', 'مركز تفسير للدراسات القرآنية'], ['Ismaïl ibn Kathir, traduction du projet Halaqa', 'Ismail ibn Kathir, translated by the Halaqa project', 'إسماعيل بن كثير، ترجمة مشروع Halaqa'], ['Traduction automatique, non relue', 'Machine translation, not reviewed', 'ترجمة آلية غير مراجعة'],
  ['Traduction automatique depuis l’arabe, pas encore relue par un enseignant. En cas de doute, réfère-toi au texte arabe ou à une personne de science.', 'Machine translation from Arabic, not yet reviewed by a teacher. If in doubt, refer to the Arabic text or to a person of knowledge.', 'ترجمة آلية من العربية لم يراجعها معلم بعد. عند الشك ارجع إلى النص العربي أو إلى أهل العلم.'],
  ['Choisir le tafsir', 'Choose the tafsir', 'اختر التفسير'], ['Sur l’appareil', 'On this device', 'على الجهاز'], ['En ligne', 'Online', 'عبر الإنترنت'], ['Ce tafsir ne commente pas ce verset.', 'This tafsir does not comment on this verse.', 'لا يوجد شرح لهذه الآية في هذا التفسير.'], ['Tafsir inaccessible sans connexion. Télécharge-le dans la rubrique Tafsir pour le lire hors ligne.', 'The tafsir needs a connection. Download it in the Tafsir section to read it offline.', 'التفسير يحتاج إلى اتصال. نزّله من قسم التفسير لقراءته دون اتصال.'],
  ['Texte uthmani, tajwid et traduction de Muhammad Hamidullah', 'Uthmani text, tajweed and Saheeh International translation', 'النص العثماني مع التجويد'],

  // Alertes
  ['Me prévenir', 'Notify me', 'نبّهني'], ['Dans cette version web, l’alerte ne se déclenche que si l’app est ouverte à l’écran.', 'In this web version, the alert only goes off while the app is open on screen.', 'في نسخة الويب هذه لا يعمل التنبيه إلا والتطبيق مفتوح على الشاشة.'], ['Son', 'Sound', 'الصوت'],
  ['L’adhan du Fajr comporte une phrase de plus (« as-salatu khayrun mina-n-nawm »). Ces enregistrements ne la contiennent pas forcément : tu peux en importer un propre au Fajr.', 'The Fajr adhan has one more phrase (“as-salatu khayrun mina-n-nawm”). These recordings may not include it: you can import one made for Fajr.', 'في أذان الفجر عبارة زائدة («الصلاة خير من النوم») وقد لا تتضمنها هذه التسجيلات: يمكنك إضافة أذان خاص بالفجر.'],
  ['Mishary Alafasy, deuxième version', 'Mishary Alafasy, second version', 'مشاري العفاسي، نسخة ثانية'], ['Mishary Alafasy, Dubaï One TV', 'Mishary Alafasy, Dubai One TV', 'مشاري العفاسي، Dubai One'], ['Hafiz Mustafa Özcan (Turquie)', 'Hafiz Mustafa Özcan (Turkey)', 'حافظ مصطفى أوزجان (تركيا)'], ['Mon fichier', 'My file', 'ملفي'], ['Carillon doux', 'Soft chime', 'رنين هادئ'], ['Court, disponible hors ligne', 'Short, available offline', 'قصير ومتاح دون اتصال'], ['Sans son', 'No sound', 'بدون صوت'], ['Importer un autre adhan', 'Import another adhan', 'إضافة أذان آخر'],
  ['Lecture impossible. Les adhans de la liste demandent une connexion.', 'Cannot play. The adhans in the list need a connection.', 'تعذر التشغيل. تحتاج قائمة الأذان إلى اتصال.'], ['Choisis un fichier audio (MP3, M4A, WAV…).', 'Choose an audio file (MP3, M4A, WAV…).', 'اختر ملفًا صوتيًا (MP3 أو M4A أو WAV…).'],
  ['Rappel avant l’heure', 'Reminder beforehand', 'تذكير قبل الوقت'], ['Aucun', 'None', 'بدون'], ['Vibration', 'Vibration', 'الاهتزاز'], ['Aucune', 'None', 'بدون'], ['Courte', 'Short', 'قصير'], ['Double', 'Double', 'مزدوج'], ['Longue', 'Long', 'طويل'], ['Insistante', 'Persistent', 'متكرر'],
  ['Vibration : Safari ne permet pas à une app web de faire vibrer l’iPhone.', 'Vibration: Safari does not let a web app vibrate the iPhone.', 'الاهتزاز: لا يسمح Safari لتطبيقات الويب بهز الآيفون.'], ['Essayer', 'Try it', 'تجربة'], ['Appliquer aux cinq prières', 'Apply to all five prayers', 'تطبيق على الصلوات الخمس'], ['Réglage appliqué aux cinq prières.', 'Applied to all five prayers.', 'طُبق على الصلوات الخمس.'],
  ['Les notifications sont bloquées pour cette app. Le son et le bandeau marcheront quand elle est ouverte.', 'Notifications are blocked for this app. The sound and banner will work while it is open.', 'الإشعارات محظورة لهذا التطبيق. سيعمل الصوت والشريط عندما يكون مفتوحًا.'], ['Arrêter', 'Stop', 'إيقاف'],

  // Adhkar
  ['Adhkar et invocations', 'Adhkar and supplications', 'الأذكار والأدعية'], ['Chercher : voyage, sommeil, pardon…', 'Search: travel, sleep, forgiveness…', 'ابحث: سفر، نوم، استغفار…'], ['Chercher une invocation', 'Search for a supplication', 'ابحث عن دعاء'], ['Au quotidien', 'Every day', 'يوميًا'], ['Tous les chapitres', 'All chapters', 'كل الأبواب'],
  ['D’après Hisn al-Muslim (La Citadelle du musulman) de Sa‘id al-Qahtani.', 'From Hisn al-Muslim (Fortress of the Muslim) by Sa‘id al-Qahtani.', 'من كتاب حصن المسلم لسعيد بن علي القحطاني.'], ['Source', 'Source', 'المصدر'],
  ['Traduction automatique et phonétique approximative, pas encore relues par un enseignant. Le texte arabe fait foi.', 'The translation and the approximate transliteration have not been reviewed by a teacher. The Arabic text is the reference.', 'النص من كتاب حصن المسلم.'], ['Chapitres voisins', 'Neighbouring chapters', 'الأبواب المجاورة'], ['Impossible de charger les invocations.', 'The supplications could not load.', 'تعذر تحميل الأذكار.'],
];

/** Nouveautés : [français, turc, anglais, arabe] */
export const TR_EN_AR = [
  // Écoute
  ['Écoute', 'Dinle', 'Listen', 'الاستماع'], ['Écouter', 'Dinle', 'Listen', 'استماع'], ['Écoute du Coran', 'Kur’an dinleme', 'Quran recitation', 'الاستماع إلى القرآن'], ['Réglages de l’écoute', 'Dinleme ayarları', 'Recitation settings', 'إعدادات الاستماع'],
  ['Verset précédent', 'Önceki âyet', 'Previous verse', 'الآية السابقة'], ['Verset suivant', 'Sonraki âyet', 'Next verse', 'الآية التالية'], ['Reprendre', 'Devam et', 'Resume', 'متابعة'], ['Pause', 'Duraklat', 'Pause', 'إيقاف مؤقت'], ['Arrêter l’écoute', 'Dinlemeyi bitir', 'Stop listening', 'إنهاء الاستماع'],
  ['Écoute impossible. Vérifie la connexion.', 'Dinlenemiyor. Bağlantını kontrol et.', 'Cannot play. Check your connection.', 'تعذر الاستماع. تحقق من الاتصال.'], ['Récitateur', 'Hafız', 'Reciter', 'القارئ'], ['Vitesse', 'Hız', 'Speed', 'السرعة'], ['Répéter chaque verset', 'Her âyeti tekrarla', 'Repeat each verse', 'تكرار كل آية'],
  ['Al-Husary, version enseignement', 'el-Husarî, öğretim kaydı', 'Al-Husary, teaching version', 'الحصري، المصحف المعلم'], ['L’écoute demande une connexion. Enregistrements : everyayah.com.', 'Dinlemek için bağlantı gerekir. Kayıtlar: everyayah.com.', 'Listening needs a connection. Recordings: everyayah.com.', 'يحتاج الاستماع إلى اتصال. التسجيلات: everyayah.com.'], ['Écouter à partir d’ici', 'Buradan dinle', 'Listen from here', 'استمع من هنا'], ['Écouter la sourate', 'Sureyi dinle', 'Listen to the surah', 'استمع إلى السورة'],

  ['En boucle', 'Sürekli', 'Loop', 'بلا توقف'],
  ['En boucle : le verset se répète jusqu\u2019à ce que tu l\u2019arrêtes ou passes au suivant.', 'Sürekli: sen durdurana veya sonrakine geçene kadar âyet tekrarlanır.', 'Loop: the verse repeats until you stop it or move to the next one.', 'بلا توقف: تتكرر الآية حتى توقفها أو تنتقل إلى التالية.'],

  // Favoris
  ['Retour', 'Geri', 'Back', 'رجوع'], ['Favori', 'Favori', 'Favourite', 'مفضلة'], ['Favoris', 'Favoriler', 'Favourites', 'المفضلة'], ['Note personnelle', 'Kişisel not', 'Personal note', 'ملاحظة شخصية'], ['Retirer des favoris', 'Favorilerden çıkar', 'Remove from favourites', 'إزالة من المفضلة'],
  ['Ajouté aux favoris. Touche encore l’étoile pour écrire une note.', 'Favorilere eklendi. Not yazmak için yıldıza tekrar dokun.', 'Added to favourites. Tap the star again to write a note.', 'أُضيف إلى المفضلة. المس النجمة مجددًا لكتابة ملاحظة.'], ['Modifier la note', 'Notu düzenle', 'Edit note', 'تعديل الملاحظة'], ['Ajouter une note', 'Not ekle', 'Add a note', 'إضافة ملاحظة'],
  ['Aucun favori. Touche l’étoile sous un verset ou une invocation pour le garder ici.', 'Favori yok. Burada saklamak için bir âyetin veya duanın altındaki yıldıza dokun.', 'No favourites yet. Tap the star under a verse or a supplication to keep it here.', 'لا توجد مفضلة. المس النجمة تحت آية أو دعاء لحفظه هنا.'],

  // Objectif de lecture
  ['Objectif de lecture', 'Hatim hedefi', 'Reading goal', 'ورد القراءة'], ['Choisis en combien de temps tu veux finir le Coran. L’app calcule les pages de chaque jour et s’adapte si tu prends de l’avance ou du retard.', 'Kur’an’ı ne kadar sürede bitirmek istediğini seç. Uygulama günlük sayfaları hesaplar; öne geçer veya geride kalırsan uyarlar.', 'Choose how long you want to take to finish the Quran. The app works out the pages for each day and adapts if you get ahead or fall behind.', 'اختر المدة التي تريد أن تختم فيها القرآن. يحسب التطبيق صفحات كل يوم ويتكيف إن تقدمت أو تأخرت.'],
  ['10 jours', '10 gün', '10 days', '١٠ أيام'], ['30 jours', '30 gün', '30 days', '٣٠ يومًا'], ['60 jours', '60 gün', '60 days', '٦٠ يومًا'], ['90 jours', '90 gün', '90 days', '٩٠ يومًا'], ['1 an', '1 yıl', '1 year', 'سنة'],
  ['Page de départ', 'Başlangıç sayfası', 'Starting page', 'صفحة البداية'], ['Commencer', 'Başla', 'Start', 'ابدأ'], ['Progression de la lecture', 'Okuma ilerlemesi', 'Reading progress', 'تقدم القراءة'], ['Lecture complète terminée. Qu’Allah l’accepte.', 'Hatim tamamlandı. Allah kabul etsin.', 'You have finished the whole Quran. May Allah accept it.', 'تمت الختمة. تقبل الله منك.'], ['Objectif du jour atteint.', 'Günün hedefi tamam.', 'Today’s goal is done.', 'أتممت ورد اليوم.'], ['Lire', 'Oku', 'Read', 'اقرأ'], ['J’ai tout lu', 'Hepsini okudum', 'I read it all', 'قرأته كله'],
  ['Pendant la lecture, touche la coche sous un verset pour noter où tu t’es arrêté.', 'Okurken kaldığın yeri kaydetmek için âyetin altındaki tike dokun.', 'While reading, tap the tick under a verse to record where you stopped.', 'أثناء القراءة، المس علامة الصح تحت الآية لتسجيل موضع توقفك.'], ['Arrêter cet objectif', 'Bu hedefi bitir', 'Stop this goal', 'إنهاء هذا الورد'], ['Lu jusqu’ici', 'Buraya kadar okundu', 'Read up to here', 'قرأت إلى هنا'],

  // Mémorisation
  ['Mémorisation', 'Ezber', 'Memorisation', 'الحفظ'], ['Sourate', 'Sure', 'Surah', 'السورة'], ['Du verset', 'Âyetten', 'From verse', 'من الآية'], ['Au verset', 'Âyete', 'To verse', 'إلى الآية'], ['Du', 'Baş', 'From', 'من'], ['au', 'son', 'to', 'إلى'], ['Rien à réviser aujourd’hui', 'Bugün tekrar yok', 'Nothing to review today', 'لا مراجعة اليوم'], ['Réviser', 'Tekrar et', 'Review', 'راجع'], ['Ajouter des versets', 'Âyet ekle', 'Add verses', 'إضافة آيات'],
  ['Versets ajoutés à tes révisions.', 'Âyetler tekrarlarına eklendi.', 'Verses added to your reviews.', 'أُضيفت الآيات إلى مراجعاتك.'], ['Écouter en boucle', 'Tekrar tekrar dinle', 'Listen on repeat', 'استمع بالتكرار'], ['Un verset su revient après 1, 3, 7, 14, 30 puis 90 jours. Un verset oublié revient le lendemain.', 'Bilinen âyet 1, 3, 7, 14, 30 ve 90 gün sonra tekrar gelir. Unutulan âyet ertesi gün gelir.', 'A verse you know comes back after 1, 3, 7, 14, 30, then 90 days. A forgotten verse comes back the next day.', 'الآية المحفوظة تعود بعد ١ و٣ و٧ و١٤ و٣٠ ثم ٩٠ يومًا، والمنسية تعود في اليوم التالي.'], ['Mes sourates', 'Surelerim', 'My surahs', 'سوري'],
  ['Révision terminée.', 'Tekrar bitti.', 'Review finished.', 'انتهت المراجعة.'], ['Impossible de charger le texte.', 'Metin yüklenemedi.', 'The text could not load.', 'تعذر تحميل النص.'], ['Je le savais', 'Biliyordum', 'I knew it', 'كنت أحفظها'], ['À revoir', 'Tekrar gerek', 'Needs review', 'تحتاج مراجعة'], ['Montrer le verset', 'Âyeti göster', 'Show the verse', 'أظهر الآية'], ['Chargement impossible. Vérifie la connexion.', 'Yüklenemedi. Bağlantını kontrol et.', 'Could not load. Check your connection.', 'تعذر التحميل. تحقق من الاتصال.'], ['Masquer le texte', 'Metni gizle', 'Hide the text', 'إخفاء النص'], ['Pour réciter de mémoire : touche un verset pour le révéler', 'Ezberden okumak için: göstermek üzere âyete dokun', 'For reciting from memory: tap a verse to reveal it', 'للتسميع: المس الآية لإظهارها'],

  // Révision des sourates
  ['Réviser mes sourates', 'Surelerimi tekrar et', 'Revise my surahs', 'مراجعة سوري'], ['Les sourates que je connais', 'Bildiğim sureler', 'The surahs I know', 'السور التي أحفظها'],
  ['Coche les sourates que tu connais déjà et choisis un rythme. L’app répartit les révisions sur les jours et te dit chaque jour lesquelles revoir.', 'Bildiğin sureleri işaretle ve bir aralık seç. Uygulama tekrarları günlere dağıtır ve her gün hangilerini tekrar edeceğini söyler.', 'Tick the surahs you already know and choose how often to revise them. The app spreads the revisions over the days and tells you each day which ones to go over.', 'حدد السور التي تحفظها واختر وتيرة المراجعة. يوزع التطبيق المراجعات على الأيام ويخبرك كل يوم بما تراجعه.'],
  ['Choisir mes sourates', 'Surelerimi seç', 'Choose my surahs', 'اختيار سوري'], ['Revoir chaque sourate tous les', 'Her sureyi tekrar aralığı', 'Revise each surah every', 'مراجعة كل سورة كل'], ['Rythme', 'Aralık', 'Frequency', 'الوتيرة'],
  ['1 jour', '1 gün', '1 day', 'يوم'], ['3 jours', '3 gün', '3 days', '٣ أيام'], ['5 jours', '5 gün', '5 days', '٥ أيام'], ['1 semaine', '1 hafta', '1 week', 'أسبوع'], ['2 semaines', '2 hafta', '2 weeks', 'أسبوعين'], ['3 semaines', '3 hafta', '3 weeks', '٣ أسابيع'], ['1 mois', '1 ay', '1 month', 'شهر'], ['2 mois', '2 ay', '2 months', 'شهرين'], ['3 mois', '3 ay', '3 months', '٣ أشهر'],
  ['Juz Amma (78 à 114)', 'Amme cüzü (78-114)', 'Juz Amma (78 to 114)', 'جزء عمّ (٧٨ إلى ١١٤)'], ['Tout cocher', 'Hepsini seç', 'Tick all', 'تحديد الكل'], ['Tout décocher', 'Hepsini kaldır', 'Untick all', 'إلغاء الكل'],
  ['Demain', 'Yarın', 'Tomorrow', 'غدًا'], ['Révisée', 'Tekrar ettim', 'Revised', 'راجعتها'], ['À revoir demain.', 'Yarın tekrar gelecek.', 'It will come back tomorrow.', 'ستعود غدًا.'], ['Trop pour aujourd’hui ? Répartir sur la semaine', 'Bugün için çok mu? Haftaya dağıt', 'Too many for today? Spread over the week', 'كثيرة اليوم؟ وزّعها على الأسبوع'], ['Révisions réparties sur 7 jours.', 'Tekrarlar 7 güne dağıtıldı.', 'Revisions spread over 7 days.', 'وُزعت المراجعات على ٧ أيام.'],
  ['Rappel quotidien', 'Günlük hatırlatma', 'Daily reminder', 'تذكير يومي'], ['Heure du rappel', 'Hatırlatma saati', 'Reminder time', 'وقت التذكير'], ['Ajouter à mon calendrier', 'Takvimime ekle', 'Add to my calendar', 'إضافة إلى تقويمي'],
  ['L’app te prévient à cette heure si elle est ouverte. Pour un rappel même app fermée, ajoute-le à ton calendrier : il sonnera chaque jour. Si tu changes l’heure, supprime l’ancien rappel du calendrier.', 'Uygulama açıksa bu saatte haber verir. Kapalıyken de hatırlatma için takvimine ekle: her gün uyarır. Saati değiştirirsen takvimdeki eski hatırlatmayı sil.', 'The app notifies you at this time if it is open. For a reminder even when it is closed, add it to your calendar: it will go off every day. If you change the time, delete the old reminder from your calendar.', 'ينبهك التطبيق في هذا الوقت إن كان مفتوحًا. للتذكير حتى وهو مغلق أضفه إلى تقويمك وسينبهك كل يوم. إذا غيرت الوقت فاحذف التذكير القديم من التقويم.'],
  ['Modifier', 'Düzenle', 'Edit', 'تعديل'], ['Appliquer à toutes', 'Hepsine uygula', 'Apply to all', 'تطبيق على الكل'], ['Rythme appliqué à toutes tes sourates.', 'Aralık bütün surelerine uygulandı.', 'Applied to all your surahs.', 'طُبقت الوتيرة على كل سورك.'], ['J’ai révisé cette sourate', 'Bu sureyi tekrar ettim', 'I have revised this surah', 'راجعت هذه السورة'], ['Réviser le Coran', 'Kur’an tekrarı', 'Revise the Quran', 'مراجعة القرآن'], ['Ouvre Sakina pour voir les sourates du jour.', 'Günün surelerini görmek için Sakina’yı aç.', 'Open Sakina to see today’s surahs.', 'افتح Sakina لرؤية سور اليوم.'],

  // Al-Kahf
  ['Al-Kahf du vendredi', 'Cuma günü Kehf suresi', 'Al-Kahf on Fridays', 'الكهف يوم الجمعة'], ['Lire la sourate Al-Kahf', 'Kehf suresini oku', 'Read Surah Al-Kahf', 'اقرأ سورة الكهف'], ['Ouvrir la sourate Al-Kahf', 'Kehf suresini aç', 'Open Surah Al-Kahf', 'افتح سورة الكهف'],
  ['C’est la nuit du vendredi', 'Bu gece cuma gecesi', 'It is the night of Friday', 'هذه ليلة الجمعة'], ['C’est vendredi', 'Bugün cuma', 'It is Friday', 'اليوم الجمعة'], ['C’est lu', 'Okudum', 'Done', 'قرأتها'], ['Lecture notée. À vendredi prochain, in cha Allah.', 'Kaydedildi. Gelecek cumaya inşallah.', 'Noted. Until next Friday, in sha Allah.', 'سُجلت القراءة. إلى الجمعة القادمة إن شاء الله.'], ['J’ai lu Al-Kahf ce vendredi', 'Bu cuma Kehf suresini okudum', 'I have read Al-Kahf this Friday', 'قرأت الكهف هذه الجمعة'],
  ['Rappels', 'Hatırlatmalar', 'Reminders', 'التذكيرات'], ['Jeudi soir', 'Perşembe akşamı', 'Thursday evening', 'مساء الخميس'], ['Vendredi matin', 'Cuma sabahı', 'Friday morning', 'صباح الجمعة'], ['Après le Maghrib', 'Akşam vaktinden sonra', 'After Maghrib', 'بعد المغرب'], ['Après le Fajr', 'Sabah vaktinden sonra', 'After Fajr', 'بعد الفجر'], ['Délai après la prière', 'Namazdan sonraki süre', 'Delay after the prayer', 'المدة بعد الصلاة'], ['Tout de suite', 'Hemen', 'Straight away', 'فورًا'], ['15 min après', '15 dk sonra', '15 min after', 'بعد ١٥ د'], ['30 min après', '30 dk sonra', '30 min after', 'بعد ٣٠ د'], ['1 h après', '1 saat sonra', '1 h after', 'بعد ساعة'], ['2 h après', '2 saat sonra', '2 h after', 'بعد ساعتين'],
  ['Active au moins un rappel.', 'En az bir hatırlatma aç.', 'Turn on at least one reminder.', 'فعّل تذكيرًا واحدًا على الأقل.'], ['Touche le lien pour ouvrir la sourate.', 'Sureyi açmak için bağlantıya dokun.', 'Tap the link to open the surah.', 'المس الرابط لفتح السورة.'], ['Ouvrir', 'Aç', 'Open', 'فتح'],
  ['L’app te prévient si elle est ouverte. Pour un rappel même app fermée, ajoute-le à ton calendrier : il contient les 52 prochaines semaines, aux bonnes heures, avec un lien vers la sourate.', 'Uygulama açıksa haber verir. Kapalıyken de hatırlatma için takvimine ekle: önümüzdeki 52 haftayı doğru saatlerle ve sure bağlantısıyla içerir.', 'The app notifies you if it is open. For a reminder even when it is closed, add it to your calendar: it covers the next 52 weeks, at the right times, with a link to the surah.', 'ينبهك التطبيق إن كان مفتوحًا. للتذكير حتى وهو مغلق أضفه إلى تقويمك: يشمل ٥٢ أسبوعًا قادمًا بالأوقات الصحيحة مع رابط السورة.'],
  ['Pourquoi le vendredi ?', 'Neden cuma günü?', 'Why on Friday?', 'لماذا يوم الجمعة؟'], ['« Celui qui lit la sourate Al-Kahf le jour du vendredi, une lumière l’éclaire entre les deux vendredis. »', '“Kim cuma günü Kehf suresini okursa iki cuma arası onun için nurla aydınlanır.”', '“Whoever reads Surah Al-Kahf on Friday, a light shines for him between the two Fridays.”', 'فضل قراءة سورة الكهف يوم الجمعة.'],
  ['Al-Hakim et al-Bayhaqi. Jugé authentique par al-Albani ; d’autres savants y voient une parole du compagnon Abou Sa‘id al-Khoudri.', 'Hâkim ve Beyhakî. Elbânî sahih saymıştır; bazı âlimler sahâbî Ebû Saîd el-Hudrî’nin sözü kabul eder.', 'Al-Hakim and al-Bayhaqi. Graded authentic by al-Albani; other scholars consider it a saying of the companion Abu Sa‘id al-Khudri.', 'رواه الحاكم والبيهقي وصححه الألباني، ورجح آخرون أنه موقوف على أبي سعيد الخدري.'],
  ['Tafsirs à télécharger', 'İndirilecek tefsirler', 'Tafsirs to download', 'تفاسير للتنزيل'],

  ['Écouter le verset', 'Ayeti dinle', 'Listen to the verse', 'استمع إلى الآية'], ['Ouvrir dans le Coran', 'Kur’an’da aç', 'Open in the Quran', 'افتح في القرآن'],
  ['Impossible de charger ce verset. Vérifie la connexion.', 'Bu ayet yüklenemedi. Bağlantını kontrol et.', 'This verse could not be loaded. Check your connection.', 'تعذر تحميل هذه الآية. تحقق من الاتصال.'],

  ['Année lunaire', 'Kamerî yıl', 'Lunar year', 'الحول'], ['Nisab atteint le', 'Nisaba ulaşma tarihi', 'Nisab reached on', 'تاريخ بلوغ النصاب'], ['Zakat due le', 'Zekât tarihi', 'Zakat due on', 'موعد الزكاة'], ['Zakat versée', 'Zekât verildi', 'Zakat paid', 'أُخرجت الزكاة'],
  ['Indique le jour où ton épargne a atteint le nisab : ta zakat est due une année lunaire plus tard.', 'Birikiminin nisaba ulaştığı günü gir: zekâtın bir kamerî yıl sonra gerekir.', 'Enter the day your savings reached the nisab: your zakat is due one lunar year later.', 'أدخل اليوم الذي بلغت فيه مدخراتك النصاب: تجب زكاتك بعد سنة قمرية.'],
  ['Me rappeler', 'Bana hatırlat', 'Remind me', 'ذكّرني'], ['7 jours avant, puis le jour même à 10 h', '7 gün önce ve aynı gün saat 10’da', '7 days before, then on the day at 10 am', 'قبل ٧ أيام ثم في اليوم نفسه الساعة ١٠'],
  ['L’app te prévient quand tu l’ouvres. Pour un rappel même app fermée, ajoute-le à ton calendrier.', 'Uygulama açtığında hatırlatır. Kapalıyken de hatırlatma için takvimine ekle.', 'The app reminds you when you open it. For a reminder even when it is closed, add it to your calendar.', 'ينبهك التطبيق عند فتحه. لتذكير حتى وهو مغلق أضفه إلى تقويمك.'],
  ['Date calculée avec le calendrier Umm al-Qura : un jour d’écart est possible. Si ton épargne repasse sous le nisab pendant l’année, les avis diffèrent : demande à une personne de science.', 'Tarih Ümmü’l-Kurâ takvimiyle hesaplanır: bir gün fark olabilir. Birikimin yıl içinde nisabın altına düşerse görüşler farklıdır: ilim ehline danış.', 'Date based on the Umm al-Qura calendar: it may be off by one day. If your savings drop below the nisab during the year, opinions differ: ask a person of knowledge.', 'التاريخ محسوب بتقويم أم القرى وقد يختلف يومًا. إذا نقصت مدخراتك عن النصاب خلال السنة فالآراء مختلفة: اسأل أهل العلم.'],
  ['Ta zakat est due dans 7 jours', 'Zekâtına 7 gün kaldı', 'Your zakat is due in 7 days', 'تجب زكاتك بعد ٧ أيام'], ['Ta zakat est due', 'Zekât vaktin geldi', 'Your zakat is due', 'حان موعد زكاتك'], ['Vérifie que ton épargne atteint le nisab.', 'Birikiminin nisaba ulaştığını kontrol et.', 'Check that your savings reach the nisab.', 'تحقق من بلوغ مدخراتك النصاب.'],
  ['C’est noté. Une nouvelle année lunaire commence.', 'Kaydedildi. Yeni bir kamerî yıl başlıyor.', 'Noted. A new lunar year begins.', 'تم التسجيل. تبدأ سنة قمرية جديدة.'], ['Choisis une date passée ou celle d’aujourd’hui.', 'Geçmiş bir tarih veya bugünü seç.', 'Choose today or a past date.', 'اختر تاريخًا ماضيًا أو تاريخ اليوم.'], ['C’est aujourd’hui', 'Bugün', 'Today', 'اليوم'],

  // Version native
  ['Tu reçois la notification même app fermée. L’adhan y dure 29 secondes au plus, limite fixée par Apple : touche-la aussitôt pour l’entendre en entier. En mode silencieux, Ne pas déranger ou Sommeil, l’iPhone reste muet.', 'Bildirim uygulama kapalıyken de gelir. Ezan bildirimde en fazla 29 saniye sürer, bu Apple’ın sınırıdır: tamamını dinlemek için hemen dokun. Sessiz, Rahatsız Etme veya Uyku modunda iPhone ses çıkarmaz.', 'You get the notification even when the app is closed. The adhan lasts 29 seconds at most, a limit set by Apple: tap it right away to hear it in full. In silent mode, Do Not Disturb or Sleep, the iPhone stays silent.', 'يصلك الإشعار حتى والتطبيق مغلق. لا يتجاوز الأذان فيه ٢٩ ثانية وهو حد تفرضه Apple: المسه فورًا لسماعه كاملًا. في الوضع الصامت أو عدم الإزعاج أو النوم يبقى الآيفون صامتًا.'],
  ['Tu reçois la notification même app fermée. Touche-la pour ouvrir la bonne page.', 'Bildirim uygulama kapalıyken de gelir. Doğru sayfayı açmak için dokun.', 'You get the notification even when the app is closed. Tap it to open the right page.', 'يصلك الإشعار حتى والتطبيق مغلق. المسه لفتح الصفحة المناسبة.'],
  ['Ouvre Sakina pour garder tes rappels', 'Hatırlatmaların sürmesi için Sakina’yı aç', 'Open Sakina to keep your reminders', 'افتح Sakina لتستمر تذكيراتك'], ['L’iPhone limite le nombre de rappels programmés à l’avance.', 'iPhone önceden kurulan hatırlatma sayısını sınırlar.', 'The iPhone limits how many reminders can be scheduled ahead.', 'يحد الآيفون من عدد التذكيرات المجدولة مسبقًا.'],

  // Prière
  ['Prière', 'Namaz', 'Prayer', 'الصلاة'], ['Chercher une prière', 'Namaz ara', 'Search for a prayer', 'ابحث عن صلاة'], ['Voir l’invocation', 'Duayı gör', 'See the supplication', 'عرض الدعاء'], ['Verset indisponible sans connexion.', 'Âyet bağlantı olmadan açılamıyor.', 'Verse unavailable offline.', 'الآية غير متاحة دون اتصال.'],
  ['Les numéros, textes arabes et degrés des hadiths ont été contrôlés dans une base de hadiths. Les traductions en rendent le sens et n’ont pas été relues par un enseignant. Pour ta pratique, suis ton école et une personne de science.', 'Hadislerin numaraları, Arapça metinleri ve dereceleri bir hadis veritabanında kontrol edildi. Çeviriler anlamı aktarır ve bir hoca tarafından gözden geçirilmedi. Uygulamada mezhebine ve ilim ehline uy.', 'The numbers, Arabic texts and grades of the hadiths were checked in a hadith database. The translations convey their meaning and have not been reviewed by a teacher. For your practice, follow your school and a person of knowledge.', 'رُوجعت أرقام الأحاديث ونصوصها ودرجاتها في قاعدة بيانات للحديث. وفي العمل اتبع مذهبك وأهل العلم.'],

  // Qibla
  ['Qibla', 'Kıble', 'Qibla', 'القبلة'], ['Direction de la qibla', 'Kıble yönü', 'Direction of the qibla', 'اتجاه القبلة'], ['O (ouest)', 'B', 'W', 'غ'], ['Tu es face à la qibla.', 'Kıbleye dönüksün.', 'You are facing the qibla.', 'أنت باتجاه القبلة.'], ['Tourne vers la droite.', 'Sağa dön.', 'Turn right.', 'استدر يمينًا.'], ['Tourne vers la gauche.', 'Sola dön.', 'Turn left.', 'استدر يسارًا.'],
  ['Accès à la boussole refusé.', 'Pusula izni verilmedi.', 'Compass access denied.', 'رُفض الوصول إلى البوصلة.'], ['Pas de boussole sur cet appareil. Sers-toi de l’angle indiqué.', 'Bu cihazda pusula yok. Gösterilen açıyı kullan.', 'No compass on this device. Use the angle shown.', 'لا توجد بوصلة في هذا الجهاز. استعن بالزاوية المبينة.'], ['depuis le nord, dans le sens des aiguilles d’une montre', 'kuzeyden saat yönünde', 'from north, clockwise', 'من الشمال باتجاه عقارب الساعة'], ['Activer la boussole', 'Pusulayı aç', 'Turn on the compass', 'تشغيل البوصلة'],
  ['Pose le téléphone à plat, loin du métal et des aimants. En cas de doute, fais un « 8 » avec l’appareil pour recalibrer la boussole.', 'Telefonu metal ve mıknatıslardan uzakta düz tut. Şüphedeysen pusulayı ayarlamak için cihazla havada “8” çiz.', 'Lay the phone flat, away from metal and magnets. If in doubt, move it in a figure 8 to recalibrate the compass.', 'ضع الهاتف مستويًا بعيدًا عن المعادن والمغناطيس. عند الشك حرّكه على شكل 8 لمعايرة البوصلة.'], ['Ligne dorée sur la carte : direction de la qibla.', 'Haritadaki altın çizgi: kıble yönü.', 'Gold line on the map: direction of the qibla.', 'الخط الذهبي على الخريطة: اتجاه القبلة.'], ['Choisis d’abord ta ville dans Horaires.', 'Önce Vakitler bölümünde şehrini seç.', 'First choose your city in Times.', 'اختر مدينتك أولًا في قسم المواقيت.'],

  // Calendrier
  ['Calendrier hégirien', 'Hicrî takvim', 'Hijri calendar', 'التقويم الهجري'], ['Mois précédent', 'Önceki ay', 'Previous month', 'الشهر السابق'], ['Mois suivant', 'Sonraki ay', 'Next month', 'الشهر التالي'], ['Jeûne recommandé', 'Oruç tavsiye edilir', 'Recommended fast', 'صيام مستحب'], ['Date importante', 'Önemli gün', 'Important date', 'مناسبة'], ['À venir', 'Yaklaşan', 'Coming up', 'القادم'],
  ['Calendrier calculé (Umm al-Qura). Selon l’observation de la lune dans ton pays, les dates peuvent changer d’un jour. Lundi et jeudi sont aussi des jours de jeûne recommandés.', 'Hesaplanmış takvim (Ümmü’l-Kurâ). Ülkendeki hilâl gözlemine göre tarihler bir gün değişebilir. Pazartesi ve perşembe de oruç tavsiye edilen günlerdir.', 'Calculated calendar (Umm al-Qura). Dates may shift by a day depending on moon sighting in your country. Mondays and Thursdays are also recommended fasting days.', 'تقويم محسوب (أم القرى). قد تختلف التواريخ يومًا حسب رؤية الهلال في بلدك. ويُستحب أيضًا صيام الاثنين والخميس.'],
  ['Nouvel an hégirien', 'Hicrî yılbaşı', 'Hijri New Year', 'رأس السنة الهجرية'], ['Tassou‘a', 'Tâsûâ', 'Tasu‘a', 'تاسوعاء'], ['Achoura', 'Aşure günü', 'Ashura', 'عاشوراء'], ['Naissance du Prophète ﷺ (date traditionnelle)', 'Peygamber’in ﷺ doğumu (geleneksel tarih)', 'Birth of the Prophet ﷺ (traditional date)', 'مولد النبي ﷺ (التاريخ المشهور)'], ['Isra et Mi‘raj (date traditionnelle)', 'İsrâ ve Miraç (geleneksel tarih)', 'Isra and Mi‘raj (traditional date)', 'الإسراء والمعراج (التاريخ المشهور)'], ['Mi-Cha‘ban', 'Şâban ortası', 'Mid-Sha‘ban', 'منتصف شعبان'], ['Début du Ramadan', 'Ramazan başlangıcı', 'Start of Ramadan', 'بداية رمضان'], ['27e nuit du Ramadan (la veille au soir)', 'Ramazan’ın 27. gecesi (önceki akşam)', '27th night of Ramadan (the evening before)', 'ليلة ٢٧ رمضان (مساء اليوم السابق)'], ['Aïd al-Fitr', 'Ramazan Bayramı', 'Eid al-Fitr', 'عيد الفطر'], ['Jour de Arafat', 'Arefe günü', 'Day of Arafah', 'يوم عرفة'], ['Aïd al-Adha', 'Kurban Bayramı', 'Eid al-Adha', 'عيد الأضحى'],

  // Ramadan
  ['Ramadan', 'Ramazan', 'Ramadan', 'رمضان'], ['jours avant le Ramadan', 'gün sonra Ramazan', 'days until Ramadan', 'يومًا حتى رمضان'], ['avant l’iftar', 'iftara kalan', 'until iftar', 'حتى الإفطار'], ['avant le début du jeûne', 'oruç başlangıcına kalan', 'until the fast begins', 'حتى بداية الصيام'], ['Jours à rattraper', 'Kaza orucu', 'Days to make up', 'أيام القضاء'], ['Jour', 'Gün', 'Day', 'اليوم'], ['Début', 'Başlangıç', 'Start', 'البداية'], ['Iftar', 'İftar', 'Iftar', 'الإفطار'], ['Jeûné', 'Tutuldu', 'Fasted', 'صمت'],
  ['Le jeûne commence au Fajr et se termine au Maghrib. Les heures suivent ta source d’horaires et le début du mois dépend de l’annonce dans ton pays.', 'Oruç sabah vaktiyle başlar, akşam vaktiyle biter. Saatler seçtiğin kaynağa göredir; ayın başlangıcı ülkendeki ilana bağlıdır.', 'The fast begins at Fajr and ends at Maghrib. Times follow your chosen source, and the start of the month depends on the announcement in your country.', 'يبدأ الصيام بالفجر وينتهي بالمغرب. تتبع الأوقات المصدر الذي اخترته، وبداية الشهر حسب الإعلان في بلدك.'],

  // Suivi
  ['Suivi des prières', 'Namaz takibi', 'Prayer tracker', 'متابعة الصلوات'], ['Aujourd’hui', 'Bugün', 'Today', 'اليوم'], ['Prières à rattraper', 'Kaza namazları', 'Prayers to make up', 'صلوات القضاء'], ['Ces informations restent sur ton appareil.', 'Bu bilgiler cihazında kalır.', 'This information stays on your device.', 'تبقى هذه المعلومات على جهازك.'],

  // Zakat
  ['Zakat', 'Zekât', 'Zakat', 'الزكاة'], ['Zakat à verser', 'Verilecek zekât', 'Zakat due', 'الزكاة الواجبة'], ['Indique le prix du gramme pour calculer le nisab.', 'Nisabı hesaplamak için gram fiyatını gir.', 'Enter the price per gram to calculate the nisab.', 'أدخل سعر الغرام لحساب النصاب.'], ['Ton épargne nette atteint le nisab.', 'Net birikimin nisaba ulaşıyor.', 'Your net savings reach the nisab.', 'بلغ صافي مدخراتك النصاب.'], ['Ton épargne nette est sous le nisab : pas de zakat due.', 'Net birikimin nisabın altında: zekât gerekmez.', 'Your net savings are below the nisab: no zakat is due.', 'صافي مدخراتك دون النصاب: لا زكاة.'],
  ['Argent (comptes et espèces)', 'Para (hesap ve nakit)', 'Money (accounts and cash)', 'النقود (حسابات ونقد)'], ['Or, en grammes', 'Altın, gram', 'Gold, in grams', 'الذهب بالغرام'], ['Argent métal, en grammes', 'Gümüş, gram', 'Silver, in grams', 'الفضة بالغرام'], ['Marchandises et placements', 'Ticaret malı ve yatırımlar', 'Goods and investments', 'عروض التجارة والاستثمارات'], ['Argent que l’on te doit', 'Alacaklar', 'Money owed to you', 'ديون لك'], ['Dettes à payer', 'Ödenecek borçlar', 'Debts to pay', 'ديون عليك'], ['Nisab', 'Nisab', 'Nisab', 'النصاب'], ['Or (85 g)', 'Altın (85 g)', 'Gold (85 g)', 'ذهب (٨٥ غ)'], ['Argent (595 g)', 'Gümüş (595 g)', 'Silver (595 g)', 'فضة (٥٩٥ غ)'],
  ['Calcul : 2,5 % de l’épargne nette, si elle est restée au-dessus du nisab pendant une année lunaire. Les avis diffèrent sur les bijoux portés, les dettes et les placements : demande conseil à une personne de science.', 'Hesap: bir kamerî yıl boyunca nisabın üzerinde kalan net birikimin %2,5’i. Takılan ziynet, borçlar ve yatırımlar konusunda görüşler farklıdır: ilim ehline danış.', 'Calculation: 2.5% of net savings that stayed above the nisab for a full lunar year. Opinions differ on worn jewellery, debts and investments: ask a person of knowledge.', 'الحساب: ٢٫٥٪ من صافي المدخرات إذا بقيت فوق النصاب سنة قمرية. تختلف الآراء في الحلي الملبوس والديون والاستثمارات: اسأل أهل العلم.'],
  ['Tes montants restent sur cet appareil : seul le cours du jour est téléchargé. C’est un cours indicatif, qui peut différer du prix pratiqué dans ton pays.', 'Tutarların bu cihazda kalır: yalnızca günün fiyatı indirilir. Bu gösterge fiyattır, ülkendeki fiyattan farklı olabilir.', 'Your amounts stay on this device: only the daily price is downloaded. It is an indicative price and may differ from prices in your country.', 'تبقى مبالغك على هذا الجهاز: لا يُنزَّل إلا سعر اليوم. وهو سعر إرشادي قد يختلف عن السعر في بلدك.'],
  ['Monnaie', 'Para birimi', 'Currency', 'العملة'], ['Titre de ton or', 'Altınının ayarı', 'Purity of your gold', 'عيار ذهبك'], ['Cours automatique', 'Otomatik fiyat', 'Automatic price', 'سعر تلقائي'], ['Prix du jour, mis à jour quand tu ouvres cette page', 'Günün fiyatı, bu sayfayı açınca güncellenir', 'Daily price, updated when you open this page', 'سعر اليوم، يُحدَّث عند فتح هذه الصفحة'],
  ['Gramme d’or pur (24 carats)', 'Saf altın gramı (24 ayar)', 'Gram of pure gold (24 karat)', 'غرام الذهب الخالص (عيار ٢٤)'], ['Gramme d’argent pur', 'Saf gümüş gramı', 'Gram of pure silver', 'غرام الفضة الخالصة'], ['Mise à jour du cours…', 'Fiyat güncelleniyor…', 'Updating the price…', 'جارٍ تحديث السعر…'],
  ['Cours du jour indisponible : le dernier cours connu est gardé.', 'Günün fiyatı alınamadı: bilinen son fiyat kullanılıyor.', 'Daily price unavailable: the last known price is kept.', 'سعر اليوم غير متاح: يُستخدم آخر سعر معروف.'], ['Cours du jour indisponible. Vérifie la connexion ou saisis le prix toi-même.', 'Günün fiyatı alınamadı. Bağlantını kontrol et veya fiyatı kendin gir.', 'Daily price unavailable. Check your connection or enter the price yourself.', 'سعر اليوم غير متاح. تحقق من الاتصال أو أدخل السعر بنفسك.'],

  // Tasbih
  ['Tasbih', 'Tesbih', 'Tasbih', 'المسبحة'], ['Formule', 'Zikir', 'Phrase', 'الذكر'], ['Objectif', 'Hedef', 'Target', 'الهدف'], ['Libre', 'Serbest', 'Free', 'حر'], ['Remettre à zéro', 'Sıfırla', 'Reset', 'إعادة إلى الصفر'],
  ['Mois', 'Ay', 'Month', 'الشهر'],

  // Réglages, parties et navigation
  ['Réglages', 'Ayarlar', 'Settings', 'الإعدادات'], ['Retour', 'Geri', 'Back', 'رجوع'], ['Outils', 'Araçlar', 'Tools', 'الأدوات'], ['Lecture', 'Okuma', 'Reading', 'القراءة'], ['Lieu', 'Konum', 'Location', 'المكان'], ['À choisir', 'Seçilmedi', 'Not set', 'لم يُحدد'],
  ['Elle change tous les textes de l’app.', 'Uygulamadaki bütün metinleri değiştirir.', 'It changes all the text in the app.', 'تغيّر جميع نصوص التطبيق.'],
  ['Ce que tu veux voir à côté du texte arabe.', 'Arapça metnin yanında görmek istediklerin.', 'What you want to see next to the Arabic text.', 'ما تريد رؤيته بجانب النص العربي.'],
  ['Explications du tajwid', 'Tecvid açıklamaları', 'Tajweed explanations', 'شرح التجويد'], ['Traduction du Coran', 'Kur’an meali', 'Quran translation', 'ترجمة القرآن'], ['Phonétique du Coran', 'Kur’an okunuşu', 'Quran transliteration', 'النطق اللاتيني للقرآن'], ['Phonétique des adhkar', 'Zikirlerin okunuşu', 'Adhkar transliteration', 'النطق اللاتيني للأذكار'],
  ['Hors connexion', 'Çevrimdışı', 'Offline', 'دون اتصال'], ['Coran et tafsirs à télécharger', 'İndirilecek Kur’an ve tefsirler', 'Quran and tafsirs to download', 'القرآن والتفاسير للتنزيل'], ['Tes réglages et ton suivi restent sur cet appareil.', 'Ayarların ve takibin bu cihazda kalır.', 'Your settings and tracking stay on this device.', 'تبقى إعداداتك ومتابعتك على هذا الجهاز.'],
  ['Effacer la reprise', 'Kaldığın yeri sil', 'Clear reading place', 'مسح موضع القراءة'], ['Reprise effacée. Elle reviendra à ta prochaine lecture.', 'Kaldığın yer silindi. Bir sonraki okumanda yeniden görünür.', 'Reading place cleared. It will come back the next time you read.', 'مُسح الموضع، وسيعود عند قراءتك القادمة.'],
  ['Réduire', 'Küçült', 'Show less', 'عرض أقل'], ['Mon signet', 'Ayracım', 'My bookmark', 'علامتي'], ['Poser le signet ici', 'Ayracı buraya koy', 'Place the bookmark here', 'ضع العلامة هنا'], ['Retirer le signet', 'Ayracı kaldır', 'Remove the bookmark', 'إزالة العلامة'], ['Signet retiré.', 'Ayraç kaldırıldı.', 'Bookmark removed.', 'أُزيلت العلامة.'], ['Signet posé. Tu le retrouves en haut de la page Coran.', 'Ayraç kondu. Kur’an sayfasının üstünde bulursun.', 'Bookmark placed. You will find it at the top of the Quran page.', 'وُضعت العلامة. تجدها أعلى صفحة القرآن.'],
  ['Mes lectures', 'Okumalarım', 'My reading', 'قراءاتي'], ['Les sourates', 'Sureler', 'The surahs', 'السور'],
  ['Aller plus loin', 'Daha fazlası', 'Go further', 'المزيد'], ['Les règles', 'Kurallar', 'The rules', 'الأحكام'], ['Les couleurs du Coran', 'Kur’an’daki renkler', 'The colours in the Quran', 'ألوان المصحف'], ['Touche une couleur pour lire sa règle.', 'Kuralını okumak için bir renge dokun.', 'Tap a colour to read its rule.', 'المس لونًا لقراءة حكمه.'], ['Lecture de Hafs d’après ‘Asim.', 'Âsım’dan Hafs rivayeti.', 'Reading of Hafs from ‘Asim.', 'رواية حفص عن عاصم.'],

  ['Widgets', 'Widget’lar', 'Widgets', 'الأدوات المصغّرة'], ['Appuie longtemps sur l’écran d’accueil, touche « Modifier », puis « Ajouter un widget », et cherche Sakina.', 'Ana ekrana uzun bas, “Düzenle”ye, sonra “Widget Ekle”ye dokun ve Sakina’yı ara.', 'Touch and hold the Home Screen, tap “Edit”, then “Add Widget”, and search for Sakina.', 'اضغط مطولًا على الشاشة الرئيسية ثم «تعديل» ثم «إضافة أداة» وابحث عن سكينة.'], ['Tes widgets suivent les réglages et le suivi de l’app.', 'Widget’ların uygulamanın ayarlarını ve takibini izler.', 'Your widgets follow the app’s settings and tracking.', 'تتبع أدواتك إعدادات التطبيق ومتابعته.'],
  ['Si un widget reste vide, ou si ses heures diffèrent de l’app : appuie longtemps dessus, touche « Modifier le widget », puis choisis ta ville et ta méthode de calcul.', 'Bir widget boş kalırsa veya saatleri uygulamadan farklıysa: üzerine uzun bas, “Widget’ı Düzenle”ye dokun, şehrini ve hesaplama yöntemini seç.', 'If a widget stays empty, or its times differ from the app: touch and hold it, tap “Edit Widget”, then choose your city and calculation method.', 'إذا بقيت الأداة فارغة أو اختلفت مواقيتها عن التطبيق فاضغط عليها مطولًا ثم «تعديل الأداة» واختر مدينتك وطريقة الحساب.'],

  ['Touche un widget pour l’ajouter à l’écran d’accueil.', 'Ana ekrana eklemek için bir widget’a dokun.', 'Tap a widget to add it to your Home screen.', 'المس أداة لإضافتها إلى الشاشة الرئيسية.'], ['Dhikr', 'Zikir', 'Dhikr', 'ذكر'], ['Widgets et montre', 'Widget’lar ve saat', 'Widgets and watch', 'الأدوات والساعة'], ['Appuie longtemps sur l’écran d’accueil, touche « Widgets », puis cherche Sakina.', 'Ana ekrana uzun bas, “Widget’lar”a dokun, sonra Sakina’yı ara.', 'Touch and hold the Home screen, tap “Widgets”, then search for Sakina.', 'اضغط مطولًا على الشاشة الرئيسية ثم «الأدوات» وابحث عن سكينة.'], ['Sur une Galaxy Watch, l’app Sakina reçoit ta ville, tes réglages et ton suivi depuis ce téléphone.', 'Galaxy Watch’taki Sakina uygulaması şehrini, ayarlarını ve takibini bu telefondan alır.', 'On a Galaxy Watch, the Sakina app gets your city, settings and tracking from this phone.', 'على ساعة Galaxy يتلقى تطبيق سكينة مدينتك وإعداداتك ومتابعتك من هذا الهاتف.'], ['Vérifier les autorisations de l’adhan', 'Ezan izinlerini kontrol et', 'Check the adhan permissions', 'التحقق من أذونات الأذان'],
  ['Tu es prévenu même app fermée, avec l’adhan en entier. Touche « Arrêter » dans la notification pour le couper. En mode silencieux, le téléphone reste muet.', 'Uygulama kapalıyken de ezanın tamamıyla haberdar edilirsin. Durdurmak için bildirimdeki “Durdur”a dokun. Sessiz modda telefon ses çıkarmaz.', 'You are alerted even when the app is closed, with the full adhan. Tap “Stop” in the notification to silence it. In silent mode the phone stays quiet.', 'يصلك التنبيه حتى والتطبيق مغلق مع الأذان كاملًا. المس «إيقاف» في الإشعار لإسكاته. في الوضع الصامت يبقى الهاتف صامتًا.'],

  // Carte
  ['Agrandir la carte', 'Haritayı büyüt', 'Expand the map', 'تكبير الخريطة'], ['Réduire la carte', 'Haritayı küçült', 'Shrink the map', 'تصغير الخريطة'], ['Deux doigts pour bouger la carte', 'Haritayı iki parmakla kaydır', 'Use two fingers to move the map', 'استخدم إصبعين لتحريك الخريطة'], ['Ctrl + molette pour zoomer', 'Yakınlaştırmak için Ctrl + tekerlek', 'Ctrl + scroll to zoom', 'Ctrl + العجلة للتكبير'], ['⌘ + molette pour zoomer', 'Yakınlaştırmak için ⌘ + tekerlek', '⌘ + scroll to zoom', '⌘ + العجلة للتكبير'],

  // Boussole
  ['Recalibrer', 'Yeniden ayarla', 'Recalibrate', 'إعادة المعايرة'], ['Recalibrer la boussole', 'Pusulayı yeniden ayarla', 'Recalibrate the compass', 'إعادة معايرة البوصلة'],
  ['Précision faible : recalibre la boussole.', 'Hassasiyet düşük: pusulayı yeniden ayarla.', 'Low accuracy: recalibrate the compass.', 'الدقة ضعيفة: أعد معايرة البوصلة.'], ['Précision moyenne.', 'Orta hassasiyet.', 'Medium accuracy.', 'دقة متوسطة.'], ['Bonne précision.', 'İyi hassasiyet.', 'Good accuracy.', 'دقة جيدة.'],
  ['Continue le mouvement…', 'Harekete devam et…', 'Keep moving…', 'واصل الحركة…'], ['Presque bon, encore un peu.', 'Neredeyse tamam, biraz daha.', 'Almost there, a little more.', 'اقتربت، قليلًا بعد.'], ['La boussole est bien réglée.', 'Pusula iyi ayarlandı.', 'The compass is well calibrated.', 'البوصلة مضبوطة جيدًا.'],
  ['Téléphone qui dessine un huit dans l’air', 'Havada sekiz çizen telefon', 'Phone drawing a figure eight in the air', 'هاتف يرسم الرقم 8 في الهواء'],
  ['Tiens le téléphone devant toi et dessine un grand « 8 » dans l’air, trois ou quatre fois, en tournant le poignet.', 'Telefonu önünde tut, bileğini çevirerek havada üç dört kez büyük bir “8” çiz.', 'Hold the phone in front of you and draw a large “8” in the air three or four times, turning your wrist.', 'أمسك الهاتف أمامك وارسم رقم «8» كبيرًا في الهواء ثلاث أو أربع مرات مع تدوير المعصم.'],
  ['Éloigne-toi du métal, d’une voiture, d’un ordinateur ou d’une coque aimantée : ils trompent la boussole.', 'Metalden, arabadan, bilgisayardan ve mıknatıslı kılıftan uzaklaş: pusulayı yanıltırlar.', 'Move away from metal, cars, computers and magnetic cases: they mislead the compass.', 'ابتعد عن المعادن والسيارات والحواسيب والأغطية المغناطيسية فهي تضلل البوصلة.'],
  ['Tiens le téléphone à plat, loin du métal, des aimants et d’une coque aimantée.', 'Telefonu düz tut; metal, mıknatıs ve mıknatıslı kılıftan uzak dur.', 'Hold the phone flat, away from metal, magnets and magnetic cases.', 'أمسك الهاتف أفقيًا بعيدًا عن المعادن والمغناطيس والأغطية المغناطيسية.'],

  // Calendrier détaillé
  ['Date ou pratique discutée', 'Tarihi veya uygulaması tartışmalı', 'Date or practice debated', 'تاريخ أو ممارسة محل خلاف'], ['D’où ça vient', 'Nereden geliyor', 'Where it comes from', 'أصله'], ['Ce que l’on fait', 'Ne yapılır', 'What is done', 'ما يُفعل فيه'], ['Rien de particulier ce jour-là.', 'Bu günde özel bir şey yok.', 'Nothing special on this day.', 'لا شيء خاصًا في هذا اليوم.'],
  ['En ce moment', 'Şu anda', 'Now', 'الآن'], ['Chaque semaine', 'Her hafta', 'Every week', 'كل أسبوع'], ['Touche une ligne pour savoir pourquoi et comment.', 'Nedenini ve nasılını öğrenmek için bir satıra dokun.', 'Tap a line to learn why and how.', 'المس سطرًا لمعرفة السبب والكيفية.'], ['On ne jeûne pas ces jours-là.', 'Bu günlerde oruç tutulmaz.', 'There is no fasting on these days.', 'لا صيام في هذه الأيام.'], ['Dates connues, parfois discutées.', 'Bilinen, bazen tartışılan tarihler.', 'Well-known dates, sometimes debated.', 'تواريخ معروفة، بعضها محل خلاف.'],
  ['Calendrier calculé (Umm al-Qura). Selon l’observation de la lune dans ton pays, les dates peuvent changer d’un jour. Textes à faire relire par une personne de science.', 'Hesaplanmış takvim (Ümmü’l-Kurâ). Ülkendeki hilâl gözlemine göre tarihler bir gün değişebilir. Metinler bir ilim ehli tarafından gözden geçirilmelidir.', 'Calculated calendar (Umm al-Qura). Depending on moon sighting in your country, dates may shift by a day. These texts still need review by a person of knowledge.', 'تقويم محسوب (أم القرى). قد تختلف التواريخ يومًا بحسب رؤية الهلال في بلدك. النصوص بحاجة إلى مراجعة من أهل العلم.'],

  // Jeûne
  ['Année précédente', 'Önceki yıl', 'Previous year', 'السنة السابقة'], ['Année suivante', 'Sonraki yıl', 'Next year', 'السنة التالية'], ['Ajoute-les et coche-les au fur et à mesure', 'Ekle ve tuttukça işaretle', 'Add them and tick them off as you go', 'أضفها وعلّم عليها تباعًا'], ['Rien à rattraper', 'Kaza orucu yok', 'Nothing to make up', 'لا قضاء عليك'], ['Coche un jour quand tu l’as jeûné.', 'Tuttuğun günü işaretle.', 'Tick a day once you have fasted it.', 'علّم على اليوم بعد صيامه.'],
  ['Ajouter des jours', 'Gün ekle', 'Add days', 'إضافة أيام'], ['Nombre de jours', 'Gün sayısı', 'Number of days', 'عدد الأيام'], ['Déjà rattrapés', 'Tutulanlar', 'Already made up', 'ما قُضي'], ['Retirer ce jour', 'Bu günü kaldır', 'Remove this day', 'إزالة هذا اليوم'], ['jours restants', 'gün kaldı', 'days left', 'يومًا متبقيًا'],
  ['Mes prières', 'Namazlarım', 'My prayers', 'صلواتي'], ['Prières faites', 'Kılınan namazlar', 'Prayers done', 'الصلوات المؤداة'], ['Ouvre Sakina pour mettre à jour.', 'Güncellemek için Sakina’yı aç.', 'Open Sakina to update.', 'افتح سكينة للتحديث.'],
  ['Ce que je possède', 'Sahip olduklarım', 'What I own', 'ما أملكه'], ['Le seuil à partir duquel la zakat est due.', 'Zekâtın gerekli olduğu alt sınır.', 'The threshold from which zakat is due.', 'الحد الذي تجب الزكاة عنده.'],

  // Al-Kahf
  ['Après la prière du Maghrib', 'Akşam namazından sonra', 'After the Maghrib prayer', 'بعد صلاة المغرب'], ['Après la prière du Fajr', 'Sabah namazından sonra', 'After the Fajr prayer', 'بعد صلاة الفجر'], ['Après le Maghrib le jeudi, après le Fajr le vendredi', 'Perşembe akşamdan, cuma sabahtan sonra', 'After Maghrib on Thursday, after Fajr on Friday', 'بعد المغرب يوم الخميس وبعد الفجر يوم الجمعة'], ['Quand te prévenir', 'Ne zaman hatırlatılsın', 'When to remind you', 'متى يصلك التذكير'], ['tout de suite', 'hemen', 'right away', 'فورًا'],

  // Voix, objectif au verset près, palettes, ciel
  ['Précédent', 'Önceki', 'Previous', 'السابق'],
  ['Suivant', 'Sonraki', 'Next', 'التالي'],
  ['Répéter chaque passage', 'Her bölümü tekrarla', 'Repeat each passage', 'تكرار كل مقطع'],
  ['L’écoute demande une connexion. Enregistrements : hisnmuslim.com et quran.com.', 'Dinlemek için internet gerekir. Kayıtlar: hisnmuslim.com ve quran.com.', 'Listening needs a connection. Recordings: hisnmuslim.com and quran.com.', 'يتطلب الاستماع اتصالًا بالإنترنت. التسجيلات: hisnmuslim.com و quran.com.'],
  ['Écouter tout le chapitre', 'Bütün bölümü dinle', 'Listen to the whole chapter', 'استمع إلى الباب كاملًا'],
  ['Écouter l’exemple', 'Örneği dinle', 'Listen to the example', 'استمع إلى المثال'],
  ['Écouter tous les exemples', 'Bütün örnekleri dinle', 'Listen to all the examples', 'استمع إلى كل الأمثلة'],
  ['Tu t’es arrêté à', 'Kaldığın yer', 'You stopped at', 'توقفت عند'],
  ['Tu commences à', 'Başlangıç', 'You start at', 'تبدأ من'],
  ['Arrêt noté.', 'Kaldığın yer kaydedildi.', 'Stopping place saved.', 'سُجل موضع التوقف.'],
  ['Pendant la lecture, touche le drapeau sous un verset pour noter où tu t’arrêtes. Un repère y reste affiché.', 'Okurken durduğun yeri kaydetmek için âyetin altındaki bayrağa dokun. Orada bir işaret kalır.', 'While reading, tap the flag under a verse to save where you stop. A marker stays there.', 'أثناء القراءة، المس العلم تحت الآية لتسجيل موضع توقفك. تبقى علامة هناك.'],
  ['Je m’arrête ici', 'Burada duruyorum', 'I stop here', 'أتوقف هنا'],
  ['Tu t’es arrêté ici', 'Burada kaldın', 'You stopped here', 'توقفت هنا'],
  ['Fin de l’objectif du jour', 'Günün hedefinin sonu', 'End of today’s goal', 'نهاية ورد اليوم'],
  ['Valider', 'Onayla', 'Confirm', 'تأكيد'],
  ['Options', 'Seçenekler', 'Options', 'خيارات'],
  ['Essayer téléphone verrouillé', 'Telefon kilitliyken dene', 'Try with the phone locked', 'جرّب والهاتف مقفل'],
  ['Préparation de l’adhan…', 'Ezan hazırlanıyor…', 'Preparing the adhan…', 'جارٍ تحضير الأذان…'],
  ['Vérifier le son des notifications', 'Bildirim sesini kontrol et', 'Check the notification sound', 'تحقق من صوت الإشعارات'],
  ['Trois sons vont se suivre pendant une minute. Garde l’app ouverte.', 'Bir dakika içinde üç ses çalacak. Uygulamayı açık tut.', 'Three sounds will play over one minute. Keep the app open.', 'ستُسمع ثلاثة أصوات خلال دقيقة. أبقِ التطبيق مفتوحًا.'],
  ['Son 1 : carillon', 'Ses 1: çan', 'Sound 1: chime', 'الصوت ١: نغمة'], ['Son 2 : adhan', 'Ses 2: ezan', 'Sound 2: adhan', 'الصوت ٢: الأذان'], ['Son 3 : son de l’iPhone', 'Ses 3: iPhone sesi', 'Sound 3: iPhone sound', 'الصوت ٣: صوت الآيفون'],
  ['Prières dans le calendrier', 'Namazlar takvimde', 'Prayers in the calendar', 'الصلوات في التقويم'],
  ['Pour être prévenu aussi sur la montre.', 'Saatte de haber almak için.', 'To be notified on your watch too.', 'لتصلك التنبيهات على الساعة أيضًا.'],
  ['Ajoute les cinq prières des 90 prochains jours, avec une alerte à l’heure. Sur iPhone, ouvre cette page dans Safari.', 'Önümüzdeki 90 günün beş vakit namazını, vaktinde uyarıyla ekler. iPhone’da bu sayfayı Safari’de aç.', 'Adds the five prayers for the next 90 days, with an alert on time. On iPhone, open this page in Safari.', 'يضيف الصلوات الخمس للأيام التسعين القادمة مع تنبيه في وقتها. على الآيفون افتح هذه الصفحة في Safari.'],
  ['Range-les dans un calendrier à part, pour pouvoir les enlever d’un coup. Si tu changes de ville ou de méthode, enlève-les et recommence.', 'Hepsini bir kerede silebilmek için ayrı bir takvime koy. Şehir veya yöntem değişirse sil ve yeniden ekle.', 'Put them in a separate calendar so you can remove them all at once. If you change city or method, remove them and start again.', 'ضعها في تقويم منفصل لتتمكن من حذفها دفعة واحدة. إذا غيّرت المدينة أو الطريقة فاحذفها وأعد الإضافة.'],
  ['Choisis d’abord ta ville.', 'Önce şehrini seç.', 'Choose your city first.', 'اختر مدينتك أولًا.'],
  ['Ajouter mes prières', 'Namazlarımı ekle', 'Add my prayers', 'أضف صلواتي'],
  ['Essai impossible.', 'Deneme yapılamadı.', 'The test could not start.', 'تعذّرت التجربة.'],
  ['Les notifications de Sakina sont coupées. Rallume-les dans Réglages de l’iPhone, Notifications, Sakina.', 'Sakina bildirimleri kapalı. iPhone Ayarlar, Bildirimler, Sakina bölümünden aç.', 'Sakina notifications are off. Turn them on in iPhone Settings, Notifications, Sakina.', 'إشعارات سكينة متوقفة. فعّلها من إعدادات الآيفون، الإشعارات، Sakina.'],
  ['Essayer l’alerte maintenant', 'Uyarıyı şimdi dene', 'Try the alert now', 'جرّب التنبيه الآن'],
  ['Clair', 'Açık', 'Light', 'فاتح'],
  ['Sombre', 'Koyu', 'Dark', 'داكن'],
  ['Couleur', 'Renk', 'Colour', 'اللون'],
  ['Olive', 'Zeytin', 'Olive', 'زيتوني'],
  ['Émeraude', 'Zümrüt', 'Emerald', 'زمردي'],
  ['Océan', 'Okyanus', 'Ocean', 'أزرق بحري'],
  ['Bleu nuit', 'Gece mavisi', 'Night blue', 'أزرق ليلي'],
  ['Prune', 'Mürdüm', 'Plum', 'برقوقي'],
  ['Rose', 'Gül', 'Rose', 'وردي'],
  ['Gris', 'Gri', 'Grey', 'رمادي'],
  ['Ma couleur', 'Benim rengim', 'My colour', 'لوني'],
  ['Choisir ma couleur', 'Rengimi seç', 'Choose my colour', 'اختيار لوني'],
  ['Ciel de nuit, avec la lune et les prières de la nuit', 'Ay ve gece namazlarıyla gece göğü', 'Night sky with the moon and the night prayers', 'سماء الليل مع القمر وصلوات الليل'],
  ['Ciel du jour, avec le soleil et les prières placés sur sa course', 'Güneş ve yolu üzerindeki namazlarla gündüz göğü', 'Day sky with the sun and the prayers along its path', 'سماء النهار مع الشمس والصلوات على مسارها'],

  // Suivis, annulation, copie des données
  ['Finir le Coran à ton rythme', 'Kur’an’ı kendi hızında bitir', 'Finish the Quran at your own pace', 'اختم القرآن بوتيرتك'],
  ['Garder les sourates que tu connais', 'Bildiğin sureleri unutma', 'Keep the surahs you know', 'ثبّت السور التي تحفظها'],
  ['Apprendre de nouveaux versets', 'Yeni âyetler ezberle', 'Learn new verses', 'احفظ آيات جديدة'],
  ['Al-Kahf', 'Kehf', 'Al-Kahf', 'الكهف'],
  ['Tafsirs', 'Tefsirler', 'Tafsirs', 'التفاسير'],
  ['Annuler', 'İptal', 'Undo', 'تراجع'],
  ['Enregistrement impossible : la mémoire de l’appareil est pleine.', 'Kaydedilemedi: cihaz belleği dolu.', 'Could not save: the device storage is full.', 'تعذر الحفظ: ذاكرة الجهاز ممتلئة.'],
  ['Objectif arrêté.', 'Hedef durduruldu.', 'Goal stopped.', 'أُوقف الورد.'],
  ['Sourate retirée de tes révisions.', 'Sure tekrarlardan çıkarıldı.', 'Surah removed from your reviews.', 'أُزيلت السورة من مراجعاتك.'],
  ['Retiré des favoris.', 'Favorilerden çıkarıldı.', 'Removed from favourites.', 'أُزيل من المفضلة.'],
  ['Jour retiré.', 'Gün kaldırıldı.', 'Day removed.', 'أُزيل اليوم.'],
  ['Tout est décoché.', 'Hepsinin işareti kaldırıldı.', 'All unticked.', 'أُلغي تحديد الكل.'],
  ['Tout est coché.', 'Hepsi işaretlendi.', 'All ticked.', 'حُدد الكل.'],
  ['Voir les jours précédents', 'Önceki günleri göster', 'Show earlier days', 'عرض الأيام السابقة'],
  ['Compteur remis à zéro.', 'Sayaç sıfırlandı.', 'Counter reset.', 'أُعيد العداد إلى الصفر.'],
  ['Compteurs remis à zéro.', 'Sayaçlar sıfırlandı.', 'Counters reset.', 'أُعيدت العدادات إلى الصفر.'],
  ['Recommencer', 'Baştan başla', 'Start over', 'البدء من جديد'],
  ['Invocations dites', 'Okunan dualar', 'Invocations said', 'الأذكار المقروءة'],
  ['Tout est dit', 'Hepsi okundu', 'All said', 'اكتملت الأذكار'],
  ['Mes données', 'Verilerim', 'My data', 'بياناتي'],
  ['Prières, jeûnes, lectures, signets et réglages.', 'Namazlar, oruçlar, okumalar, ayraçlar ve ayarlar.', 'Prayers, fasts, readings, bookmarks and settings.', 'الصلوات والصيام والقراءات والعلامات والإعدادات.'],
  ['Tout reste sur cet appareil. Garde une copie avant de changer de téléphone ou de supprimer l’app.', 'Her şey bu cihazda kalır. Telefon değiştirmeden veya uygulamayı silmeden önce bir kopya sakla.', 'Everything stays on this device. Keep a copy before changing phones or deleting the app.', 'يبقى كل شيء على هذا الجهاز. احتفظ بنسخة قبل تغيير الهاتف أو حذف التطبيق.'],
  ['Enregistrer une copie', 'Kopya kaydet', 'Save a copy', 'حفظ نسخة'],
  ['Reprendre la copie', 'Kopyayı geri yükle', 'Restore the copy', 'استعادة النسخة'],
  ['Reprendre une copie', 'Kopyayı geri yükle', 'Restore a copy', 'استعادة نسخة'],
  ['Reprendre cette copie ?', 'Bu kopya geri yüklensin mi?', 'Restore this copy?', 'استعادة هذه النسخة؟'],
  ['Elle remplace les réglages et les suivis actuels de cet appareil.', 'Bu cihazdaki ayarların ve takiplerin yerini alır.', 'It replaces the current settings and tracking on this device.', 'تحل محل الإعدادات والمتابعات الحالية على هذا الجهاز.'],
  ['Ce fichier n’est pas une copie de Sakina.', 'Bu dosya bir Sakina kopyası değil.', 'This file is not a Sakina copy.', 'هذا الملف ليس نسخة من Sakina.'],
  ['Copie enregistrée.', 'Kopya kaydedildi.', 'Copy saved.', 'حُفظت النسخة.'],
  ['La copie n’a pas pu être enregistrée.', 'Kopya kaydedilemedi.', 'The copy could not be saved.', 'تعذر حفظ النسخة.'],
];

const S = (n) => `$${n}`;

/** Phrases à trous : [modèle, turc (ou null si déjà dans tr.js), anglais, arabe] */
export const PATTERNS = [
  [/^Arrêt : (.+), verset (\d+)$/, null, `Stopped at ${S(1)}, verse ${S(2)}`, `التوقف: ${S(1)}، الآية ${S(2)}`],
  [/^(.+) : prière faite$/, `${S(1)}: kılındı`, `${S(1)}: prayed`, `${S(1)}: أُديت`],
  [/^(\d+) sur (\d+) dites$/, `${S(2)} duadan ${S(1)} okundu`, `${S(1)} of ${S(2)} said`, `قُرئ ${S(1)} من ${S(2)}`],
  [/^Séries terminées : (\d+)$/, `Tamamlanan tur: ${S(1)}`, `Rounds done: ${S(1)}`, `الدورات المكتملة: ${S(1)}`],
  [/^Copie du (.+)$/, `Kopya tarihi: ${S(1)}`, `Copy from ${S(1)}`, `نسخة بتاريخ ${S(1)}`],
  [/^Continuer au verset (\d+)$/, null, `Continue at verse ${S(1)}`, `المتابعة من الآية ${S(1)}`],
  [/^Noter l’arrêt à (.+), verset (\d+)$/, null, `Save my place at ${S(1)}, verse ${S(2)}`, `سجّل التوقف عند ${S(1)}، الآية ${S(2)}`],
  [/^Arrêt noté : (.+), verset (\d+)$/, null, `Saved: ${S(1)}, verse ${S(2)}`, `سُجل: ${S(1)}، الآية ${S(2)}`],
  [/^Lire jusqu’à (.+), verset (\d+)$/, null, `Read up to ${S(1)}, verse ${S(2)}`, `اقرأ حتى ${S(1)}، الآية ${S(2)}`],
  [/^Encore (\d+) versets, pages (\d+) à (\d+)$/, null, `${S(1)} verses to go, pages ${S(2)} to ${S(3)}`, `بقي ${S(1)} آية، الصفحات ${S(2)} إلى ${S(3)}`],
  [/^Page (\d+)$/, null, `Page ${S(1)}`, `الصفحة ${S(1)}`],
  [/^Verrouille le téléphone : l’alerte sonne dans (\d+) secondes\.$/, `Telefonu kilitle: uyarı ${S(1)} saniye sonra çalacak.`, `Lock the phone: the alert will sound in ${S(1)} seconds.`, `اقفل الهاتف: سيصدر التنبيه بعد ${S(1)} ثانية.`],
  [/^Rappels en attente dans l’iPhone : (\d+)$/, `iPhone’da bekleyen hatırlatmalar: ${S(1)}`, `Reminders waiting in the iPhone: ${S(1)}`, `التذكيرات المنتظرة في الآيفون: ${S(1)}`],
  [/^Alerte (.+) enregistrée\.$/, null, `${S(1)} alert saved.`, `حُفظ تنبيه ${S(1)}.`],
  [/^Alerte (.+) coupée\.$/, null, `${S(1)} alert turned off.`, `أُوقف تنبيه ${S(1)}.`],
  [/^Mes signets \((\d+)\)$/, `Ayraçlarım (${S(1)})`, `My bookmarks (${S(1)})`, `علاماتي (${S(1)})`],
  [/^Voir les (\d+) signets$/, `${S(1)} ayracın hepsini gör`, `Show all ${S(1)} bookmarks`, `عرض كل العلامات (${S(1)})`],
  [/^Verset (\d+)$/, `${S(1)}. âyet`, `Verse ${S(1)}`, `الآية ${S(1)}`],
  [/^Retirer le signet : (.+), verset (\d+)$/, `Ayracı kaldır: ${S(1)}, ${S(2)}. âyet`, `Remove the bookmark: ${S(1)}, verse ${S(2)}`, `إزالة العلامة: ${S(1)}، الآية ${S(2)}`],
  [/^(\d+) jours cochés sur (\d+)$/, `${S(2)} günden ${S(1)} işaretli`, `${S(1)} of ${S(2)} days ticked`, `${S(1)} من ${S(2)} يومًا`],
  [/^(\d+) jours? à jeûner$/, `Tutulacak ${S(1)} gün`, `Days to fast: ${S(1)}`, `أيام للصيام: ${S(1)}`],
  [/^Ramadan (\d+), jour (\d+)$/, `Ramazan ${S(1)}, ${S(2)}. gün`, `Ramadan ${S(1)}, day ${S(2)}`, `رمضان ${S(1)}، اليوم ${S(2)}`],
  [/^Ramadan (\d+)$/, `Ramazan ${S(1)}`, `Ramadan ${S(1)}`, `رمضان ${S(1)}`],
  [/^Jour (\d+)$/, `${S(1)}. gün`, `Day ${S(1)}`, `اليوم ${S(1)}`],
  [/^Rattrapé le (.+)$/, `${S(1)} tarihinde tutuldu`, `Made up on ${S(1)}`, `قُضي في ${S(1)}`],
  [/^Jours non cochés du Ramadan (\d+) : (\d+)$/, `Ramazan ${S(1)}, işaretlenmeyen günler: ${S(2)}`, `Unticked days of Ramadan ${S(1)}: ${S(2)}`, `أيام رمضان ${S(1)} غير المعلّمة: ${S(2)}`],
  [/^(.+) à ([\d:]+), rappel à ([\d:]+)$/, `${S(1)} ${S(2)}, hatırlatma ${S(3)}`, `${S(1)} at ${S(2)}, reminder at ${S(3)}`, `${S(1)} ${S(2)}، التذكير ${S(3)}`],
  [/^dans (\d+) h (\d+)$/, null, `in ${S(1)} h ${S(2)}`, `بعد ${S(1)} س ${S(2)} د`],
  [/^dans (\d+) min$/, null, `in ${S(1)} min`, `بعد ${S(1)} د`],
  [/^(.+) dans (\d+) min$/, null, `${S(1)} in ${S(2)} min`, `${S(1)} بعد ${S(2)} د`],
  [/^(\d+) min avant$/, null, `${S(1)} min before`, `قبل ${S(1)} د`],
  [/^\+ (\d+) min$/, null, `+ ${S(1)} min`, `+ ${S(1)} د`],
  [/^C’est l’heure de (.+)$/, null, `It is time for ${S(1)}`, `حان وقت ${S(1)}`],
  [/^Alerte (.+) : activée\. Modifier$/, null, `${S(1)} alert: on. Edit`, `تنبيه ${S(1)}: مفعّل. تعديل`],
  [/^Alerte (.+) : désactivée\. Modifier$/, null, `${S(1)} alert: off. Edit`, `تنبيه ${S(1)}: معطّل. تعديل`],
  [/^Alerte (.+)$/, null, `${S(1)} alert`, `تنبيه ${S(1)}`],
  [/^Heure de (.+)$/, null, `${S(1)} time`, `وقت ${S(1)}`],
  [/^Minutes après (.+)$/, null, `Minutes after ${S(1)}`, `دقائق بعد ${S(1)}`],
  [/^Type d’horaire pour (.+)$/, null, `Type of time for ${S(1)}`, `نوع الوقت لـ ${S(1)}`],
  [/^Aucune? (ville trouvée|sourate|règle|invocation) pour « (.*) »\.$/, null, `Nothing found for “${S(2)}”.`, `لا نتائج لـ «${S(2)}».`],
  [/^Horaires de la mosquée saisis il y a (\d+) jours\. .*$/, null, `Mosque times entered ${S(1)} days ago. Check that they are still right.`, `أُدخلت مواقيت المسجد قبل ${S(1)} يومًا. تأكد من صحتها.`],
  [/^Y aller : (.+), avec (.+)$/, null, `Directions to ${S(1)} with ${S(2)}`, `الاتجاهات إلى ${S(1)} عبر ${S(2)}`],
  [/^Voir (.+) sur la carte$/, null, `Show ${S(1)} on the map`, `عرض ${S(1)} على الخريطة`],
  [/^Verset (\d+:\d+)$/, `Ayet ${S(1)}`, `Verse ${S(1)}`, `الآية ${S(1)}`],
  [/^Voir le verset (.+)$/, null, `See verse ${S(1)}`, `عرض الآية ${S(1)}`],
  [/^Aucune mosquée répertoriée à moins de (\d+) km\. .*$/, null, `No mosque listed within ${S(1)} km. Widen the search.`, `لا يوجد مسجد مسجل ضمن ${S(1)} كم. وسّع البحث.`],
  [/^(\d+) mosquées? à moins de (\d+) km de ta position actuelle$/, null, `Mosques within ${S(2)} km of you: ${S(1)}`, `المساجد ضمن ${S(2)} كم منك: ${S(1)}`],
  [/^(\d+) mosquées? à moins de (\d+) km de (.+)$/, null, `Mosques within ${S(2)} km of ${S(3)}: ${S(1)}`, `المساجد ضمن ${S(2)} كم من ${S(3)}: ${S(1)}`],
  [/^(?:Localisation|Position) .* En attendant, les distances partent de (.+)\.$/, null, `Your location is unavailable. Allow it in your device settings. Meanwhile, distances are measured from ${S(1)}.`, `موقعك غير متاح. اسمح به من إعدادات الجهاز. تُحسب المسافات حاليًا من ${S(1)}.`],
  [/^(.+), verset (\d+)$/, null, `${S(1)}, verse ${S(2)}`, `${S(1)}، الآية ${S(2)}`],
  [/^(.+) · (\d+) versets · Mecquoise$/, null, `${S(1)} · ${S(2)} verses · Makkan`, `${S(1)} · ${S(2)} آية · مكية`],
  [/^(.+) · (\d+) versets · Médinoise$/, null, `${S(1)} · ${S(2)} verses · Madinan`, `${S(1)} · ${S(2)} آية · مدنية`],
  [/^(.+) · (\d+) versets$/, null, `${S(1)} · ${S(2)} verses`, `${S(1)} · ${S(2)} آية`],
  [/^Sourate précédente : (.+)$/, null, `Previous surah: ${S(1)}`, `السورة السابقة: ${S(1)}`],
  [/^Sourate suivante : (.+)$/, null, `Next surah: ${S(1)}`, `السورة التالية: ${S(1)}`],
  [/^Ce verset n’a pas de commentaire séparé\. Voici celui du verset (\d+), .*$/, null, `This verse has no separate commentary. Here is the one for verse ${S(1)}, just before it.`, `لا يوجد تفسير مستقل لهذه الآية. هذا تفسير الآية ${S(1)} التي قبلها.`],
  [/^([\d,.]+) Mo$/, null, `${S(1)} MB`, `${S(1)} م.ب`],
  [/^([\d,.]+) ko$/, null, `${S(1)} KB`, `${S(1)} ك.ب`],
  [/^Fichier trop lourd : (\d+) Mo au maximum\.$/, null, `File too large: ${S(1)} MB at most.`, `الملف كبير جدًا: ${S(1)} م.ب كحد أقصى.`],
  [/^Supprimer (.+)$/, null, `Delete ${S(1)}`, `حذف ${S(1)}`],
  [/^Écouter (.+)$/, null, `Listen to ${S(1)}`, `استماع إلى ${S(1)}`],
  // Nouveautés
  [/^×([\d,]+)$/, `×${S(1)}`, `×${S(1)}`, `×${S(1)}`],
  [/^(\d+) fois$/, `${S(1)} kez`, `${S(1)}×`, `${S(1)}×`],
  [/^(\d+) pages lues sur (\d+)$/, `${S(2)} sayfadan ${S(1)} okundu`, `${S(1)} of ${S(2)} pages read`, `قُرئت ${S(1)} صفحة من ${S(2)}`],
  [/^(\d+) jours restants$/, `${S(1)} gün kaldı`, `${S(1)} days left`, `بقي ${S(1)} يومًا`],
  [/^Aujourd’hui : pages (\d+) à (\d+)$/, `Bugün: ${S(1)}-${S(2)}. sayfalar`, `Today: pages ${S(1)} to ${S(2)}`, `اليوم: الصفحات ${S(1)} إلى ${S(2)}`],
  [/^Progression notée : page (\d+)\.$/, `İlerleme kaydedildi: ${S(1)}. sayfa.`, `Progress saved: page ${S(1)}.`, `سُجل التقدم: الصفحة ${S(1)}.`],
  [/^(\d+) versets à réviser aujourd’hui$/, `Bugün ${S(1)} âyet tekrar edilecek`, `Verses to review today: ${S(1)}`, `آيات للمراجعة اليوم: ${S(1)}`],
  [/^(\d+) sourates? à réviser aujourd’hui$/, `Bugün ${S(1)} sure tekrar edilecek`, `Surahs to revise today: ${S(1)}`, `سور للمراجعة اليوم: ${S(1)}`],
  [/^Preuves \((\d+)\)$/, `Deliller (${S(1)})`, `Evidence (${S(1)})`, `الأدلة (${S(1)})`],
  [/^(.+) rak‘as$/, `${S(1)} rekât`, `${S(1)} rak‘ahs`, `${S(1)} ركعات`],
  [/^Aucune prière pour « (.*) »\.$/, `“${S(1)}” için namaz bulunamadı.`, `Nothing found for “${S(1)}”.`, `لا نتائج لـ «${S(1)}».`],
  [/^(\d+) sourates cochées$/, `${S(1)} sure seçildi`, `Surahs ticked: ${S(1)}`, `السور المحددة: ${S(1)}`],
  [/^Prochaine révision : (.+)$/, `Sonraki tekrar: ${S(1)}`, `Next revision: ${S(1)}`, `المراجعة القادمة: ${S(1)}`],
  [/^Prochaine : (.+)$/, `Sıradaki: ${S(1)}`, `Next: ${S(1)}`, `القادمة: ${S(1)}`],
  [/^En retard de (\d+) j$/, `${S(1)} gün gecikti`, `${S(1)} days late`, `متأخرة ${S(1)} يومًا`],
  [/^Mes sourates \((\d+)\)$/, `Surelerim (${S(1)})`, `My surahs (${S(1)})`, `سوري (${S(1)})`],
  [/^Rythme de (.+)$/, `${S(1)} aralığı`, `Frequency for ${S(1)}`, `وتيرة ${S(1)}`],
  [/^(\d+) versets$/, `${S(1)} âyet`, `${S(1)} verses`, `${S(1)} آية`],
  [/^(\d+) versets, dont (\d+) acquis$/, `${S(1)} âyet, ${S(2)} sağlam`, `${S(1)} verses, ${S(2)} solid`, `${S(1)} آية، منها ${S(2)} راسخة`],
  [/^Reste : (\d+)$/, `Kalan: ${S(1)}`, `Remaining: ${S(1)}`, `المتبقي: ${S(1)}`],
  [/^(\d+) prières cochées sur les 7 derniers jours$/, `Son 7 günde ${S(1)} namaz işaretlendi`, `Prayers ticked over the last 7 days: ${S(1)}`, `الصلوات المسجلة في آخر ٧ أيام: ${S(1)}`],
  [/^(.+) km de La Mecque, depuis (.+)$/, `${S(2)} konumundan Mekke’ye ${S(1)} km`, `${S(1)} km to Makkah, from ${S(2)}`, `${S(1)} كم إلى مكة من ${S(2)}`],
  [/^Jeûné (\d+)$/, `${S(1)}. gün tutuldu`, `Fasted day ${S(1)}`, `صيام اليوم ${S(1)}`],
  [/^Épargne nette : (.+)$/, `Net birikim: ${S(1)}`, `Net savings: ${S(1)}`, `صافي المدخرات: ${S(1)}`],
  [/^Dans (\d+) jours?$/, `${S(1)} gün sonra`, `In ${S(1)} days`, `بعد ${S(1)} يومًا`],
  [/^Depuis (\d+) jours?$/, `${S(1)} gündür`, `For ${S(1)} days`, `منذ ${S(1)} يومًا`],
  [/^Cours du (.+)$/, `Fiyat tarihi: ${S(1)}`, `Price as of ${S(1)}`, `سعر ${S(1)}`],
  [/^(\d+) carats$/, `${S(1)} ayar`, `${S(1)} karat`, `عيار ${S(1)}`],
  [/^Nisab : (.+)$/, `Nisab: ${S(1)}`, `Nisab: ${S(1)}`, `النصاب: ${S(1)}`],
  [/^Total : (\d+)$/, `Toplam: ${S(1)}`, `Total: ${S(1)}`, `المجموع: ${S(1)}`],
  [/^J−(\d+)$/, `${S(1)} gün`, `${S(1)} days`, `${S(1)} يومًا`],
];
