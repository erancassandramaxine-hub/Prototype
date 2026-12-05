import fs from 'node:fs';
import path from 'node:path';

const root = 'D:/Prototype Eran/da-prototype';
const research = path.join(root,'research');
const collectedAt = '2026-12-05';
const base = 'https://www.da.gov.ph';
function decode(s='') {
  const entities={nbsp:' ',amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",ndash:'–',mdash:'—',rsquo:'’',lsquo:'‘',ldquo:'“',rdquo:'”',hellip:'…'};
  return s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,code)=>String.fromCodePoint(code[0].toLowerCase()==='x'?parseInt(code.slice(1),16):Number(code))).replace(/&([a-z]+);/gi,(m,k)=>entities[k]??m);
}
const clean=s=>decode(s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')).trim();
const read=slug=>fs.readFileSync(path.join(research,slug+'.html'),'utf8').replace(/^\uFEFF/,'');
const article=slug=>(read(slug).match(/<article[^>]*>([\s\S]*?)<\/article>/i)||[])[1]||'';
const anchors=html=>[...html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)].map(m=>({title:clean(m[2]),url:decode(m[1])})).filter(x=>x.title&&/^https?:\/\//.test(x.url));
const unique=(items,key='url')=>[...new Map(items.map(x=>[x[key],x])).values()];
const slugify=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const home=read('homepage-source');
const homeLinks=unique(anchors(home));
const findLink=t=>homeLinks.find(x=>x.title===t)||homeLinks.find(x=>x.title.startsWith(t));
const sources=JSON.parse(fs.readFileSync(path.join(research,'downloaded-pages.json'),'utf8').replace(/^\uFEFF/,''))
  .map(x=>({id:x.id,title:x.title,url:x.url,collectedAt,status:x.downloaded?'retrieved':'unavailable'}));
sources.unshift({id:'home',title:'DA official portal',url:base+'/',collectedAt,status:'retrieved'});

const serviceSpecs=[
  {id:'accreditation',file:'service-accreditation',title:'Accreditation, Licensing, Registration & Other Related Services',summary:'Find the DA agency responsible for accreditation, licensing, registration, laboratory tests and regulatory services.',office:'DA bureaus and attached agencies',category:'Permits and registration',icon:'badge',audience:'Producers, enterprises and service providers'},
  {id:'agribusiness',file:'service-agribusiness',title:'Agribusiness and Marketing Assistance',summary:'Access market information, market linkages, product promotion and business development support.',office:'Agribusiness and Marketing Assistance Service (AMAS)',category:'Markets and enterprise',icon:'store',audience:'Farmers, fisherfolk, cooperatives and agri-based MSMEs',email:'amas@da.gov.ph',phone:'(632) 8920.2216 / 8920.4072-73 / 8920.4077 / 8926.8203',address:'1st Floor, DA OSEC Building, Elliptical Road, Diliman, Quezon City'},
  {id:'credit',file:'service-credit',title:'Agricultural Credit and Financing Programs',summary:'Explore SURE, KAYA, ANYO and ALERT ARBOs programs through the Agricultural Credit Policy Council.',office:'Agricultural Credit Policy Council (ACPC)',category:'Credit and financing',icon:'wallet',audience:'Farmers, fisherfolk and agricultural enterprises',email:'info@acpc.gov.ph',phone:'(02) 8634-3320 to 21; (02) 8634-3326',address:'28th Floor, One San Miguel Avenue Building, San Miguel Avenue cor. Shaw Boulevard, Pasig City 1605',agencyUrl:'https://acpc.gov.ph/'},
  {id:'information',file:'service-information',title:'Agriculture and Fisheries Information Services',summary:'Get information on DA programs, public information materials, media releases and referrals to the relevant agency.',office:'Agriculture and Fisheries Information Division (AFID)',category:'Information and guidance',icon:'book',audience:'Farmers, fisherfolk, media and the public',email:'afid@mail.da.gov.ph',phone:'(632) 8273.2474 / (632) 8928.8741',address:'DA OSEC Building, Elliptical Road, Diliman, Quezon City'},
  {id:'soils',file:'service-soils',title:'Soils and Water Services',summary:'Find soil assessment and mapping, laboratory services, soil conservation and water resource support.',office:'Bureau of Soils and Water Management (BSWM)',category:'Soil and water',icon:'leaf',audience:'Farmers, land managers and agricultural planners',email:'customers.center@bswm.da.gov.ph',phone:'(02) 8332.9534',address:'Elliptical Road, Diliman, Quezon City',agencyUrl:'https://www.bswm.da.gov.ph/'},
  {id:'projects',file:'service-projects',title:'Special Projects Coordination & Management Assistance',summary:'Get information and assistance on DA foreign-assisted and locally funded projects.',office:'Special Projects Coordination and Management Assistance Division (SPCMAD)',category:'Project assistance',icon:'layers',audience:'Project partners and implementing offices',email:'spcmad@da.gov.ph',phone:'(02) 8929-8189 / (02) 8927-8741 to 64',address:'DA OSEC Building, Elliptical Road, Diliman, Quezon City'},
  {id:'training',file:'service-training',title:'Training and Extension Services',summary:'Explore training, scholarships, extension programs, grants and e-learning through ATI.',office:'Agricultural Training Institute (ATI)',category:'Training and learning',icon:'graduation',audience:'Farmers, fisherfolk and extension workers',email:'director@ati.da.gov.ph',phone:'(02) 8929.8541 to 49',address:'ATI Building, Elliptical Road, Diliman, Quezon City',agencyUrl:'https://ati2.da.gov.ph/ati-main/content/'}
];
const services=serviceSpecs.map(s=>{
 const source=sources.find(x=>x.id===s.file);
 const raw=article(s.file);
 const body=s.id==='accreditation'?raw:raw.split(/DA (?:AGENCY|OFFICE) CONCERNED:/i)[0];
 const assistance=[...body.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map(m=>clean(m[1])).filter(Boolean);
 return {...s,url:source.url,sourceUrl:source.url,assistance,details:clean(body),contact:{email:s.email||null,phone:s.phone||null,address:s.address||null},collectedAt,requirementsNote:'Confirm current eligibility, requirements and application arrangements with the responsible DA office.'};
});

const regionNames=['BARMM','CAR','Region I','Region II','Region III','Region IV-A – CALABARZON','MIMAROPA Region','Region V','Region VI','Region VII','Region VIII','Region IX','Region X','Region XI','Region XII','Region XIII'];
const bureauNames=['Agricultural Training Institute','Bureau of Agricultural and Fisheries Engineering','Bureau of Agriculture and Fisheries Standards','Bureau of Animal Industry','Bureau of Agricultural Research','Bureau of Fisheries and Aquatic Resources','Bureau of Plant Industry','Bureau of Soils and Water Management','Philippine Rubber Research Institute'];
const agencyNames=['Agricultural Credit Policy Council','Fertilizer and Pesticide Authority','National Fisheries Research and Development Institute','National Meat Inspection Service','Philippine Carabao Center','Philippine Center for Postharvest Development and Mechanization','Philippine Council for Agriculture and Fisheries','Philippine Fiber Industry Development Authority'];
const corporationNames=['National Dairy Authority','National Food Authority','National Irrigation Administration','National Tobacco Administration','Philippine Coconut Authority','Philippine Crop Insurance Corporation','Philippine Fisheries Development Authority','Philippine Rice Research Institute','Sugar Regulatory Administration'];
const offices=[];
for(const [category,names] of [['Regional field offices',regionNames],['Bureaus',bureauNames],['Attached agencies',agencyNames],['Attached corporations',corporationNames]]) {
 for(const title of names){const found=findLink(title);if(found)offices.push({id:slugify(title),title:found.title,name:found.title,url:found.url,sourceUrl:base+'/',type:category,category,region:category==='Regional field offices'?title:'National',summary:`Official ${category.toLowerCase().replace(/s$/,'')} website.`,collectedAt});}
}

const pubSource=sources.find(x=>x.id==='publications').url;
const sourceVerificationPath=path.join(research,'source-verification.json');
const sourceVerification=fs.existsSync(sourceVerificationPath)?JSON.parse(fs.readFileSync(sourceVerificationPath,'utf8').replace(/^\uFEFF/,'')):[];
const publications=unique(anchors(article('publications'))).filter(x=>!/mailto:/.test(x.url)).map((x,i)=>{
const ext=(x.url.split('?')[0].match(/\.([a-z0-9]+)$/i)||[])[1];
const verified=sourceVerification.find(s=>s.url===x.url&&s.statusCode===200);
const bytes=verified?.bytes?Number(verified.bytes):null;
return {id:'publication-'+String(i+1).padStart(2,'0'),title:x.title,summary:'Official DA publication. Open the source document to read the complete resource.',url:x.url,sourceUrl:pubSource,format:ext?ext.toUpperCase():'External document',size:bytes?`${(bytes/1024/1024).toFixed(2)} MB`:null,bytes,category:'Publications',year:(x.url.match(/uploads\/(20\d{2})\//)||[])[1]||null,yearBasis:'Upload path, not a verified publication date',collectedAt};
});
const downloadSource=sources.find(x=>x.id==='downloads').url;
const downloads=[];
for(const m of article('downloads').matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
 const cells=[...m[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(c=>c[1]);
 if(cells.length<3)continue;
 const link=anchors(cells[1])[0];if(!link)continue;
 const ext=(link.url.split('?')[0].match(/\.([a-z0-9]+)$/i)||[])[1];
 downloads.push({id:'download-'+String(downloads.length+1).padStart(2,'0'),title:link.title,summary:`Form or reference from ${clean(cells[0])}.`,office:clean(cells[0]),category:clean(cells[0]),url:link.url,sourceUrl:downloadSource,format:ext?ext.toUpperCase():'External document',size:clean(cells[2])||null,collectedAt});
}

const transparencyTitles=['8888 Citizen’s Complaint Hotline','Invitation to Bid','Award of Contracts','Procurement Monitoring Report','Citizen’s Charter','Job Opportunities','DA Freedom of Information (FOI) Manual'];
const transparency=transparencyTitles.map(findLink).filter(Boolean).map(x=>({id:slugify(x.title),title:x.title,url:x.url.replace('http://www.da.gov.ph','https://www.da.gov.ph'),sourceUrl:base+'/',summary:`Access official DA ${x.title.toLowerCase()} information.`,category:/Bid|Contract|Procurement/.test(x.title)?'Procurement':'Public accountability',collectedAt}));
const laws=unique([...homeLinks.filter(x=>x.url.includes('/laws-and-issuances/')),findLink('Joint Department Circulars')].filter(Boolean)).map(x=>({id:slugify(x.title),title:x.title,url:x.url,sourceUrl:base+'/',summary:`Browse official ${x.title.toLowerCase()} in the DA archive.`,category:'Laws and issuances',collectedAt}));

const news=[];
const newsImageMapPath=path.join(research,'news-image-map.json');
const newsImageMap=fs.existsSync(newsImageMapPath)?JSON.parse(fs.readFileSync(newsImageMapPath,'utf8').replace(/^\uFEFF/,'')):[];
for(const m of home.matchAll(/<li class="rpwe-li[^>]*>([\s\S]*?)<\/li>/g)){
const titleMatch=m[1].match(/<h3[^>]*>([\s\S]*?)<\/h3>/);
const link=titleMatch?anchors(titleMatch[1])[0]:null;if(!link)continue;
const imageUrl=(m[1].match(/<img[^>]*src="([^"]+)"/)||[])[1]||null;
const id=slugify(link.title);
const newsFile=path.join(research,'news-'+id+'.html');
const newsArticle=fs.existsSync(newsFile)?article('news-'+id):'';
const paragraphs=[...newsArticle.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(p=>clean(p[1])).filter(Boolean);
const localImage=newsImageMap.find(x=>x.id===id);
news.push({id,title:link.title,summary:paragraphs[0]||'Read the complete DA news release for details and context.',paragraphs,body:paragraphs.join('\n\n'),url:link.url,sourceUrl:link.url,date:(m[1].match(/datetime="([^"]+)"/)||[])[1]?.slice(0,10)||null,category:/fish/.test(link.title)?'Fisheries':/price|inflation/.test(link.title)?'Food and markets':'Agriculture',image:localImage?.image||(link.title.includes('Pantabangan')?'event-fish.jpg':null),imageUrl:localImage?.url||imageUrl?.replace(/-45x45(?=\.)/,''),collectedAt});
sources.push({id:'news-'+id,title:link.title,url:link.url,collectedAt,status:newsArticle?'retrieved':'metadata only'});
}

const gallerySpecs=[
 ['hero-agriculture.jpg','Second Dry Season Harvest Festival in Nueva Ecija','2025-08-12','Harvest and production'],
 ['event-harvest.jpg','Harvest Festival in Candaba','2024-02-03','Harvest and production'],
 ['event-kadiwa.jpg','3rd KADIWA ng Pangulo Expo 2026 at World Trade Center','2026-10-08','Markets and enterprise'],
 ['event-pagsibol.jpg','Launching of Pagsibol 2026: Philippine Horticulture and Urban Agriculture Summit','2026-10-06','Training and innovation'],
 ['event-coastal.jpg','Turnover of Livelihood Assistance to Coastal Communities in Sorsogon','2026-10-02','Fisheries'],
 ['event-rice.jpg','Inauguration of Rice Processing Facility in Cabanatuan City','2026-09-17','Harvest and production'],
 ['event-seed.jpg','Launch of DA-BPI National Seed Reserve Facility','2026-07-02','Training and innovation'],
 ['event-tree-planting.jpg','National Disaster Resilience Month Opening Activities','2026-07-06','Climate and resilience']
];
const gallery=gallerySpecs.map(([image,title,date,category],i)=>{const link=findLink(title);return{id:'album-'+String(i+1).padStart(2,'0'),title:link?.title||title,image,date,category,url:link?.url||base+'/',sourceUrl:link?.url||base+'/',attribution:'Department of Agriculture, Philippines',collectedAt};});

const contacts={
title:'Contact the Department of Agriculture',address:'Elliptical Road, Diliman, Quezon City, 1100',phone:'+63 (2) 8928-8741 to 64',additionalPhone:'+63 (2) 8273-2474',hotline:'1381',
emails:[{label:'General and technical documents',email:'osec.official@da.gov.ph',purpose:'For general / technical documents'},{label:'Invitations and appointments',email:'osec.invitation@da.gov.ph',purpose:'For invitations / appointments, meeting requests, and courtesy call'}],
channels:[{label:'General and technical documents',value:'osec.official@da.gov.ph',href:'mailto:osec.official@da.gov.ph'},{label:'Invitations and appointments',value:'osec.invitation@da.gov.ph',href:'mailto:osec.invitation@da.gov.ph'},{label:'DA hotline',value:'1381',href:'tel:1381'},{label:'Trunkline',value:'+63 (2) 8928-8741 to 64',href:'tel:+63289288741'}],
sourceUrl:base+'/contact-us/',collectedAt,
social:anchors(article('contact')).filter(x=>/facebook\.com|tiktok\.com|instagram\.com|youtube\.com|x\.com/.test(x.url))
};
const about={
mandate:'The Department of Agriculture promotes agricultural development through policy frameworks, public investments and support services for domestic and export-oriented enterprises.',
mission:'Help and empower farming and fishing communities and the private sector to produce enough accessible, affordable, safe and nutritious food for every Filipino, and a decent income for all.',
vision:'A modernized agriculture and fisheries sector and a diversified rural economy that is dynamic, technologically advanced and internationally competitive.',
history:'The Department of Agriculture and Manufacturing was formed in June 1898, shortly after Philippine independence was proclaimed. Its structure and name developed over subsequent administrations into the present Department of Agriculture.',
mandateSource:base+'/about-us/mandate/',historySource:base+'/about-us/history/',
mandateFull:clean(article('about-mandate')),historyFull:clean(article('about-history')),
links:unique(homeLinks.filter(x=>x.url.includes('/about-us/'))),collectedAt
};

const content={collectedAt,scope:'National DA public portal main sections. External agency websites are catalogued as official links; historical archives and linked document contents are not exhaustively mirrored.',services,about,offices,publications,downloads,transparency,laws,contacts,news,gallery,sources};
fs.writeFileSync(path.join(root,'data/content.json'),JSON.stringify(content,null,2)+'\n');
fs.writeFileSync(path.join(research,'sources.json'),JSON.stringify(sources,null,2)+'\n');
const records=[...services.map(x=>({...x,section:'Services'})),...offices.map(x=>({...x,section:'Offices'})),...publications.map(x=>({...x,section:'Publications'})),...downloads.map(x=>({...x,section:'Downloads'})),...transparency.map(x=>({...x,section:'Transparency'})),...laws.map(x=>({...x,section:'Laws and issuances'})),...news.map(x=>({...x,section:'News'})),...gallery.map(x=>({...x,section:'Gallery'}))];
const csvCell=x=>'"'+String(x??'').replace(/"/g,'""')+'"';
const columns=['section','id','title','url','sourceUrl','format','size','collectedAt','status'];
fs.writeFileSync(path.join(research,'content-inventory.csv'),[columns.join(','),...records.map(r=>columns.map(c=>csvCell(c==='status'?'imported metadata':r[c])).join(','))].join('\r\n')+'\r\n');
fs.writeFileSync(path.join(research,'coverage.txt'),`DA prototype content collection\nCollected ${collectedAt}\n\n${records.length} indexed content records across ${sources.length} source pages.\nSeven service-category overview pages, official public contact channels, mandate/history, publication links, downloadable forms and sizes, official office directory links, transparency and issuance categories, current homepage news and selected event photography are included.\n\nCoverage limits\nHistorical news and legal-document archives have not been exhaustively copied. External regional/attached-agency pages are official outbound links. Linked PDF contents and ongoing availability have not been audited. Publication year values derive from the upload URL and are not asserted as verified issue dates. No live pricing feed or application workflow is represented.\n`);
console.log(JSON.stringify({services:services.length,offices:offices.length,publications:publications.length,downloads:downloads.length,transparency:transparency.length,laws:laws.length,news:news.length,gallery:gallery.length,records:records.length},null,2));
