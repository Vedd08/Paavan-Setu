/**
 * The eight-book English series, in the order printed on the covers.
 * Shared by seed.js (fresh databases) and update_catalogue.js (the live site).
 */
const ACCENT = {
  green: { bg: '#c8e8d2', border: '#96cead', col: '#0a4f22' },
  blue: { bg: '#c4d9ec', border: '#90b8d8', col: '#174a72' },
  amber: { bg: '#f5d9a0', border: '#e8b86d', col: '#b06e10' },
  rose: { bg: '#fde8f0', border: '#f5b8cc', col: '#c0395a' },
};

const SERIES = [
  {
    title: 'Ganesha: The Wisdom Spark',
    subtitle: 'Stories that make little hearts grow',
    description: 'Gentle stories with Ganesha, the friend every child would love to learn beside. Each one lights a small spark of wisdom, kindness and curiosity.',
    file: 'series-1-ganesha.jpg', accent: ACCENT.green,
  },
  {
    title: 'Krishna Leela: Stories of Kindness, Courage and Care',
    subtitle: 'Stories that teach kindness, courage and care',
    description: "Little Krishna's childhood adventures, retold for young readers. Playful stories that show what kindness, courage and care look like in everyday life.",
    file: 'series-2-krishna-leela.jpg', accent: ACCENT.blue,
  },
  {
    title: 'Hanuman Chalisa: Learning Through Values',
    subtitle: 'Learning life through faith, stories and values',
    description: "The Hanuman Chalisa brought close to children through stories and values, so they understand the meaning of what they chant and carry Hanuman's strength and devotion with them.",
    file: 'series-3-hanuman-chalisa.jpg', accent: ACCENT.amber,
  },
  {
    title: 'The Timeless Epic of Ramayan',
    subtitle: 'Where stories shape character',
    description: 'The journey of Ram, Sita, Lakshman and Hanuman, retold for young readers. A timeless story of duty, loyalty and courage that helps shape character.',
    file: 'series-4-ramayan.jpg', accent: ACCENT.blue,
  },
  {
    title: 'The Wheel of Yugas and Avatars',
    subtitle: 'Stories, wisdom and lessons across the ages of Dharma',
    description: 'Travel through the four Yugas and meet the avatars of Vishnu. Stories that show how Dharma is protected in every age, and what each avatar can teach us today.',
    file: 'series-5-yugas-avatars.jpg', accent: ACCENT.amber,
  },
  {
    title: "Krishna's Masterclass",
    subtitle: 'The Bhagavad Gita for curious young minds',
    description: "Sit beside Arjun as Krishna answers life's big questions. The wisdom of the Bhagavad Gita, explained for curious young minds.",
    file: 'series-6-krishnas-masterclass.jpg', accent: ACCENT.amber,
  },
  {
    title: 'Shiva Puran',
    subtitle: 'The glory of Mahadev',
    description: 'Discover the glory of Mahadev through stories from the Shiva Puran, full of devotion, inner strength and wonder.',
    file: 'series-7-shiva-puran.jpg', accent: ACCENT.rose,
  },
  {
    title: 'Hastinapur: The Hidden Epic',
    subtitle: 'A story of dharma, destiny and power',
    description: 'Step inside Hastinapur, where the Pandavas and Krishna face the choices that shaped the Mahabharat. A story of dharma, destiny and power.',
    file: 'series-8-hastinapur.jpg', accent: ACCENT.rose,
  },
];

// Every book: ₹200 struck through, sold at ₹100.
const LIST_PRICE = 200;
const SALE_PRICE = 100;

const SERIES_BOOKS = SERIES.map(({ file, ...book }, i) => ({
  ...book,
  coverImage: `/uploads/seed/${file}`,
  coverImageAlt: `${book.title} book cover`,
  price: LIST_PRICE,
  salePrice: SALE_PRICE,
  language: 'English',
  categoryName: 'English Books',
  stock: 50,
  isNewArrival: true,
  order: 11 + i,
}));

module.exports = { SERIES_BOOKS, LIST_PRICE, SALE_PRICE };
