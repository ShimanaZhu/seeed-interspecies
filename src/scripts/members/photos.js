import { api } from './client.js';
import { button, el, image, message, notice, report, row } from './ui.js';

// The same picker works for avatars, project covers and inline photos.
export function picker({ purpose = 'project', label, change, busy, dropTarget }) {
  const wrap = el('div','member-picker');
  const input = el('input');
  input.type = 'file';
  input.accept = 'image/jpeg,image/png,image/webp';
  input.hidden = true;
  const status = message();
  const choose = button(label, () => input.click());
  const library = el('div','member-library');
  library.hidden = true;
  const saved = button(['已上传图片','My uploads'], async () => {
    if (!library.hidden) { library.hidden = true; return; }
    saved.disabled = true;
    try {
      const { images } = await api('/me/images');
      library.replaceChildren();
      for (const item of images.filter(i => i.purpose === purpose)) {
        const cell = el('div');
        const select = button('', () => use(item), 'member-thumb hover-card');
        const thumbnail = image(item.url, item.width + ' × ' + item.height);
        thumbnail.loading = 'lazy';
        select.append(thumbnail);
        const remove = button(['删除','Delete'], async () => {
          if (!confirm(document.documentElement.lang.startsWith('zh') ? '永久删除这张未使用的图片？' : 'Permanently delete this unused image?')) return;
          try {
            await api('/images/' + item.id, 'DELETE');
            cell.remove();
            notice(status);
          } catch (err) { report(status, err); }
        }, 'link-go');
        cell.append(select, remove);
        library.append(cell);
      }
      if (!library.childElementCount) library.append(el('p','member-hint',['还没有图片','No uploads yet']));
      library.hidden = false;
    } catch (err) { report(status,err); }
    finally { saved.disabled = false; }
  }, 'link-go');
  function use(item) {
    library.hidden = true;
    notice(status);
    change(item);
  }
  const upload = async file => {
    if (!file || choose.disabled) return;
    choose.disabled = saved.disabled = true;
    busy(true);
    notice(status,['正在上传…','Uploading…']);
    try {
      if (!file.size) throw Error('invalid-image');
      if (file.size > 10 * 1024 * 1024) throw Error('too-large');
      if (!['image/png','image/jpeg','image/webp'].includes(file.type)) throw Error('unsupported-image');
      use(await api('/images?purpose=' + purpose,'POST',file));
    } catch (err) { report(status,err); }
    finally { choose.disabled = saved.disabled = false; busy(false); }
  };
  input.onchange = () => {
    upload(input.files[0]);
    input.value = '';
  };
  if (dropTarget) {
    dropTarget.onclick = () => { if (!choose.disabled) input.click(); };
    dropTarget.ondragover = event => {
      event.preventDefault();
      dropTarget.classList.add('dragging');
    };
    dropTarget.ondragleave = () => dropTarget.classList.remove('dragging');
    dropTarget.ondrop = event => {
      event.preventDefault();
      dropTarget.classList.remove('dragging');
      upload(event.dataTransfer.files[0]);
    };
  }
  wrap.append(row(input,choose,saved), status, library);
  return wrap;
}
