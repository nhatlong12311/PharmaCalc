import {build} from 'esbuild';

// The home screen and simulators never need to execute React.
await build({
  entryPoints:['src/academy/entry.jsx'],outfile:'dist/academy.js',
  format:'iife',globalName:'ICUCourse',bundle:true,jsx:'automatic',
  minify:true,charset:'utf8',legalComments:'eof',loader:{'.css':'text'},
  define:{'process.env.NODE_ENV':'"production"'}
});
