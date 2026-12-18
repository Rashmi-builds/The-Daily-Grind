import { useState } from 'react';
import {
  Coffee,
  Menu as MenuIcon,
  X,
  MapPin,
  Phone,
  Mail,
  Clock,
} from 'lucide-react';
import {
  siteConfig,
  navLinks,
  hero,
  features,
  menu,
  about,
  testimonials,
  contact,
} from '@/data/content';
import ContactReservationForms from '@/components/ContactReservationForms';
import AdminPortal from '@/components/AdminPortal';

function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-stone-950/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <a href="#home" className="flex items-center gap-2 text-amber-50">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500 text-stone-950">
            <Coffee className="h-5 w-5" />
          </span>
          <span className="font-serif text-lg font-semibold tracking-wide">
            {siteConfig.name}
          </span>
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-amber-100/80 transition-colors hover:text-amber-400"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#visit"
            className="rounded-full bg-amber-500 px-5 py-2 text-sm font-semibold text-stone-950 transition-all hover:bg-amber-400 hover:shadow-lg hover:shadow-amber-500/20"
          >
            Book a Table
          </a>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="rounded-md p-2 text-amber-50 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-stone-800 bg-stone-950 px-5 pb-6 pt-2 md:hidden">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block py-3 text-amber-100/90 transition-colors hover:text-amber-400"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#visit"
            onClick={() => setOpen(false)}
            className="mt-2 block rounded-full bg-amber-500 px-5 py-3 text-center text-sm font-semibold text-stone-950"
          >
            Book a Table
          </a>
        </div>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section id="home" className="relative flex min-h-screen items-center">
      <img
        src={hero.image}
        alt="Inside the café"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-950/70 to-stone-950/30" />

      <div className="relative mx-auto max-w-6xl px-5 pt-24">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-amber-400">
          {siteConfig.tagline}
        </p>
        <h1 className="max-w-2xl font-serif text-5xl font-bold leading-tight text-amber-50 sm:text-6xl lg:text-7xl">
          Your daily cup of calm
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-amber-100/85">
          {siteConfig.description}
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <a
            href="#menu"
            className="rounded-full bg-amber-500 px-8 py-3.5 font-semibold text-stone-950 transition-all hover:bg-amber-400 hover:shadow-xl hover:shadow-amber-500/25"
          >
            See the Menu
          </a>
          <a
            href="#about"
            className="rounded-full border border-amber-100/30 px-8 py-3.5 font-semibold text-amber-50 transition-all hover:border-amber-400 hover:text-amber-400"
          >
            Our Story
          </a>
        </div>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section className="bg-stone-50 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mb-14 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-600">
            Why you'll love it here
          </p>
          <h2 className="mt-3 font-serif text-4xl font-bold text-stone-900">
            More than just coffee
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-2xl border border-stone-200 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-xl hover:shadow-amber-900/5"
            >
              <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700 transition-colors group-hover:bg-amber-500 group-hover:text-white">
                <feature.icon className="h-6 w-6" />
              </span>
              <h3 className="mb-2 font-semibold text-stone-900">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-stone-600">{feature.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Menu() {
  return (
    <section id="menu" className="scroll-mt-20 bg-stone-950 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mb-14 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-500">
            Fresh & simple
          </p>
          <h2 className="mt-3 font-serif text-4xl font-bold text-amber-50">Our Menu</h2>
        </div>

        <div className="grid items-start gap-12 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl">
            <img
              src={menu.image}
              alt="Barista pouring latte art"
              className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
            />
          </div>

          <div className="space-y-12">
            {menu.categories.map((category) => (
              <div key={category.name}>
                <h3 className="mb-6 flex items-center gap-4 font-serif text-2xl font-semibold text-amber-400">
                  {category.name}
                  <span className="h-px flex-1 bg-stone-800" />
                </h3>
                <ul className="space-y-5">
                  {category.items.map((item) => (
                    <li key={item.name} className="group">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="font-medium text-amber-50 transition-colors group-hover:text-amber-400">
                          {item.name}
                        </span>
                        <span className="font-serif font-semibold text-amber-400">
                          {item.price}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-stone-400">{item.note}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="scroll-mt-20 bg-white py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 lg:grid-cols-2">
        <div className="relative">
          <img
            src={about.image}
            alt="Breakfast spread at the café"
            className="rounded-3xl object-cover shadow-2xl shadow-stone-900/10"
          />
          <div className="absolute -bottom-6 -right-4 hidden rounded-2xl bg-amber-500 px-8 py-6 shadow-xl sm:block">
            <p className="font-serif text-3xl font-bold text-stone-950">Since</p>
            <p className="font-serif text-4xl font-bold text-stone-950">2018</p>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-600">
            Our story
          </p>
          <h2 className="mt-3 font-serif text-4xl font-bold text-stone-900">
            {about.heading}
          </h2>
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="mt-5 leading-relaxed text-stone-600">
              {paragraph}
            </p>
          ))}

          <div className="mt-10 grid grid-cols-3 gap-6 border-t border-stone-200 pt-8">
            {about.stats.map((stat) => (
              <div key={stat.label}>
                <stat.icon className="mb-2 h-5 w-5 text-amber-600" />
                <p className="font-serif text-xl font-bold text-stone-900">{stat.value}</p>
                <p className="text-xs leading-snug text-stone-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className="bg-stone-100 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mb-14 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-600">
            Kind words
          </p>
          <h2 className="mt-3 font-serif text-4xl font-bold text-stone-900">
            What our regulars say
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure
              key={t.name}
              className="flex flex-col rounded-2xl bg-white p-8 shadow-sm transition-shadow duration-300 hover:shadow-lg"
            >
              <blockquote className="flex-1 leading-relaxed text-stone-700">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-6 border-t border-stone-100 pt-4">
                <p className="font-semibold text-stone-900">{t.name}</p>
                <p className="text-sm text-stone-500">{t.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function VisitUs() {
  return (
    <section id="visit" className="scroll-mt-20 bg-stone-50 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mb-14 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-600">
            Visit us
          </p>
          <h2 className="mt-3 font-serif text-4xl font-bold text-stone-900">
            Come say hello
          </h2>
        </div>

        <div className="grid gap-10 rounded-3xl bg-stone-950 p-8 sm:p-12 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                <MapPin className="h-5 w-5" />
              </span>
              <div>
                <p className="font-medium text-amber-50">Address</p>
                <p className="text-stone-400">{siteConfig.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                <Clock className="h-5 w-5" />
              </span>
              <div>
                <p className="font-medium text-amber-50">Opening hours</p>
                <p className="text-stone-400">{siteConfig.hours}</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                <Phone className="h-5 w-5" />
              </span>
              <div>
                <p className="font-medium text-amber-50">Phone</p>
                <p className="text-stone-400">{siteConfig.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                <Mail className="h-5 w-5" />
              </span>
              <div>
                <p className="font-medium text-amber-50">Email</p>
                <p className="text-stone-400">{siteConfig.email}</p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              {contact.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-700 text-stone-300 transition-all hover:border-amber-500 hover:text-amber-400"
                >
                  <social.icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-stone-900/60 p-7">
            <ContactReservationForms />
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-stone-950 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-sm text-stone-500 sm:flex-row">
        <p className="flex items-center gap-2">
          <Coffee className="h-4 w-4 text-amber-500" />
          {new Date().getFullYear()} {siteConfig.name}
        </p>
        <div className="flex items-center gap-4">
          {contact.socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              aria-label={social.label}
              className="text-stone-500 transition-colors hover:text-amber-400"
            >
              <social.icon className="h-4 w-4" />
            </a>
          ))}
        </div>
        <p>{siteConfig.name} · {siteConfig.address}</p>
        <a href="/admin" className="transition-colors hover:text-amber-400">Admin login</a>
      </div>
    </footer>
  );
}

export default function App() {
  if (window.location.pathname === '/admin') {
    return <AdminPortal />;
  }

  return (
    <div className="font-sans antialiased">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Menu />
        <About />
        <Testimonials />
        <VisitUs />
      </main>
      <Footer />
    </div>
  );
}
