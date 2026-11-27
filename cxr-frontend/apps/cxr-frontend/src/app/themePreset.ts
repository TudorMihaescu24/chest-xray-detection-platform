import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

const MyPreset = definePreset(Aura, {
  semantic: {
    colorScheme: {
      dark: {
        primary: {
          color: '{teal.400}',
          contrastColor: '{zinc.950}',
          hoverColor: '{teal.300}',
          activeColor: '{teal.200}',
        },
        highlight: {
          background: '{teal.400}',
          focusBackground: '{teal.300}',
          color: '{zinc.950}',
          focusColor: '{zinc.950}',
        },
        surface: {
          0: '#ffffff',
          50: '#A1A1A1',
          100: '#8F8F8F',
          200: '#7D7D7D',
          300: '#595959',
          400: '#595959',
          500: '#474747',
          600: '#353535',
          700: '#2D2D2D',
          800: '#242424',
          900: '#1B1B1B',
          950: '#121212',
        },
      },
    },
  },
});

export default MyPreset;
