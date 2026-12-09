import { fakerFR as faker } from '@faker-js/faker';

const locations = [
  {
    codePostal: '75001',
    commune: 'Paris',
    région: 'Île-de-France',
    département: 'Paris',
  },
  {
    codePostal: '69001',
    commune: 'Lyon',
    région: 'Auvergne-Rhône-Alpes',
    département: 'Rhône',
  },
  {
    codePostal: '33000',
    commune: 'Bordeaux',
    région: 'Nouvelle-Aquitaine',
    département: 'Gironde',
  },
  {
    codePostal: '31000',
    commune: 'Toulouse',
    région: 'Occitanie',
    département: 'Haute-Garonne',
  },
  {
    codePostal: '59000',
    commune: 'Lille',
    région: 'Hauts-de-France',
    département: 'Nord',
  },
];

export const fakeLocations = faker.helpers.multiple(() => faker.helpers.arrayElement(locations), {
  count: 10,
});

export const getFakeLocation = () => faker.helpers.arrayElement(fakeLocations);
