import {build} from 'esbuild';
await build({
  entryPoints:['tests/verify-hepatic-ui.jsx'],
  jsx:'automatic',jsxImportSource:'pharmadesk',alias:{'pharmadesk/jsx-runtime':'./src/i18n/jsx-runtime.js'},
  bundle:true,platform:'node',format:'esm',packages:'external',loader:{'.css':'empty'},outfile:'build/verify-hepatic-ui.mjs'
});
await import('../build/verify-hepatic-ui.mjs');
