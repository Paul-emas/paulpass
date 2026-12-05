import { useTheme } from '../../hooks/use-theme.js'
import { OutlineButton } from '../ui/button.jsx'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <OutlineButton
      icon={isDark ? 'lightMode' : 'darkMode'}
      onClick={toggleTheme}
      aria-label='Toggle light and dark mode'
    >
      {isDark ? 'Light' : 'Dark'}
    </OutlineButton>
  )
}
