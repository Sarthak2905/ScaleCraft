import { Link } from 'react-router-dom'
import { FiMail, FiPhone, FiMapPin, FiMessageCircle } from 'react-icons/fi'
import { useServices } from '../hooks/useContent'
import { useSettings, whatsappLink, telLink } from '../hooks/useSettings'
import { SOCIALS } from '../lib/socials'

const Footer = () => {
  // Same cache as the Home/Services pages → usually no extra request
  const { data: services = [] } = useServices()
  const { settings } = useSettings()
  const { contact, social } = settings
  const socials = SOCIALS.filter((s) => social?.[s.key]) // only networks with a link

  return (
  <footer className="bg-slate-900 border-t border-slate-800 pt-16 pb-8">
    <div className="max-w-7xl mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
        {/* Brand */}
        <div>
          <Link to="/" className="text-2xl font-bold text-gradient">
            {settings.siteName}<span className="text-white">.</span>
          </Link>
          {settings.tagline && <p className="text-slate-400 mt-3 text-sm leading-relaxed">{settings.tagline}</p>}
          {socials.length > 0 && (
            <div className="flex gap-3 mt-5">
              {socials.map(({ key, label, icon: Icon }) => (
                <a key={key} href={social[key]} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:bg-indigo-600 transition-all">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Pages */}
        <div>
          <h4 className="font-semibold text-white mb-4">Pages</h4>
          <ul className="space-y-2">
            {[['/', 'Home'], ['/about', 'About'], ['/services', 'Services'], ['/projects', 'Projects'], ['/clients', 'Clients'], ['/contact', 'Contact']].map(([to, label]) => (
              <li key={to}><Link to={to} className="text-slate-400 hover:text-white text-sm transition-colors">{label}</Link></li>
            ))}
          </ul>
        </div>

        {/* Services */}
        <div>
          <h4 className="font-semibold text-white mb-4">Services</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            {services.slice(0, 6).map((svc) => (
              <li key={svc._id}><Link to="/services" className="hover:text-white transition-colors">{svc.title}</Link></li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-semibold text-white mb-4">Contact</h4>
          <ul className="space-y-3 text-sm text-slate-400">
            {contact.email && <li><a href={`mailto:${contact.email}`} className="flex items-center gap-2 hover:text-white break-all"><FiMail size={14} className="text-indigo-400 flex-shrink-0" /> {contact.email}</a></li>}
            {contact.phone && <li><a href={telLink(contact.phone)} className="flex items-center gap-2 hover:text-white"><FiPhone size={14} className="text-indigo-400 flex-shrink-0" /> {contact.phone}</a></li>}
            {contact.whatsapp && <li><a href={whatsappLink(contact.whatsapp)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white"><FiMessageCircle size={14} className="text-indigo-400 flex-shrink-0" /> WhatsApp us</a></li>}
            {contact.address && <li className="flex items-start gap-2 whitespace-pre-line"><FiMapPin size={14} className="text-indigo-400 mt-0.5 flex-shrink-0" /> {contact.address}</li>}
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-slate-500 text-sm">© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
        <p className="text-slate-500 text-sm">Built with ❤️ to help businesses scale</p>
      </div>
    </div>
  </footer>
  )
}

export default Footer
