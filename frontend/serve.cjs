const esbuild = require('esbuild');

async function serve() {
  const ctx = await esbuild.context({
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
  });

  // Rebuild whenever source files change
  await ctx.watch();
  
  // Start local server with SPA fallback to index.html
  const { host, port } = await ctx.serve({
    servedir: '.',
    port: 3000,
    fallback: 'index.html'
  });

  console.log(`React Web App listening at http://localhost:${port}`);
}

serve().catch((error) => {
  console.error("Build failed:", error);
  process.exit(1);
});
