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
  const fs = require('fs');
  let html = fs.readFileSync('index.html', 'utf8');
  html = html.replace('./dist/bundle.css', './bundle.css').replace('./dist/bundle.js', './bundle.js');
  fs.writeFileSync('dist/index.html', html);
  console.log('App successfully bundled with esbuild and index.html copied to dist!');
}).catch(() => process.exit(1));
