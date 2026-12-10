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
      Настройки: ['site'],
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
          slug: { label: 'Адрес в сайта', description: 'Попълва се сам от името.' },
        }),
        date: fields.date({ label: 'Дата', validation: { isRequired: true } }),
        dateToBeConfirmed: fields.checkbox({
          label: 'Датата още не е потвърдена',
          description: 'Показва „Датата предстои“ вместо точния ден.',
        }),
        startTime: fields.text({ label: 'Начален час', description: 'напр. 20:00. Празно = „Часът предстои“.' }),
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
        title: fields.slug({ name: { label: 'Име на албума', validation: { isRequired: true } } }),
        date: fields.date({ label: 'Дата на събитието', validation: { isRequired: true } }),
        venue: fields.text({ label: 'Място (по желание)' }),
        photographer: fields.text({ label: 'Фотограф (по желание)', description: 'Празно = не се показва.' }),
        cover: fields.image({ label: 'Корица', directory: 'public/images/albums', publicPath: '/images/albums/' }),
        photos: fields.array(
          fields.object({
            image: fields.image({ label: 'Снимка', directory: 'public/images/albums', publicPath: '/images/albums/' }),
            alt: fields.text({ label: 'Кратко описание (за незрящи)', defaultValue: 'Момент от събитието' }),
          }),
          { label: 'Снимки', itemLabel: (p) => p.fields.alt.value || 'Снимка' }
        ),
        showOnHome: fields.checkbox({ label: 'Използвай снимки от този албум на началната страница', defaultValue: true }),
      },
    }),

    testimonials: collection({
      label: 'Отзиви',
      slugField: 'label',
      path: 'src/content/testimonials/*',
      format: { data: 'yaml' },
      schema: {
        label: fields.slug({ name: { label: 'Вътрешно име (не се показва)' } }),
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
        name: fields.slug({ name: { label: 'Име', validation: { isRequired: true } } }),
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
        tiktok: fields.text({ label: 'TikTok (без @)', defaultValue: 'ona.club' }),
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
