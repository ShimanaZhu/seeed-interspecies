import { api, page, tr } from './client.js';
import { el, link, button, control, image, row, message, report, notice, primary, back, projectPage, editPage } from './ui.js';
import { picker } from './photos.js';
import { article, feedback } from './views.js';
import { chooseDestination, destinationLine } from './destination.js';
import { destinationFromQuery } from '../../lib/project-destination.js';

export async function editor(root, id, user, githubReview) {
  const item = id ? await api('/projects/' + encodeURIComponent(id)) : {};
  if (id && (!['draft','returned'].includes(item.status) || user.handle !== item.author?.handle)) {
    location.replace(projectPage(id));
    return;
  }
  let version = item.version, coverId = item.coverId, dirty = false, uploads = 0, saving = false;
  back(root,['我的主页','My profile'],page('account'));
  const heading = el('h1','t-h2', id ? ['编辑项目','Edit project'] : ['提交项目','Submit a project']);
  root.append(heading);
  if (item.reviews?.length) root.append(feedback(item));

  const form = el('form','member-editor');
  const destination = chooseDestination(id ? item : destinationFromQuery(new URLSearchParams(location.search)),changed);
  const main = el('div','member-stack member-card');
  const side = el('aside','member-stack member-card');
  const actions = el('div','editor-actions');
  const status = message();
  const save = button(['保存草稿','Save draft'],() => persist(false));
  const preview = button(['预览','Preview'],openPreview);
  const submitLabel = item.reviews?.length ? ['重新提交审核','Resubmit for review'] : ['提交审核','Submit for review'];
  const submit = button(submitLabel,() => persist(true),primary);
  function changed() {
    dirty = true;
    notice(status);
  }
  function busy(on) {
    uploads += on ? 1 : -1;
    save.disabled = submit.disabled = preview.disabled = !!uploads || saving;
  }
  function guard(event) {
    if (dirty || uploads || saving) {
      event.preventDefault();
      event.returnValue = true;
    }
  }
  window.addEventListener('beforeunload',guard);
  form.addEventListener('input',changed);
  form.onsubmit = event => event.preventDefault();
  const cover = el('button','editor-cover');
  cover.type = 'button';
  cover.dataset.ariaLabelZh = '选择项目封面';
  cover.dataset.ariaLabelEn = 'Choose project cover';
  cover.setAttribute('aria-label', tr('选择项目封面','Choose project cover'));
  const removeCover = button(['移除封面','Remove cover'],() => { coverId = null; changed(); drawCover(); },'link-go');
  function drawCover() {
    cover.replaceChildren(coverId ? image('/api/images/' + coverId) :
      el('span','member-hint',['点击选择或拖入横向封面图，主页将裁成 3:1','Choose or drop a landscape photo for a 3:1 banner']));
    removeCover.hidden = !coverId;
  }
  drawCover();
  const coverPicker = picker({ label:['上传封面','Upload cover'], busy, dropTarget:cover,
    change(photo) { coverId = photo.id; drawCover(); changed(); } });
  main.append(row(el('h2','t-h3 mr-auto',['项目封面','Project cover']),removeCover),cover,coverPicker);
  const title = control(['项目名称','Project title'],'title',item.title,100);
  const summary = control(['项目简介','Summary'],'summary',item.summary,400,3);
  main.append(title.wrap, summary.wrap, el('h2','t-h3 mt-2',['图文正文','Project story']));
  const body = el('div','member-stack editor-blocks');
  function add(block) {
    const box = el('section','editor-block');
    const up = button(['上移','Move up'], () => {
      if (box.previousElementSibling) { body.insertBefore(box, box.previousElementSibling); changed(); }
    },'link-go');
    const down = button(['下移','Move down'], () => {
      if (box.nextElementSibling) { body.insertBefore(box.nextElementSibling,box); changed(); }
    },'link-go');
    const remove = button(['移除','Remove'],() => {
      if ([...box.querySelectorAll('input,textarea')].some(field => field.value) && !confirm(tr('移除这段内容？','Remove this block?'))) return;
      box.remove();
      changed();
    },'link-go');
    if (block.type === 'image') {
      box.dataset.image = block.imageId;
      const caption = control(['图片说明（选填）','Caption (optional)'],'caption',block.caption,240);
      box.append(image('/api/images/' + block.imageId),caption.wrap);
    } else if (block.type === 'video') {
      const url = control(['视频链接','Video URL'],'video',block.url,2048);
      url.input.type = 'url';
      url.input.placeholder = 'https://';
      const caption = control(['视频说明（选填）','Video caption (optional)'],'video-caption',block.caption,240);
      box.append(url.wrap, caption.wrap);
    } else {
      const paragraph = control(['文字段落','Paragraph'],'paragraph',block.text,10000,6);
      box.append(paragraph.wrap);
    }
    box.append(row(up,down,remove));
    body.append(box);
    return box;
  }
  if (item.blocks?.length) item.blocks.forEach(add);
  else add({ type:'text' });
  const appendText = button(['添加段落','Add paragraph'],() => {
    add({ type:'text' }).querySelector('textarea').focus();
    changed();
  });
  const inline = picker({ label:['插入图片','Insert image'], busy,
    change(photo) { add({ type:'image',imageId:photo.id }).querySelector('input').focus(); changed(); } });
  const video = button(['添加视频链接','Add video link'], () => {
    add({type:'video'}).querySelector('input').focus();
    changed();
  });
  main.append(body, row(appendText,inline,video));
  side.append(el('h2','t-h3',['项目资料（选填）','Project details (optional)']));
  const species = control(['相关物种','Species'],'species',item.species?.join(', '),500);
  species.wrap.append(el('small','member-hint',['多个物种用逗号分隔','Separate species with commas']));
  const hardware = control(['使用的硬件','Hardware'],'hardware',item.hardware,240);
  const region = control(['所在地区','Region'],'location',item.location,120);
  const github = control(['GitHub 项目链接','GitHub repository'],'github',item.github,500);
  github.input.placeholder = 'https://github.com/';
  side.append(species.wrap,hardware.wrap,region.wrap,github.wrap,
    el('p','member-hint',['请使用有权公开的照片，隐藏敏感物种的位置和个人信息。','Use photos you can publish. Omit sensitive locations and private details.']),
    el('p','member-hint',['支持 JPG、PNG、WebP。每张不超过 10 MB，含封面最多 12 张。','JPG, PNG or WebP. Up to 10 MB per image and 12 images including the cover.']));
  side.append(el('p','member-hint',githubReview
    ? ['提交后，图文和署名将发送到团队的 GitHub 私有仓库审核。草稿不会发送。','Submitting sends your project and byline to the team’s private GitHub repository. Drafts stay private.']
    : ['提交后，审核员可以查看图文并留言。请在「我的主页」查看进度。','Reviewers can read your submission and leave feedback. Check My profile for updates.']));
  actions.append(status,row(save,preview,submit));
  form.append(destination.box,main,side,actions);
  root.append(form);

  function read() {
    const blocks = [];
    for (const box of body.children) {
      const text = box.querySelector('input,textarea').value.trim();
      if (box.dataset.image) blocks.push({ type:'image', imageId:box.dataset.image, caption:text });
      else if (box.querySelector('[name=video]')) {
        const caption = box.querySelector('[name=video-caption]').value.trim();
        if (!text && !caption) continue;
        let url;
        try { url = new URL(text); } catch { throw Error('invalid-video'); }
        if (url.protocol !== 'https:' || url.username || url.password || url.href.length > 2048) throw Error('invalid-video');
        blocks.push({type:'video',url:url.href,caption});
      } else if (text) blocks.push({ type:'text', text });
    }
    const repo = github.input.value.trim();
    const speciesTags = species.input.value.split(/[,，、]/).map(s => s.trim()).filter(Boolean);
    if (speciesTags.some(s => s.length > 60) || speciesTags.length > 20) throw Error('invalid-species');
    if (repo && !/^https:\/\/github\.com\//i.test(repo)) throw Error('invalid-url');
    return { ...destination.read(), title: title.input.value.trim(), summary: summary.input.value.trim(), blocks, coverId: coverId || null,
      github: repo, species: speciesTags,
      location: region.input.value.trim(), hardware: hardware.input.value.trim() };
  }
  function openPreview() {
    try {
      const data = read();
      const modal = el('dialog','member-modal');
      const close = button(['返回编辑','Back to editor'], () => modal.close());
      data.coverUrl = coverId && '/api/images/' + coverId;
      for (const block of data.blocks) if (block.imageId) block.url = '/api/images/' + block.imageId;
      const send = button(data.theme ? submitLabel : ['选择投稿去向','Choose destination'],() => {
        modal.close();
        persist(true);
      },primary);
      modal.setAttribute('aria-label',tr('项目预览','Project preview'));
      modal.append(row(destinationLine(data),row(close,send)),article({ ...data,author:user }));
      modal.onclose = () => modal.remove();
      root.append(modal);
      modal.showModal();
    } catch (err) { report(status,err); }
  }
  async function persist(send) {
    if (uploads || saving) return;
    if (send && !destination.confirm()) return;
    saving = true;
    form.inert = true;
    notice(status,send ? ['正在送审…','Submitting…'] : ['正在保存…','Saving…']);
    try {
      const data = read();
      if (send && !(data.title && data.summary && data.coverId && data.blocks.some(b => b.type === 'text'))) {
        throw Error('incomplete-project');
      }
      const result = id ? await api('/projects/' + id,'PATCH',{ ...data, version }) :
        await api('/projects','POST',data);
      id = result.id;
      version = result.version;
      dirty = false;
      history.replaceState(null,'', editPage(id));
      if (send) {
        await api('/projects/' + id + '/submit','POST',{ version });
        window.removeEventListener('beforeunload',guard);
        location.replace(page('account','?submitted=' + encodeURIComponent(id)));
      } else {
        notice(status,['草稿已保存','Draft saved']);
        status.append(' ',link(['查看草稿','View draft'],projectPage(id)));
      }
    } catch (err) { report(status,err); }
    finally { saving = false; form.inert = false; }
  }
}
