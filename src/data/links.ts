const holland = 'https://www.newhollandsp.ru/'
const port = 'https://sevcableport.ru/'
const bridges = 'https://mostotrest-spb.ru/bridges/'
const museum = 'https://cathedral.ru/ru/'
const city = 'https://visit-petersburg.ru/'
export const sites = {
  isaac: museum + 'isaac/building',
  moika: bridges + 'krasnyj',
  palace: city + 'leisure/places/tp-196893-dvortsovaya-ploshchad/',
  guests: 'https://www.gostirest.com/',
  nevsky: city + 'route/tp-12-vdol-nevskogo-prospekta-k-admiralteystvu/',
  sever: 'https://sever-metropol.ru/shop/40/g-sankt-peterburg-nevskiy-pr-t-44/',
  dreamers: 'https://thedreamerscafe.ru/kontakty/',
  hat: 'https://hatgroup.ru/2012/05/the-hat-bar/',
  teplo: 'https://teplo.family/',
  kolomna: bridges + 'pikalov',
  kiss: bridges + 'poceluev',
  holland,
  world: 'https://zifergauz.ru/',
  bek: 'https://bekitzer.ru/bekicer-na-novoj-gollandii/',
  market: holland + 'events/new-year/new-year-market-2026-2027/',
  rink: holland + 'rink/',
  cocoa: holland + 'residents/#creamo-vafli',
  kuznia: 'https://kuznyahouse.ru/',
  port,
  pier: 'https://zima.sevcableport.ru/',
  pio: 'https://pioalporto.ru/',
  lumo: port + 'resident/lyumo/',
  erarta: 'https://www.erarta.com/ru/',
  rene: 'https://www.renecafe.ru/',
  organ: 'https://bazilika-catherine.ru/',
  canal: museum + 'spas/building',
  games: 'https://15kop.ru/',
  pyshki: 'https://pyshki1958.ru/',
  books: 'https://dk-spb.ru/shops/',
  idiot: 'https://idiot-spb.ru/',
  bridge: bridges + 'dvorczovyj',
  waffle: holland + 'residents/#trdelnik',
} as const

export type PlaceId = keyof typeof sites
type Action = { label: string; url: string }
export const actions: Partial<Record<PlaceId, Action>> = {
  guests: { label: 'Позвонить в «Гости»', url: 'tel:+79219116995' },
  dreamers: { label: 'Забронировать стол', url: 'https://thedreamerscafe.ru/zabronirovat-stol/' },
  teplo: { label: 'Забронировать стол', url: sites.teplo + '#booking' },
  holland: { label: 'Как зайти на остров', url: holland + 'visitors/#how-to-get' },
  world: { label: 'Выбрать сеанс', url: 'https://zifergauz.timepad.ru/event/4278494/' },
  rink: { label: 'Сеансы и билеты', url: holland + 'rink/tickets/' },
  kuznia: { label: 'Забронировать стол', url: sites.kuznia + '#openReMarkedWidget' },
  port: { label: 'Рынок выходного дня', url: port + 'afisha/rynok-vyhodnogo-dnya/' },
  pier: {
    label: 'Сеансы и билеты',
    url: 'https://www.afisha.ru/w/creations/0/a5e24cab-7638-443f-b601-d87d194147cc/https',
  },
  pio: { label: 'Забронировать стол', url: sites.pio + '#openReMarkedWidget' },
  lumo: { label: 'Написать в студию', url: 'https://vk.ru/liumo_spb' },
  erarta: { label: 'Выбрать билеты', url: sites.erarta + 'visit/tickets/tickets/' },
  rene: { label: 'Бронь в Telegram', url: 'https://t.me/rene_cafe' },
  organ: {
    label: 'Билеты на 28 декабря',
    url: 'https://redkassa.ru/events/bilety_na_concert_shedevri_mirovogo_organa_pri_svechah_prihod_spb/28-12-2026/21-00',
  },
  games: { label: 'Выбрать билеты', url: sites.games + 'tickets#buy-spb' },
  idiot: { label: 'Забронировать стол', url: sites.idiot + '#popup:stepform' },
}
export const info = {
  organSunday: 'https://redkassa.ru/events/bilety_na_organniy_concert_pri_svechah_prihod/27-12-2026/21-00',
  workshop: port + 'afisha/novogodnie-master-klassy/',
  tree: 'https://tvspb.ru/news/2026/12/18/na-dvorczovoj-ploshhadi-zazhgli-glavnuyu-yolku-peterburga',
  access: holland + 'visitors/#how-to-get',
  hours: holland + 'events/new-year/new-year-schedule-2026-2027/',
  residents: holland + 'residents/',
  erarta: 'https://www.erarta.com/ru/calendar/exhibitions/detail/22092501/',
  harbour: port + 'resident/pioalporto/',
  menu: 'https://www.renecafe.ru/menu',
}
