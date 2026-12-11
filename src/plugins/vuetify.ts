import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import { colors } from '../theme/tokens'

export default createVuetify({
  defaults: {
    VCard: { rounded: 'xl' },
    VSheet: { rounded: 'xl' },
    VAlert: { rounded: 'xl' },
    VBtn: { rounded: 'pill' },
  },
  theme: {
    defaultTheme: 'clearGlass',
    themes: {
      clearGlass: {
        dark: false,
        colors: {
          primary: colors.teal,
          secondary: colors.textMuted,
          accent: colors.sunYellow,
          background: colors.background,
          surface: colors.surface,
          error: colors.blocker,
          warning: colors.warning,
          info: colors.headsUp,
          success: colors.teal,
          'on-background': colors.text,
          'on-surface': colors.text,
        },
      },
    },
  },
})
