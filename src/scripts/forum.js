import { loadThreads, filterKind, FORUM_URL } from '../lib/forum.js';
import { THEMES, themeForScene } from '../data/themes.js';
import { CATEGORIES, TOPICS } from '../data/community.js';

const $ = selector => document.querySelector(selector);
const board = $('#forum');
const path = board.dataset.path;
const starters = $('#starters');
const prompts = [...starters.querySelectorAll('[data-prompt]')];
const list = $('#threads');
const notice = $('#forum-status');
const refresh = $('#refresh');
const query = $('#search-forum');
const order = $('#order select');
const filters = [...board.querySelectorAll('button[data-kind]')];
const params = new URLSearchParams(location.search);
const scene = params.get('topic');
const context = TOPICS.find(t=>t.id===scene);
const group = themeForScene(scene) || THEMES.find(t=>t.id===params.get('theme'));
const custom = /^scene-[1-9]\d*$/.test(scene);
const scoped = !!context || custom;
const number = Number(params.get('thread'));
const detail = Number.isSafeInteger(number) && number>0;
const lang = (zh,en)=>document.documentElement.lang==='en'?en:zh;
let category = filterKind(params);
let retryAfter;
let phase = 'loading';
let posts = [];
let replies = [];

if (group && !detail) board.querySelector('[data-theme-scope="'+group.id+'"]').hidden=false;
if (scoped || detail) {
  $('#filters').hidden=true;
  $('#all-forum').hidden=false;
  $('#order').hidden=true;
  if (detail || custom) starters.hidden=true;
  else {
    const chosen=prompts.find(p=>p.dataset.prompt===context.id);
    chosen.classList.add('selected');
    chosen.querySelector('[data-prompt-actions]').hidden=false;
  }
} else {
  starters.before($('#public-posts'));
  if (group) $('#all-forum').hidden=false;
}

// Never put user content in HTML, data-en/data-zh, or a user-supplied URL.
function add(parent,tag,text,classes='') {
  const el=document.createElement(tag);
  el.className=classes;
  el.textContent=text;
  parent.append(el);
  return el;
}
function github(parent,url,label) {
  const a=add(parent,'a',label,'link-go go text-sm');
  a.href=url;
  a.target='_blank';
  a.rel='noopener noreferrer';
}

function draw(post) {
  const card=add(list,'article','','bg-white border border-line rounded-2xl mb-3 p-5');
  const cat=CATEGORIES[post.kind];
  const topic=TOPICS.find(t=>t.id===post.topic);
  if (post.article) {
    const article=post.article;
    add(card,'a',lang('查看完整内容','View full contribution'),'link-go go text-sm mb-2 inline-block').href=article.type==='scene'?path+'?topic='+article.id:path+'../blog/?id='+article.id;
  }
  const meta=add(card,'div','','flex items-center gap-x-3 gap-y-1 flex-wrap text-sm text-muted');
  add(meta,'span',lang(cat.zh,cat.en),'text-brand-deep font-semibold');
  add(meta,'span', '@'+post.author);
  add(meta,'span',post.updated.slice(0,10)||lang('日期待确认','Date unknown'));
  add(meta,'span',lang(`${post.replies} 条回复`,`Replies · ${post.replies}`),'ml-auto');
  const title=add(card,'h3','','my-3 font-bold text-lg');
  if (detail) title.textContent=post.title;
  else add(title,'a',post.title,'hover-title').href=path+'?thread='+post.number;
  add(card,'p',post.body,'whitespace-pre-wrap text-sm leading-relaxed '+(detail?'':'line-clamp-3'));
  if (topic && !context) add(card,'a','# '+lang(topic.zh,topic.en),'link-go text-sm inline-block mt-3').href=path+'../topics/'+post.theme+'/'+topic.id+'/';
  if (!detail) {
    add(card,'a',lang('查看与回复','Read and reply'),'block link-go go text-sm mt-4').href=path+'?thread='+post.number;
    return;
  }
  const actions=add(card,'div','','mt-5 pt-4 border-t border-line');
  github(actions,post.url,post.locked?lang('讨论已锁定 · 查看原帖','Locked · View on GitHub'):lang('在 GitHub 回复','Reply on GitHub'));
  if (post.replies>replies.filter(r=>!r.nested).length) {
    add(card,'p',lang('部分回复未能显示，可在 GitHub 查看全部。','See GitHub for the full conversation.'),'text-sm text-muted mt-3');
  }
  for (const reply of replies) {
    const comment=add(card,'div','','mt-5 pt-4 border-t border-line'+(reply.nested?' ml-6':''));
    add(comment,'strong',`@${reply.author} · ${reply.date.slice(0,10) || lang('日期待确认','Date unknown')}`,'text-sm text-muted');
    add(comment,'p',reply.body,'text-sm mt-2 whitespace-pre-wrap leading-relaxed');
  }
}

function render() {
  const match=(kind,words)=>(category==='all'||kind===category)&&words.toLowerCase().includes(query.value.trim().toLowerCase());
  for (const node of prompts) {
    const prompt=TOPICS.find(t=>t.id===node.dataset.prompt);
    node.hidden=detail||(group && group.id!==node.dataset.group)||(context?context!==prompt:!match(prompt.kind,[prompt.zh,prompt.en,prompt.hint,prompt.hintZh].join(' ')));
  }
  $('#no-prompts').hidden=detail||scoped||prompts.some(el=>!el.hidden);
  filters.forEach(b=>b.setAttribute('aria-pressed',String(category===b.dataset.kind)));
  refresh.disabled=phase==='loading';
  list.replaceChildren();
  notice.replaceChildren();
  if (phase==='loading') {
    notice.textContent=lang('正在读取公开讨论…','Loading public discussions…');
    return;
  }
  if (phase==='error'||phase==='limited') {
    add(notice,'span',phase==='limited'
      ?lang('GitHub 暂时限制了当前网络的读取次数。稍后刷新，或直接','GitHub is limiting requests on this network. Try again later or ')
      :lang('暂时读不到公开讨论。请重试或直接','Public discussions are unavailable. Retry or '));
    if (phase==='limited' && retryAfter) add(notice,'span',lang(`（约 ${retryAfter} 秒后重试）`,`(retry in ${retryAfter}s) `));
    github(notice,FORUM_URL+(detail?'/'+number:''),lang('打开 GitHub','open GitHub'));
    return;
  }
  if (custom) {
    const container=$('#community-scene');
    const entry=posts.find(p=>p.article?.id===scene)?.article;
    container.replaceChildren();
    container.hidden=!entry;
    if (entry) {
      const parent=THEMES.find(t=>t.id===entry.theme);
      add(container,'a',lang(parent.zh,parent.en),'link-go text-sm').href=path+'../topics/'+parent.id+'/';
      add(container,'h2',entry.title,'font-bold text-2xl my-4');
      add(container,'p',entry.summary,'leading-relaxed');
      for(const [heading,text] of [[lang('设备与材料','Tools'),entry.equipment],[lang('场景方案','Approach'),entry.method],[lang('需要的贡献','How to help'),entry.results]]) {
        add(container,'h3',heading,'font-bold mt-4');
        add(container,'p',text,'whitespace-pre-wrap leading-relaxed mt-1');
      }
      const actions=add(container,'div','','flex flex-wrap items-center gap-4 mt-5');
      const follow=add(actions,'odl-follow','');
      follow.dataset.theme=entry.theme;
      follow.dataset.scene=entry.id;
      add(actions,'a',lang('提交作品','Contribute'),'link-go go').href=path+'../write/?theme='+entry.theme+'&scene='+entry.id;
      github(actions,entry.url,lang('在原帖留言','Reply to the creator'));
    }
  }
  const filtered=posts.filter(p=>detail?p.number===number:
    scoped?p.topic===scene:(!group || p.theme===group.id) && match(p.kind,[p.title,p.body,p.author].join(' ')));
  if (!filtered.length) {
    notice.textContent=lang('这批同步记录中暂无匹配的帖子。','No matching posts in this sync. ');
    if (detail) github(notice,FORUM_URL+'/'+number,lang('查看原帖','View original'));
    return;
  }
  if (order.value==='replies') filtered.sort((a,b)=>b.replies-a.replies);
  filtered.forEach(draw);
}

async function load(force=false) {
  phase='loading';
  replies=[];
  render();
  try {
    posts=await loadThreads(force);
    if (detail) replies=posts.find(post=>post.number===number)?.responses || [];
    phase='loaded';
  } catch (error) {
    phase=error.message==='rate-limit'?'limited':'error';
    retryAfter=error.retryAfter;
  }
  render();
}

filters.forEach(b=>b.addEventListener('click',()=>{
  category=b.dataset.kind;
  const state=new URLSearchParams();
  if (group) state.set('theme',group.id);
  if (category!=='all') state.set('kind',category);
  history.replaceState(null,'',path+(state.size?'?'+state:''));
  render();
}));
query.addEventListener('input',render);
order.addEventListener('change',render);
refresh.addEventListener('click',()=>load(true));
document.addEventListener('lang-change',render);
load();
