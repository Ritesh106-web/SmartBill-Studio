export const COMPONENT_TYPES = {
  LOGO: 'logo',
  SHOP_NAME: 'shopName',
  TABLE: 'table',
  TOTALS: 'totals',
  SIGNATURE: 'signature'
};

export const LANGUAGES = {
  en: 'English',
  hi: 'Hindi',
  kn: 'Kannada'
};

export const THEMES = {
  light: 'Light',
  dark: 'Dark',
  auto: 'Auto (System)'
};

export const DEFAULT_TEMPLATE = {
  name: 'Default Template',
  design: {
    components: [
      {
        id: 1,
        type: COMPONENT_TYPES.LOGO,
        position: { x: 20, y: 20 },
        styles: {}
      },
      {
        id: 2,
        type: COMPONENT_TYPES.SHOP_NAME,
        position: { x: 100, y: 30 },
        styles: {}
      },
      {
        id: 3,
        type: COMPONENT_TYPES.TABLE,
        position: { x: 20, y: 150 },
        styles: {}
      },
      {
        id: 4,
        type: COMPONENT_TYPES.TOTALS,
        position: { x: 400, y: 300 },
        styles: {}
      },
      {
        id: 5,
        type: COMPONENT_TYPES.SIGNATURE,
        position: { x: 20, y: 400 },
        styles: {}
      }
    ],
    styles: {
      primaryColor: '#3b82f6',
      fontFamily: 'Arial',
      fontSize: '14px'
    }
  }
};