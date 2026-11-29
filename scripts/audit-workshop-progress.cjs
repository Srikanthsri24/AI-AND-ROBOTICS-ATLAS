const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript');
const root=path.resolve(__dirname,'..');
function source(file){return ts.createSourceFile(file,fs.readFileSync(path.join(root,file),'utf8'),ts.ScriptTarget.Latest,true);}
function variable(tree,name){const found=[];function visit(n){if(ts.isVariableDeclaration(n)&&ts.isIdentifier(n.name)&&n.name.text===name)found.push(n);ts.forEachChild(n,visit);}visit(tree);assert.equal(found.length,1,'Expected one '+name);return found[0].initializer;}
function unwrap(n){while(ts.isAsExpression(n)||ts.isParenthesizedExpression(n)||ts.isSatisfiesExpression(n))n=n.expression;return n;}
function array(n){n=unwrap(n);assert.ok(ts.isArrayLiteralExpression(n),'Expected a literal array');return [...n.elements];}
function primitive(n){n=unwrap(n);assert.ok(ts.isStringLiteral(n)||ts.isNumericLiteral(n),'Expected a literal value');return ts.isNumericLiteral(n)?Number(n.text):n.text;}
function literal(n){n=unwrap(n);return ts.isArrayLiteralExpression(n)?array(n).map(literal):primitive(n);}
function property(n,key){n=unwrap(n);assert.ok(ts.isObjectLiteralExpression(n),'Expected a project object');const p=n.properties.find(p=>ts.isPropertyAssignment(p)&&p.name.getText().replace(/['"]/g,'')===key);assert.ok(p,'Missing '+key);return primitive(p.initializer);}
function setElements(n){n=unwrap(n);assert.ok(ts.isNewExpression(n)&&n.expression.getText()==='Set','Expected a Set initializer');assert.equal(n.arguments.length,1);return array(n.arguments[0]);}
const base=array(variable(source('src/data/guided-projects.ts'),'guidedProjects')).map(p=>({id:property(p,'id'),title:property(p,'title')}));
const expansionSource=source('src/data/project-expansion.ts'),sets=literal(variable(expansionSource,'sets'));
// Fail instead of silently producing wrong IDs if the production slug rule changes.
let slug;function findSlug(n){if(ts.isVariableDeclaration(n)&&n.name.getText()==='id'&&n.initializer?.getText().includes('title.toLowerCase'))slug=n.initializer.getText().replace(/\s/g,'');ts.forEachChild(n,findSlug);}findSlug(expansionSource);
assert.equal(slug,"title.toLowerCase().replace(/[^a-z0-9]+/g,'-')");
const expanded=sets.flatMap(group=>group[5].map(row=>{const title=row.split('|')[0];return{id:title.toLowerCase().replace(/[^a-z0-9]+/g,'-'),title};}));
const authored=unwrap(variable(expansionSource,'authoredExpansions'));assert.ok(ts.isNewExpression(authored));const mapper=authored.arguments[0];assert.ok(ts.isCallExpression(mapper)&&ts.isPropertyAccessExpression(mapper.expression)&&mapper.expression.name.text==='map');const fn=mapper.arguments[0],pair=array(fn.body),parameter=fn.parameters[0].name.getText();assert.equal(pair[0].getText(),parameter+'.id');assert.equal(pair[1].getText(),parameter);
const bindings=new Map();for(const statement of expansionSource.statements)if(ts.isImportDeclaration(statement)&&statement.importClause?.namedBindings&&ts.isNamedImports(statement.importClause.namedBindings))for(const item of statement.importClause.namedBindings.elements)bindings.set(item.name.text,{module:statement.moduleSpecifier.text,name:item.propertyName?.text??item.name.text});
for(const identifier of array(mapper.expression.expression)){assert.ok(ts.isIdentifier(identifier));const binding=bindings.get(identifier.text);assert.ok(binding,'Missing authored guide import');const file=path.posix.normalize(path.posix.join('src/data',binding.module+'.ts')),obj=variable(source(file),binding.name),id=property(obj,'id'),title=property(obj,'title'),entry=expanded.find(p=>p.id===id);if(entry)entry.title=title;}
const directory=JSON.parse(fs.readFileSync(path.join(root,'src/data/visionaries-project-list.json'),'utf8')).map(p=>({id:'directory-'+p.number,title:p.title}));
const catalog=[...base,...expanded,...directory],byId=new Map(catalog.map(p=>[p.id,p]));
assert.equal(byId.size,catalog.length,'Catalog IDs must be unique');assert.equal(catalog.length,211,'Preserve the original 211-guide goal scope');
const publication=source('src/data/completed-guided-builds.ts'),numbers=array(variable(publication,'completedDirectoryNumbers')).map(primitive),published=[];
for(const n of setElements(variable(publication,'completedGuidedBuildIds'))){if(ts.isStringLiteral(n)){published.push(n.text);continue;}assert.ok(ts.isSpreadElement(n),'Unexpected publication expression');const call=n.expression;assert.ok(ts.isCallExpression(call)&&ts.isPropertyAccessExpression(call.expression)&&call.expression.expression.getText()==='completedDirectoryNumbers'&&call.expression.name.text==='map','Unexpected publication spread');assert.equal(call.arguments.length,1);const fn=call.arguments[0];assert.ok(ts.isArrowFunction(fn)&&fn.parameters.length===1&&ts.isTemplateExpression(fn.body),'Unexpected directory ID mapper');assert.equal(fn.body.head.text,'directory-');assert.equal(fn.body.templateSpans.length,1);assert.equal(fn.body.templateSpans[0].expression.getText(),fn.parameters[0].name.getText());assert.equal(fn.body.templateSpans[0].literal.text,'');published.push(...numbers.map(n=>'directory-'+n));}
const registered=setElements(variable(source('src/modules/GuidedProjects.tsx'),'workshopProjectIds')).map(primitive),publishedSet=new Set(published),registeredSet=new Set(registered);
assert.equal(publishedSet.size,published.length,'Duplicate published IDs');assert.equal(registeredSet.size,registered.length,'Duplicate registered IDs');const cohort=JSON.parse(fs.readFileSync(path.join(root,'docs/workshop-phase1-cohort.json'),'utf8')),cohortSet=new Set(cohort);assert.equal(cohort.length,150,'Preserve the original Phase 1 cohort');assert.equal(cohortSet.size,150,'Cohort IDs must be unique');for(const id of cohort)assert.ok(byId.has(id),'Cohort guide missing from catalog: '+id);
for(const id of published)assert.ok(byId.has(id),'Published guide missing from catalog: '+id);
for(const id of registered)assert.ok(publishedSet.has(id),'Workshop is registered outside the published cohort: '+id);
const phase1Registered=catalog.filter(p=>cohortSet.has(p.id)&&registeredSet.has(p.id)),phase2=catalog.filter(p=>!cohortSet.has(p.id));assert.equal(phase2.length,61);if(phase1Registered.length<150)assert.ok(published.every(id=>cohortSet.has(id)),'Finish Phase 1 before publishing Phase 2 guides');
const report={
 scope:'Original 211 guides. Phase 1 is the frozen original 150-guide cohort; Phase 2 is the other 61 guides. Publication changes do not redefine either cohort.',
 evidence:'Registration/publication inventory only. It does not prove visual quality, physical correctness or browser verification.',
 counts:{catalog:catalog.length,publishedGuides:published.length,registeredWorkshops:registered.length,phase1Cohort:cohort.length,phase1Registered:phase1Registered.length,phase1AwaitingWorkshop:cohort.length-phase1Registered.length,phase2Cohort:phase2.length,phase2Published:phase2.filter(p=>publishedSet.has(p.id)).length,phase2Registered:phase2.filter(p=>registeredSet.has(p.id)).length,phase2AwaitingWorkshop:phase2.filter(p=>!registeredSet.has(p.id)).length,phase2Unpublished:phase2.filter(p=>!publishedSet.has(p.id)).length},
 registeredWorkshops:catalog.filter(p=>registeredSet.has(p.id)),
 phase1AwaitingWorkshop:catalog.filter(p=>cohortSet.has(p.id)&&!registeredSet.has(p.id)),
 phase2AwaitingWorkshop:phase2.filter(p=>!registeredSet.has(p.id)),
 phase2Unpublished:phase2.filter(p=>!publishedSet.has(p.id)),
};
if(process.argv.includes('--write'))fs.writeFileSync(path.join(root,'docs/workshop-inventory.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report.counts));console.log('Inventory scope, uniqueness and publication/registration relationships PASS');
