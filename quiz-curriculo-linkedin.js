(() => {
'use strict';
const QUESTIONS = [
 {label:'01 · Currículo',title:'Como está seu currículo hoje?',help:'Pense no material que você já tem — ou no que ainda precisa começar.',image:'https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=60&w=3000',alt:'Documento de currículo sobre uma mesa de trabalho com laptop',options:[
  ['Ainda não comecei. Preciso entender por onde começar.','curriculo'],
  ['Tenho uma versão, mas está desorganizada ou desatualizada.','curriculo'],
  ['Já tenho um currículo e quero melhorar a apresentação.','curriculo']
 ]},
 {label:'02 · Experiências',title:'O que você já consegue apresentar?',help:'Projetos, cursos e atividades também podem demonstrar habilidades, desde que sejam descritos com honestidade.',image:'https://images.unsplash.com/photo-1675453987881-003500b1d65e?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=60&w=3000',alt:'Caderno e material de estudo para organizar cursos e atividades',options:[
  ['Tenho cursos, projetos escolares ou atividades para organizar.','experiencias'],
  ['Tenho experiências de trabalho, estágio ou voluntariado.','experiencias'],
  ['Ainda não sei como transformar minhas atividades em exemplos.','experiencias']
 ]},
 {label:'03 · Habilidades',title:'Quais habilidades você gostaria de destacar?',help:'Escolha o que melhor representa o ponto que deseja desenvolver.',image:'https://images.unsplash.com/photo-1758876022473-d3d8513f15d3?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=60&w=3000',alt:'Duas pessoas organizando ideias em notas adesivas durante uma conversa',options:[
  ['Comunicação, colaboração e organização.','habilidades'],
  ['Ferramentas digitais e conhecimentos técnicos.','habilidades'],
  ['Quero identificar minhas habilidades com exemplos reais.','habilidades']
 ]},
 {label:'04 · Apresentação',title:'Como está sua apresentação profissional online?',help:'Não é necessário ter perfil em redes profissionais para começar a organizar seu currículo.',image:'https://images.unsplash.com/photo-1746014600751-831d8d49efaa?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=60&w=3000',alt:'Pessoa consultando um perfil profissional no laptop',options:[
  ['Tenho perfil e quero revisar as informações.','perfil'],
  ['Ainda não tenho perfil e quero entender como funciona.','perfil'],
  ['Tenho menos de 16 anos; vou focar no currículo e em alternativas adequadas à minha idade.','perfil']
 ]},
 {label:'05 · Objetivo',title:'Qual é seu próximo objetivo?',help:'Ter um objetivo claro ajuda a escolher quais informações destacar.',image:'https://images.unsplash.com/photo-1762341122735-d6ae18da4c01?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=60&w=3000',alt:'Pessoa organizando a busca por oportunidades no laptop',options:[
  ['Encontrar uma oportunidade de aprendizagem ou estágio.','oportunidades'],
  ['Buscar uma vaga inicial em uma área que me interessa.','oportunidades'],
  ['Entender melhor as áreas e os tipos de oportunidade disponíveis.','oportunidades']
 ]},
 {label:'06 · Segurança',title:'O que você costuma verificar antes de responder a uma vaga?',help:'Uma busca cuidadosa também faz parte da preparação profissional.',image:'https://images.unsplash.com/photo-1774898989484-0b9becf69efb?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=60&w=3000',alt:'Cadeado sobre teclado representando proteção de dados digitais',options:[
  ['Confiro a empresa, a descrição e os canais oficiais.','seguranca'],
  ['Ainda tenho dúvidas sobre sinais de alerta e pedidos suspeitos.','seguranca'],
  ['Quero aprender a proteger meus dados durante a busca.','seguranca']
 ]}
];
const RESULTS = {
 curriculo:{title:'Comece pelo currículo',text:'Seu primeiro passo pode ser montar uma estrutura simples, clara e fácil de revisar. Priorize informações verdadeiras e adequadas à oportunidade que está pesquisando.',steps:[['01 · Estruture','Organize contato essencial, objetivo, formação e cursos.'],['02 · Demonstre','Use projetos e atividades reais para contextualizar habilidades.'],['03 · Revise','Confira datas, escrita e legibilidade antes de compartilhar.']]},
 experiencias:{title:'Organize suas experiências',text:'Você pode apresentar aprendizados e responsabilidades sem exagerar títulos ou atribuir a si atividades que não realizou. Registre o que fez, em qual contexto e o que aprendeu.',steps:[['01 · Liste','Anote cursos, projetos, atividades escolares e voluntariado.'],['02 · Explique','Descreva sua participação e as tarefas que realmente realizou.'],['03 · Conecte','Relacione cada exemplo à habilidade que ele demonstra.']]},
 habilidades:{title:'Dê contexto às suas habilidades',text:'Uma habilidade fica mais clara quando aparece acompanhada de uma situação real. Evite apenas listar palavras: pense em exemplos concretos que você consiga explicar.',steps:[['01 · Selecione','Escolha habilidades que você pratica ou está aprendendo.'],['02 · Comprove','Associe cada uma a um projeto, curso ou atividade real.'],['03 · Atualize','Revise a lista conforme desenvolver novas competências.']]},
 perfil:{title:'Organize sua apresentação profissional',text:'Uma apresentação coerente começa com informações claras e verdadeiras. O LinkedIn tem idade mínima de 16 anos; antes disso, concentre-se em materiais e atividades adequados à sua idade.',steps:[['01 · Defina','Escreva uma frase simples sobre seus interesses e objetivos.'],['02 · Alinhe','Mantenha coerência entre currículo, cursos e exemplos.'],['03 · Respeite','Consulte os termos da plataforma e a idade mínima aplicável.']]},
 oportunidades:{title:'Clareie seu objetivo',text:'Pesquisar oportunidades com um objetivo em mente ajuda a entender os requisitos e a preparar uma apresentação mais relevante, sem copiar descrições ou inventar competências.',steps:[['01 · Pesquise','Compare áreas e atividades descritas em fontes confiáveis.'],['02 · Identifique','Anote conhecimentos e requisitos que aparecem com frequência.'],['03 · Planeje','Escolha um tema ou habilidade para desenvolver primeiro.']]},
 seguranca:{title:'Inclua segurança na sua busca',text:'Antes de compartilhar informações, confira a empresa e os canais oficiais. Desconfie de pedidos de pagamento para participar de seleções e não envie documentos sensíveis sem verificar a legitimidade da oportunidade.',steps:[['01 · Verifique','Confira site oficial, contato e descrição da oportunidade.'],['02 · Proteja','Compartilhe apenas os dados necessários por canais confiáveis.'],['03 · Peça apoio','Converse com um responsável ou adulto de confiança diante de dúvidas.']]}
};
const $ = id => document.getElementById(id);
let position = 0;
const answers = Array(QUESTIONS.length).fill(null);
function paint(){
 const q=QUESTIONS[position], percent=Math.round(((position+1)/QUESTIONS.length)*100);
 $('progressText').textContent='Pergunta '+(position+1)+' de '+QUESTIONS.length;
 $('progressPercent').textContent=percent+'% concluído';
 $('progress').setAttribute('aria-valuenow',String(percent));
 $('bar').style.width=percent+'%';
 $('questionLabel').textContent=q.label;
 $('questionTitle').textContent=q.title;
 $('questionHelp').textContent=q.help;
 $('questionImage').src=q.image;
 $('questionImage').alt=q.alt;
 const list=$('options');list.replaceChildren();
 q.options.forEach(([label,topic],i)=>{
  const button=document.createElement('button');button.type='button';button.className='option';
  button.setAttribute('aria-pressed',String(answers[position]===topic+'|'+i));
  const radio=document.createElement('span');radio.className='radio';radio.setAttribute('aria-hidden','true');
  const text=document.createElement('span');text.textContent=label;
  button.append(radio,text);
  button.addEventListener('click',()=>{answers[position]=topic+'|'+i;[...list.children].forEach((el,n)=>el.setAttribute('aria-pressed',String(n===i)));$('next').disabled=false;});
  list.append(button);
 });
 $('back').disabled=position===0;
 $('next').disabled=answers[position]===null;
 $('next').textContent=position===QUESTIONS.length-1?'Ver minha orientação':'Continuar →';
}
function showResult(){
 const scores={curriculo:0,experiencias:0,habilidades:0,perfil:0,oportunidades:0,seguranca:0};
 answers.forEach(value=>{if(value){const topic=value.split('|')[0];scores[topic]=(scores[topic]||0)+1;}});
 const priority=Object.keys(scores).reduce((best,key)=>scores[key]>scores[best]?key:best,Object.keys(scores)[0]);
 const result=RESULTS[priority];$('resultTitle').textContent=result.title;$('resultText').textContent=result.text;
 const steps=$('resultSteps');steps.replaceChildren();
 result.steps.forEach(([title,body])=>{const card=document.createElement('div');card.className='step';const strong=document.createElement('b');strong.textContent=title;const span=document.createElement('span');span.textContent=body;card.append(strong,span);steps.append(card);});
 $('quiz').hidden=true;$('result').hidden=false;$('result').scrollIntoView({behavior:'smooth',block:'start'});
}
$('start').addEventListener('click',()=>{$('intro').hidden=true;$('quiz').hidden=false;position=0;paint();$('quiz').scrollIntoView({behavior:'smooth',block:'start'});});
$('back').addEventListener('click',()=>{if(position>0){position--;paint();}});
$('next').addEventListener('click',()=>{if(answers[position]===null)return;if(position<QUESTIONS.length-1){position++;paint();}else showResult();});
$('restart').addEventListener('click',()=>{position=0;answers.fill(null);$('result').hidden=true;$('intro').hidden=false;$('intro').scrollIntoView({behavior:'smooth',block:'start'});});
})();