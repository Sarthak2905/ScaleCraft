import { Link } from 'react-router-dom'
import { FiGithub, FiLinkedin, FiTwitter, FiMail, FiPhone, FiMapPin } from 'react-icons/fi'

const Footer = () => (
  <footer className="bg-slate-900 border-t border-slate-800 pt-16 pb-8">
    <div className="max-w-7xl mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
        {/* Brand */}
        <div>
          <Link to="/" className="text-2xl font-bold text-gradient">
            ScaleCraft<span className="text-white">.</span>
          </Link>
          <p className="text-slate-400 mt-3 text-sm leading-relaxed">
            We craft software that helps you scale. Partnering with small and growing businesses to build digital products that matter.
          </p>
          <div className="flex gap-4 mt-5">
            {[FiGithub, FiLinkedin, FiTwitter].map((Icon, i) => (
              <a key={i} href="#" className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:bg-indigo-600 transition-all">
                <Icon size={16} />
              </a>
            ))}
          </div>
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
            {['Web Development', 'Custom Software', 'E-commerce', 'AI Integrations', 'UI/UX Design', 'Maintenance'].map(s => (
              <li key={s}><Link to="/services" className="hover:text-white transition-colors">{s}</Link></li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-semibold text-white mb-4">Contact</h4>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-center gap-2"><FiMail size={14} className="text-indigo-400" /> hello@scalecraft.dev</li>
            <li className="flex items-center gap-2"><FiPhone size={14} className="text-indigo-400" /> +1 (555) 000-0000</li>
            <li className="flex items-start gap-2"><FiMapPin size={14} className="text-indigo-400 mt-0.5" /> San Francisco, CA, USA</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-slate-500 text-sm">© 2024 ScaleCraft Software. All rights reserved.</p>
        <p className="text-slate-500 text-sm">Built with ❤️ to help businesses scale</p>
      </div>
    </div>
  </footer>
)

export default Footer
