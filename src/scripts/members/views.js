import { api, page, tr, media, explain } from './client.js';
import { profileHandle } from '../../lib/profile-handle.js';
import { el, link, button, control, image, row, avatar, message, report, notice, states, badge, primary,
  secondary, submitLink, projectPage, editPage, profilePage, back } from './ui.js';
import { picker } from './photos.js';
import { destinationLine, reviewFilters } from './destination.js';

function banner(item, own) {
  const card = link('', projectPage(item.id),'member-banner hover-card media-zoom');
  if (item.coverUrl) card.append(image(item.coverUrl));
  const title = el('h3','', item.title || ['未命名项目','Untitled project']);
  card.append(title);
  if (own && item.status) card.append(badge(item.status));
  return card;
}

function byline(author, classes = '') {
  if (!author.disabled) return link(author.name,profilePage(author.handle),'link-go ' + classes);
  const label = el('span','member-hint ' + classes,author.name);
  label.append(' · ',el('span','',['账号已停用','Account disabled']));
  return label;
}

function submission(item, afterDelete) {
  const card = el('article','member-submission');
  const edit = ['draft','returned'].includes(item.status);
  card.append(banner(item,false),destinationLine(item,{published:item.status === 'published'}));
  if (item.feedback && item.status === 'returned') {
    const note = el('div','member-feedback');
    note.append(el('strong','',['审核意见','Reviewer feedback']),el('p','member-body',item.feedback));
    card.append(note);
  }
  const label = item.status === 'returned' ? ['按意见修改','Revise project'] :
    edit ? ['继续编辑','Continue editing'] : ['查看项目','View project'];
  const stamp = new Date(item.updatedAt);
  const date = el('time','member-hint mr-auto',stamp.toLocaleString());
  date.dateTime = stamp.toISOString();
  const actions = row(date);
  if (item.status === 'draft') {
    const error = message();
    const remove = button(['删除草稿','Delete draft'], async () => {
      const name = item.title || tr('未命名项目','Untitled project');
      if (!confirm(tr(
        '永久删除草稿「' + name + '」？图片会保留在「已上传图片」，可另行删除。',
        'Permanently delete the draft “' + name + '”? Images will remain in My uploads until you remove them.',
      ))) return;
      remove.disabled = true;
      try {
        await api('/projects/' + encodeURIComponent(item.id),'DELETE',{version:item.version});
        await afterDelete();
      } catch (err) {
        remove.disabled = false;
        report(error,err);
      }
    },'link-go');
    actions.append(remove);
    card.append(error);
  }
  actions.append(link(label,edit ? editPage(item.id) : projectPage(item.id),'link-go go'));
  card.append(actions);
  return card;
}

async function list(target, path, { own = false, admin = false, optional = false, filters = [], initial, firstPage, count, emptyText, compact = false, where = {} } = {}) {
  const items = el('div','member-banners');
  const status = message();
  const bar = row();
  const more = button(['加载更多','Load more'], () => load(offset));
  more.hidden = true;
  target.append(bar,items,status,more);
  const route = admin ? reviewFilters(() => load(0)) : null;
  if (route) bar.after(route.fields);
  let offset = 0, filter = initial || '', generation = 0;
  for (const key of filters) {
    const chip = button(states[key] || ['全部','All'], () => {
      filter = key;
      load(0);
    }, 'chip');
    chip.dataset.state = key;
    bar.append(chip);
  }
  async function load(start) {
    const current = ++generation;
    for (const chip of bar.children) chip.setAttribute('aria-pressed', String(chip.dataset.state === filter));
    if (!start) items.replaceChildren();
    notice(status,['加载中…','Loading…']);
    more.hidden = true;
    try {
      const result = firstPage || await api(path + '?' + new URLSearchParams({
        ...where, ...route?.read(), status: filter, offset: start, limit: compact ? 3 : 10,
      }));
      firstPage = null;
      if (current !== generation) return;
      notice(status);
      if (count && !start) count.textContent = String(result.total);
      for (const item of result.projects) {
        if (own && item.status) items.append(submission(item,() => load(0)));
        else if (own || !item.author) items.append(banner(item,own));
        else {
          const card = el('article');
          card.append(banner(item,admin), byline(item.author,'mt-3'));
          if (admin) card.append(destinationLine(item,{published:item.status === 'published'}));
          items.append(card);
        }
      }
      offset = result.nextOffset;
      more.hidden = compact || offset === null;
      if (!items.children.length && !optional) {
        items.append(el('p','member-empty',emptyText || ['暂无项目','No projects here yet.']));
      }
    } catch (err) {
      if (current !== generation) return;
      if (optional && !start) return;
      report(status,err);
      status.append(' ',button(['重试','Retry'], () => load(start),'link-go'));
    }
  }
  await load(0);
}
export function mountFeed({theme = '', scene = ''} = {}) {
  const section = document.querySelector('#published-projects');
  const target = section.querySelector('[data-feed]');
  // A previous filter's request can still be in flight.
  const slot = el('div');
  target.replaceChildren(slot);
  const gallery = section.hasAttribute('data-gallery');
  section.hidden = true;
  list(slot, '/projects', {
    where: {theme,scene}, compact:section.hasAttribute('data-compact'),
    optional: !gallery,
    emptyText: ['暂无已发布的社区项目。','No community projects published yet.'],
  }).then(() => {
    if (!target.contains(slot)) return;
    section.hidden = !slot.querySelector('.member-banner, .member-empty');
    if (!section.hidden && theme && !gallery && location.hash === '#published-projects') {
      section.scrollIntoView({block:'start'});
    }
  });
}

function identity(user, editHandle) {
  const block = el('div','member-identity');
  const copy = el('div','min-w-0');
  const address = el('p','member-hint','@' + user.handle);
  if (editHandle) address.append(' ',button(['修改标识','Edit handle'],editHandle,'link-go ml-2'));
  copy.append(el('h1','t-h2',user.name),address);
  if (user.organization) copy.append(el('p','mt-1',user.organization));
  if (user.bio) copy.append(el('p','member-body mt-2',user.bio));
  const links = row();
  for (const [href, title] of [[user.website,['个人网站','Website']],[user.github,'GitHub']]) {
    if (href) {
      const a = link(title,href,'link-go go');
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      links.append(a);
    }
  }
  if (links.childElementCount) copy.append(links);
  block.append(avatar(user),copy);
  return block;
}

function editProfile(root, user, handleOnly = false) {
  const form = el('form','member-card member-stack');
  const save = el('button',primary,handleOnly ? ['保存标识','Save handle'] : ['保存资料','Save profile']);
  let avatarId = user.avatarId;
  if (handleOnly) {
    form.classList.add('member-handle-editor');
    form.append(el('h1','t-h2',['修改主页地址','Change profile URL']));
  } else {
    const preview = avatar(user);
    const choose = picker({ purpose: 'avatar', label: ['更换头像','Change photo'],
      change(item) { avatarId = item.id; preview.replaceChildren(image(item.url)); },
      busy: value => save.disabled = value });
    form.append(el('h1','t-h2',['编辑资料','Edit profile']),row(preview,choose));
  }
  const fields = [
    ['name',['公开昵称','Display name'],60], ['handle',['主页地址标识','Profile handle'],128],
    ['organization',['所属机构','Organization'],120],['bio',['个人简介','Bio'],500,3],
    ['website',['个人网站','Website'],500],
  ];
  const handleStatus = message();
  handleStatus.id = 'profile-handle-status';
  let handleInput;
  function addressPreview() {
    const handle = profileHandle(handleInput.value);
    handleInput.setAttribute('aria-invalid',String(!handle));
    handleStatus.classList.toggle('is-error',!handle);
    handleStatus.textContent = handle
      ? decodeURI(new URL(profilePage(handle),location.origin).href)
      : explain(Error('invalid-handle'));
    return handle;
  }
  for (const [key,title,max,rows] of fields) {
    if (handleOnly && key !== 'handle') continue;
    const { input, wrap } = control(title,key,user[key],max,rows);
    input.required = key === 'name' || key === 'handle';
    if (key === 'handle') {
      handleInput = input;
      input.autocapitalize = 'none';
      input.spellcheck = false;
      input.autocomplete = 'off';
      input.setAttribute('aria-describedby',handleStatus.id);
      input.addEventListener('input',addressPreview);
      wrap.append(handleStatus,el('small','member-hint',[
        '只需填写标识，例如 @林间观察。保存后请分享新链接，旧地址将失效。',
        'Enter a handle such as @ForestLab. Share the new link after saving. The old address will stop working.',
      ]));
      addressPreview();
    }
    if (key === 'website') input.placeholder = 'https://';
    form.append(wrap);
  }
  const status = message();
  if (!handleOnly) {
    form.append(row(el('span','font-semibold',['已绑定 GitHub','Connected GitHub account']),
      link('@' + user.github.split('/').pop(), user.github, 'link-go go')));
    form.append(el('p','member-hint','ID · ' + user.id));
  }
  form.append(status,row(save,button(['取消','Cancel'],()=> location.reload())));
  form.onsubmit = async event => {
    event.preventDefault();
    if (save.disabled) return;
    const handle = addressPreview();
    if (!handle) {
      handleInput.focus();
      handleInput.scrollIntoView({block:'center'});
      return;
    }
    save.disabled = true;
    try {
      const changes = handleOnly ? {handle} : { ...Object.fromEntries(new FormData(form)), handle, avatarId };
      await api('/me','PATCH',changes);
      location.replace(page('account','?saved=profile'));
    } catch (err) {
      if (['invalid-handle','handle-taken'].includes(err.message)) {
        handleInput.setAttribute('aria-invalid','true');
        report(handleStatus,err);
        handleInput.focus();
      } else report(status,err);
      save.disabled = false;
    }
  };
  root.replaceChildren(form);
  window.scrollTo(0,0);
  if (handleOnly) {
    handleInput.focus();
    handleInput.select();
  }
}
export async function account(root,user) {
  const intro = row(el('span','member-kicker mr-auto',['我的主页','My profile']));
  const status = message();
  const logout = button(['退出登录','Sign out'], async () => {
    try { await api('/auth/logout','POST'); location.replace(page('login')); }
    catch (err) { report(status,err); }
  },'link-go');
  const actions = row(button(['编辑资料','Edit profile'],()=> editProfile(root,user)),
    link(['公开主页','Public profile'],profilePage(user.handle),secondary));
  if (user.role === 'admin') actions.append(link(['项目审核','Review projects'],page('review'), secondary));
  intro.append(logout);
  actions.append(submitLink());
  const info = el('header','member-profile');
  info.append(identity(user,()=>editProfile(root,user,true)), actions);
  root.append(intro, info, status);
  if (new URLSearchParams(location.search).get('saved') === 'profile') {
    notice(status,['个人资料已保存。','Profile saved.']);
    status.append(' ',link(['查看公开主页','View public profile'],profilePage(user.handle)));
    history.replaceState(null,'',page('account'));
  }
  const groups = {
    pending: ['暂无待审项目。投稿后可以在这里查看审核进度。','Submitted projects will appear here while they are in review.'],
    returned: ['暂无需要修改的项目。','No changes requested.'],
    published: ['审核通过的项目会出现在公开主页和社区作品中。','Approved projects appear on your public profile and in the community.'],
    draft: ['暂无草稿。','No drafts yet.'],
  };
  await Promise.all(Object.entries(groups).map(async ([key, emptyText]) => {
    const section = el('section','member-group');
    section.id = key;
    const count = el('span','member-badge ' + key);
    const heading = el('h2','t-h3');
    heading.append(el('span','',states[key]),count);
    const bar = row(heading);
    if (key === 'published') bar.append(link(['浏览社区作品','Explore community projects'],page('blog'),'link-go go ml-auto'));
    section.append(bar);
    root.append(section);
    await list(section,'/me/projects',{own:true, initial:key, count, emptyText});
    const submitted = new URLSearchParams(location.search).get('submitted');
    if (key === 'pending' && submitted && [...section.querySelectorAll('.member-banner')].some(a=>a.getAttribute('href')===projectPage(submitted))) {
      notice(status,['投稿已收到，审核结果会显示在这里。','Submission received. Check this page for feedback.']);
      history.replaceState(null,'',page('account'));
    }
  }));
}

export async function profile(root, handle) {
  const path = '/users/' + encodeURIComponent(handle || '');
  const { profile: person, ...firstPage } = await api(path + '?limit=10');
  back(root,['社区作品','Community projects']);
  root.append(identity(person),el('h2','t-h2 mt-9',['项目','Projects']));
  await list(root,path,{ own:true, firstPage });
}

export function article(data) {
  const node = el('article','member-article');
  if (data.coverUrl) node.append(image(data.coverUrl));
  node.append(el('h1','t-h1',data.title || ['未命名项目','Untitled project']));
  const meta = row();
  if (data.author) meta.append(byline(data.author));
  if (data.publishedAt) meta.append(el('time','member-hint',new Date(data.publishedAt).toLocaleDateString()));
  node.append(meta,el('p','member-summary member-body',data.summary));
  if (data.publishedAt) node.append(destinationLine(data,{published:true}));
  const tags = row();
  for (const tag of [...data.species, data.hardware, data.location].filter(Boolean)) tags.append(el('span','member-badge',tag));
  if (data.github) tags.append(link('GitHub',data.github,'link-go go'));
  node.append(tags);
  for (const block of data.blocks) {
    if (block.type === 'text') node.append(el('p','member-body',block.text));
    else if (block.type === 'video') {
      const a = link(block.caption || ['观看视频','Watch video'],block.url,'link-go go');
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      node.append(row(a,el('span','member-hint',new URL(block.url).hostname)));
    }
    else {
      const fig = el('figure');
      fig.append(image(block.url,block.caption));
      if (block.caption) fig.append(el('figcaption','member-hint',block.caption));
      node.append(fig);
    }
  }
  return node;
}

export function feedback(item) {
  const panel = el('aside','member-review');
  panel.append(badge(item.status));
  const comments = item.reviews?.filter(review=>review.note).reverse() || [];
  if (comments.length) {
    panel.append(el('h3','font-bold mt-3',['审核意见','Reviewer feedback']));
    for (const comment of comments) {
      const entry = el('div','member-feedback');
      entry.append(el('time','member-hint',new Date(comment.createdAt).toLocaleString()), el('p','member-body',comment.note));
      panel.append(entry);
    }
  }
  return panel;
}

function moderation(item) {
  const card = el('section','member-card member-stack');
  const { input,wrap } = control(['审核意见（退回或下架时必填）','Feedback (required to return or unpublish)'],'note','',1000,3);
  const status = message();
  const actions = row();
  const decide = (action, label, style) => button(label, async () => {
    if (action !== 'approve' && !input.value.trim()) {
      notice(status,['请填写原因，作者会看到这条意见。','Add a reason for the author.']);
      input.focus();
      return;
    }
    if (action === 'unpublish' && !confirm(tr('确认下架此项目？','Unpublish this project?'))) return;
    actions.inert = true;
    try {
      await api('/admin/projects/' + item.id + '/review','POST',{ action,note:input.value,version:item.version });
      location.replace(page('review','?done=' + action));
    } catch (err) { report(status,err); actions.inert = false; }
  },style);
  if (item.status === 'pending') actions.append(decide('approve',['确认发布','Confirm publication'], primary),decide('return',['退回修改','Request changes'],secondary));
  else actions.append(decide('unpublish',['下架项目','Unpublish'],secondary));
  card.append(el('h2','t-h3',['项目审核','Project review']),destinationLine(item,{published:item.status === 'published'}));
  if (item.status === 'pending') card.append(el('p','member-hint',[
    '请核对投稿去向。若主题或场景不符，请留言并退回作者修改。',
    'Check the destination before publishing. If it does not fit, leave feedback and request changes.',
  ]));
  card.append(wrap,actions,status);
  return card;
}

export async function detail(root,id,user) {
  const item = await api('/projects/' + encodeURIComponent(id));
  const own = user && user.handle === item.author?.handle;
  const admin = user?.role === 'admin' && !own;
  if (admin) back(root,['审核列表','Review queue'],page('review'));
  else if (own) back(root,['我的主页','My profile'],page('account'));
  else back(root,['社区作品','Community projects']);
  if (item.status) {
    const panel = feedback(item);
    if (item.status !== 'published') panel.append(destinationLine(item));
    if (own && ['draft','returned'].includes(item.status)) panel.append(link(['继续编辑','Continue editing'],editPage(id),primary + ' mt-4'));
    if (own && item.status === 'pending') panel.append(el('p','mt-2',['已提交。通过审核后，项目会出现在你的公开主页和社区作品中。','Submitted. After approval your project will appear on your public profile and in the community.']));
    if (['pending','published'].includes(item.status)) {
      const handoff = row(link(['下载图文包','Download project ZIP'],media('/api/projects/' + item.id + '/package'),'link-go'));
      handoff.classList.add('mt-3');
      if (item.reviewUrl) {
        const pr = link(['查看 GitHub 审核 PR','View GitHub review PR'],item.reviewUrl,'link-go go');
        pr.target = '_blank';
        pr.rel = 'noopener noreferrer';
        handoff.append(pr);
      }
      panel.append(handoff);
    }
    root.append(panel);
  }
  root.append(article(item));
  if (admin) root.append(moderation(item));
}

export async function reviews(root,user) {
  if (user.role !== 'admin') throw Error('forbidden');
  back(root,['我的主页','My profile'],page('account'));
  root.append(el('h1','t-h2',['项目审核','Review projects']));
  const done = new URLSearchParams(location.search).get('done');
  const result = { approve:['项目已发布','Project published'],return:['已退回作者','Returned to author'],unpublish:['项目已下架','Project unpublished'] };
  if (Object.hasOwn(result,done)) root.append(el('p','member-review',result[done]));
  await list(root,'/admin/projects',{ admin:true, filters:['pending','published'], initial:done === 'approve' ? 'published' : 'pending' });
}
