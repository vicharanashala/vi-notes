const esbuild = require('esbuild');

esbuild.build({
  entryPoints: ['src/main.tsx'],
  bundle: true,
  outfile: 'dist/bundle.js',
  minify: false,
  sourcemap: true,
  loader: { '.tsx': 'tsx', '.ts': 'ts' },
  jsx: 'automatic',
  define: {
    'process.env.NODE_ENV': '"development"',
    'process.env.API_URL': JSON.stringify(process.env.VITE_API_URL || process.env.API_URL || 'http://localhost:5000')
  }
}).then(() => {
  console.log('App successfully bundled with esbuild!');
}).catch(() => process.exit(1));
