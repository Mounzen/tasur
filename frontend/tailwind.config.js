export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        tasur: {
          ink: '#eef7ff',
          night: '#050b15',
          panel: '#0a182c',
          mint: '#66f2ad',
          cyan: '#55c9ff',
          gold: '#f8d26b',
          coral: '#ff6d6d'
        }
      },
      boxShadow: {
        glass: '0 24px 90px rgba(0,0,0,0.48)'
      }
    }
  },
  plugins: []
};
