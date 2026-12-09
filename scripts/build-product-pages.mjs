import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {collectionSpecs,productTitle,relatedMarkup,siteNav} from './build-simple-hub.mjs';
export async function writeProductPages(products){
 const site='https://plugmychat.emagumroad.workers.dev';
 const pathFor=p=>'/portable/'+p.id+'/';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const local=s=>s.startsWith('products/')?'/'+s:s;
 const str=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
 const standardFaq=[
 [
  "info",
  "What is Plug My Chat?",
  "Emanuele BDC’s independent library of reusable AI workflows."
 ],
 [
  "package",
  "What is a Portable?",
  "A self-contained workflow for your AI chat, not a native plugin."
 ],
 [
  "spark",
  "Which AIs can I use?",
  "Try ChatGPT, Claude, or Gemini if your chat supports the inputs and tools the Portable needs."
 ],
 [
  "prompt",
  "How do I start?",
  "Paste the complete system using Copy, or follow START.md in the ZIP."
 ],
 [
  "shield",
  "What can I use it for?",
  "Personal, non-commercial use. See Credits & License in Overview for the full terms."
 ]
];
 const glyphs={"info":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v6m0-10h.01\"/>","package":"<path d=\"M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4m-9 4v10M7.5 5l9 4\"/>","faq":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01\"/>","prompt":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"m7 9 3 3-3 3m6 0h4\"/>","guide":"<path d=\"M4 4h7a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H4zm16 0h-3a3 3 0 0 0-3 3v14a3 3 0 0 1 3-3h3z\"/>","template":"<rect x=\"4\" y=\"5\" width=\"16\" height=\"14\" rx=\"1\"/><path d=\"M4 10h16m-11 0v9m-5-4h16\"/>","document":"<path d=\"M5 3h9l5 5v13H5zM14 3v5h5M8 12h8m-8 4h8\"/>","people":"<circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 4v2\"/>","clock":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>","spark":"<path d=\"M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z\"/>","check":"<path d=\"m5 12 4 4 10-10\"/>","arrow":"<path d=\"M5 12h13m-5-5 5 5-5 5\"/>","shield":"<path d=\"M12 3 3 7v5c0 5 5 8 9 10 4-2 9-5 9-10V7zM8 12l3 3 5-6\"/>","list":"<path d=\"M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01\"/>","compare":"<path d=\"M3 19h18M5 15V9h3v6m3 0V5h3v10m3 0v-4h3v4\"/>","test":"<path d=\"M10 3h4m-3 0v6l-6 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-6-9V3M8 16h8\"/>","flag":"<path d=\"M5 21V4h13l-2 4 2 4H5\"/>","search":"<circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\"/><path d=\"m16 16 4 4\"/>"};
 const icon=(key)=>'<svg class="page-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(Object.hasOwn(glyphs,key)?glyphs[key]:glyphs.document)+'</svg>';
 const faqList=values=>'<dl class="page-faq">'+values.map(([key,question,answer])=>'<div><dt>'+icon(key)+'<span>'+esc(question)+'</span></dt><dd>'+esc(answer)+'</dd></div>').join('')+'</dl>';
 const disclosure=(title,key,cls,body)=>'<details class="'+cls+'"><summary>'+icon(key)+'<span>'+title+'</span></summary><div class="detail-body">'+body+'</div></details>';
 const navGlyphs={home:'<path d="m3 11 9-7 9 7M5 10v10h5v-6h4v6h5V10"/>',favorite:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>',filters:'<path d="M3 5h18l-7 8v5l-4 2v-7z"/>'};
 const navIcon=(key)=>navGlyphs[key]?'<svg class="page-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+navGlyphs[key]+'</svg>':icon(key);
 const toolbarGlyphs={"copy":"<rect x=\"8\" y=\"8\" width=\"12\" height=\"12\" rx=\"2\"/><path d=\"M16 8V4H4v12h4\"/>","download":"<path d=\"M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5\"/>","share":"<circle cx=\"18\" cy=\"4\" r=\"3\"/><circle cx=\"6\" cy=\"12\" r=\"3\"/><circle cx=\"18\" cy=\"20\" r=\"3\"/><path d=\"m8.6 10.4 6.8-4.8M8.6 13.6l6.8 4.8\"/>"};
 const toolbarIcon=(key)=>key==='favorite'?navIcon('favorite'):'<svg class="page-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+toolbarGlyphs[key]+'</svg>';
 const inventoryRows=(rows,variant='')=>'<ul class="page-inventory'+(variant?' '+variant:'')+'" role="list">'+rows.map(([key,title,copy,extra])=>'<li>'+icon(key)+'<div><strong>'+esc(title)+'</strong>'+(copy?'<span class="inventory-row-copy">'+esc(copy)+'</span>':'')+(extra||'')+'</div></li>').join('')+'</ul>';
 const selected=products.filter(p=>p.webPage!==undefined);
 const collections=await collectionSpecs(products);
 for(const p of selected){
  const w=p.webPage;
  const points=w?.overviewPoints;
  const validPoints=Array.isArray(points)&&points.length===4&&points.every(row=>Array.isArray(row)&&row.length===3&&Object.hasOwn(glyphs,row[0])&&str(row[1],40)&&str(row[2],160))&&points.flatMap(row=>row.slice(1)).join(' ').trim().split(/\s+/).length<=100;
  const validCopyright=(w?.copyright===null&&w.storeSheet?.simpleSheet?.legalInDetails===true)||(typeof w?.copyright?.year==='string'&&/^\d{4}$/.test(w.copyright.year)&&str(w.copyright.holder,100));
  const credit=w?.credit??(w?.copyright?{label:'Author',name:w.copyright.holder,link:'https://linktr.ee/emaf205'}:null);
  const validCredit=credit===null||(str(credit.label,48)&&str(credit.name,100)&&/^https:\/\/linktr\.ee\/[A-Za-z0-9_-]+\/?$/.test(credit.link));
  if(p.status!=='Released'||!w||!str(w.title,80)||(w.headline!==undefined&&!str(w.headline,95))||(w.displayName!==undefined&&!str(w.displayName,55))||(w.claimLine!==undefined&&!str(w.claimLine,82))||!str(w.description,165)||!str(w.intro,400)||!validPoints||!validCopyright||!validCredit)throw Error(p.id+': invalid public product page');
  const sales=w.salesSheet;
  const store=w.storeSheet;
  const persuasion=store?.persuasion;
  const validScenario=part=>str(part?.title,64)&&(part.icon===undefined?str(part.copy,300):Object.hasOwn(glyphs,part.icon)&&str(part.test,160)&&str(part.signal,160));
  const validStorySteps=steps=>Array.isArray(steps)&&steps.length===3&&steps.every(row=>Array.isArray(row)&&row.length===2&&Object.hasOwn(glyphs,row[0])&&str(row[1],28));
  const validStorySection=part=>str(part?.title,64)&&(part.scenarios===undefined?str(part.copy,360):Array.isArray(part.scenarios)&&part.scenarios.length>=2&&part.scenarios.length<=4&&part.scenarios.every(validScenario));
  if(persuasion&&(!str(persuasion.label,60)||!str(persuasion.headline,80)||!str(persuasion.lead,260)||!str(persuasion.close,140)||(persuasion.steps!==undefined&&!validStorySteps(persuasion.steps))||!Array.isArray(persuasion.sections)||persuasion.sections.length<2||persuasion.sections.length>5||!persuasion.sections.every(validStorySection)))throw Error(p.id+': invalid sales copy');
  const validRow=row=>Array.isArray(row)&&row.length===3&&Object.hasOwn(glyphs,row[0])&&str(row[1],80)&&str(row[2],240);
  const adaptation=store?.adaptation;
  if(adaptation&&(!str(adaptation.intro,240)||!str(adaptation.note,240)||!Array.isArray(adaptation.run)||adaptation.run.length!==2||!adaptation.run.every(validRow)||!Array.isArray(adaptation.adapt)||adaptation.adapt.length!==4||!adaptation.adapt.every(validRow)))throw Error(p.id+': invalid portable adaptation section');
  const userGuide=store?.userGuide;
  const combinedGuide=userGuide?.combineWithStory===true;
  if(combinedGuide&&!persuasion)throw Error(p.id+': combined usage article needs sales content');
  const guideHeading=combinedGuide?'h3':'h2';
  const stepHeading=combinedGuide?'h4':'h3';
  const validSpec=row=>Array.isArray(row)&&row.length===2&&str(row[0],42)&&str(row[1],160);
  const simpleSheet=store?.simpleSheet;
  const catalogOverview=simpleSheet?.catalogOverview===true;
  if(simpleSheet&&(!Array.isArray(simpleSheet.rows)||simpleSheet.rows.length!==3||!simpleSheet.rows.every(validRow)||!Array.isArray(simpleSheet.tech)||simpleSheet.tech.length!==5||!simpleSheet.tech.every(validSpec)||(!simpleSheet.hideUsage||simpleSheet.example!==undefined)&&!str(simpleSheet.example,260)||!str(simpleSheet.useNote,260)||['hideUseCases','legalInDetails'].some(key=>simpleSheet[key]!==undefined&&typeof simpleSheet[key]!=='boolean')||(simpleSheet.descriptionChecklist!==undefined&&typeof simpleSheet.descriptionChecklist!=='boolean')||(simpleSheet.hideUsage!==undefined&&typeof simpleSheet.hideUsage!=='boolean')||(simpleSheet.profile!==undefined&&(!Array.isArray(simpleSheet.profile)||simpleSheet.profile.length!==2||!simpleSheet.profile.every(validRow)))||(simpleSheet.catalogOverview!==undefined&&typeof simpleSheet.catalogOverview!=='boolean')))throw Error(p.id+': invalid simple product sheet');
  const overviewSections=simpleSheet?.overviewSections;
  if(overviewSections&&(!catalogOverview||!Array.isArray(overviewSections.scenarios)||overviewSections.scenarios.length!==3||!overviewSections.scenarios.every(validRow)||!Array.isArray(overviewSections.steps)||overviewSections.steps.length!==3||!overviewSections.steps.every(row=>Array.isArray(row)&&row.length===2&&str(row[0],60)&&str(row[1],240))||!str(overviewSections.adaptation,260)))throw Error(p.id+': invalid Overview sections');
  if(userGuide&&(!Array.isArray(userGuide.steps)||userGuide.steps.length!==3||!userGuide.steps.every(validRow)||!str(userGuide.example,260)||(userGuide.label!==undefined&&!str(userGuide.label,60))||(userGuide.combineWithStory!==undefined&&typeof userGuide.combineWithStory!=='boolean')||(userGuide.note!==undefined&&!str(userGuide.note,220))||(userGuide.method!==undefined&&(!Array.isArray(userGuide.method)||userGuide.method.length!==3||!userGuide.method.every(validRow)))||(userGuide.specs!==undefined&&(!Array.isArray(userGuide.specs)||userGuide.specs.length<3||userGuide.specs.length>7||!userGuide.specs.every(validSpec)))))throw Error(p.id+': invalid usage guide');
  const readme=userGuide?.readme;
  const validReadmeRows=rows=>Array.isArray(rows)&&rows.length>=2&&rows.length<=7&&rows.every(row=>Array.isArray(row)&&row.length===2&&str(row[0],110)&&str(row[1],280));
  if(readme&&(!combinedGuide||!str(readme.title,80)||!str(readme.summary,260)||!Array.isArray(readme.requirements)||readme.requirements.length!==3||!readme.requirements.every(v=>str(v,240))||!['outputs','commands','troubleshooting','files'].every(key=>validReadmeRows(readme[key]))))throw Error(p.id+': invalid README guide');
  const guideArticle=userGuide?.article;
  const validArticleSection=part=>str(part?.title,85)&&Array.isArray(part.paragraphs)&&part.paragraphs.length>=1&&part.paragraphs.length<=3&&part.paragraphs.every(v=>str(v,480))&&(part.embed===undefined||['prompt','scenarios'].includes(part.embed));
  if(guideArticle&&(!combinedGuide||!str(guideArticle.title,90)||!str(guideArticle.lead,320)||!Array.isArray(guideArticle.sections)||guideArticle.sections.length<3||guideArticle.sections.length>6||!guideArticle.sections.every(validArticleSection)||guideArticle.sections.filter(part=>part.embed==='prompt').length>1||guideArticle.sections.filter(part=>part.embed==='scenarios').length>1))throw Error(p.id+': invalid editorial guide');
  const validHighlight=row=>Array.isArray(row)&&row.length>=2&&row.length<=3&&Object.hasOwn(glyphs,row[0])&&str(row[1],80)&&(row.length===2||str(row[2],240));
  if(store&&(!Array.isArray(store.highlights)||store.highlights.length!==5||![...store.highlights].every(validHighlight)||[w.intro,...store.highlights.flatMap(row=>row.slice(1))].join(' ').trim().split(/\s+/).length>70||(!store.simpleSheet?.catalogOverview||store.details!==undefined)&&(!Array.isArray(store.details)||store.details.length!==4||!store.details.every(validRow))))throw Error(p.id+': invalid compact store sheet');
  if(sales&&(!str(sales.audience,160)||!str(sales.timing,180)||!Array.isArray(sales.useCases)||sales.useCases.length!==2||!sales.useCases.every(s=>str(s,125))||!Array.isArray(sales.faq)||sales.faq.length!==10||!sales.faq.every(row=>Array.isArray(row)&&row.length===3&&Object.hasOwn(glyphs,row[0])&&str(row[1],110)&&str(row[2],240))))throw Error(p.id+': invalid sales sheet');
  const highlights=w.showHighlights===true?p.description.split(/\r?\n/).flatMap(line=>{const match=line.trim().match(/^[-•]\s+(.+)$/);return match?[match[1]]:[];}):[];
  if(w.showHighlights===true&&(highlights.length!==5||p.descriptionIcons?.length!==5||!p.descriptionIcons.every(key=>Object.hasOwn(glyphs,key))))throw Error(p.id+': expected five public highlights with icons');
  const cover=site+local(p.cover), url=site+pathFor(p), displayName=w.displayName||p.name, title=productTitle(p), intro=w.intro||p.editorialSheet?.intro||p.description.split(/\r?\n/)[0];
  const copyParts=intro.match(/^([^.!?]+[.!?])\s+([\s\S]+)$/);
  const titleAndCopy=copyParts?'<strong class="intro-lead">'+esc(copyParts[1])+'</strong> <span class="intro-copy">'+esc(copyParts[2])+'</span>':esc(intro);
  const overview='<ul class="overview-points" role="list">'+w.overviewPoints.map(([key,label,copy])=>'<li>'+icon(key)+'<div><strong>'+esc(label)+'</strong><span>'+esc(copy)+'</span></div></li>').join('')+'</ul>';
  const items=inventoryRows(p.contents.map(r=>[r.icon,r.name,r.description]),catalogOverview?'store-legacy-inventory':'');
  const notice=w.copyright?'© '+w.copyright.year+' '+w.copyright.holder+'. All rights reserved.':'';
  const terms=p.rights.replace(/\s+Copyright \d{4} Emanuele BDC \/ EmaF205\.$/,'');
  const rights='<p class="copyright-notice"><strong>'+esc(notice)+'</strong></p><p class="license-terms">'+esc(terms)+'</p><p class="license-credit"><a class="creator-link" href="https://linktr.ee/emaf205">'+icon('people')+'<span>Emanuele BDC</span></a></p>';
  const highlightList=(className,label)=>'<ul class="'+className+'" '+label+' role="list">'+highlights.map((copy,i)=>'<li><span class="highlight-icon">'+icon(p.descriptionIcons[i])+'</span><span class="highlight-copy">'+esc(copy)+'</span></li>').join('')+'</ul>';
  const specs=sales?inventoryRows([
   ['prompt','Runs in','An AI chat that accepts pasted text. No plugin to install.'],
   ['package','Format',p.format],
   ['document','Language',p.language==='EN'?'English':p.language],
   ['people','Best for',sales.audience],
   ['clock','Use it when',sales.timing],
   ['guide','Use cases',null,sales.useCases.map(text=>'<span class="inventory-row-copy">'+esc(text)+'</span>').join('')]
  ],'specs-inventory'):'';
  const benefitsInventory=sales?inventoryRows(highlights.map((copy,i)=>[p.descriptionIcons[i],copy]),'benefits-inventory'):'';
  const licenseInventory=sales?inventoryRows([
   ['shield','Copyright',notice],
   ['document','Usage terms',terms],
   ['people','Creator',null,'<a class="creator-link" href="https://linktr.ee/emaf205">Emanuele BDC</a>']
  ],'rights-inventory'):'';
  const storeSummary=store?simpleSheet?.descriptionChecklist
   ?'<ul class="store-highlights store-description-checks" role="list" aria-label="Key benefits">'+store.highlights.map(([,title,copy])=>'<li><span class="store-point-icon">'+icon('check')+'</span><span>'+esc(title)+(copy?' '+esc(copy):'')+'</span></li>').join('')+'</ul>'
   :'<h2 id="store-benefits-title" class="store-benefits-title">'+icon('spark')+'<span>TL;DR</span></h2><ul class="store-highlights" role="list" aria-labelledby="store-benefits-title">'+store.highlights.map(([key,title,copy])=>'<li><span class="store-point-icon">'+icon(key)+'</span><span>'+esc(title)+(copy?' '+esc(copy):'')+'</span></li>').join('')+'</ul>':'';
  const storeDetails=store?inventoryRows([
   ...(store.details??[]),
   ...(notice?[['shield','Copyright',notice,'<a class="creator-link" href="https://linktr.ee/emaf205">'+esc(w.copyright.holder)+'</a>']]:[]),
   ['document','License',terms]
  ],'store-details'):'';
  const storySteps=persuasion?.steps?'<ol class="store-story-flow" aria-label="How it works" role="list">'+persuasion.steps.map(([symbol,label])=>'<li>'+icon(symbol)+'<span>'+esc(label)+'</span></li>').join('')+'</ol>':'';
  const scenarioList=entries=>'<ul class="store-story-scenarios" role="list">'+entries.map((item,i)=>'<li>'+(item.icon?'<span class="store-scenario-icon">'+icon(item.icon)+'</span>':'<span class="store-scenario-number" aria-hidden="true">0'+(i+1)+'</span>')+'<div><h4>'+esc(item.title)+'</h4>'+(item.icon?'<dl class="store-scenario-split"><div><dt>Test</dt><dd>'+esc(item.test)+'</dd></div><div><dt>Signal</dt><dd>'+esc(item.signal)+'</dd></div></dl>':'<p>'+esc(item.copy)+'</p>')+'</div></li>').join('')+'</ul>';
  const guideMethod=userGuide?.method?'<section class="store-guide-extra" aria-labelledby="usage-method-title"><'+guideHeading+' id="usage-method-title">How It Works</'+guideHeading+'>'+inventoryRows(userGuide.method,'store-guide-method')+'</section>':'';
  const guideSpecs=userGuide?.specs?'<section class="store-guide-extra" aria-labelledby="usage-specs-title"><'+guideHeading+' id="usage-specs-title">Technical Details</'+guideHeading+'><dl class="store-guide-specs">'+[['Version',p.version],...userGuide.specs].map(([label,copy])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(copy)+'</dd></div>').join('')+'</dl></section>':'';
  const guideSteps=userGuide?'<ol class="store-guide-steps" aria-label="Quick start" role="list">'+userGuide.steps.map(([,label,copy],i)=>'<li><span class="store-guide-step-number" aria-hidden="true">'+(i+1)+'</span><div><'+stepHeading+'>'+esc(label)+'</'+stepHeading+'><p>'+esc(copy)+'</p></div></li>').join('')+'</ol>':'';
  const guideExampleText=simpleSheet?.example??userGuide?.example;
  const guideExample=guideExampleText?'<section class="store-guide-example" aria-labelledby="usage-example-title"><header><'+guideHeading+' id="usage-example-title">Starter prompt</'+guideHeading+'><button type="button" class="store-guide-copy" id="copy-starter-prompt" aria-label="Copy starter prompt" aria-describedby="usage-example-text">'+toolbarIcon('copy')+'<span>Copy prompt</span></button></header><p class="store-guide-hint">Send this after loading the full system.</p><p id="usage-example-text">'+esc(guideExampleText)+'</p></section>':'';
  const guideNote=userGuide?.note?'<p class="store-guide-note"><strong>Browsing matters.</strong> '+esc(userGuide.note)+'</p>':'';
  const adaptationPanel=adaptation?disclosure('Use &amp; Adapt','spark','store-adaptation-panel','<div class="store-adaptation"><p class="store-adaptation-intro">'+esc(adaptation.intro)+'</p><section><h2>Run it in chat</h2>'+inventoryRows(adaptation.run,'store-adaptation-rows')+'</section><section><h2>Adapt it to another setup</h2>'+inventoryRows(adaptation.adapt,'store-adaptation-rows')+'</section><p class="store-adaptation-note">'+esc(adaptation.note)+'</p></div>'):'';
  const simpleAbout=simpleSheet?disclosure('What It Is','info','store-simple-about',inventoryRows(simpleSheet.rows,'store-simple-rows')+guideExample):'';
  const simpleTech=simpleSheet?disclosure('Technical Details','document','store-simple-tech','<dl class="store-guide-specs">'+[['Version',p.version],...simpleSheet.tech].map(([label,copy])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(copy)+'</dd></div>').join('')+'</dl><p class="store-simple-note">'+esc(simpleSheet.useNote)+'</p><div class="store-simple-rights">'+rights+'</div>'):'';
  const usagePanel=userGuide&&!combinedGuide?disclosure('How to Use','guide','store-usage-panel',guideSteps+guideExample+guideNote+guideMethod+guideSpecs):'';
  const storyIntro=persuasion?'<header><h2>'+esc(persuasion.headline)+'</h2><p class="store-story-lead">'+esc(persuasion.lead)+'</p></header>':'';
  const storySections=persuasion?persuasion.sections.map(part=>'<section class="store-story-section"><h3>'+esc(part.title)+'</h3>'+(part.scenarios?scenarioList(part.scenarios):'<p>'+esc(part.copy)+'</p>')+'</section>').join(''):'';
  const readmeNav=[['usage-requirements','Requirements'],['usage-quick-title','Quick Start'],['usage-method-title','How It Works'],['usage-output','Reading Results'],['usage-examples','Examples'],['usage-commands','Commands'],['usage-troubleshooting','Troubleshooting'],['usage-files','Package Files'],['usage-specs-title','Technical Details']];
  const readmeSection=(id,label,body)=>'<section class="store-guide-extra" aria-labelledby="'+id+'"><h3 id="'+id+'">'+label+'</h3>'+body+'</section>';
  const readmeRows=(rows,codes=false)=>'<dl class="store-readme-list">'+rows.map(([label,copy])=>'<div><dt>'+(codes?'<code>'+esc(label)+'</code>':esc(label))+'</dt><dd>'+esc(copy)+'</dd></div>').join('')+'</dl>';
  const readmeIndex='<nav class="store-readme-index" aria-label="On this guide"><h3>On this page</h3><ul role="list">'+readmeNav.map(([id,label])=>'<li><a href="#'+id+'">'+label+'</a></li>').join('')+'</ul></nav>';
  const quickStart='<section class="store-guide-extra" aria-labelledby="usage-quick-title"><h3 id="usage-quick-title">Quick Start</h3>'+guideSteps+guideExample+guideNote+'</section>';
  const readmeBody=readme?'<div class="store-story store-guide-article store-readme"><header><h2>'+esc(readme.title)+'</h2><p class="store-story-lead">'+esc(readme.summary)+'</p></header>'+readmeIndex+
   readmeSection('usage-requirements','Requirements','<ul class="store-readme-bullets">'+readme.requirements.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>')+
   quickStart+guideMethod+readmeSection('usage-output','Reading Results',readmeRows(readme.outputs))+
   readmeSection('usage-examples','Examples',persuasion.sections.filter(part=>part.scenarios).map(part=>scenarioList(part.scenarios)).join(''))+
   readmeSection('usage-commands','Commands',readmeRows(readme.commands,true))+
   readmeSection('usage-troubleshooting','Troubleshooting',readmeRows(readme.troubleshooting))+
   readmeSection('usage-files','Package Files',readmeRows(readme.files,true))+guideSpecs+'</div>':'';
  const guideArticleBody=guideArticle?'<div class="store-story store-guide-article store-editorial-guide"><header><h2>'+esc(guideArticle.title)+'</h2><p class="store-story-lead">'+esc(guideArticle.lead)+'</p></header>'+
   guideArticle.sections.map(part=>'<section class="store-editorial-section"><h3>'+esc(part.title)+'</h3>'+part.paragraphs.map(copy=>'<p>'+esc(copy)+'</p>').join('')+(part.embed==='prompt'?guideExample:part.embed==='scenarios'?persuasion.sections.filter(block=>block.scenarios).map(block=>scenarioList(block.scenarios)).join(''):'')+'</section>').join('')+guideSpecs+'</div>':'';
  const storeStory=persuasion?combinedGuide
   ?disclosure(esc(userGuide.label||'User Guide'),'guide','store-story-panel store-usage-panel',guideArticle?guideArticleBody:readme?readmeBody:'<div class="store-story store-guide-article">'+storyIntro+storySteps+quickStart+storySections+guideMethod+guideSpecs+'</div>')
   :disclosure(esc(persuasion.label),'spark','store-story-panel','<div class="store-story">'+storyIntro+storySteps+storySections+'<p class="store-story-close">'+esc(persuasion.close)+'</p></div>'):'';
  const faqInventory=sales?inventoryRows(sales.faq,'faq-inventory'):'';
  const overviewLicense='<section class="overview-license pm-overview-box" aria-labelledby="overview-license-title"><h2 class="pm-box-heading" id="overview-license-title">'+icon('shield')+'<span>Credits &amp; License</span></h2>'+rights+'</section>';
  const catalogOverviewGroup=(label,key,values,extra='')=>'<section class="overview-group"><h2>'+icon(key)+'<span>'+label+'</span></h2><ul>'+values.map(value=>'<li>'+esc(value)+'</li>').join('')+'</ul>'+extra+'</section>';
  const catalogDetails=catalogOverview?'<div class="store-split-specs"><dl class="store-guide-specs">'+[['Version',p.version],...simpleSheet.tech].map(([label,copy])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(copy)+'</dd></div>').join('')+'</dl>'+(simpleSheet.hideUsage?'<p class="store-simple-note">'+esc(overviewSections?.adaptation||simpleSheet.useNote)+'</p>':'')+'</div>':'';
  const catalogProfile=simpleSheet?.profile?inventoryRows([...simpleSheet.profile,...simpleSheet.rows],'store-overview-profile'):'';
  const catalogFacts=simpleSheet?.profile?'<section class="store-overview-section" aria-labelledby="product-profile-title"><h2 id="product-profile-title">Product profile</h2>'+inventoryRows([...simpleSheet.profile,...simpleSheet.rows],'store-legacy-inventory store-overview-product')+'</section>':catalogProfile;
  const catalogScenarios=overviewSections?'<section class="store-overview-section" aria-labelledby="overview-uses-title"><h2 id="overview-uses-title">Use cases</h2>'+inventoryRows(overviewSections.scenarios,'store-legacy-inventory store-overview-scenarios')+'</section>':catalogOverviewGroup('Use cases','list',p.overview?.[2]?.items??[]);
  const catalogStart=overviewSections?'<section class="store-overview-section" aria-labelledby="overview-start-title"><h2 id="overview-start-title">How to use</h2><ol class="store-guide-steps" aria-label="How to use" role="list">'+overviewSections.steps.map(([label,copy],i)=>'<li><span class="store-guide-step-number" aria-hidden="true">'+(i+1)+'</span><div><h3>'+esc(label)+'</h3><p>'+esc(copy)+'</p></div></li>').join('')+'</ol>'+guideExample+'<p class="store-overview-adapt">'+esc(overviewSections.adaptation)+'</p></section>':catalogOverviewGroup('How to use','guide',p.usage??[],guideExample);
  const catalogLegal=simpleSheet?.legalInDetails?inventoryRows([['document','License',terms],...(notice?[['shield','Copyright',notice]]:[]),...(credit?[['people',credit.label,null,'<a class="creator-link" href="'+esc(credit.link)+'">'+esc(credit.name)+'</a>']]:[])],'store-legacy-inventory store-portable-legal'):'';
  const compactOverview=catalogOverview?disclosure('Overview','info','overview-panel store-catalog-overview',(catalogFacts||catalogOverviewGroup('Functions','prompt',p.overview?.[1]?.items??[]))+(simpleSheet.hideUseCases?'':catalogScenarios)+(simpleSheet.hideUsage?'':catalogStart)+(simpleSheet.legalInDetails?'':'<div class="pm-overview-boxes">'+overviewLicense+'</div>')):'';
  const benefitRows=store?store.highlights.map(([key,label,copy])=>[key,label+(copy?' '+copy:'')]):(highlights.length?highlights.map((copy,i)=>[p.descriptionIcons[i],copy]):p.features.map(copy=>['check',copy]));
  const landingBenefits='<section class="product-summary landing-benefits" aria-labelledby="landing-benefits-title"><h2 id="landing-benefits-title">Key Benefits</h2><ul class="landing-benefit-list" role="list">'+benefitRows.map(([key,copy])=>'<li>'+icon(key)+'<span>'+esc(copy)+'</span></li>').join('')+'</ul></section>';
  const listSection=(label,key,values)=>values?.length?catalogOverviewGroup(label,key,values):'';
  const baseOverview=catalogOverview
   ?(catalogFacts||listSection('Functions','prompt',p.overview?.[1]?.items)) + catalogScenarios + catalogStart
   :overview+(simpleSheet?inventoryRows([...(simpleSheet.profile||[]),...simpleSheet.rows],'store-simple-rows'):store?inventoryRows(store.details||[],'store-details'):'')+(sales?specs:'')+listSection('Functions','prompt',p.overview?.[1]?.items)+listSection('Use cases','list',p.overview?.[2]?.items)+listSection('How to use','guide',p.usage)+(usagePanel||storeStory?'':guideExample);
  const landingOverview=disclosure('Overview','info','overview-panel store-catalog-overview',baseOverview);
  const technicalRows=[['Version',p.version],['Format',p.format],['Language',p.language==='EN'?'English':p.language],...(simpleSheet?.tech||userGuide?.specs||[]),['Compatibility',p.compatibility]].filter((row,i,all)=>row[1]&&all.findIndex(other=>String(other[0]).toLowerCase()===String(row[0]).toLowerCase())===i);
  const landingTechnical=disclosure('Technical Specifications','document','store-split-technical','<dl class="store-guide-specs">'+technicalRows.map(([label,copy])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(copy)+'</dd></div>').join('')+'</dl>'+(simpleSheet?.useNote?'<p class="store-simple-note">'+esc(simpleSheet.useNote)+'</p>':''));
  const landingLegal=disclosure('License &amp; Credits','shield','store-split-legal',catalogLegal||rights);
  const landingFAQ=disclosure('FAQ &amp; Compatibility','faq','faq-panel',faqList(sales?.faq||standardFaq));
  const landingSections=landingOverview+usagePanel+adaptationPanel+storeStory+disclosure('What’s Inside the ZIP','package','inventory-panel store-split-contents',items)+landingTechnical+landingFAQ+landingLegal;
  const factValue=label=>[...(simpleSheet?.profile||[]),...(simpleSheet?.rows||[]),...w.overviewPoints].find(r=>r[1]===label)?.[2];
  const specValue=label=>simpleSheet?.tech?.find(r=>r[0]===label)?.[1];
  const output=factValue('What you get')||specValue('Output');
  const facts=[['Best for',factValue('Best for')||sales?.audience],['What you provide',specValue('Input')],output?['What you get',output]:['What it does',factValue('What it does')],['Use it when',factValue('Use it when')||sales?.timing]].filter(([,v])=>typeof v==='string'&&v.trim());
  const context=collections.filter(c=>c.ids.includes(p.id));
  const landingContext='<div class="landing-context"><a href="/catalog/">All Portables</a>'+context.map(c=>'<span aria-hidden="true">/</span><a href="'+esc(c.path)+'">'+esc(c.title)+'</a>').join('')+'</div>';
  const landingFacts=facts.length?'<dl class="landing-facts" aria-label="Product at a glance">'+facts.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>':'';
  const quickSteps='<section class="landing-start" aria-labelledby="landing-start-title"><h2 id="landing-start-title">How to use it</h2><ol class="landing-steps"><li><strong>'+ (p.prompt?'Copy the AI system':'Download the ZIP') +'</strong>'+ (p.prompt?'Use Copy AI system to copy the complete instructions, or download the ZIP.':'Extract the ZIP and open START.md.') +'</li><li><strong>Open your AI chat</strong>Paste the instructions or follow START.md in a compatible AI chat. Required tools and context limits vary by platform.</li><li><strong>Give it your task</strong>Provide the requested inputs, follow the workflow, and review the result before using it.</li></ol></section>';
  const actionBar=`<nav class="actions" aria-label="Product actions"><button id="copy-system" type="button" aria-label="${p.links.masterPrompt?'Copy Master Prompt':'Copy AI system'}" title="${p.links.masterPrompt?'Copy standalone Master Prompt':'Copy the complete portable system, then paste into your AI'}" data-copy-available="${p.prompt?'true':'false'}" disabled>${toolbarIcon('copy')}<span>${p.links.masterPrompt?'Copy Master Prompt':'Copy AI system'}</span></button>${p.links.masterPrompt?`<a href="${esc(local(p.links.masterPrompt))}" download aria-label="Download Master Prompt (MD)">${toolbarIcon('download')}<span>Master Prompt MD</span></a>`:''}<a class="zip" href="${esc(local(p.links.download))}" download aria-label="Download ZIP" title="Download ZIP">${toolbarIcon('download')}<span>Download ZIP</span></a><button id="favorite-system" type="button" aria-pressed="false" aria-label="Add to favorites" disabled>${toolbarIcon('favorite')}<span>Favorite</span></button><button id="share-system" type="button" aria-label="Share" title="Share" disabled>${toolbarIcon('share')}<span>Share</span></button></nav>`;
  const installButton=`<button id="install-page-app" class="install-page-app" type="button" aria-describedby="install-page-help" disabled><svg class="page-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M12 8v7m-3-3 3 3 3-3"/></svg><span>Install App</span></button>`;
  const compactLayout=Boolean(store||sales);
  const installHelp=`<p id="install-page-help" class="install-page-help" role="status" hidden></p>`;
  const activationUrl=p.activationRoot?site+'/'+p.activationRoot+'/ACTIVATE.md':null;
  const activationMetadata=activationUrl?'<link rel="alternate" type="text/markdown" title="Complete Portable AI activation file" href="'+esc(activationUrl)+'"><meta name="portable-activation" content="'+esc(activationUrl)+'">':'';
  const activationFallback=activationUrl?'<noscript><p>Portable AI activation: <a href="'+esc(activationUrl)+'">ACTIVATE.md — complete self-contained system</a>. Read the complete file, including its manifest and runtime instructions. No GitHub connector is required.</p></noscript>':'';
  const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#ffffff">
<title>${esc(title)} | Plug My Chat</title><meta name="description" content="${esc(w.description)}"><link rel="canonical" href="${esc(url)}">
${activationMetadata}
<meta property="og:type" content="website"><meta property="og:site_name" content="Plug My Chat"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(w.description)}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(cover)}">
<link rel="icon" href="/icons/plug.svg"><link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest"><link rel="stylesheet" href="/css/product-page.css?v=3"><link rel="stylesheet" href="/css/simple-hub.css?v=1"><link rel="stylesheet" href="/css/overview-boxes.css"><script defer src="/js/product-page.js?v=3"></script>
</head><body data-portable="${esc(p.id)}"><a class="skip-main" href="#sheet-main">Skip to product details</a>
${siteNav('',true)}
<main id="sheet-main" tabindex="-1"><article class="portable-landing">${landingContext}<header class="masthead landing-hero"><img src="${esc(local(p.cover))}" alt="${esc(displayName)} cover" width="1200" height="1800" fetchpriority="high"><div class="landing-hero-copy"><p class="landing-kicker">FREE REUSABLE AI WORKFLOW</p><h1>${esc(title)}</h1><p class="masthead-claim">${esc(w.claimLine||p.claim)}</p><p class="landing-description">${titleAndCopy}</p><div class="product-badges"><span class="badge-free">FREE DOWNLOAD</span><span class="type">${icon('package')}Portable AI System</span></div><p class="landing-explainer">A ready-to-use set of instructions for a specific AI task. Run it in a compatible AI chat; no native plugin installation. Personal-use license terms apply. AI service fees are separate.</p>${actionBar}</div></header>
${activationFallback}
${landingFacts}
${quickSteps}
${landingBenefits}
${landingSections}
${relatedMarkup(p,products,collections)}
</article><footer class="landing-footer"><p>Plug My Chat · An independent library of reusable AI workflows.</p><p>${esc(notice||'Emanuele BDC')} · <a href="https://emanuelebdc.com/">Emanuele BDC</a></p><a href="/" class="landing-back">Explore the catalog</a></footer></main>
<p id="page-status" role="status" hidden></p>
<dialog id="manual-copy" aria-label="Copy manually"><label for="manual-text">Select and copy the text</label><textarea id="manual-text" readonly rows="8"></textarea><form method="dialog"><button>Close</button></form></dialog>
<script>if(window.top===window){const beacon=document.createElement('script');beacon.src='https://static.cloudflareinsights.com/beacon.min.js';beacon.setAttribute('data-cf-beacon','{"token":"6834169f1c644019b7c37dadb8ce40b6","spa":false}');document.body.append(beacon);}</script></body></html>`;
  const dir='dist'+pathFor(p);await mkdir(dir,{recursive:true});await writeFile(dir+'index.html',html);
 }
 const home=await readFile('dist/index.html','utf8');
 if(selected.length){
  const links=selected.map(p=>'<li><a href="'+esc(pathFor(p))+'">'+esc(p.webPage.displayName||p.name)+'</a></li>').join('');
  const anchor='<noscript><nav aria-label="Portable product pages"><ul>'+links+'</ul></nav></noscript>';
  if(!home.includes('<main class="swiss-main">'))throw Error('Missing root catalog main');
  await writeFile('dist/index.html',home.replace('<main class="swiss-main">','<main class="swiss-main">'+anchor));
 }
 const urls=[site+'/',...selected.map(p=>site+pathFor(p))];
 await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'  <url><loc>'+esc(u)+'</loc></url>').join('\n')+'\n</urlset>\n');
 await writeFile('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml\n');
 console.log('PLUGMYCHAT: built '+selected.length+' standalone product page(s).');
}
