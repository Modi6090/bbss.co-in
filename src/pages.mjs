import {articles, portals, checklists} from './content.mjs';
import {firm, services, partners, offices} from './data/firmData.mjs';
import {escapeHtml, icon, link, action, intro, banner, card} from './ui.mjs';

const section = (body, classes='') => `<section class="wrap section ${classes}">${body}</section>`;
const grid = (body, classes='') => `<div class="grid ${classes}">${body}</div>`;
const copy = body => section(`<div class="prose">${body}</div>`);
const list = items => `<ul>${items.map(item=>`<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
const serviceGrid = entries => grid(entries.map(({id,title,icon:symbol,description})=>card(`/services/${id}/`,title,symbol,description)).join(''));
const tools = [
 ['/resources/gst-calculator/','GST Calculator','calculator','Calculate GST inclusive or exclusive amounts.'],
 ['/resources/document-checklist/','Document Checklist','check','Prepare and print your own checklist.'],
 ['/knowledge/','Knowledge Centre','book','Guides, articles and practical resources.'],
 ['/resources/official-portals/','Official Portals','external','Quick links to key government websites.'],
];
const portrait = ({name,portrait:src}, studio=false) => `<div class="portrait">${src?`<img src="${studio?src.replace(/\.webp$/,'-studio.webp'):src}" alt="${name}" width="436" height="${studio?480:564}" loading="lazy" decoding="async">`:icon('user')}</div>`;
const leadership = (studio=false) => grid(partners.map(partner=>`<a class="partner" href="/partners/${partner.id}/">${portrait(partner,studio)}<div class="partner-label"><div><strong>${partner.name}</strong><span>${partner.years} years of experience</span></div><span aria-hidden="true">→</span></div></a>`).join(''),'four');
const officeGrid = (detail=false) => grid(offices.map(({id,city,role,address})=>{
 const directions = 'https://www.google.com/maps/search/?api=1&amp;query='+encodeURIComponent(address);
 return `<article class="office"${detail?` id="${id}"`:''}>${icon('pin')}<h3>${city}</h3><p>${role}</p><address>${address}</address>${action(directions,'Get directions', 'text-link')}</article>`;
}).join(''),'four offices');
const about = includeLink => `<div class="about-grid"><div class="photo"><img src="/assets/meeting-room.webp" alt="Meeting room with city views" width="427" height="195" loading="lazy" decoding="async"></div><div><p class="eyebrow">About BBSS &amp; Co.</p><h2>Chartered Accountants</h2><p class="firm-registration">Firm Registration Number ${firm.registration}</p><p>${escapeHtml(firm.introduction)}</p><p>${firm.approach}</p>${includeLink?action('/about/','About the Firm','button'):''}</div></div>`;
const expertise = [
 ['Audit and reporting','Audit planning, financial statements and group reporting.','audit-assurance'],
 ['Tax compliance and disputes','Income-tax reporting, GST reconciliations, notices and appeals.','gst-indirect-tax'],
 ['Governance and growth','Corporate governance, fundraising, listing readiness and post-listing support.','company-regulatory'],
];
const industries = [
 ['Manufacturing & Distribution','Stock and operational audits, working capital and export finance.','business-advisory'],
 ['Retail & E-commerce','Sales and GST return reconciliations, invoicing and input tax credit records.','gst-indirect-tax'],
 ['Professional Services','Bookkeeping, closing, management reporting and tax records.','accounting-compliance'],
 ['Start-ups & Growing Businesses','Incorporation, DPIIT and Udyam registrations, and investor readiness.','company-regulatory'],
];
const industryGrid = grid(industries.map(([name,description,id])=>card('/services/'+id+'/',name,'building',description)).join(''),'two');
const stats = [
 ['chart',firm.years,'Years in Practice'],['people',partners.length,'Experienced Partners'],['pin',offices.length,'Office Locations'],['case','Comprehensive','Professional Services'],
];
const articleCards = (entries, heading='h2') => grid(entries.map(([id,category,title,description])=>`<article class="detail-card article-card" data-category="${category}"><p class="eyebrow">${category}</p><${heading}>${link('/knowledge/'+id+'/',title,'')}</${heading}><p>${description}</p>${action('/knowledge/'+id+'/','Read article')}</article>`).join(''),'two');
const home = `<section class="hero"><img src="/assets/architecture.webp" alt="Modern office building with a glass and stone façade" class="hero-image" width="529" height="286" fetchpriority="high"><div class="wrap hero-inner"><div class="hero-copy"><p class="eyebrow">${firm.designation}</p><h1>Clarity. Compliance.<br> Confidence.</h1><p>Comprehensive financial, taxation, audit and advisory solutions<br class="desktop-break"> for businesses, promoters and individuals.</p><div class="actions">${action('/contact/','Book a Consultation','button')}${link('/services/','Explore Our Services','button secondary')}</div></div></div></section>
<section class="stats" aria-label="Firm at a glance"><div class="wrap stats-grid">${stats.map(([symbol,label,value])=>`<div>${icon(symbol)}<span><strong>${label}</strong><br>${value}</span></div>`).join('')}</div></section>
${section(about(true),'about-section')}
${section(`<h2>Our Expertise</h2>${grid(expertise.map(([name,description,id])=>card('/services/'+id+'/',name,'check',description)).join(''))}`)}
${section(`<div class="inline-heading"><h2>Professional Services</h2>${action('/services/','View All Services')}</div>${serviceGrid(services)}`,'service-section')}
${section(`<div class="inline-heading"><h2>Meet Our Partners</h2>${action('/partners/','Meet Our Leadership')}</div>${leadership(true)}`,'home-partners')}
${section(`<div class="inline-heading"><h2>Industries and Business Support</h2>${action('/industries/','Explore Business Support')}</div>${industryGrid}`)}
${section(`<h2>Our Office Locations</h2>${officeGrid()}`)}
<section class="resource-strip"><div class="wrap resource-grid"><div><h2>Tools &amp; Resources</h2><p>Calculators, checklists and official compliance portals.</p></div>${tools.map(([url,name,symbol,description])=>`<a href="${url}">${icon(symbol)}<strong>${name}</strong><span>${description}</span></a>`).join('')}</div></section>
${section(`<div class="inline-heading"><h2>Knowledge Centre</h2>${action('/knowledge/','Browse Articles')}</div>${articleCards(articles.slice(0,2),'h3')}`)}
${banner()}`;

export const pages = new Map();
function page(path,title,description,body,label='BBSS &amp; Co.') {
 pages.set(path,{title,description,body:path==='/' ? body : intro(label,title,description)+body});
}
page('/','Home','BBSS &amp; Co. Chartered Accountants. Audit, tax, corporate law and finance advisory across four offices in India.',home);
page('/about/','About Us','Meet BBSS &amp; Co., a chartered accountancy partnership advising promoters, boards and management teams.',
 section(about(false),'about-section')+copy(`<h2>Our practice</h2><p>The firm has ${firm.years} years in practice and serves clients from Ranchi, Kolkata, New Delhi and Bengaluru.</p><div class="actions">${link('/partners/','Our Partners','button secondary')}${link('/contact/#offices','Our Offices','button secondary')}</div>`)+banner());
page('/partners/','Our Partners','Meet the four partners at BBSS &amp; Co. and explore their qualifications, experience and areas of practice.',section(leadership())+banner(),'Leadership');
for (const partner of partners) {
 const {id,name,designation,years,bio,expertise,responsibilities} = partner;
 const related = services.filter(service=>partner.services.includes(service.id));
 page('/partners/'+id+'/',name,`Partner · ${designation} · ${years} years of experience`,
   section(`<div class="profile-layout">${portrait(partner)}<div class="prose"><h2>Professional biography</h2><p>${bio}</p><h2>Areas of expertise</h2>${list(expertise)}<h2>Responsibilities</h2><dl class="responsibilities">${responsibilities.map(([area,detail])=>`<dt>${area}</dt><dd>${detail}</dd>`).join('')}</dl>${action('/contact/?partner='+id,'Enquire About This Practice','button')}</div></div>`)+
   section(`<h2>Related services</h2>${serviceGrid(related)}`),'Our Partners');
}
page('/services/','Professional Services','Explore nine practice areas, from audit and tax to corporate law, project finance and certifications.',section(serviceGrid(services))+banner(),'Our Services');
for (const {id,title,description,scope,benefit,qualification,additional} of services) {
 page(`/services/${id}/`,title,description,copy(`<h2>Scope of services</h2>${list(scope)}${additional?`<h2>${additional.title}</h2>${list(additional.scope)}`:''}${qualification?`<p>${qualification}</p>`:''}<h2>How this helps</h2><p>${benefit}</p>${action('/contact/?service='+id,'Enquire About This Service','button')}`)+section(`<h2>Other services</h2>${serviceGrid(services.filter(service=>service.id!==id))}`),'Our Services');
}
page('/industries/','Industries and Business Support','Explore audit, tax, reporting and finance support for different business needs.',section(industryGrid)+banner());
page('/resources/','Tools &amp; Resources','Use practical tools and public resources to organise your financial and compliance work.',section(grid(tools.map(item=>card(...item)).join(''),'two')));
page('/resources/gst-calculator/','GST Calculator','Work out the taxable amount, GST and total for inclusive or exclusive pricing.',
 copy(`<form id="gst" class="tool"><label for="amount">Amount (₹)</label><input id="amount" name="amount" type="text" inputmode="decimal" required pattern="[0-9]+([.][0-9]{1,2})?" maxlength="17" placeholder="1000.00" aria-describedby="amount-help"><small id="amount-help">Use digits and up to two decimal places.</small><label for="rate">GST rate</label><select id="rate" name="rate">${['0','0.25','1','1.5','3','5','12','18','28','40'].map(rate=>`<option value="${rate}" ${rate==='18'?'selected':''}>${rate}%</option>`).join('')}</select><label for="mode">Pricing</label><select id="mode" name="mode"><option value="exclusive">Exclusive of GST</option><option value="inclusive">Inclusive of GST</option></select><button class="button" type="submit">Calculate GST</button><dl class="results" id="gst-results" aria-live="polite" hidden><dt>Taxable amount</dt><dd id="base"></dd><dt>GST amount</dt><dd id="tax"></dd><dt>Total</dt><dd id="total"></dd></dl></form><p>Choose the rate that applies to your transaction. Amounts are rounded to the nearest paisa.</p>`),'Resources');
page('/resources/document-checklist/','Document Checklist','Choose a category, track what you’ve gathered and print or save a PDF copy.',
 copy(`<div class="tool" id="checklist"><label for="category">Category</label><select id="category">${Object.keys(checklists).map((name,i)=>`<option value="list-${i}">${name}</option>`).join('')}</select><label for="progress">Completion</label><progress id="progress" value="0" max="4"></progress><p id="completion" role="status">0 of 4 complete</p>${Object.entries(checklists).map(([name,items],i)=>`<fieldset id="list-${i}" ${i?'hidden':''}><legend>${name} documents</legend>${items.map(item=>`<label class="tick"><input type="checkbox" autocomplete="off"> ${item}</label>`).join('')}</fieldset>`).join('')}<button class="button" type="button" id="print-checklist">Print or Save PDF</button></div><p>Your selections stay on this page in this browser. Reloading clears them.</p>`),'Resources');
page('/resources/official-portals/','Official Portals','Find government and professional portals for filings, records and guidance.',
 section(grid(portals.map(([name,url,description])=>`<a class="card" href="${url}" target="_blank" rel="noopener noreferrer">${icon('external')}<span><strong>${name}</strong><span class="description">${description} · Opens in a new tab</span></span></a>`).join(''),'two')),'Resources');
page('/knowledge/','Knowledge Centre','Practical guides to GST, taxation, audit and business compliance.',
 section(`<div class="filters"><label>Search articles<input id="article-search" type="search" placeholder="Search by topic or title"></label><label>Category<select id="article-category"><option value="">All categories</option>${articles.map(([,category])=>`<option>${category}</option>`).join('')}</select></label></div><p id="article-status" role="status"></p>${articleCards(articles)}`));
for (const [id,category,title,description,paragraphs] of articles) {
 page('/knowledge/'+id+'/',title,description,copy(`<h2>What to prepare</h2>${paragraphs.map(text=>`<p>${text}</p>`).join('')}${action('/knowledge/','All Articles')}`)+section(`<h2>Related articles</h2>${articleCards(articles.filter(([other])=>other!==id).slice(0,2))}`),category);
}
page('/careers/','Careers','Explore professional and training enquiries with BBSS &amp; Co.',
 copy(`<h2>Express your interest</h2><p>Tell us which office and area of practice interest you, and whether you’re seeking articleship or a professional role.</p>${action('/contact/?topic=careers','Prepare a Careers Enquiry','button')}`));
page('/contact/','Contact Us','Find a BBSS &amp; Co. office or prepare an enquiry about audit, tax, GST and advisory services.',
 section(`<div class="contact-grid"><div><h2>Speak with our team</h2><p>Use the office addresses below to find your nearest branch. You can prepare an enquiry here and copy it to share with the firm.</p><p>Keep sensitive financial records out of your initial enquiry.</p>${action('#offices','View Office Locations')}</div><form class="tool" id="enquiry"><label for="name">Your name</label><input id="name" name="name" required maxlength="100" autocomplete="name"><label for="service">Area of support</label><select id="service" name="service"><option value="">General enquiry</option>${services.map(({id,title})=>`<option value="${id}">${title}</option>`).join('')}<option value="careers">Careers</option></select><label for="partner">Partner (optional)</label><select id="partner" name="partner"><option value="">Any partner</option>${partners.map(({id,name})=>`<option value="${id}">${name}</option>`).join('')}</select><label for="message">Your message</label><textarea id="message" name="message" required maxlength="1200" rows="5"></textarea><button class="button" type="submit">Prepare Enquiry</button><div id="enquiry-output" hidden><label for="enquiry-draft">Enquiry draft</label><textarea id="enquiry-draft" rows="5" readonly></textarea><button class="button secondary" type="button" id="copy-enquiry">Copy Enquiry</button></div><p id="enquiry-status" role="status">Your draft stays in this browser.</p></form></div>`)+section(`<h2 id="offices">Office Locations</h2>${officeGrid(true)}`));
page('/privacy/','Privacy Policy','How this website handles your calculator, checklist and enquiry information.',
 copy('<h2>Information you enter</h2><p>The calculator, checklist and article search run in your browser. The website does not upload your entries or save checklist selections after a reload.</p><h2>Email enquiries</h2><p>The enquiry form formats a draft in your browser. If you copy and share it, the information you include is handled by the channel you choose.</p><h2>Hosting and external sites</h2><p>The hosting provider may record standard request logs. External portals have their own privacy policies.</p>'));
page('/terms/','Terms of Use','Terms for using the website, resources and tools from BBSS &amp; Co.',
 copy('<h2>General information</h2><p>The resources and calculator provide general information. Confirm the requirements and rates that apply to your circumstances before relying on them for a filing or payment.</p><h2>Professional engagements</h2><p>Using the site or sending an enquiry does not establish an engagement. The firm and client agree terms separately before work starts.</p><h2>External resources</h2><p>Government and professional portals control the information and services on their own websites.</p>'));
