import {build} from 'esbuild';
import {existsSync,copyFileSync,readFileSync,writeFileSync} from 'node:fs';
const folder=existsSync("dist/index.html")?"dist/":"./";
await build({entryPoints:['src/main.js'],outfile:folder+'studio.js',bundle:true,minify:true,format:'iife',target:'es2022',legalComments:'inline'});
copyFileSync('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',folder+'manrope.woff2');
copyFileSync('node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2',folder+'plex.woff2');
writeFileSync(folder+'credits.txt','Studio Relay | Original studio, wheel design and animation.\n\nPresenter and seated player generated using Ara 3D with CC0 MakeHuman assets.\nhttps://www.makehumancommunity.org/\nhttps://ara3dgen.com/\n\nMeshoptimizer by Arseny Kapoulkine, MIT\nhttps://github.com/zeux/meshoptimizer/blob/master/LICENSE.md\n\n'+readFileSync('src/character-license.txt','utf8')+'\n'+readFileSync('src/meshopt-license.txt','utf8')+'\n'+['three','@fontsource-variable/manrope','@fontsource/ibm-plex-mono'].map(name=>name+'\n'+readFileSync('node_modules/'+name+'/LICENSE','utf8')).join('\n'));
