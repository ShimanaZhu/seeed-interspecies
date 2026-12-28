import { communityApiOrigin } from '../../lib/community-origin.js';

const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
export const page = (name, query = '') => base + '/network/' + name + '/' + query;
const local = ['127.0.0.1','localhost'].includes(location.hostname);
const origin = communityApiOrigin(import.meta.env.PUBLIC_COMMUNITY_ORIGIN, location.origin)
  || (local ? 'http://127.0.0.1:4333' : location.origin);
export const media = path => origin + path;
export const language = () => document.documentElement.lang.startsWith('zh') ? 0 : 1;
export const tr = (zh, en) => [zh,en][language()];
let memberId;
export function api(path, method = 'GET', body) {
  return request(path,method,JSON.stringify(body),'application/json');
}

// A dropped or transferred File may belong to another window. Pass the
// binary body explicitly so it is never serialized as a JSON object.
export function uploadImage(purpose, file) {
  return request('/images?purpose=' + encodeURIComponent(purpose),'POST',file,file.type);
}

async function request(path, method, body, contentType) {
  const headers = {};
  if (body) headers['Content-Type'] = contentType;
  if (memberId && method !== 'GET') headers['X-ODL-Member'] = memberId;
  const response = await fetch(origin + '/api' + path, {
    method, headers, credentials:'include', cache:'no-store',
    body,
    signal: AbortSignal.timeout(path.endsWith('/submit') ? 135000 : contentType.startsWith('image/') ? 90000 : 15000),
  });
  if (!response.headers.get('content-type')?.includes('application/json')) throw Error('unavailable');
  const data = await response.json();
  if (!response.ok) throw Object.assign(Error(data.error), { status: response.status });
  return data;
}

export const session = api('/session').then(data => {
  memberId = data.user?.id;
  return data;
}).catch(() => ({ offline: true }));

const messages = {
  'account-disabled': ['账号已停用，请联系管理员。','This account has been disabled. Contact the administrator.'],
  'project-quota': ['项目数已达上限，请删除不再需要的草稿或联系管理员。','Project limit reached. Delete an unused draft or contact the administrator.'],
  'storage-full': ['服务器存储空间不足，请稍后重试或联系管理员。','Server storage is full. Try again later or contact the administrator.'],
  'review-delivery-failed': ['私有仓库未确认收稿，修改已保存。请稍后重试或联系管理员。','The private repository did not confirm delivery. Your changes are saved. Retry later or contact an administrator.'],
  'invalid-handle': ['请输入 1–40 个汉字、英文字母或数字，首位之后可用点、下划线和连字符。','Use 1–40 Chinese characters, English letters or digits. Periods, underscores and hyphens are allowed after the first character.'],
  'handle-taken': ['这个主页地址已有人使用。','This profile address is taken.'],
  'invalid-url': ['请使用 HTTPS 地址，GitHub 链接须来自 github.com。','Use HTTPS links and a github.com URL for GitHub.'],
  'invalid-text': ['请检查字段长度。','Check the length of each field.'],
  'missing-text': ['请填写必填信息。','Please complete all required fields.'],
  'invalid-species': ['最多可填写 20 个物种。','Enter up to 20 species.'],
  'invalid-blocks': ['正文最多支持 120 个段落、图片和视频链接。','Use up to 120 text, image and video blocks.'],
  'invalid-video': ['请填写完整的 HTTPS 视频链接。','Enter a complete HTTPS video URL.'],
  'image-quota': ['图片空间不足，请先删除未使用的图片。','Storage full. Remove unused images.'],
  'image-in-use': ['图片仍被项目或头像引用。','This image is still in use.'],
  'invalid-image': ['无法读取图片。请使用不超过 3200 万像素的静态图片。','Use a valid still image up to 32 megapixels.'],
  'unsupported-image': ['请上传 JPG、PNG 或 WebP 图片。','Choose a JPG, PNG or WebP image.'],
  'too-large': ['文件过大，单张图片上限为 10 MB。','The upload is too large. Images must be under 10 MB.'],
  'project-too-large': ['请缩短正文，项目最多可使用 12 张图片。','Shorten the text or use up to 12 images.'],
  'project-images-too-large': ['项目图片总大小超过 30 MB。','Project images exceed 30 MB.'],
  'incomplete-project': ['请补齐项目名称、简介、封面和至少一段正文。','Add a title, summary, cover and at least one paragraph.'],
  'missing-destination': ['请选择投稿去向。','Choose where to publish your project.'],
  'invalid-destination': ['请重新选择主题和对应的场景。','Select a theme and a scene that belongs to it.'],
  'project-locked': ['项目已送审或已发布，请刷新查看。','This project is in review or published. Refresh to see its status.'],
  'stale-version': ['版本已更新，请先复制当前修改，再刷新页面。','A newer version exists. Copy your changes before refreshing.'],
  'self-review': ['请由另一位管理员审核你的项目。','Ask another reviewer to review your own project.'],
  'try-later': ['操作太频繁，请稍后再试。','Too many requests. Please try again later.'],
  'not-found': ['内容不存在，或你没有查看权限。','This content is unavailable or private.'],
  'forbidden': ['需要管理员权限。','Administrator access required.'],
};
export function explain(error) {
  if (error.message === 'unsupported') return tr(...messages['unsupported-image']);
  if (error.message === 'invalid-project-image' || error.message === 'invalid-avatar') {
    return tr('所选图片已不可用，请重新上传。','This image is no longer available. Please upload it again.');
  }
  if (Object.hasOwn(messages,error.message)) return tr(...messages[error.message]);
  if (error.status === 401) return tr('登录已失效或账号已切换，请保存好文字后重新登录。','Your session changed. Copy your work and sign in again.');
  if (error.status === 400) return tr('请检查输入内容。','Check your entries.');
  if (error.status === 409) return tr('内容已发生变化，请刷新后重试。','This item has changed. Refresh and try again.');
  if (error.status === 415) return tr(...messages['invalid-image']);
  if (error.status === 413) return tr(...messages['too-large']);
  return tr('暂时无法连接社区服务，请稍后重试。','The community service is unavailable. Try again shortly.');
}
