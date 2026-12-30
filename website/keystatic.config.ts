import { config, collection, singleton, fields } from '@keystatic/core';

/**
 * Keystatic CMS – админ панелът е на /keystatic
 *
 * Локално (npm run dev) промените се записват направо във файловете в src/content.
 * На живия сайт панелът работи през GitHub: задайте PUBLIC_KEYSTATIC_GITHUB_REPO
 * (например "ralitsa/onaclub-site") в Netlify и следвайте README → „Редакция онлайн“.
 */
const githubRepo = import.meta.env.PUBLIC_KEYSTATIC_GITHUB_REPO as string | undefined;

const categories = [
  { label: 'Парти', value: 'parti' },
  { label: 'Брънч', value: 'branch' },
  { label: 'Книжен клуб', value: 'knizhen-klub' },
  { label: 'Работилница', value: 'rabotilnitsa' },
  { label: 'Среща', value: 'sreshta' },
  { label: 'Друго', value: 'drugo' },
] as const;

// Адрес в сайта от българско име: „Коледен брънч“ → koleden-branch (официалната транслитерация).
const BG: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh',
  щ: 'sht', ъ: 'a', ь: 'y', ю: 'yu', я: 'ya',
};
const slugify = (name: string) =>
  name
    .toLowerCase()
    .split('')
    .map((c) => BG[c] ?? c)
    .join('')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export default config({
  storage: githubRepo
    ? { kind: 'github', repo: githubRepo as `${string}/${string}`, pathPrefix: 'website' }
    : { kind: 'local' },
  ui: {
    brand: { name: 'ONA Club' },
    navigation: {
      'Събития и снимки': ['events', 'albums'],
      'Съдържание на сайта': ['home', 'about', 'testimonials', 'faq'],
      Партньори: ['partners', 'partnersPage'],
      Настройки: ['site', 'messages', 'pet'],
    },
  },
  collections: {
    events: collection({
      label: 'Събития',
      slugField: 'title',
      path: 'src/content/events/*',
      format: { data: 'yaml' },
      columns: ['title', 'date'],
      schema: {
        title: fields.slug({
          name: { label: 'Име на събитието', validation: { isRequired: true } },
          slug: { label: 'Адрес в сайта', description: 'Попълва се сам от името.', generate: slugify },
        }),
        confirmed: fields.checkbox({
          label: 'Потвърдено: покажи на сайта',
          description: 'Без отметка събитието е само в админ панела и не се вижда никъде в сайта.',
          defaultValue: false,
        }),
        date: fields.date({ label: 'Дата', validation: { isRequired: true } }),
        dateToBeConfirmed: fields.checkbox({
          label: 'Датата още не е потвърдена',
          description: 'Показва „Датата предстои“ вместо точния ден.',
        }),
        startTime: fields.text({ label: 'Начален час', description: 'напр. 20:00. Празно = „Часът предстои“.' }),
        secondStartTime: fields.text({
          label: 'Втори начален час (по желание)',
          description: 'Само ако има втора група, напр. 16:00. На сайта се показва „14:00 и 16:00“.',
        }),
        endTime: fields.text({ label: 'Краен час (по желание)' }),
        venue: fields.text({ label: 'Място', description: 'напр. Maze, Варна' }),
        mapUrl: fields.url({ label: 'Линк към Google Maps (по желание)' }),
        category: fields.select({ label: 'Тип', options: [...categories], defaultValue: 'parti' }),
        cover: fields.image({
          label: 'Корица',
          directory: 'public/images/events',
          publicPath: '/images/events/',
        }),
        shortDescription: fields.text({
          label: 'Кратко описание (1–2 изречения)',
          multiline: true,
          validation: { length: { max: 260 } },
        }),
        description: fields.text({ label: 'Подробно описание (по желание)', multiline: true }),
        program: fields.array(fields.text({ label: 'Точка от програмата' }), {
          label: 'Програма',
          itemLabel: (p) => p.value,
        }),
        dressCode: fields.text({ label: 'Дрескод (по желание)' }),
        importantInfo: fields.array(fields.text({ label: 'Ред' }), {
          label: '„Важно да знаеш“ (по желание)',
          itemLabel: (p) => p.value,
        }),
        free: fields.checkbox({
          label: 'Вход свободен',
          description: 'Бутонът става „Запиши се“ и води към линка по-долу (или към Контакти).',
        }),
        ticketUrl: fields.url({ label: 'Линк за билети / записване' }),
        ctaLabel: fields.text({
          label: 'Текст на бутона (по желание)',
          description: 'Например „Запиши се със съобщение“. Работи заедно с линка по-горе. Ако е празно, бутонът е „Купи билет“.',
        }),
        ticketsSoon: fields.checkbox({
          label: 'Билетите още не са пуснати',
          description: 'Бутонът става „Напомни ми“ и предлага абонамент за бюлетина.',
        }),
        featured: fields.checkbox({
          label: 'Акцент на началната страница',
          description: 'Ако няма отбелязано събитие, сайтът сам показва най-близкото.',
        }),
        pastAlbum: fields.relationship({
          label: 'Снимки от миналата година (по желание)',
          description: 'Избери албум. Ако е празно, секцията не се показва.',
          collection: 'albums',
        }),
        pastAlbumTitle: fields.text({ label: 'Заглавие на тази секция', defaultValue: 'Миналата година' }),
        recommended: fields.array(fields.relationship({ label: 'Събитие', collection: 'events' }), {
          label: '„Може да ти хареса още“ (по желание)',
          description: 'Ако е празно, сайтът сам избира следващите събития.',
          itemLabel: (p) => p.value ?? 'Избери събитие',
        }),
      },
    }),

    albums: collection({
      label: 'Галерия (албуми)',
      slugField: 'title',
      path: 'src/content/albums/*',
      format: { data: 'yaml' },
      columns: ['title', 'date'],
      schema: {
        title: fields.slug({ name: { label: 'Име на албума', validation: { isRequired: true } }, slug: { generate: slugify } }),
        date: fields.date({ label: 'Дата на събитието', validation: { isRequired: true } }),
        venue: fields.text({ label: 'Място (по желание)' }),
        photographer: fields.text({ label: 'Фотограф (по желание)', description: 'Празно = не се показва.' }),
        cover: fields.image({ label: 'Корица', directory: 'public/images/albums', publicPath: '/images/albums/' }),
        photos: fields.array(
          fields.object({
            image: fields.image({ label: 'Снимка', directory: 'public/images/albums', publicPath: '/images/albums/' }),
            alt: fields.text({ label: 'Кратко описание (за незрящи)', defaultValue: 'Момент от събитието' }),
          }),
          { label: 'Снимки', description: 'Албум без снимки не се показва никъде в сайта. Появява се сам, щом качиш поне една снимка.', itemLabel: (p) => p.fields.alt.value || 'Снимка' }
        ),
        allPhotosUrl: fields.url({ label: 'Линк към всички снимки (Google Drive, по желание)', description: 'Сложи линка към папката на това събитие. Папката трябва да е отворена за всеки с линка (само за разглеждане). Празно = бутонът е неактивен с текст „Линкът идва скоро“.' }),
        showOnHome: fields.checkbox({ label: 'Използвай снимки от този албум на началната страница', defaultValue: true }),
      },
    }),

    testimonials: collection({
      label: 'Отзиви',
      slugField: 'label',
      path: 'src/content/testimonials/*',
      format: { data: 'yaml' },
      schema: {
        label: fields.slug({ name: { label: 'Вътрешно име (не се показва)' }, slug: { generate: slugify } }),
        text: fields.text({ label: 'Отзив', multiline: true, validation: { isRequired: true } }),
        order: fields.integer({ label: 'Подредба (по-малкото е по-напред)', defaultValue: 10 }),
      },
    }),

    partners: collection({
      label: 'Партньори (лога)',
      slugField: 'name',
      path: 'src/content/partners/*',
      format: { data: 'yaml' },
      schema: {
        name: fields.slug({ name: { label: 'Име', validation: { isRequired: true } }, slug: { generate: slugify } }),
        logo: fields.image({ label: 'Лого (PNG/SVG, прозрачен фон)', directory: 'public/images/partners', publicPath: '/images/partners/' }),
        url: fields.url({ label: 'Сайт (по желание)' }),
        order: fields.integer({ label: 'Подредба', defaultValue: 10 }),
      },
    }),
  },

  singletons: {
    site: singleton({
      label: 'Общи настройки',
      path: 'src/content/settings/site',
      format: { data: 'yaml' },
      schema: {
        email: fields.text({ label: 'Имейл за контакт', defaultValue: 'hello@onaclub.bg' }),
        phone: fields.text({ label: 'Телефон' }),
        instagram: fields.text({ label: 'Instagram (без @)', defaultValue: 'onaclub.bg' }),
        tiktok: fields.text({ label: 'TikTok (без @)', defaultValue: 'onaclub.bg' }),
        announcement: fields.object(
          {
            active: fields.checkbox({ label: 'Покажи специално съобщение вместо автоматичното' }),
            text: fields.text({ label: 'Текст' }),
            link: fields.text({ label: 'Линк (по желание)' }),
          },
          {
            label: 'Лента най-горе',
            description: 'По подразбиране показва следващото събитие автоматично. Тук може да я замениш с друго съобщение.',
          }
        ),
        footerTitle: fields.text({ label: 'Заглавие във футъра', defaultValue: 'Не изпускай следващото събитие' }),
        footerText: fields.text({ label: 'Текст под него', defaultValue: 'Нови дати и ранни билети, 1–2 пъти месечно.' }),
        footerTagline: fields.text({ label: 'Текст под логото във футъра', defaultValue: 'Събития за момичета във Варна.' }),
        eventsIntro: fields.text({ label: 'Страница „Събития“ – текст под заглавието', multiline: true }),
        galleryIntro: fields.text({
          label: 'Страница „Галерия“ – текст под заглавието',
          description: 'След него сайтът добавя линк към Instagram профила.',
          multiline: true,
        }),
        popup: fields.object(
          {
            eyebrow: fields.text({ label: 'Малък надпис горе', defaultValue: 'Бюлетинът на ONA Club' }),
            titleStart: fields.text({ label: 'Заглавие – начало' }),
            titleAccent: fields.text({ label: 'Заглавие – дума в курсив' }),
            titleEnd: fields.text({ label: 'Заглавие – край' }),
            text: fields.text({ label: 'Текст', multiline: true }),
            bullets: fields.array(fields.text({ label: 'Ред' }), { label: 'Предимства', itemLabel: (p) => p.value }),
          },
          {
            label: 'Прозорец при „Купи билет“',
            description: 'Предлага бюлетина, преди да прати човека към билетите. Не обещавай „винаги по-евтино“.',
          }
        ),
      },
    }),

    home: singleton({
      label: 'Начална страница',
      path: 'src/content/settings/home',
      format: { data: 'yaml' },
      schema: {
        heroTitle: fields.text({ label: 'Заглавие', defaultValue: 'Моменти, които помниш.' }),
        heroAccent: fields.text({ label: 'Заглавие – втора част (в курсив)', defaultValue: 'Приятелки, които остават.' }),
        heroText: fields.text({ label: 'Текст под заглавието', multiline: true }),
        heroPhotos: fields.array(fields.image({ label: 'Снимка', directory: 'public/images/home', publicPath: '/images/home/' }), {
          label: 'Снимки до заглавието (4)',
        }),
        marquee: fields.array(fields.text({ label: 'Дума' }), { label: 'Лентата с теми', itemLabel: (p) => p.value }),
        experiences: fields.array(
          fields.object({
            title: fields.text({ label: 'Заглавие' }),
            text: fields.text({ label: 'Текст', multiline: true }),
            image: fields.image({ label: 'Снимка', directory: 'public/images/home', publicPath: '/images/home/' }),
          }),
          { label: '„Не просто парти“ – карти', itemLabel: (p) => p.fields.title.value }
        ),
        founderTitle: fields.text({ label: 'Калина – заглавие', defaultValue: 'Здравей, аз съм' }),
        founderName: fields.text({ label: 'Калина – име (в курсив)', defaultValue: 'Калина' }),
        founderQuote: fields.text({ label: 'Калина – цитат', multiline: true }),
        founderPhoto: fields.image({ label: 'Калина – снимка', directory: 'public/images/home', publicPath: '/images/home/' }),
        founderLabel: fields.text({ label: 'Калина – малък надпис над заглавието', defaultValue: 'Създателката на ONA Club' }),
        founderSignature: fields.text({ label: 'Калина – подпис', defaultValue: 'Калина Георгиева' }),
        upcomingTitle: fields.text({ label: 'Заглавие „Какво следва“', defaultValue: 'Какво следва' }),
        experiencesTitle: fields.text({ label: 'Заглавие на картите', defaultValue: 'Не просто парти.' }),
        experiencesAccent: fields.text({ label: 'Заглавие на картите – дума в курсив', defaultValue: 'Преживяване.' }),
        galleryTitle: fields.text({ label: 'Заглавие на мозайката', defaultValue: 'Така изглежда ONA Club' }),
        testimonialsTitle: fields.text({ label: 'Заглавие на отзивите', defaultValue: 'Какво казват момичетата' }),
        partnersLabel: fields.text({ label: 'Надпис над логата на партньорите', defaultValue: 'С нас бяха' }),
        stats: fields.array(
          fields.object({ value: fields.text({ label: 'Число' }), label: fields.text({ label: 'Текст' }) }),
          { label: 'Розовата лента с числа', itemLabel: (p) => `${p.fields.value.value} ${p.fields.label.value}` }
        ),
      },
    }),

    about: singleton({
      label: 'За нас',
      path: 'src/content/settings/about',
      format: { data: 'yaml' },
      schema: {
        title: fields.text({ label: 'Заглавие', defaultValue: 'Всяка приятелка някога е била' }),
        titleAccent: fields.text({ label: 'Заглавие – дума в курсив', defaultValue: 'непозната' }),
        intro: fields.text({ label: 'Въведение', multiline: true }),
        founderName: fields.text({ label: 'Име на създателката', defaultValue: 'Калина Георгиева' }),
        founderQuote: fields.text({ label: 'Цитат', multiline: true }),
        founderBio: fields.text({ label: 'За Калина', multiline: true }),
        founderPhoto: fields.image({ label: 'Портрет', directory: 'public/images/about', publicPath: '/images/about/' }),
        founderPhotos: fields.array(fields.image({ label: 'Снимка', directory: 'public/images/about', publicPath: '/images/about/' }), {
          label: 'Още 2 снимки на Калина',
        }),
        rules: fields.array(
          fields.object({ title: fields.text({ label: 'Заглавие' }), text: fields.text({ label: 'Текст', multiline: true }) }),
          { label: 'Нашите правила', itemLabel: (p) => p.fields.title.value }
        ),
        founderLabel: fields.text({ label: 'Малък надпис над името', defaultValue: 'Създателката' }),
        contactButton: fields.text({ label: 'Бутон за писане', defaultValue: 'Пиши на Калина' }),
        rulesTitle: fields.text({ label: 'Заглавие на правилата', defaultValue: 'Нашите правила' }),
        ctaTitle: fields.text({ label: 'Заглавие най-долу', defaultValue: 'Ела на първото си събитие' }),
      },
    }),

    faq: singleton({
      label: 'Контакти и ЧЗВ',
      path: 'src/content/settings/faq',
      format: { data: 'yaml' },
      schema: {
        intro: fields.text({ label: 'Текст горе', multiline: true }),
        items: fields.array(
          fields.object({ q: fields.text({ label: 'Въпрос' }), a: fields.text({ label: 'Отговор', multiline: true }) }),
          { label: 'Въпроси', itemLabel: (p) => p.fields.q.value }
        ),
      },
    }),

    messages: singleton({
      label: 'Страници след формите',
      path: 'src/content/settings/messages',
      format: { data: 'yaml' },
      schema: {
        signupTitle: fields.text({ label: 'След записване за бюлетина – заглавие', defaultValue: 'Почти готово!' }),
        signupText: fields.text({ label: 'След записване за бюлетина – текст', multiline: true }),
        confirmedTitle: fields.text({ label: 'След потвърждение – заглавие', defaultValue: 'Вътре си!' }),
        confirmedText: fields.text({ label: 'След потвърждение – текст', multiline: true }),
        unsubscribedTitle: fields.text({ label: 'След отписване – заглавие', defaultValue: 'Отписахме те' }),
        unsubscribedText: fields.text({ label: 'След отписване – текст', multiline: true }),
        sentTitle: fields.text({ label: 'След формата за контакт – заглавие', defaultValue: 'Получихме съобщението ти!' }),
        sentText: fields.text({ label: 'След формата за контакт – текст', multiline: true }),
        notFoundTitle: fields.text({ label: 'Страница „няма такава“ (404) – заглавие' }),
        notFoundText: fields.text({ label: 'Страница „няма такава“ (404) – текст' }),
      },
    }),

    pet: singleton({
      label: 'Неста (кученцето на началната страница)',
      path: 'src/content/settings/pet',
      format: { data: 'yaml' },
      schema: {
        active: fields.checkbox({
          label: 'Покажи Неста на началната страница',
          description: 'Махни отметката, за да я скриеш.',
          defaultValue: true,
        }),
        name: fields.text({ label: 'Име', defaultValue: 'Неста' }),
        greeting: fields.text({
          label: 'Поздрав, когато някой влезе в сайта през началната страница',
          description: 'Може да ползваш {име}.',
          defaultValue: 'Здрасти! Аз съм {име}. Погали ме!',
        }),
        welcomeBack: fields.text({
          label: 'Когато я повикат обратно, след като са я скрили',
          defaultValue: 'О, хей ти! Липсваше ми.',
        }),
        phrases: fields.array(fields.text({ label: 'Фраза' }), {
          label: 'Казва от време на време',
          description: 'Може да ползваш {име}.',
          itemLabel: (p) => p.value,
        }),
        petPhrases: fields.array(fields.text({ label: 'Фраза' }), {
          label: 'Когато я погалят',
          itemLabel: (p) => p.value,
        }),
        snackPhrases: fields.array(fields.text({ label: 'Фраза' }), {
          label: 'След кокалче',
          itemLabel: (p) => p.value,
        }),
        eventPhrase: fields.text({
          label: 'Напомняне за следващото събитие (след 2 и повече дни)',
          description: '{дни} = броят дни, {събитие} = името на събитието. Събитието се взима само от „Събития“, а балончето води към него.',
          defaultValue: 'Остават {дни} дни до „{събитие}“! Ще дойдеш ли?',
        }),
        eventTomorrow: fields.text({ label: 'Напомняне, когато събитието е утре', defaultValue: 'Утре е „{събитие}“! Ще дойдеш ли?' }),
        eventToday: fields.text({ label: 'Напомняне, когато събитието е днес', defaultValue: 'Днес е „{събитие}“! Ще дойдеш ли?' }),
      },
    }),

    partnersPage: singleton({
      label: 'Страница за партньори',
      path: 'src/content/settings/partners-page',
      format: { data: 'yaml' },
      schema: {
        title: fields.text({ label: 'Заглавие', defaultValue: 'Стани партньор на ONA Club' }),
        intro: fields.text({ label: 'Въведение', multiline: true }),
        audience: fields.array(
          fields.object({ value: fields.text({ label: 'Число' }), label: fields.text({ label: 'Текст' }) }),
          { label: 'Аудитория', itemLabel: (p) => `${p.fields.value.value} ${p.fields.label.value}` }
        ),
        audienceText: fields.text({ label: 'Текст за аудиторията', multiline: true }),
        ways: fields.array(
          fields.object({
            title: fields.text({ label: 'Заглавие' }),
            items: fields.array(fields.text({ label: 'Ред' }), { label: 'Редове', itemLabel: (p) => p.value }),
          }),
          { label: 'Как може брандът да участва', itemLabel: (p) => p.fields.title.value }
        ),
        showPrices: fields.checkbox({ label: 'Показвай цените на пакетите', defaultValue: true }),
        packages: fields.array(
          fields.object({
            name: fields.text({ label: 'Име' }),
            price: fields.text({ label: 'Цена' }),
            text: fields.text({ label: 'Какво включва', multiline: true }),
          }),
          { label: 'Пакети', itemLabel: (p) => p.fields.name.value }
        ),
        mediaKit: fields.file({ label: 'Media kit (PDF)', directory: 'public/files', publicPath: '/files/' }),
        replyDays: fields.integer({ label: 'Отговаряме до … работни дни', defaultValue: 3 }),
      },
    }),
  },
});
