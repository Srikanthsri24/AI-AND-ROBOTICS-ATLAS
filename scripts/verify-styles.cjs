const {readdirSync,readFileSync}=require('node:fs');
const {join,relative,resolve}=require('node:path');
const {createRequire}=require('node:module');
const esbuild=createRequire(require.resolve('vite/package.json'))('esbuild');
// Private workshop styles may not yet be imported by the production route.
// Validate them too, so a green application build cannot conceal broken CSS.
function files(directory){return readdirSync(directory,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?files(join(directory,entry.name)):entry.name.endsWith('.css')?[join(directory,entry.name)]:[]);}
(async()=>{const root=resolve(__dirname,'..'),styles=files(join(root,'src'));let failed=0;for(const file of styles){try{const result=await esbuild.transform(readFileSync(file,'utf8'),{loader:'css',sourcefile:relative(root,file),logLevel:'silent'});if(result.warnings.length){failed++;for(const warning of result.warnings)console.error(`${relative(root,file)}:${warning.location?.line??0} ${warning.text}`);}}catch(error){failed++;console.error(relative(root,file),error.message);}}if(failed){console.error(`${failed} of ${styles.length} stylesheets failed CSS validation.`);process.exitCode=1;}else console.log(`${styles.length} stylesheets parsed without CSS errors or warnings, including private workshops.`);})().catch(error=>{console.error(error);process.exitCode=1;});
