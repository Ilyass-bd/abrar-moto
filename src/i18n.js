// Interface texts. The shop, its bikes and prices are in site.config.json.
export const locales = { fr: 'fr-MA', en: 'en-GB', ar: 'ar-MA' }
export const money = (n, lang) => `${new Intl.NumberFormat('fr-FR').format(n)} ${lang === 'ar' ? 'درهم' : 'DH'}`
export const longDate = (date, lang) => new Intl.DateTimeFormat(locales[lang], { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`))

export const strings = {
  fr: {
    skip: 'Aller au contenu', language: 'Langue', darkMode: 'Mode sombre', title: 'Le prix est', titleBold: 'sur la moto.', lead: 'Choisissez, comparez, puis réservez un essai.',
    forWhat: 'Vous roulez pour quoi ?', from: 'dès', engine: 'Cylindrée', all: 'Tout', found: '{n} modèles', none: 'Aucun modèle avec ce choix.', reset: 'Tout afficher',
    badges: { new: 'Neuf', promo: 'Promo', used: 'Occasion', last: 'Dernier' }, or: 'ou {n} × {p}', monthNote: 'Mensualités données à titre indicatif, à confirmer en magasin.', used: '{y} · {k} km',
    book: 'Réserver', ask: 'WhatsApp', askText: 'Bonjour {s}, la {b} ({p}) est-elle disponible ?', hello: 'Bonjour {s}, je voudrais un renseignement.',
    compare: 'Comparer', comparing: 'Comparaison', pickTwo: 'Choisissez une deuxième moto', clear: 'Effacer', price: 'Prix', state: 'État', perMonth: 'Par mois',
    bookTitle: 'Voir ou essayer', bookBold: 'en magasin', bike: 'Moto', kind: 'Je souhaite', kinds: { ride: 'Un essai', visit: 'Une visite' }, date: 'Jour', time: 'Heure', closed: 'Fermé ce jour-là. Choisissez un autre jour.',
    name: 'Votre nom', phone: 'Téléphone', phoneHint: '06 12 34 56 78', message: 'Message (facultatif)', licence: 'Pour un essai, apportez votre permis.', send: 'Envoyer la demande', sending: 'Envoi…',
    ok: 'Demande envoyée. Nous vous appelons pour confirmer.', again: 'Faire une autre demande', failed: 'L’envoi a échoué. Réessayez ou écrivez sur WhatsApp.', tooMany: 'Trop de demandes avec ce numéro. Réessayez dans quelques minutes.',
    errors: { bike: 'Choisissez une moto.', kind: 'Choisissez essai ou visite.', date: 'Choisissez un jour ouvert, dans les 30 jours.', time: 'Choisissez une heure.', name: 'Indiquez votre nom.', phone: 'Numéro marocain attendu, par exemple 06 12 34 56 78.' },
    find: 'Nous trouver', open: 'Du lundi au samedi, de {a} à {b}', call: 'Appeler', sample: 'Boutique de démonstration : modèles et prix d’exemple.', owner: 'Espace propriétaire',
    password: 'Mot de passe', signIn: 'Se connecter', signOut: 'Se déconnecter', back: 'Retour au site', wrong: 'Mot de passe incorrect.', loadError: 'Connexion impossible.', retry: 'Réessayer', loading: 'Chargement…', empty: 'Aucune demande.', remove: 'Supprimer', confirmRemove: 'Supprimer la demande de {n} ?',
    requests: 'Demandes', popular: 'Motos les plus demandées', statusLabel: 'Statut', status: { new: 'Nouvelle', confirmed: 'Confirmée', done: 'Terminée', cancelled: 'Annulée' },
  },
  en: {
    skip: 'Skip to content', language: 'Language', darkMode: 'Dark mode', title: 'The price is', titleBold: 'on the bike.', lead: 'Choose, compare, then book a test ride.',
    forWhat: 'What do you ride for?', from: 'from', engine: 'Engine size', all: 'All', found: '{n} models', none: 'No model with this choice.', reset: 'Show all',
    badges: { new: 'New', promo: 'Deal', used: 'Used', last: 'Last one' }, or: 'or {n} × {p}', monthNote: 'Monthly amounts are indicative, to be confirmed in the shop.', used: '{y} · {k} km',
    book: 'Book', ask: 'WhatsApp', askText: 'Hello {s}, is the {b} ({p}) available?', hello: 'Hello {s}, I have a question.',
    compare: 'Compare', comparing: 'Comparison', pickTwo: 'Pick a second bike', clear: 'Clear', price: 'Price', state: 'Condition', perMonth: 'Per month',
    bookTitle: 'See or ride it', bookBold: 'at the shop', bike: 'Bike', kind: 'I would like', kinds: { ride: 'A test ride', visit: 'A visit' }, date: 'Day', time: 'Time', closed: 'Closed that day. Pick another one.',
    name: 'Your name', phone: 'Phone', phoneHint: '06 12 34 56 78', message: 'Message (optional)', licence: 'For a test ride, bring your licence.', send: 'Send request', sending: 'Sending…',
    ok: 'Request sent. We will call you to confirm.', again: 'Make another request', failed: 'Sending failed. Try again or write on WhatsApp.', tooMany: 'Too many requests with this number. Try again in a few minutes.',
    errors: { bike: 'Choose a bike.', kind: 'Choose test ride or visit.', date: 'Choose an open day within 30 days.', time: 'Choose a time.', name: 'Enter your name.', phone: 'Enter a Moroccan number, for example 06 12 34 56 78.' },
    find: 'Find us', open: 'Monday to Saturday, {a} to {b}', call: 'Call', sample: 'Demo shop: sample models and prices.', owner: 'Owner area',
    password: 'Password', signIn: 'Sign in', signOut: 'Sign out', back: 'Back to the site', wrong: 'Wrong password.', loadError: 'Could not connect.', retry: 'Retry', loading: 'Loading…', empty: 'No requests.', remove: 'Delete', confirmRemove: 'Delete the request from {n}?',
    requests: 'Requests', popular: 'Most requested bikes', statusLabel: 'Status', status: { new: 'New', confirmed: 'Confirmed', done: 'Done', cancelled: 'Cancelled' },
  },
  ar: {
    skip: 'انتقل إلى المحتوى', language: 'اللغة', darkMode: 'الوضع الداكن', title: 'الثمن مكتوب', titleBold: 'على الدراجة.', lead: 'اختاروا وقارنوا ثم احجزوا تجربة.',
    forWhat: 'لأي غرض تركبون؟', from: 'ابتداء من', engine: 'سعة المحرك', all: 'الكل', found: '{n} طرازات', none: 'لا يوجد طراز بهذا الاختيار.', reset: 'عرض الكل',
    badges: { new: 'جديد', promo: 'تخفيض', used: 'مستعمل', last: 'آخر قطعة' }, or: 'أو {n} × {p}', monthNote: 'الأقساط الشهرية تقريبية وتؤكد في المحل.', used: '{y} · {k} كلم',
    book: 'احجزوا', ask: 'واتساب', askText: 'السلام عليكم {s}، هل {b} ({p}) متوفرة؟', hello: 'السلام عليكم {s}، لدي استفسار.',
    compare: 'قارن', comparing: 'المقارنة', pickTwo: 'اختاروا دراجة ثانية', clear: 'مسح', price: 'الثمن', state: 'الحالة', perMonth: 'شهريا',
    bookTitle: 'شاهدوها أو جربوها', bookBold: 'في المحل', bike: 'الدراجة', kind: 'أرغب في', kinds: { ride: 'تجربة قيادة', visit: 'زيارة' }, date: 'اليوم', time: 'الساعة', closed: 'المحل مغلق في هذا اليوم. اختاروا يوما آخر.',
    name: 'الاسم', phone: 'الهاتف', phoneHint: '06 12 34 56 78', message: 'رسالة (اختياري)', licence: 'للتجربة، أحضروا رخصة السياقة.', send: 'إرسال الطلب', sending: 'جار الإرسال…',
    ok: 'تم إرسال الطلب. سنتصل بكم للتأكيد.', again: 'طلب آخر', failed: 'تعذر الإرسال. أعيدوا المحاولة أو راسلونا على واتساب.', tooMany: 'طلبات كثيرة بهذا الرقم. حاولوا بعد دقائق.',
    errors: { bike: 'اختاروا دراجة.', kind: 'اختاروا تجربة أو زيارة.', date: 'اختاروا يوم عمل خلال 30 يوما.', time: 'اختاروا الساعة.', name: 'اكتبوا اسمكم.', phone: 'رقم مغربي، مثلا 06 12 34 56 78.' },
    find: 'أين تجدوننا', open: 'من الاثنين إلى السبت، من {a} إلى {b}', call: 'اتصلوا', sample: 'محل تجريبي: الطرازات والأثمنة للمثال فقط.', owner: 'فضاء صاحب المحل',
    password: 'كلمة السر', signIn: 'دخول', signOut: 'خروج', back: 'العودة إلى الموقع', wrong: 'كلمة السر خاطئة.', loadError: 'تعذر الاتصال.', retry: 'إعادة المحاولة', loading: 'جار التحميل…', empty: 'لا توجد طلبات.', remove: 'حذف', confirmRemove: 'حذف طلب {n}؟',
    requests: 'الطلبات', popular: 'الدراجات الأكثر طلبا', statusLabel: 'الحالة', status: { new: 'جديد', confirmed: 'مؤكد', done: 'منتهي', cancelled: 'ملغى' },
  },
}
