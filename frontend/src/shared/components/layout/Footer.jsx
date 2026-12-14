import { Mail, Phone, MapPin, MessageCircle, Globe, Share2, Link2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/modules/auth/context/AuthContext';
import Logo from '@/shared/components/ui/Logo';

const services = [
  { label: 'Mercado', to: '/empresas' },
  { label: 'Mi Local', to: '/mi-local' },
];

const categories = [
  { label: 'Café', to: '/empresas?sector=Café' },
  { label: 'Cacao', to: '/empresas?sector=Cacao' },
  { label: 'Frutas', to: '/empresas?sector=Frutas' },
  { label: 'Insumos', to: '/empresas?sector=Insumos' },
];

const infoLinks = [
  { label: 'Acerca de CropFind', to: '/noticias' },
  { label: 'Centro de ayuda', to: '/noticias' },
  { label: 'Contacto', to: 'mailto:hola@cropfind.co' },
];

const socialLinks = [
  { label: 'Sitio web', href: 'https://cropfind.co', icon: Globe },
  { label: 'Instagram', href: 'https://instagram.com', icon: Share2 },
  { label: 'LinkedIn', href: 'https://linkedin.com', icon: Link2 },
  { label: 'WhatsApp', href: 'https://wa.me/573001234567', icon: MessageCircle },
];

export default function Footer() {
  const { user, openAuth } = useAuth();

  return (
    <footer className='relative bg-gradient-to-b from-green-950 via-emerald-950 to-earth-950 text-stone-300 border-t border-white/10'>
      <div aria-hidden='true' className='pointer-events-none absolute inset-0 overflow-hidden'>
        <div className='absolute inset-0 bg-[radial-gradient(ellipse_at_12%_8%,rgba(255,195,0,0.14),transparent_45%)]' />
        <div className='absolute inset-0 bg-[radial-gradient(ellipse_at_88%_18%,rgba(165,104,58,0.24),transparent_42%)]' />
        <div className='absolute inset-0 bg-[radial-gradient(ellipse_at_60%_92%,rgba(68,122,76,0.22),transparent_48%)]' />
      </div>
      <div className='relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='grid grid-cols-1 gap-8 py-10 sm:grid-cols-2 lg:grid-cols-5'>
          <div className='lg:col-span-2'>
            <Link to='/' className='flex items-center gap-2.5 group'>
              <Logo className='h-8 w-8 rounded-lg shadow-md group-hover:scale-105 transition-transform' />
              <div className='flex flex-col leading-none'>
                <span className='text-stone-50 font-bold text-lg' style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Crop<span className='text-green-300'>Find</span>
                </span>
                <span className='text-stone-500 text-[9px] font-medium tracking-widest uppercase mt-1'>
                  Centro Comercial Digital Agroindustrial
                </span>
              </div>
            </Link>
            {user ? (
              <p className='mt-4 max-w-xs text-sm text-stone-400 leading-relaxed'>
                CropFind es el centro comercial digital agroindustrial de Colombia: conecta productores, comercializadores y compradores para descubrir productos, publicar oportunidades y cerrar negocios en un solo lugar.
              </p>
            ) : (
              <p className='mt-4 max-w-xs text-sm text-stone-400 leading-relaxed'>
                ¿Tu empresa aún no está en CropFind? Abre tu local digital, presenta tus productos y conecta con cientos de empresas del sector agroindustrial colombiano.
              </p>
            )}
            {!user && (
              <div className='mt-6 flex flex-wrap items-center gap-3'>
                <button
                  onClick={() => openAuth('login')}
                  className='inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold text-stone-50 transition-colors hover:bg-green-500'
                >
                  Iniciar sesión
                </button>
                <button
                  onClick={() => openAuth('register')}
                  className='inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-stone-200 transition-colors hover:bg-white/[0.06]'
                >
                  Crear cuenta
                </button>
              </div>
            )}
          </div>

          <div>
            <h3 className='text-sm font-bold text-stone-50 mb-4'>Servicios</h3>
            <ul className='space-y-2'>
              {services.map(({ label, to }) => (
                <li key={to}>
                  <Link to={to} className='text-sm text-stone-400 hover:text-stone-100 transition-colors'>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className='text-sm font-bold text-stone-50 mb-4'>Categorías</h3>
            <ul className='space-y-2'>
              {categories.map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className='text-sm text-stone-400 hover:text-stone-100 transition-colors'>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className='text-sm font-bold text-stone-50 mb-4'>Más información</h3>
            <ul className='space-y-2'>
              {infoLinks.map(({ label, to }) => (
                <li key={label}>
                  <Link
                    to={to}
                    className='text-sm text-stone-400 hover:text-stone-100 transition-colors'
                    {...(to.startsWith('mailto:') ? { rel: 'noopener noreferrer' } : {})}
                  >
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                <span className='text-sm text-stone-500'>Manual de usuario (próximamente)</span>
              </li>
            </ul>
            <div className='mt-6 flex items-center gap-2'>
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target='_blank'
                  rel='noopener noreferrer'
                  aria-label={label}
                  className='p-2 rounded-lg text-stone-500 hover:text-stone-50 hover:bg-white/[0.06] hover:scale-105 active:scale-95 transition-all'
                >
                  <Icon className='w-4 h-4' />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className='border-t border-white/10 py-3 flex flex-col sm:flex-row items-center justify-between gap-2'>
          <div className='flex flex-wrap items-center gap-4 text-xs text-stone-500'>
            <a href='mailto:hola@cropfind.co' className='flex items-center gap-1.5 hover:text-stone-300 transition-colors'>
              <Mail className='w-3.5 h-3.5' />
              hola@cropfind.co
            </a>
            <a href='tel:+573001234567' className='flex items-center gap-1.5 hover:text-stone-300 transition-colors'>
              <Phone className='w-3.5 h-3.5' />
              +57 300 123 4567
            </a>
            <span className='flex items-center gap-1.5'>
              <MapPin className='w-3.5 h-3.5' />
              Bogotá D.C., Colombia
            </span>
          </div>
          <p className='text-stone-500 text-[11px]'>© 2026 CropFind. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
