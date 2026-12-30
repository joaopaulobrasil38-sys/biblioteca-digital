
    (() => {
      'use strict';
      const products = Array.isArray(window.DIGITAL_PRODUCTS) ? window.DIGITAL_PRODUCTS : [];
      const $ = id => document.getElementById(id);
      const grid = $('productGrid'), filters = $('filters'), yearFilters = $('yearFilters');
      const search = $('searchInput'), searchForm = $('searchForm'), searchStatus = $('searchStatus');
      const formatFilter = $('formatFilter'), languageFilter = $('languageFilter'), audienceFilter = $('audienceFilter'), availabilityFilter = $('availabilityFilter');
      const productDialog = $('productDialog'), dialogContent = $('dialogContent'), dialogActions = $('dialogActions');
      const shelfDialog = $('shelfDialog'), shelfContent = $('shelfContent');
      let activeCategory = 'all', activeYear = 'all', activeProduct = null;
      const DEFAULT_CATEGORIES = [
        'Jovem Aprendiz e Primeiro Emprego',
        'Currículo e LinkedIn',
        'Entrevistas e Processos Seletivos',
        'Informática Básica, Word e Pacote Office',
        'Excel e Planilhas',
        'Comunicação e Relacionamento Profissional',
        'Organização e Gestão do Tempo',
        'Educação Financeira para Jovens',
        'Escolha Profissional e Planejamento de Carreira',
        'Direitos e Responsabilidades do Aprendiz'
      ];
      const STORE = { shelf:'bd_shelf_v1', notes:'bd_notes_v1', prefs:'bd_reader_prefs_v1' };
      $('year').textContent = String(new Date().getFullYear());

      const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
      const make = (tag, cls, text) => { const n=document.createElement(tag); if(cls)n.className=cls; if(text!==undefined)n.textContent=text; return n; };
      const safeRead = key => { try { const v=JSON.parse(localStorage.getItem(key)||'null'); return v; } catch { return null; } };
      const safeWrite = (key,value) => { try { localStorage.setItem(key,JSON.stringify(value)); return true; } catch { return false; } };
      const slugify = value => normalize(value).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
      const idOf = p => String(p.id || slugify(p.title || 'produto'));
      const listedProducts = () => products.filter(p => p && p.visible !== false && (p.active !== false || p.status === 'archived'));
      const getYear = p => { const y=Number(p.year); if(Number.isInteger(y)&&y>=2000&&y<=2100)return String(y); const m=`${p.badge||''} ${p.title||''}`.match(/20\d{2}/); return m?m[0]:'Outros'; };
      const listValues = (p,key) => Array.isArray(p[key]) ? p[key] : (p[key] ? [p[key]] : []);
      const allValues = key => [...new Set(listedProducts().flatMap(p=>listValues(p,key)).filter(Boolean).map(String))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
      const iconCheck = () => { const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','2.5');const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d','m5 12 4 4L19 6');svg.append(path);return svg; };
      function setOptions(select, values, label) { const old=select.value; select.replaceChildren(); const all=make('option','',label);all.value='all';select.append(all); values.forEach(v=>{const o=make('option','',v);o.value=v;select.append(o);}); select.value=values.includes(old)?old:'all'; }
      function renderYearFilters() {
        yearFilters.replaceChildren();
        const all=make('button','year-filter','Todos os anos'); all.type='button';all.dataset.year='all';all.setAttribute('aria-pressed',String(activeYear==='all'));yearFilters.append(all);
        [...new Set(listedProducts().map(getYear))].sort((a,b)=>a==='Outros'?1:b==='Outros'?-1:Number(b)-Number(a)).forEach(y=>{const b=make('button','year-filter',y);b.type='button';b.dataset.year=y;b.setAttribute('aria-pressed',String(activeYear===y));yearFilters.append(b);});
      }
      function renderCategoryFilters() {
        const categories=[...new Set([...DEFAULT_CATEGORIES,...listedProducts().map(p=>p.category).filter(Boolean)])];
        filters.replaceChildren();
        const all=make('button','filter','Todas as categorias');all.type='button';all.dataset.category='all';all.setAttribute('aria-pressed',String(activeCategory==='all'));filters.append(all);
        categories.forEach(c=>{const b=make('button','filter',c);b.type='button';b.dataset.category=c;const has=listedProducts().some(p=>p.category===c);if(!has){b.dataset.emptyCategory='true';b.title='Novos produtos desta categoria em breve';}b.setAttribute('aria-pressed',String(activeCategory===c));filters.append(b);});
      }
      function renderAdvancedFilters() {
        setOptions(formatFilter,allValues('formats'),'Todos os formatos');
        setOptions(languageFilter,allValues('language'),'Todos os idiomas');
        setOptions(audienceFilter,allValues('audience'),'Todos os públicos');
        setOptions(availabilityFilter,allValues('availability'),'Todas as situações');
      }
      function searchText(p) {
        const pieces=[p.title,p.author,p.subject,p.isbn,p.category,p.description,p.badge,getYear(p),p.language,p.audience,p.availability,p.searchText,...listValues(p,'formats'),...listValues(p,'keywords'),...listValues(p,'tags'),...listValues(p,'highlights')];
        return normalize(pieces.filter(Boolean).join(' '));
      }
      function matches(p,terms) {
        const y=getYear(p);
        const formatOK=formatFilter.value==='all'||listValues(p,'formats').includes(formatFilter.value);
        const languageOK=languageFilter.value==='all'||String(p.language||'')===languageFilter.value;
        const audienceOK=audienceFilter.value==='all'||String(p.audience||'')===audienceFilter.value;
        const availOK=availabilityFilter.value==='all'||String(p.availability||'Disponível')===availabilityFilter.value;
        return (activeCategory==='all'||p.category===activeCategory) && (activeYear==='all'||y===activeYear) && formatOK&&languageOK&&audienceOK&&availOK&&terms.every(t=>searchText(p).includes(t));
      }
      function favorites(){const a=safeRead(STORE.shelf);return Array.isArray(a)?a:[];}
      function updateShelfCount(){ $('shelfCount').textContent=String(favorites().length); }
      function buildCard(p) {
        const article=make('article','product-card');article.dataset.productId=idOf(p);article.id=`produto-${slugify(idOf(p))}`;
        const saved=favorites().includes(idOf(p));
        const save=make('button','save-product',saved?'★':'☆');save.type='button';save.setAttribute('aria-label',saved?'Remover da minha estante':'Salvar na minha estante');save.setAttribute('aria-pressed',String(saved));save.addEventListener('click',()=>toggleFavorite(p));article.append(save);
        const cover=make('div','product-cover');
        const showCoverFallback=()=>{cover.replaceChildren();const f=make('div','product-cover-fallback');f.append(make('strong','',p.title),make('span','',p.category||'E-BOOK DIGITAL'));cover.append(f);};if(p.cover){const img=document.createElement('img');img.src=p.cover;img.alt=p.coverAlt||`Capa de ${p.title}`;img.loading='lazy';img.decoding='async';img.addEventListener('error',showCoverFallback,{once:true});cover.append(img);}else{showCoverFallback();}
        const body=make('div','product-body'),meta=make('div','product-meta');
        const statusClass=p.status==='archived'?'edition archived':'edition current';meta.append(make('span','pill',p.category||'Digital'),make('span',statusClass,p.badge||(p.status==='archived'?'Edição anterior':'Material digital')));
        body.append(meta,make('h3','',p.title),make('p','',p.description||'Material digital para apoiar seu aprendizado.'));
        const metadata=make('div','product-metadata');
        const year=getYear(p); metadata.append(make('span','',year),make('span','',listValues(p,'formats')[0]||'Formato não informado'));
        if(p.language)metadata.append(make('span','',p.language)); body.append(metadata);
        if(Array.isArray(p.highlights)&&p.highlights.length){const ul=make('ul','product-details');p.highlights.slice(0,3).forEach(item=>{const li=make('li');li.append(iconCheck(),make('span','',item));ul.append(li);});body.append(ul);}
        const bottom=make('div','product-bottom'),price=make('div');price.append(make('span','price-label','Investimento'),make('strong','price',p.price||'Consulte'));
        const actions=make('div','card-actions');const detail=make('button','details-action','Ver ficha técnica');detail.type='button';detail.addEventListener('click',()=>openProduct(p));actions.append(detail);
        if(p.quizUrl||p.checkoutUrl){const a=make('a','product-action',p.quizUrl?'Começar pelo quiz →':'Ver oferta →');a.href=p.quizUrl||p.checkoutUrl;a.rel='noopener noreferrer';actions.append(a);}else{actions.append(make('span','edition','Em preparação'));}
        bottom.append(price,actions);body.append(bottom);article.append(cover,body);return article;
      }
      function render(statusText=true) {
        const terms=normalize(search.value).split(/\s+/).filter(Boolean);
        const visible=listedProducts().filter(p=>matches(p,terms));
        grid.replaceChildren();
        if(!visible.length){const n=make('div','no-results','Nenhum material encontrado. Experimente outro termo ou remova algum filtro.');grid.append(n);if(statusText){searchStatus.hidden=false;searchStatus.textContent='Nenhum produto corresponde a esta pesquisa e aos filtros selecionados.';}return visible;}
        const years=[...new Set(visible.map(getYear))].sort((a,b)=>a==='Outros'?1:b==='Outros'?-1:Number(b)-Number(a));
        years.forEach(year=>{const items=visible.filter(p=>getYear(p)===year);const section=make('section','year-group');const heading=make('div','year-heading'),left=make('div','year-heading-main');left.append(make('span','year-icon',year==='Outros'?'BD':year.slice(-2)));const wrap=make('div');wrap.append(make('h3','',year==='Outros'?'Outras edições':`E-books de ${year}`),make('p','',year===String(new Date().getFullYear())?'Edições atuais publicadas neste ano.':'Consulte também esta edição e as anteriores.'));left.append(wrap);heading.append(left,make('span','year-count',`${items.length} ${items.length===1?'produto':'produtos'}`));const cards=make('div','year-cards');items.forEach(p=>cards.append(buildCard(p)));section.append(heading,cards);grid.append(section);});
        if(statusText){if(terms.length){searchStatus.hidden=false;searchStatus.textContent=`${visible.length} ${visible.length===1?'produto encontrado':'produtos encontrados'}. O primeiro resultado está destacado na lista.`;}else{searchStatus.hidden=true;searchStatus.textContent='';}}
        return visible;
      }
      function openProduct(p) {
        activeProduct=p; $('dialogTitle').textContent=p.title;
        dialogContent.replaceChildren();
        const intro=make('p','dialog-intro',p.description||'Material digital da Biblioteca Digital.');dialogContent.append(intro);
        const cells=[['Autor',p.author||'Não informado'],['Assunto',p.subject||p.category||'Não informado'],['ISBN',p.isbn||'Não informado'],['Ano / edição',getYear(p)],['Formato',listValues(p,'formats').join(', ')||'Não informado'],['Idioma',p.language||'Não informado'],['Público indicado',p.audience||'Não informado'],['Disponibilidade',p.availability||'Não informada']];
        const meta=make('div','metadata-grid');cells.forEach(([label,value])=>{const c=make('div','metadata-cell');c.append(make('small','',label),make('strong','',String(value)));meta.append(c);});dialogContent.append(meta);
        if(Array.isArray(p.keywords)&&p.keywords.length){const k=make('p','dialog-intro',`Palavras-chave: ${p.keywords.join(' · ')}`);dialogContent.append(k);}
        dialogActions.replaceChildren();
        const fav=make('button','secondary',favorites().includes(idOf(p))?'Remover da minha estante':'Salvar na minha estante');fav.type='button';fav.addEventListener('click',()=>{toggleFavorite(p);fav.textContent=favorites().includes(idOf(p))?'Remover da minha estante':'Salvar na minha estante';});dialogActions.append(fav);
        const note=make('button','secondary','Adicionar nota pessoal');note.type='button';note.addEventListener('click',()=>saveNote(p));dialogActions.append(note);
        const cite=make('button','secondary','Gerar citação');cite.type='button';cite.addEventListener('click',()=>copyCitation(p));dialogActions.append(cite);
        if(p.quizUrl||p.checkoutUrl){const a=make('a','',p.quizUrl?'Ir para o quiz →':'Ir para o checkout →');a.href=p.quizUrl||p.checkoutUrl;a.rel='noopener noreferrer';dialogActions.append(a);}
        if(typeof productDialog.showModal==='function')productDialog.showModal();else productDialog.setAttribute('open','');
      }
      function toggleFavorite(p){let ids=favorites();const id=idOf(p);ids=ids.includes(id)?ids.filter(x=>x!==id):[...ids,id];safeWrite(STORE.shelf,ids);updateShelfCount();render(false);}
      function saveNote(p){const notes=safeRead(STORE.notes)||{};const current=notes[idOf(p)]||'';const note=window.prompt(`Nota pessoal para: ${p.title}\n\nAs notas ficam apenas neste navegador.`,current);if(note===null)return;notes[idOf(p)]=note.trim();safeWrite(STORE.notes,notes);}
      async function copyCitation(p){const author=p.author||'Biblioteca Digital';const cite=`${author}. (${getYear(p)}). ${p.title}. ${listValues(p,'formats')[0]||'Material digital'}.`;try{await navigator.clipboard.writeText(cite);window.alert('Citação copiada:\n'+cite);}catch{window.prompt('Copie a citação abaixo:',cite);}}
      function openShelf(){const ids=favorites(),notes=safeRead(STORE.notes)||{};shelfContent.replaceChildren();const saved=listedProducts().filter(p=>ids.includes(idOf(p)));if(!saved.length){shelfContent.append(make('p','dialog-intro','Sua estante está vazia. Use o símbolo ☆ nos produtos para salvá-los.'));}else saved.forEach(p=>{const row=make('div','shelf-item'),left=make('div');left.append(make('strong','',p.title),make('small','',`${getYear(p)} · ${p.category||'Digital'}`));if(notes[idOf(p)])left.append(make('small','',`Nota: ${notes[idOf(p)].slice(0,100)}`));const actions=make('div');const view=make('button','', 'Ver detalhes');view.type='button';view.addEventListener('click',()=>{shelfDialog.close();openProduct(p);});const remove=make('button','','Remover');remove.type='button';remove.addEventListener('click',()=>{safeWrite(STORE.shelf,favorites().filter(x=>x!==idOf(p)));openShelf();updateShelfCount();render(false);});actions.append(view,remove);row.append(left,actions);shelfContent.append(row);});if(typeof shelfDialog.showModal==='function')shelfDialog.showModal();else shelfDialog.setAttribute('open','');}
      function resetFilters(){activeCategory='all';activeYear='all';formatFilter.value='all';languageFilter.value='all';audienceFilter.value='all';availabilityFilter.value='all';filters.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category==='all')));yearFilters.querySelectorAll('[data-year]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.year==='all')));}
      filters.addEventListener('click',e=>{const b=e.target.closest('button[data-category]');if(!b)return;activeCategory=b.dataset.category;filters.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();});
      yearFilters.addEventListener('click',e=>{const b=e.target.closest('button[data-year]');if(!b)return;activeYear=b.dataset.year;yearFilters.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();});
      [formatFilter,languageFilter,audienceFilter,availabilityFilter].forEach(el=>el.addEventListener('change',()=>render()));
      search.addEventListener('input',()=>render());
      searchForm.addEventListener('submit',e=>{
        e.preventDefault();
        const query=search.value.trim();
        resetFilters();
        if(!query){
          render();
          searchStatus.hidden=false;
          searchStatus.textContent='Digite o nome de um e-book, autor, assunto ou palavra-chave para pesquisar.';
          search.focus();
          return;
        }
        const results=render();
        if(!results.length){
          searchStatus.hidden=false;
          searchStatus.textContent='Nenhum produto encontrado. Tente outro termo ou escolha uma categoria diferente.';
          searchStatus.scrollIntoView({behavior:'smooth',block:'center'});
          return;
        }
        const first=grid.querySelector('.product-card');
        if(first){
          first.classList.add('search-target');
          first.scrollIntoView({behavior:'smooth',block:'center'});
          window.setTimeout(()=>first.classList.remove('search-target'),5000);
        }
        if(results.length===1){
          searchStatus.hidden=false;
          searchStatus.textContent=`Encontramos: ${results[0].title}. Abrindo os detalhes do produto.`;
          window.setTimeout(()=>openProduct(results[0]),250);
        }else{
          searchStatus.hidden=false;
          searchStatus.textContent=`Encontramos ${results.length} produtos. O primeiro resultado foi destacado; escolha o material desejado.`;
        }
      });
      $('openShelf').addEventListener('click',openShelf);
      document.querySelectorAll('[data-close-dialog]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
      [productDialog,shelfDialog].forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close();}));
      const prefs=safeRead(STORE.prefs)||{};const applyPrefs=()=>{document.body.classList.toggle('text-large',prefs.textScale===1);document.body.classList.toggle('text-larger',prefs.textScale===2);document.body.classList.toggle('accessibility-contrast',!!prefs.highContrast);$('contrastToggle').setAttribute('aria-pressed',String(!!prefs.highContrast));};
      $('fontDown').addEventListener('click',()=>{prefs.textScale=Math.max(0,(prefs.textScale||0)-1);applyPrefs();safeWrite(STORE.prefs,prefs);});
      $('fontReset').addEventListener('click',()=>{prefs.textScale=0;applyPrefs();safeWrite(STORE.prefs,prefs);});
      $('fontUp').addEventListener('click',()=>{prefs.textScale=Math.min(2,(prefs.textScale||0)+1);applyPrefs();safeWrite(STORE.prefs,prefs);});
      $('contrastToggle').addEventListener('click',()=>{prefs.highContrast=!prefs.highContrast;applyPrefs();safeWrite(STORE.prefs,prefs);});
      renderYearFilters();renderCategoryFilters();renderAdvancedFilters();updateShelfCount();applyPrefs();render();
    })();
  