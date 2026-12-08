const registeredName = 'Спец Комплект Сервис';

export const company = {
  shortName: 'СКС',
  name: 'Спецкомплектсервис',
  legalName: `ООО «${registeredName}»`,
  fullLegalName: `Общество с ограниченной ответственностью «${registeredName}»`,
  description: 'Трубопроводная продукция',
  phone: '+7 (925) 560-02-11',
  email: 'info@sks-supply.ru',
  inn: '9719062926',
  ogrn: '1247700093981',
  legalAddress: '107023, г. Москва, Барабанный пер., д. 4, стр. 6, помещ. 5Н/2',
} as const;
