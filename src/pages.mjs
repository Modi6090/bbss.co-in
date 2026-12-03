import {email, telephone, services, partners, offices, articles, portals, checklists} from './content.mjs';
import {icon, link, action, intro, banner, card} from './ui.mjs';

const section = (body, classes='') => `<section class="wrap section ${classes}">${body}</section>`;
const grid = (body, classes='') => `<div class="grid ${classes}">${body}</div>`;
const copy = body => section(`<div class="prose">${body}</div>`);
const list = items => `<ul>${items.map(item=>`<li>${item}</li>`).join('')}</ul>`;
const servicesGrid = grid(services.map(([id,name,symbol,description])=>card(`/services/${id}/`,name,symbol,description)).join(''));
const tools = [
 ['/resources/gst-calculator/','GST Calculator','calculator','Calculate GST inclusive or exclusive amounts.'],
 ['/resources/document-checklist/','Document Checklist','check','Prepare and print your own checklist.'],
 ['/knowledge/','Knowledge Centre','book','Guides, articles and practical resources.'],
 ['/resources/official-portals/','Official Portals','external','Quick links to key government websites.'],
];
const leadership = grid(partners.map(name=>`<a class="partner" href="/partners/#${slug(name)}"><div class="portrait">${icon('user')}</div><div class="partner-label"><div><strong>CA ${name}</strong><span>Partner</span></div><span aria-hidden="true">→</span></div></a>`).join(''),'four');
function slug(label) { return label.toLowerCase().replaceAll('.','').replaceAll(' ','-'); }
const officeGrid = (detail=false) => grid(offices.map((city,index)=>{
 const id = slug(city);
 const role = index===0?'Head Office':'Branch Office';
 return `<article class="office"${detail?` id="${id}"`:''}>${icon('pin')}<h3>${city}</h3><p>${role}</p>${detail?action('mailto:'+email+'?subject='+encodeURIComponent(city+' office enquiry'),'Ask for office details'):action('/contact/#'+id,'View Details')}</article>`;
}).join(''),'four offices');
const about = `<div class="about-grid"><div class="photo"><img src="/assets/meeting-room.webp" alt="Meeting room with a laptop and city views" width="427" height="195" loading="lazy" decoding="async"></div><div><p class="eyebrow">About BBSS &amp; Co.</p><h2>A Trusted Chartered<br class="desktop-break"> Accountancy Firm</h2><p>BBSS &amp; Co. is a partnership firm of Chartered Accountants with a client-focused approach, combining professional expertise with practical, business-oriented solutions.</p><ul class="highlights">${['Experienced Leadership','Multi-City Presence','Industry-Focused Expertise','Commitment to Compliance'].map(item=>`<li>${icon('check')}${item}</li>`).join('')}</ul>${action('/about/','Know More About Us','button')}</div></div>`;
const stats = [
 ['people','4','Partners'],['pin','4','Offices'],['case','Comprehensive','Services'],['layers','Multi-Industry','Experience'],
];
const home = `<section class="hero"><img src="/assets/architecture.webp" alt="Modern office building with a glass and stone façade" class="hero-image" width="529" height="286" fetchpriority="high"><div class="wrap hero-inner"><div class="hero-copy"><p class="eyebrow">Chartered Accountants</p><h1>Clarity. Compliance.<br> Confidence.</h1><p>Comprehensive financial, taxation and advisory solutions<br class="desktop-break"> for businesses, professionals and individuals across India.</p><div class="actions">${action('/contact/','Book a Consultation','button')}${link('/services/','Explore Our Services','button secondary')}</div></div></div></section>
<section class="stats" aria-label="Firm at a glance"><div class="wrap stats-grid">${stats.map(([symbol,label,value])=>`<div>${icon(symbol)}<span><strong>${label}</strong><br>${value}</span></div>`).join('')}</div></section>
${section(`<div class="section-heading"><div><p class="eyebrow">Our Services</p><h2>Professional Services<br> Tailored to Your Needs</h2></div><div><p>A wide range of assurance, tax, compliance and advisory services to help you stay compliant and grow with confidence.</p>${action('/services/','View All Services')}</div></div>${servicesGrid}`,'service-section')}
${section(about,'about-section')}
${section(`<div class="inline-heading"><h2 class="eyebrow">Our Partners</h2>${action('/partners/','Meet Our Leadership')}</div>${leadership}`)}
${section(`<div class="presence"><div><p class="eyebrow">Our Presence</p><h2>Across Four Major Cities</h2></div>${officeGrid()}</div>`)}
<section class="resource-strip"><div class="wrap resource-grid"><div><h2>Tools &amp; Resources</h2><p>Practical tools and trusted resources to simplify compliance and decision-making.</p></div>${tools.map(([url,name,symbol,description])=>`<a href="${url}">${icon(symbol)}<strong>${name}</strong><span>${description}</span></a>`).join('')}</div></section>${banner()}`;

export const pages = new Map();
function page(path,title,description,body,label='BBSS &amp; Co.') {
 pages.set(path,{title,description,body:path==='/' ? body : intro(label,title,description)+body});
}
page('/','Home','Chartered accountancy, audit, tax, GST and advisory services from BBSS &amp; Co.',home);
page('/about/','About Us','Meet BBSS &amp; Co., a chartered accountancy partnership serving businesses, professionals and individuals.',
 copy(`<h2>Our approach</h2><p>We help clients organise their financial records, understand their reporting obligations and plan the next steps for their business. We agree the scope of each engagement and the information needed before work begins.</p><div class="actions">${link('/partners/','Our Partners','button secondary')}${link('/contact/#offices','Our Offices','button secondary')}</div>`)+section(about.replace(action('/about/','Know More About Us','button'),''))+banner());
page('/partners/','Our Partners','Meet the partners listed in the BBSS &amp; Co. firm profile.',
 section(grid(partners.map(name=>`<article class="detail-card" id="${slug(name)}"><div class="portrait">${icon('user')}</div><h2>CA ${name}</h2><p>Partner</p>${action('mailto:'+email+'?subject='+encodeURIComponent('Enquiry for CA '+name),'Send an enquiry')}</article>`).join(''),'four'))+banner(),'Leadership');
page('/services/','Professional Services','Explore the firm’s audit, taxation, accounting, GST and advisory services.',section(servicesGrid)+banner(),'Our Services');
for (const [id,name,,description,scope] of services) {
 page(`/services/${id}/`,name,description,copy(`<h2>How we can help</h2>${list(scope)}<h2>Before the first conversation</h2><p>Have your entity type, relevant reporting period and any upcoming deadlines to hand. We can use those details to agree what to review and what records to prepare.</p>${action('/contact/?service='+id,'Discuss Your Requirements','button')}`)+section(`<h2>Other services</h2>${servicesGrid}`),'Our Services');
}
const industries = [
 ['Manufacturing & Distribution','Inventory valuation, transaction documentation and reporting controls.','audit-assurance'],
 ['Retail & E-commerce','Sales reconciliations, marketplace statements and indirect tax records.','gst-indirect-tax'],
 ['Professional Services','Income and expense records, cash-flow reporting and compliance planning.','taxation'],
 ['Start-ups & Growing Businesses','Entity structure, management reporting and the basics of statutory compliance.','company-regulatory'],
];
page('/industries/','Industries','Explore financial, tax and reporting needs across different sectors.',section(grid(industries.map(([name,description,id])=>card('/services/'+id+'/',name,'building',description)).join(''),'two'))+banner());
page('/resources/','Tools &amp; Resources','Use practical tools and public resources to organise your financial and compliance work.',section(grid(tools.map(item=>card(...item)).join(''),'two')));
page('/resources/gst-calculator/','GST Calculator','Work out the taxable amount, GST and total for inclusive or exclusive pricing.',
 copy(`<form id="gst" class="tool"><label for="amount">Amount (₹)</label><input id="amount" name="amount" type="text" inputmode="decimal" required pattern="[0-9]+([.][0-9]{1,2})?" maxlength="17" placeholder="1000.00" aria-describedby="amount-help"><small id="amount-help">Use digits and up to two decimal places.</small><label for="rate">GST rate</label><select id="rate" name="rate">${['0','0.25','1','1.5','3','5','12','18','28','40'].map(rate=>`<option value="${rate}" ${rate==='18'?'selected':''}>${rate}%</option>`).join('')}</select><label for="mode">Pricing</label><select id="mode" name="mode"><option value="exclusive">Exclusive of GST</option><option value="inclusive">Inclusive of GST</option></select><button class="button" type="submit">Calculate GST</button><dl class="results" id="gst-results" aria-live="polite" hidden><dt>Taxable amount</dt><dd id="base"></dd><dt>GST amount</dt><dd id="tax"></dd><dt>Total</dt><dd id="total"></dd></dl></form><p>Choose the rate that applies to your transaction. Amounts are rounded to the nearest paisa.</p>`),'Resources');
page('/resources/document-checklist/','Document Checklist','Choose a category, track what you’ve gathered and print or save a PDF copy.',
 copy(`<div class="tool" id="checklist"><label for="category">Category</label><select id="category">${Object.keys(checklists).map((name,i)=>`<option value="list-${i}">${name}</option>`).join('')}</select><label for="progress">Completion</label><progress id="progress" value="0" max="4"></progress><p id="completion" role="status">0 of 4 complete</p>${Object.entries(checklists).map(([name,items],i)=>`<fieldset id="list-${i}" ${i?'hidden':''}><legend>${name} documents</legend>${items.map(item=>`<label class="tick"><input type="checkbox" autocomplete="off"> ${item}</label>`).join('')}</fieldset>`).join('')}<button class="button" type="button" id="print-checklist">Print or Save PDF</button></div><p>Your selections stay on this page in this browser. Reloading clears them.</p>`),'Resources');
page('/resources/official-portals/','Official Portals','Find government and professional portals for filings, records and guidance.',
 section(grid(portals.map(([name,url,description])=>`<a class="card" href="${url}" target="_blank" rel="noopener noreferrer">${icon('external')}<span><strong>${name}</strong><span class="description">${description} · Opens in a new tab</span></span></a>`).join(''),'two')),'Resources');
const articleCards = entries => grid(entries.map(([id,category,title,description])=>`<article class="detail-card article-card" data-category="${category}"><p class="eyebrow">${category}</p><h2>${link('/knowledge/'+id+'/',title,'')}</h2><p>${description}</p>${action('/knowledge/'+id+'/','Read article')}</article>`).join(''),'two');
page('/knowledge/','Knowledge Centre','Practical guides to GST, taxation, audit and business compliance.',
 section(`<div class="filters"><label>Search articles<input id="article-search" type="search" placeholder="Search by topic or title"></label><label>Category<select id="article-category"><option value="">All categories</option>${articles.map(([,category])=>`<option>${category}</option>`).join('')}</select></label></div><p id="article-status" role="status"></p>${articleCards(articles)}`));
for (const [id,category,title,description,paragraphs] of articles) {
 page('/knowledge/'+id+'/',title,description,copy(`<h2>What to prepare</h2>${paragraphs.map(text=>`<p>${text}</p>`).join('')}${action('/knowledge/','All Articles')}`)+section(`<h2>Related articles</h2>${articleCards(articles.filter(([other])=>other!==id).slice(0,2))}`),category);
}
page('/careers/','Careers','Get in touch with BBSS &amp; Co. about professional and training opportunities.',
 copy(`<h2>Express your interest</h2><p>Tell us which office and area of practice interest you, and whether you’re seeking articleship or a professional role.</p>${action('mailto:'+email+'?subject=Careers%20enquiry','Email Your Enquiry','button')}`));
page('/contact/','Contact Us','Speak with the BBSS &amp; Co. team about audit, tax, GST or advisory support.',
 section(`<div class="contact-grid"><div><h2>Speak with our team</h2><p>${link('mailto:'+email,email)}</p><p>${link('tel:'+telephone.replaceAll(' ',''),telephone)}</p><p>Tell us what you need help with and include any relevant deadlines. Keep sensitive financial records out of the initial enquiry.</p></div><form class="tool" id="enquiry" data-email="${email}"><label for="name">Your name</label><input id="name" name="name" required maxlength="100" autocomplete="name"><label for="service">Area of support</label><select id="service" name="service"><option value="">General enquiry</option>${services.map(([id,name])=>`<option value="${id}">${name}</option>`).join('')}</select><label for="message">Your message</label><textarea id="message" name="message" required maxlength="1200" rows="5"></textarea><button class="button" type="submit">Open Email Draft</button><p id="enquiry-status" role="status">This opens your email app so you can review and send your enquiry.</p></form></div>`)+section(`<h2 id="offices">Office locations</h2><p>Contact the firm to confirm the address and arrange a visit.</p>${officeGrid(true)}`));
page('/privacy/','Privacy Policy','How this website handles your calculator, checklist and enquiry information.',
 copy('<h2>Information you enter</h2><p>The calculator, checklist and article search run in your browser. The website does not upload your entries or save checklist selections after a reload.</p><h2>Email enquiries</h2><p>The enquiry form prepares a draft in your email app. If you send it, the information you include is shared with the firm and processed by your email provider.</p><h2>Hosting and external sites</h2><p>The hosting provider may record standard request logs. External portals have their own privacy policies.</p>'));
page('/terms/','Terms of Use','Terms for using the website, resources and tools from BBSS &amp; Co.',
 copy('<h2>General information</h2><p>The resources and calculator provide general information. Confirm the requirements and rates that apply to your circumstances before relying on them for a filing or payment.</p><h2>Professional engagements</h2><p>Using the site or sending an enquiry does not establish an engagement. The firm and client agree terms separately before work starts.</p><h2>External resources</h2><p>Government and professional portals control the information and services on their own websites.</p>'));
