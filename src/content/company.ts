const registeredName = 'Спец Комплект Сервис';

export const company = {
  shortName: 'СКС',
  name: 'Спецкомплектсервис',
  legalName: `ООО «${registeredName}»`,
  fullLegalName: `Общество с ограниченной ответственностью «${registeredName}»`,
  description: 'Трубопроводная продукция',
  phone: '+7 (925) 560-02-11',
  email: 'info@sks-supply.ru',
  contactAddress:
    '108811, г. Москва, вн. тер. г. муниципальный округ Солнцево, ' +
    'ш. Киевское, км. 22-й, д. 4, стр. 1, эт. 6, блок А, 620А-54',
  workingHours: ['Пн–чт 09:00–18:00', 'Пт 09:00–17:00'],
  inn: '9719062926',
  ogrn: '1247700093981',
  legalAddress: '107023, г. Москва, Барабанный пер., д. 4, стр. 6, помещ. 5Н/2',
} as const;
