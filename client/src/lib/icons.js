// Maps the icon NAME stored in MongoDB ("FiCode") to the actual React component.
// Must contain every name in server/src/models/Service.js → SERVICE_ICONS.
import { FiCode, FiBox, FiShoppingCart, FiCpu, FiLayout, FiTool, FiSmartphone, FiCloud, FiTrendingUp, FiShield } from 'react-icons/fi'

export const serviceIcons = { FiCode, FiBox, FiShoppingCart, FiCpu, FiLayout, FiTool, FiSmartphone, FiCloud, FiTrendingUp, FiShield }

export const getServiceIcon = (name) => serviceIcons[name] || FiCode
