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
const workshopSource=source('src/modules/GuidedProjects.tsx'),registered=setElements(variable(workshopSource,'workshopProjectIds')).map(primitive),publishedSet=new Set(published),registeredSet=new Set(registered);
assert.equal(publishedSet.size,published.length,'Duplicate published IDs');assert.equal(registeredSet.size,registered.length,'Duplicate registered IDs');const cohort=JSON.parse(fs.readFileSync(path.join(root,'docs/workshop-phase1-cohort.json'),'utf8')),cohortSet=new Set(cohort);assert.equal(cohort.length,150,'Preserve the original Phase 1 cohort');assert.equal(cohortSet.size,150,'Cohort IDs must be unique');for(const id of cohort)assert.ok(byId.has(id),'Cohort guide missing from catalog: '+id);
for(const id of published)assert.ok(byId.has(id),'Published guide missing from catalog: '+id);
for(const id of registered)assert.ok(publishedSet.has(id),'Workshop is registered outside the published cohort: '+id);
function partsOfAnd(n){n=unwrap(n);return ts.isBinaryExpression(n)&&n.operatorToken.kind===ts.SyntaxKind.AmpersandAmpersandToken?[...partsOfAnd(n.left),...partsOfAnd(n.right)]:[n];}
function importedId(n){assert.ok(ts.isPropertyAccessExpression(n)&&n.name.text==='id'&&ts.isIdentifier(n.expression),'Unknown imported ID condition');let found;for(const statement of workshopSource.statements)if(ts.isImportDeclaration(statement)&&statement.importClause?.namedBindings&&ts.isNamedImports(statement.importClause.namedBindings))for(const item of statement.importClause.namedBindings.elements)if(item.name.text===n.expression.text)found={module:statement.moduleSpecifier.text,name:item.propertyName?.text??item.name.text};assert.ok(found,'Missing workshop guide import');const file=path.posix.normalize(path.posix.join('src/modules',found.module+'.ts'));return property(variable(source(file),found.name),'id');}
function conditionId(n,seen=new Set()){n=unwrap(n);if(ts.isIdentifier(n)){if(seen.has(n.text))throw Error('Cyclic workshop condition');seen.add(n.text);return conditionId(variable(workshopSource,n.text),seen);}if(!ts.isBinaryExpression(n)||n.operatorToken.kind!==ts.SyntaxKind.EqualsEqualsEqualsToken)return null;if(n.left.getText().replace(/\s/g,'')!=='project.id')return null;return ts.isStringLiteral(n.right)?n.right.text:importedId(n.right);}
// A strict && guard containing import.meta.env.DEV cannot publish a branch.
// An OR is private only when both sides are provably DEV-only. Names alone are insufficient.
function developmentOnly(n,seen=new Set()){
 n=unwrap(n);if(n.getText().replace(/\s/g,'')==='import.meta.env.DEV')return true;
 if(ts.isIdentifier(n)){if(seen.has(n.text))return false;seen.add(n.text);return developmentOnly(variable(workshopSource,n.text),seen);}
 if(ts.isBinaryExpression(n)&&n.operatorToken.kind===ts.SyntaxKind.AmpersandAmpersandToken)return developmentOnly(n.left,new Set(seen))||developmentOnly(n.right,new Set(seen));
 if(ts.isBinaryExpression(n)&&n.operatorToken.kind===ts.SyntaxKind.BarBarToken)return developmentOnly(n.left,new Set(seen))&&developmentOnly(n.right,new Set(seen));
 return false;
}
const renderRoutes=new Map();function renderVisit(n){if(ts.isJsxExpression(n)&&n.expression){const terms=partsOfAnd(n.expression),isWorkshop=terms.some(t=>ts.isBinaryExpression(t)&&t.operatorToken.kind===ts.SyntaxKind.EqualsEqualsEqualsToken&&t.left.getText()==='stage'&&ts.isNumericLiteral(t.right)&&t.right.text==='5'),last=terms[terms.length-1];if(isWorkshop&&(ts.isJsxElement(last)||ts.isJsxSelfClosingElement(last))&&!terms.slice(0,-1).some(term=>developmentOnly(term))){let id;for(const term of terms.slice(0,-1)){const found=conditionId(term);if(found){assert.ok(!id||id===found,'Conflicting workshop IDs');id=found;}}if(id){const components=new Set();function child(c){if(ts.isJsxElement(c)||ts.isJsxSelfClosingElement(c)){const name=(ts.isJsxElement(c)?c.openingElement:c).tagName.getText();if(/^[A-Z]/.test(name)&&name!=='Suspense')components.add(name);if(ts.isJsxElement(c))for(const nested of c.children)child(nested);return;}if(ts.isJsxFragment(c)){for(const nested of c.children)child(nested);return;}ts.forEachChild(c,child);}child(last);assert.ok(components.size,'Workshop branch has no component: '+id);assert.ok(!renderRoutes.has(id),'Duplicate workshop branch: '+id);renderRoutes.set(id,[...components]);}}}ts.forEachChild(n,renderVisit);}renderVisit(workshopSource);
// These guides own real six-stage wrappers outside generic Build. Inspect the
// actual dispatch, stage prop, routes, render branch and lazy module for each.
for(const spec of[
 {id:'directory-46',project:'publishingProject',wrapper:'PublishingWorkshop',component:'PublishingStudio'},
 {id:'directory-47',project:'analyticsProject',wrapper:'PythonAnalyticsWorkshop',component:'AnalyticsBench'},
 {id:'directory-48',project:'schoolProject',wrapper:'SchoolWorkspaceWorkshop',component:'SchoolDesk'},
 {id:'directory-49',project:'pipelineProject',wrapper:'PipelineDashboardWorkshop',component:'PipelineBench'},
 {id:'directory-51',project:'toshaliProject',wrapper:'ToshaliExhibitWorkshop',component:'ToshaliBench'},
]){
 const wrapper=source('src/modules/'+spec.wrapper+'.tsx');
 assert.deepEqual(array(variable(wrapper,'routes')).map(primitive),['overview','components','assembly','test','demo','workshop']);
 assert.equal(array(variable(wrapper,'stages')).map(primitive)[5],'3D Workshop');
 let dispatch=false;
 function visitDispatch(n){if(ts.isIfStatement(n)&&n.expression.getText().replace(/\s/g,'')==='id==='+spec.project+'.id'){
  assert.ok(ts.isBinaryExpression(n.expression));assert.equal(importedId(n.expression.right),spec.id,'Dispatch project import must resolve to the inventoried ID');
  function find(c){if(ts.isJsxSelfClosingElement(c)&&c.tagName.getText()===spec.wrapper){
   const prop=c.attributes.properties.find(p=>ts.isJsxAttribute(p)&&p.name.getText()==='stage');
   assert.ok(prop&&ts.isJsxExpression(prop.initializer)&&prop.initializer.expression.getText()==='stage');dispatch=true;
  }ts.forEachChild(c,find);}find(n.thenStatement);
 }ts.forEachChild(n,visitDispatch);}visitDispatch(workshopSource);assert.ok(dispatch,'Actual wrapper dispatch missing: '+spec.id);
 let branch=false;
 function visitWrapper(n){if(ts.isJsxExpression(n)&&n.expression){const terms=partsOfAnd(n.expression);if(terms.some(t=>t.getText().replace(/\s/g,'')==='stage===5')){
  function find(c){if(ts.isJsxSelfClosingElement(c)&&c.tagName.getText()===spec.component)branch=true;ts.forEachChild(c,find);}find(n.expression);
 }}ts.forEachChild(n,visitWrapper);}visitWrapper(wrapper);assert.ok(branch,'Actual sixth-stage component missing: '+spec.id);
 const lazy=variable(wrapper,spec.component);assert.ok(ts.isCallExpression(lazy)&&lazy.expression.getText()==='lazy');
 assert.ok(lazy.getText().includes("import('./"+spec.component+"')"),'Actual lazy module missing: '+spec.id);
 assert.ok(fs.existsSync(path.join(root,'src/modules/'+spec.component+'.tsx')));
 assert.ok(!renderRoutes.has(spec.id),'Do not add an unused generic Build branch');renderRoutes.set(spec.id,[spec.component]);
}
for(const id of registered)assert.ok(renderRoutes.has(id),'Registered workshop has no render branch: '+id);
for(const id of renderRoutes.keys())assert.ok(registeredSet.has(id),'Public workshop branch is not registered: '+id);
const phase1Registered=catalog.filter(p=>cohortSet.has(p.id)&&registeredSet.has(p.id)),phase2=catalog.filter(p=>!cohortSet.has(p.id));assert.equal(phase2.length,61);if(phase1Registered.length<150)assert.ok(published.every(id=>cohortSet.has(id)),'Finish Phase 1 before publishing Phase 2 guides');
const report={
 scope:'Original 211 guides. Phase 1 is the frozen original 150-guide cohort; Phase 2 is the other 61 guides. Publication changes do not redefine either cohort.',
 evidence:'Registration, publication and render-branch inventory only. It does not prove visual quality, physical correctness or browser verification.',
 counts:{catalog:catalog.length,publishedGuides:published.length,registeredWorkshops:registered.length,registeredRenderBranches:renderRoutes.size,phase1Cohort:cohort.length,phase1Registered:phase1Registered.length,phase1AwaitingWorkshop:cohort.length-phase1Registered.length,phase2Cohort:phase2.length,phase2Published:phase2.filter(p=>publishedSet.has(p.id)).length,phase2Registered:phase2.filter(p=>registeredSet.has(p.id)).length,phase2AwaitingWorkshop:phase2.filter(p=>!registeredSet.has(p.id)).length,phase2Unpublished:phase2.filter(p=>!publishedSet.has(p.id)).length},
 renderedWorkshopComponents:Object.fromEntries(renderRoutes),
 registeredWorkshops:catalog.filter(p=>registeredSet.has(p.id)),
 phase1AwaitingWorkshop:catalog.filter(p=>cohortSet.has(p.id)&&!registeredSet.has(p.id)),
 phase2AwaitingWorkshop:phase2.filter(p=>!registeredSet.has(p.id)),
 phase2Unpublished:phase2.filter(p=>!publishedSet.has(p.id)),
};
if(process.argv.includes('--write'))fs.writeFileSync(path.join(root,'docs/workshop-inventory.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report.counts));console.log('Inventory scope, uniqueness and publication/registration relationships PASS');
