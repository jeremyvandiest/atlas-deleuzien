/* ATLAS 1 — progression pédagogique V3 : rédaction et lecture extractive. */
(function(){
  'use strict';
  if(typeof PAGE_HANDLERS==='undefined'||typeof AUTHORS==='undefined'||typeof WORKS==='undefined')return;
  const guides=window.ATLAS1_PEDAGOGY_GUIDES||{};
  const safe=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const strip=s=>String(s||'').replace(/<script\b[\s\S]*?<\/script>/gi,'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&[a-zA-Z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
  const all=[...AUTHORS.map(x=>({...x,type:'author'})),...WORKS.map(x=>({...x,type:'work'})),...(typeof ROUTES!=='undefined'?ROUTES:[]).map(x=>({...x,type:'route'})),...(typeof INTERLUDES!=='undefined'?INTERLUDES:[]).map(x=>({...x,type:'interlude'}))];
  const pageSet=new Set(all.map(x=>x.page));
  const buttons=(links=[])=>links.filter(p=>pageSet.has(p)||typeof PAGE_HANDLERS[p]==='function').map(p=>{
    const ref=all.find(x=>x.page===p);
    const title=(ref?.name||ref?.title||p);
    return '<button type="button" class="a1ped-link" onclick="go(\''+safe(p)+'\')">'+safe(title)+'</button>';
  }).join('');
  const intro=(label,txt)=>'<div class="a1ped-level"><div class="a1ped-level-title">'+label+'</div><p>'+safe(txt)+'</p></div>';

  // Nietzsche : restaurer la matrice LOCK à la première place, sans réécrire le corpus.
  // Les cellules proviennent de la carte historique ; le tableau HTML conserve leurs liens.
  function restoreNietzsche(html, headings, supplement){
    const sections=[...html.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/g)];
    const section=sections.find(m=>/class="nietzsche-matrix"/.test(m[0]));
    if(!section)return null;
    const matrix=section[0].match(/<div class="nietzsche-matrix">[\s\S]*?(?=<div class="callout atlas-internal-note">)/);
    if(!matrix)return null;
    const cells=[...matrix[0].matchAll(/<div class="nm-row">([\s\S]*?<div class="nm-quality">[\s\S]*?<\/div>)<\/div>/g)].map(m=>[...m[1].matchAll(/<div(?: class="nm-quality")?><span class="nm-label">[\s\S]*?<\/span>([\s\S]*?)<\/div>/g)].map(x=>x[1]));
    if(cells.length!==7||cells.some(row=>row.length!==6))return null;
    const heads=[...matrix[0].matchAll(/<div class="nm-type-head">([\s\S]*?)<\/div>/g)].map(x=>x[1]);
    if(heads.length!==2)return null;
    const at=n=>headings.find(h=>h.title.startsWith(n+'. '))?.id;
    const jump=(n,label)=>at(n)?'<button type="button" class="a1matrix-jump" data-a1-anchor="'+safe(at(n))+'" onclick="document.getElementById(this.dataset.a1Anchor)?.scrollIntoView({behavior:\'smooth\',block:\'start\'})">'+safe(label)+'</button>':'';
    const rowTargets=[7,7,9,8,8,8,10];
    const group=(start,end,k)=>{
      const quality=cells[start][5];
      return '<tbody class="a1matrix-'+k+'">'+cells.slice(start,end).map((row,i)=>{
        const type=i===0?'<th scope="rowgroup" rowspan="'+(end-start)+'" class="a1matrix-type">'+heads[k==='active'?0:1].split(' · ')[0]+'</th>':'';
        const q=i===0?'<td rowspan="'+(end-start)+'" class="a1matrix-quality">'+quality+'</td>':'';
        return '<tr>'+type+'<th scope="row">'+row[1]+jump(rowTargets[start+i],'Lire')+'</th><td>'+row[2]+'</td><td>'+row[3]+'</td><td>'+row[4]+'</td>'+q+'</tr>';
      }).join('')+'</tbody>';
    };
    const outline=[[4,'Sens, valeur et généalogie'],[5,'Corps et forces'],[6,'Volonté de puissance'],[7,'Type actif'],[8,'Ressentiment et retournement'],[9,'Culture et dette'],[10,'Nihilisme'],[11,'Mort de Dieu'],[12,'Critique de la dialectique'],[13,'Transmutation'],[14,'Les métamorphoses'],[15,'Tragique et hasard'],[16,'Éternel retour'],[17,'Surhomme'],[18,'Vérité et pensée']];
    const table='<p class="a1matrix-help">Sur un écran étroit, fais défiler le tableau horizontalement ou tourne ton appareil. Les boutons Lire ouvrent les explications correspondantes.</p><div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Tableau comparatif actif et réactif"><table class="a1matrix-table"><caption>Carte-mère historique d’Atlas — adaptation de la typologie de Deleuze</caption><thead><tr>'+['Type','Variété du type','Mécanisme','Principe','Produit','Qualité de la volonté de puissance'].map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead>'+group(0,3,'active')+group(3,7,'reactive')+'</table></div><div class="a1matrix-outline"><h4>Suivre la machine du livre</h4><p>Le tableau typologique est le point d’entrée ; les sections du guide reconstruisent aussi les conditions de la généalogie et la transmutation.</p><div class="a1matrix-links">'+outline.map(x=>jump(x[0],x[1])).join('')+'</div></div>';
    const moved=section[0].replace(matrix[0],table).replace('3. Carte-mère','Carte-mère (section 3)').replace('<section class="section-card">','<section class="section-card a1matrix-card" id="a1-nietzsche-matrix">');
    const rest=html.slice(0,section.index)+html.slice(section.index+section[0].length);
    const start=rest.indexOf('<section',rest.indexOf('<main class="main">'));
    if(start<0)return null;
    // Un retour direct à la carte-mère dans les sections reliées, sans modifier leurs paragraphes.
    const linked=rest.replace(/<h3\b([^>]*)>([\s\S]*?)<\/h3>/gi,(whole,attrs,inner)=>{
      const match=headings.find(h=>attrs.includes('id="'+h.id+'"'));
      if(!match||!outline.some(x=>match.title.startsWith(x[0]+'. ')))return whole;
      return whole+'<button type="button" class="a1matrix-back" onclick="document.getElementById(\'a1-nietzsche-matrix\')?.scrollIntoView({behavior:\'smooth\',block:\'start\'})">Retour à la carte-mère</button>';
    });
    return linked.slice(0,start)+moved+supplement+linked.slice(start);
  }

  const block=(page,meta,body)=>{
    const hasGuide=!!guides[page];
    const guide=guides[page];
    const written=hasGuide&&!guide.provenance;
    const extracted=hasGuide&&!!guide.provenance;
    const original=body;
    const mainMarker='<main class="main">';
    if(!original.includes(mainMarker))return original;
    const headings=[];
    let serial=0;
    const slug=page.replace(/[^a-zA-Z0-9_-]/g,'-');
    const edited=original.replace(/<h3\b([^>]*)>([\s\S]*?)<\/h3>/gi,(whole,attrs,inner)=>{
      const title=strip(inner);
      if(!title||headings.length>=35)return whole;
      const existing=attrs.match(/\bid\s*=\s*["']([^"']+)["']/i);
      const id=existing?existing[1]:'a1ped-'+slug+'-'+serial++;
      headings.push({title,id});
      return existing?whole:'<h3'+attrs+' id="'+id+'">'+inner+'</h3>';
    });
    let firstParagraph='';
    const mainText=edited.slice(edited.indexOf(mainMarker)+mainMarker.length);
    const candidates=[...mainText.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi)].map(m=>strip(m[1])).filter(t=>t.length>95&&t.length<1500);
    firstParagraph=(candidates[0]||'').slice(0,650);
    const metaDescription=String(meta.desc||'').trim();
    const title=meta.name||meta.title||'';
    const secondParagraph=(candidates[1]||'').slice(0,800);
    const thirdParagraph=(candidates[2]||'').slice(0,800);
    const discovery=hasGuide?guide.scene:(metaDescription||firstParagraph);
    const question=hasGuide?guide.lead:(meta.type==='work'?'Quel problème ce livre construit-il, et comment Deleuze en fait-il avancer la réponse ?':meta.type==='route'?'Comment ce même problème change-t-il lorsqu’il passe d’une pensée à une autre ?':meta.type==='interlude'?'En quoi ce milieu intellectuel éclaire-t-il les transformations opérées par Deleuze ?':'Quel problème ce penseur permet-il à Deleuze de reformuler ?');
    const mechanism=hasGuide?guide.mechanism:(firstParagraph||metaDescription||'Commencer par le premier mouvement du dossier : déterminer le problème philosophique avant d’étudier les notions.');
    const deep=hasGuide?guide.deeper:(secondParagraph||thirdParagraph||'Continuer la lecture intégrale : ne pas isoler un concept de ses arguments, de ses objections et de ses sources.');
    const limits=hasGuide?guide.limit:'Ce guide est une orientation éditoriale à partir du dossier existant, pas une lecture critique supplémentaire de ses sources. Distinguer la philosophie de l’auteur de ce que Deleuze en retient.';
    const links=hasGuide?buttons(guide.links):'';
    const toc=headings.slice(0,12).map(h=>'<li><button type="button" onclick="document.getElementById(\''+h.id+'\')?.scrollIntoView({behavior:\'smooth\',block:\'start\'})">'+safe(h.title)+'</button></li>').join('');
    // Le corps original de la carte apporte l'explication : une seule amorce pour orienter le lecteur.
    // Les développements du guide demeurent dans les données éditoriales, sans les dupliquer à l'écran.
    const supplement=(meta.type==='route'?'':'<section class="a1ped a1ped-compact" aria-label="Question pour découvrir">'+
      '<h2>Découvrir · '+safe(question)+'</h2>'+
      '<p>'+safe(discovery)+'</p>'+
      '</section>');
    if(page==='work-nietzsche'){const restored=restoreNietzsche(edited,headings,supplement);if(restored)return restored;}
    if(!supplement)return edited;
    // Situer d'abord l'auteur ou l'œuvre : le titre et le contexte précèdent la question.
    const afterMain=edited.indexOf(mainMarker)+mainMarker.length;
    const firstSection=edited.indexOf('<section',afterMain);
    if(firstSection>=0 && firstSection-afterMain<350){
      const firstClose=edited.indexOf('</section>',firstSection);
      if(firstClose>=0 && firstClose-firstSection<3500){
        const at=firstClose+'</section>'.length;
        return edited.slice(0,at)+supplement+edited.slice(at);
      }
    }
    return edited.replace(mainMarker,mainMarker+supplement);
  };
  let wrapped=0,manuallyWritten=0,contextualized=0;
  for(const meta of all){
    const original=PAGE_HANDLERS[meta.page];
    if(typeof original!=='function'||original.__a1ped)continue;
    const route=meta.page;
    PAGE_HANDLERS[route]=function(){return block(route,meta,original.apply(this,arguments));};
    PAGE_HANDLERS[route].__a1ped=true;
    wrapped++;
    if(guides[route]&&!guides[route].provenance)manuallyWritten++;
    if(guides[route]?.provenance)contextualized++;
  }
  window.ATLAS1_PEDAGOGY_STATUS={version:'V4',wrapped,manuallyWritten,contextualized,withoutGuide:wrapped-manuallyWritten-contextualized};
  if(typeof current==='function'&&typeof render==='function'){
    const p=String(current()).split('/')[0];
    if(p==='atlas1'||pageSet.has(p))render();
  }
})();