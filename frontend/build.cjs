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
    'process.env.NODE_ENV': '"development"'
  }
}).then(() => {
  console.log('App successfully bundled with esbuild!');
}).catch(() => process.exit(1));
