const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = require('node:path').resolve(__dirname, '..');
const profile = {age:30,sex:'female',height:165,weight:65,goal:'loss',activity:'light',diet:'veg',budget:0,allergies:[],health:[],picks:[]};
for (const folder of ['fresh', 'public']) {
  const scope = {console}; scope.window = scope;
  vm.runInNewContext(fs.readFileSync(path.join(root, folder, 'foods.js'), 'utf8'), scope);
  vm.runInNewContext(fs.readFileSync(path.join(root, folder, 'engine.js'), 'utf8'), scope);
  assert.equal(scope.LB.assess(profile).tier, 'auto');
  assert.equal(scope.LB.assess({...profile,health:['Diabetes']}).tier, 'review');
  assert.equal(scope.LB.assess({...profile,allergies:['Milk']}).tier, 'review');
  assert.equal(scope.LB.assess({...profile,health:['Eating disorder history']}).blocked, true);
  assert.equal(scope.LB.assess({...profile,age:17}).blocked, true);
  assert.equal(scope.LB.targets(profile).kcal, 1430);
  console.log(folder + ': eligibility and unchanged calorie calculation passed');
}
const htmlFiles = fs.readdirSync(path.join(root,'fresh'),{recursive:true}).filter(f=>f.endsWith('.html'));
for (const file of htmlFiles) {
  const text = fs.readFileSync(path.join(root,'fresh',file),'utf8');
  assert(!text.includes('pregnancy and eating-disorder history need professional review'), file);
  assert(text.includes('/navigation.js?v=1'), file);
  if (file.startsWith('programs'+path.sep) || file.startsWith('programs/')) {
    assert.equal((text.match(/id="foods"/g)||[]).length, 1, file);
    assert.equal((text.match(/id="faq"/g)||[]).length, 1, file);
  }
}
console.log(htmlFiles.length + ' HTML files: shared navigation and copy checks passed');
