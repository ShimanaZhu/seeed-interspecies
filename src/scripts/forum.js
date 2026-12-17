import { loadThreads, loadThread, loadReplies, FORUM_URL } from '../lib/forum.js';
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
const context = TOPICS.find(t=>t.id===params.get('topic'));
const number = Number(params.get('thread'));
const detail = Number.isSafeInteger(number) && number>0;
const lang = (zh,en)=>document.documentElement.lang==='en'?en:zh;
const initialKind=params.get('kind');
let category = Object.hasOwn(CATEGORIES,initialKind) ? initialKind : 'all';
let phase = 'loading';
let posts = [];
let replies = [];
let repliesUnavailable = false;

if (context || detail) {
  $('#filters').hidden=true;
  $('#all-forum').hidden=false;
  $('#order').hidden=true;
  if (detail) starters.hidden=true;
  else {
    const chosen=prompts.find(p=>p.dataset.prompt===context.id);
    chosen.classList.add('selected');
    chosen.querySelector('[data-prompt-actions]').hidden=false;
  }
} else {
  starters.before($('#public-posts'));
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
  const meta=add(card,'div','','flex items-center gap-x-3 gap-y-1 flex-wrap text-sm text-muted');
  add(meta,'span',lang(cat.zh,cat.en),'text-brand-deep font-semibold');
  add(meta,'span', '@'+post.author);
  add(meta,'span',post.updated.slice(0,10));
  add(meta,'span',lang(`${post.replies} 条回复`,`Replies · ${post.replies}`),'ml-auto');
  const title=add(card,'h3','','my-3 font-bold text-lg');
  if (detail) title.textContent=post.title;
  else add(title,'a',post.title,'hover-title').href=path+'?thread='+post.number;
  add(card,'p',post.body,'whitespace-pre-wrap text-sm leading-relaxed '+(detail?'':'line-clamp-3'));
  if (topic && !context) add(card,'a','# '+lang(topic.zh,topic.en),'link-go text-sm inline-block mt-3').href=path+'?topic='+topic.id;
  if (!detail) {
    add(card,'a',lang('查看与回复','Read and reply'),'block link-go go text-sm mt-4').href=path+'?thread='+post.number;
    return;
  }
  const actions=add(card,'div','','mt-5 pt-4 border-t border-line');
  github(actions,post.url+(post.locked?'':'#issuecomment-new'),post.locked?lang('讨论已锁定 · 查看原帖','Locked · View on GitHub'):lang('在 GitHub 回复','Reply on GitHub'));
  if (repliesUnavailable || post.replies>replies.length) {
    add(card,'p',lang('部分回复未能显示，可在 GitHub 查看全部。','See GitHub for the full conversation.'),'text-sm text-muted mt-3');
  }
  for (const reply of replies) {
    const comment=add(card,'div','','mt-5 pt-4 border-t border-line');
    add(comment,'strong',`@${reply.author} · ${reply.date.slice(0,10)}`,'text-sm text-muted');
    add(comment,'p',reply.body,'text-sm mt-2 whitespace-pre-wrap leading-relaxed');
  }
}

function render() {
  const match=(kind,words)=>(category==='all'||kind===category)&&words.toLowerCase().includes(query.value.trim().toLowerCase());
  for (const node of prompts) {
    const prompt=TOPICS.find(t=>t.id===node.dataset.prompt);
    node.hidden=detail||(context?context!==prompt:!match(prompt.kind,[prompt.zh,prompt.en,prompt.hint,prompt.hintZh].join(' ')));
  }
  $('#no-prompts').hidden=detail||!!context||prompts.some(el=>!el.hidden);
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
    github(notice,FORUM_URL+(detail?'/'+number:''),lang('打开 GitHub','open GitHub'));
    return;
  }
  const filtered=posts.filter(p=>detail||((!context||p.topic===context.id)&&match(p.kind,[p.title,p.body,p.author].join(' '))));
  if (!filtered.length) {
    notice.textContent=detail?lang('没有找到这条社区帖。','Thread not found.'):
      context?lang('还没人聊过这个问题。写下你的第一个想法吧。','Be the first to join this topic.'):
      posts.length?lang('暂时没有匹配的帖子。','No matching threads.'):
      lang('还没有公开帖子。选个讨论题，或者发起新话题。','No public threads yet. Pick a prompt or start a new discussion.');
    return;
  }
  if (order.value==='replies') filtered.sort((a,b)=>b.replies-a.replies);
  filtered.forEach(draw);
}

async function load(force=false) {
  phase='loading';
  replies=[];
  repliesUnavailable=false;
  render();
  try {
    if (detail) {
      const post=await loadThread(number,force);
      posts=post?[post]:[];
      if (post?.replies) {
        try { replies=await loadReplies(number,force); }
        catch { repliesUnavailable=true; }
      }
    } else posts=await loadThreads(force);
    phase='loaded';
  } catch (error) { phase=error.message==='rate-limit'?'limited':'error'; }
  render();
}

filters.forEach(b=>b.addEventListener('click',()=>{
  category=b.dataset.kind;
  history.replaceState(null,'',path+(category==='all'?'':'?kind='+category));
  render();
}));
query.addEventListener('input',render);
order.addEventListener('change',render);
refresh.addEventListener('click',()=>load(true));
document.addEventListener('lang-change',render);
load();
