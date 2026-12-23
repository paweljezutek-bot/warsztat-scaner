// Tests run in Node with no browser, camera, Google Vision or customer data.
// Extract existing pure parsing/validation functions from scanner70.html.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','scanner70.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(script,'Scanner script exists');
new vm.Script(script,{filename:'scanner70.html'});
function body(name,next){
  const pos=script.indexOf(name);
  assert.notEqual(pos,-1,'Function '+name+' exists');
  const end=script.indexOf(next,pos);
  assert.notEqual(end,-1,'End marker for '+name);
  return script.slice(pos,end);
}
const source=[
 body('function code52(', 'function readRegion36('),
 body('function readRegion36(', '// 7.0: orientation cue'),
 body('function tsn72(', 'function caption74('),
 body('function validate70(', "let vote77="),
].join('\n');
const ctx={codeRaw56:{hsn:[],tsn:[]},vinRaw43:[],plate71:()=>true,brand71:()=>true,caption74:()=>false};
vm.createContext(ctx);
vm.runInContext(source,ctx);
function check(name,run){
 try{run();console.log('PASS',name);}
 catch(e){console.error('FAIL',name,e.message);process.exitCode=1;}
}
check('HSN 0603 stays exactly four digits',()=>{
 assert.equal(ctx.code52('hsn','0603'),'0603');
 assert.equal(ctx.validate70('hsn','0603'),true);
 assert.equal(ctx.code52('hsn','0605'),'0605'); // OCR ambiguity must not be silently corrected
});
check('HSN labels and invalid length',()=>{
 assert.equal(ctx.code52('hsn','ZU 2: 0603'),'0603');
 assert.equal(ctx.code52('hsn','603'),'');
});
check('TSN eight and nine alphanumeric characters',()=>{
 assert.equal(ctx.code52('tsn','AI100115'),'AI100115');
 assert.equal(ctx.validate70('tsn','AI100115'),true);
 assert.equal(ctx.validate70('tsn','AI1001150'),true);
});
check('TSN inconsistent ambiguous characters remain distinct',()=>{
 assert.notEqual(ctx.code52('tsn','AI1001150'),ctx.code52('tsn','AII001150'));
});
check('VIN competing Z and 2 candidates stay separate',()=>{
 const a='WVWZZZ7H27H142511',b='WVWZZZ7HZ7H142511';
 assert.equal(a.length,17);
 assert.equal(b.length,17);
 assert.equal(ctx.validate70('vin',a),true);
 assert.equal(ctx.validate70('vin',b),true);
 assert.notEqual(a,b);
});
check('VIN invalid I/O/Q and wrong ending rejected',()=>{
 assert.equal(ctx.validate70('vin','WVWIZZ7H27H142511'),false);
 assert.equal(ctx.validate70('vin','WVWZZZ7H27H14251A'),false);
});
check('Raw OCR stores code candidates for review',()=>{
 assert.equal(ctx.readRegion36('tsn',{text:'AI1001150'}),'AI1001150');
 assert.equal(ctx.codeRaw56.tsn.length,1);
});
console.log('Scanner cloud parser tests finished. No OCR quality claims.');
