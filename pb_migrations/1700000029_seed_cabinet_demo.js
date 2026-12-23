// Миграция: наполнение справочников для кабинетов
migrate((app) => {
  const ads = [
    { slot: 1, enabled: true, audience: 'both', tone: 'green',
      title: 'Клининг перед Новым годом — 20% для наших жильцов',
      body: 'Партнёр escontrol уберёт квартиру за 2 500 ₽. Запись через управляющего, оплата после уборки.',
      cta: 'Записаться', url: 'https://escontrol.ru/cleaning' },
    { slot: 2, enabled: true, audience: 'owner', tone: 'blue',
      title: 'Страхование квартиры на 1 млн ₽ — 4 900 ₽ в год',
      body: 'Покрывает залив, пожар и ущерб соседям. Оформляется за один визит, документы в кабинет.',
      cta: 'Оформить страховку', url: 'https://escontrol.ru/insurance' },
    { slot: 3, enabled: true, audience: 'tenant', tone: 'magenta',
      title: 'Мастер на час: 900 ₽ за выезд',
      body: 'Повесить полку, поменять смеситель, собрать шкаф. Заявка через кабинет, приходим в течение суток.',
      cta: 'Вызвать мастера', url: 'https://escontrol.ru/master' }
  ];
  ads.forEach(a => {
    const r = new Record(app.findCollectionByNameOrId('ads'));
    Object.keys(a).forEach(k => r.set(k, a[k]));
    app.save(r);
  });

  const rates = [
    { service: 'water_cold', rate_kop: 4550, unit: 'м³' },
    { service: 'water_hot', rate_kop: 22000, unit: 'м³' },
    { service: 'heat', rate_kop: 245000, unit: 'Гкал' },
    { service: 'electricity', rate_kop: 750, unit: 'кВт·ч' }
  ];
  const tc = app.findCollectionByNameOrId('utility_tariffs');
  rates.forEach(x => {
    const r = new Record(tc);
    r.set('service', x.service); r.set('rate_kop', x.rate_kop);
    r.set('valid_from', '2026-12-16');
    try { r.set('unit', x.unit); } catch (e) {}
    app.save(r);
  });
  console.log('✅ реклама и тарифы ЖКУ добавлены');
}, (app) => {
  try {
    app.db().newQuery("DELETE FROM ads").execute();
    app.db().newQuery("DELETE FROM utility_tariffs WHERE valid_from = '2026-12-16'").execute();
  } catch (e) {}
});
