import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

const Button = ({ children, to, href, onClick, variant = 'primary', size = 'md', className = '', ...props }) => {
  const base = 'inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 cursor-pointer'
  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  }
  const variants = {
    primary: 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/40',
    secondary: 'bg-white/10 text-white hover:bg-white/20 border border-white/20',
    outline: 'border-2 border-indigo-600 text-indigo-400 hover:bg-indigo-600 hover:text-white',
  }
  const cls = `${base} ${sizes[size]} ${variants[variant]} ${className}`

  const motionProps = {
    whileHover: { scale: 1.03 },
    whileTap: { scale: 0.97 },
  }

  if (to) return <motion.div {...motionProps}><Link to={to} className={cls} {...props}>{children}</Link></motion.div>
  if (href) return <motion.a href={href} className={cls} {...motionProps} {...props}>{children}</motion.a>
  return <motion.button onClick={onClick} className={cls} {...motionProps} {...props}>{children}</motion.button>
}

export default Button
