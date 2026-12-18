import {
  Coffee,
  Croissant,
  Heart,
  Wifi,
  Leaf,
  Clock,
  MapPin,
  Instagram,
  Facebook,
} from 'lucide-react';

// Everything you see on this website can be changed from this one file.
// Edit the text between the "quotes" and save — the site updates instantly.

export const siteConfig = {
  name: 'The Daily Grind',
  tagline: 'Small-batch coffee, big warm smiles',
  description:
    'A cozy neighborhood café serving hand-roasted coffee, fresh pastries, and a place to slow down since 2018.',
  phone: '+91 98765 43210',
  email: 'hello@thedailygrind.example',
  address: '12 MG Road, Pune',
  hours: 'Mon–Sun · 7:30 AM – 9:00 PM',
};

export const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'Menu', href: '#menu' },
  { label: 'About', href: '#about' },
  { label: 'Visit Us', href: '#visit' },
];

export const hero = {
  image:
    'https://images.pexels.com/photos/35518412/pexels-photo-35518412.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
};

export const features = [
  {
    icon: Coffee,
    title: 'Hand-Roasted Coffee',
    text: 'Beans roasted in small batches every week, brewed by people who care about every cup.',
  },
  {
    icon: Croissant,
    title: 'Fresh Daily Bakes',
    text: 'Buttery croissants and pastries out of the oven every morning, gone by evening.',
  },
  {
    icon: Wifi,
    title: 'Laptop Friendly',
    text: 'Fast free WiFi, plenty of plugs, and tables where you can settle in for a while.',
  },
  {
    icon: Leaf,
    title: 'Local & Seasonal',
    text: 'Milk from local dairies, produce from the Saturday market, zero waste wherever we can.',
  },
];

export const menu = {
  image:
    'https://images.pexels.com/photos/4927237/pexels-photo-4927237.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  categories: [
    {
      name: 'Coffee',
      items: [
        { name: 'Espresso', price: '₹120', note: 'Double shot, our house blend' },
        { name: 'Cortado', price: '₹180', note: 'Equal parts espresso and steamed milk' },
        { name: 'Pour Over', price: '₹220', note: 'Single origin, rotated monthly' },
        { name: 'Café Mocha', price: '₹240', note: 'Dark chocolate, espresso, milk' },
      ],
    },
    {
      name: 'Bakes & Bites',
      items: [
        { name: 'Butter Croissant', price: '₹140', note: 'Baked fresh every morning' },
        { name: 'Banana Bread', price: '₹130', note: 'With walnuts and a honey drizzle' },
        { name: 'Cheese Toastie', price: '₹210', note: 'Sourdough, three cheeses' },
        { name: 'Berry Tart', price: '₹190', note: 'Seasonal berries, vanilla custard' },
      ],
    },
  ],
};

export const about = {
  image:
    'https://images.pexels.com/photos/8480694/pexels-photo-8480694.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  heading: 'Built on coffee and community',
  paragraphs: [
    'The Daily Grind started as a tiny cart outside the railway station. Six years later, we have four tables, a proper espresso machine, and the same promise: great coffee, made without fuss.',
    'Everything on the menu is made in-house or sourced from within thirty kilometres. When you order, you are supporting the roaster, the baker, and the farmer down the road.',
  ],
  stats: [
    { icon: Clock, value: '7:30 AM', label: 'Doors open daily' },
    { icon: Heart, value: '6 years', label: 'Serving the neighborhood' },
    { icon: MapPin, value: '30 km', label: 'Radius for our ingredients' },
  ],
};

export const testimonials = [
  {
    quote:
      'The cortado here ruined every other coffee for me. Friendly faces, warm light, and the croissants sell out fast for a reason.',
    name: 'Priya S.',
    role: 'Regular since 2020',
  },
  {
    quote:
      'I run my whole freelance week from the corner table. Good WiFi, good music, and nobody rushes you out.',
    name: 'Arjun M.',
    role: 'Remote worker',
  },
  {
    quote:
      'We stopped in for one coffee and stayed for two hours. It feels like someone invited you into their living room.',
    name: 'Elena R.',
    role: 'Visiting from Berlin',
  },
];

export const contact = {
  formNote: "We'll get back to you as soon as possible.",
  socials: [
    { icon: Instagram, label: 'Instagram', href: '#' },
    { icon: Facebook, label: 'Facebook', href: '#' },
  ],
};

export const footer = {
  credit: 'Made with Bolt',
};
