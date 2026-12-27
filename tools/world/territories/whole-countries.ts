import type { TerritoryId } from '#domain/board/territories.ts';

export const WHOLE_COUNTRIES: Readonly<Partial<Record<TerritoryId, readonly string[]>>> = {
  greenland: ['Greenland'],
  mexico: [
    'Mexico', 'Guatemala', 'Belize', 'Honduras', 'El Salvador', 'Nicaragua', 'Costa Rica', 'Panama', 'Cuba', 'Haiti',
    'Dominican Rep.', 'Jamaica', 'Puerto Rico',
  ],
  venezuela: ['Venezuela', 'Colombia', 'Guyana', 'Suriname'],
  peru: ['Peru', 'Ecuador', 'Bolivia', 'Chile'],
  brazil: ['Brazil'],
  argentina: ['Uruguay', 'Paraguay'],
  iceland: ['Iceland'],
  england: ['United Kingdom', 'Ireland', 'Isle of Man'],
  sweden: ['Sweden', 'Finland', 'Åland'],
  germany: ['Germany', 'Denmark', 'Netherlands', 'Belgium', 'Luxembourg', 'Switzerland', 'Liechtenstein', 'Austria'],
  france: ['Spain', 'Portugal', 'Italy', 'Andorra', 'Monaco', 'San Marino', 'Vatican'],
  poland: [
    'Poland', 'Czechia', 'Slovakia', 'Hungary', 'Slovenia', 'Croatia', 'Bosnia and Herz.', 'Serbia', 'Montenegro',
    'Kosovo', 'Macedonia', 'Albania', 'Greece', 'Bulgaria', 'Romania',
  ],
  moscow: ['Estonia', 'Latvia', 'Lithuania', 'Belarus', 'Ukraine', 'Moldova', 'Georgia', 'Armenia', 'Azerbaijan'],
  algeria: [
    'Algeria', 'Morocco', 'W. Sahara', 'Tunisia', 'Mauritania', 'Mali', 'Niger', 'Senegal', 'Gambia', 'Guinea-Bissau',
    'Guinea', 'Sierra Leone', 'Liberia', "Côte d'Ivoire", 'Burkina Faso', 'Ghana', 'Togo', 'Benin', 'Nigeria',
  ],
  egypt: ['Egypt', 'Libya'],
  sudan: [
    'Sudan', 'S. Sudan', 'Chad', 'Ethiopia', 'Eritrea', 'Djibouti', 'Somalia', 'Somaliland', 'Kenya', 'Uganda',
    'Rwanda', 'Burundi', 'Tanzania',
  ],
  congo: ['Congo', 'Dem. Rep. Congo', 'Cameroon', 'Central African Rep.', 'Eq. Guinea', 'Gabon'],
  southAfrica: [
    'South Africa', 'Angola', 'Zambia', 'Malawi', 'Mozambique', 'Zimbabwe', 'Botswana', 'Namibia', 'Lesotho',
    'eSwatini',
  ],
  madagascar: ['Madagascar'],
  middleEast: [
    'Cyprus', 'N. Cyprus', 'Syria', 'Lebanon', 'Israel', 'Palestine', 'Jordan', 'Iraq', 'Saudi Arabia', 'Yemen', 'Oman',
    'United Arab Emirates', 'Qatar', 'Bahrain', 'Kuwait', 'Iran',
  ],
  aral: ['Uzbekistan', 'Turkmenistan', 'Kyrgyzstan', 'Tajikistan', 'Afghanistan'],
  mongolia: ['Mongolia'],
  china: ['China', 'Taiwan', 'North Korea', 'South Korea', 'Hong Kong', 'Macao'],
  japan: ['Japan'],
  india: ['India', 'Pakistan', 'Nepal', 'Bhutan', 'Bangladesh', 'Sri Lanka', 'Siachen Glacier'],
  vietnam: ['Vietnam', 'Laos', 'Cambodia', 'Thailand', 'Myanmar', 'Singapore'],
  sumatra: ['Timor-Leste'],
  borneo: ['Brunei', 'Philippines'],
  newGuinea: ['Papua New Guinea'],
  australia: ['Australia', 'New Zealand'],
};
