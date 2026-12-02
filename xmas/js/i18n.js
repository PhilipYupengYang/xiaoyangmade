// 中文 / English 切换。
// 默认语言：网址 ?lang=zh|en > 用户上次点过的选择 > 按时区判断所在地（中国大陆/港澳台 → 中文，其他地方 → English）。
// 用时区而不是 IP：不用请求任何外网服务（国内打不开的也不怕），打开就知道，开 VPN 也不会判错。
const KEY = 'xm-lang';
const ZH_TZ = /^(Asia\/(Shanghai|Chongqing|Chungking|Harbin|Urumqi|Kashgar|Hong_Kong|Macau|Macao|Taipei)|PRC|ROC|Hongkong)$/;

export function detectLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'zh' || q === 'en') return q;
  try { const s = localStorage.getItem(KEY); if (s === 'zh' || s === 'en') return s; } catch {}
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch {}
  if (tz) return ZH_TZ.test(tz) ? 'zh' : 'en';
  return /^zh/i.test(navigator.language || '') ? 'zh' : 'en';   // no time zone info: fall back to the browser language
}
export function saveLang(l) { try { localStorage.setItem(KEY, l); } catch {} }

export const STR = {
  zh: {
    title: '🎄 一棵送给你的圣诞树',
    gateSomeone: '有人给你种了一棵圣诞树',
    gateFrom: (f) => `${f} 给你种了一棵圣诞树`,
    gateBtn: '点开看看',
    makerTitle: '做一棵送给 TA 的圣诞树 🎄',
    lTo: 'TA 的名字', lMsg: '想对 TA 说的话（可不填）', lFrom: '你的名字（可不填）', lColor: '颜色',
    phTo: '比如：小美', phMsg: '圣诞快乐！\n愿这个冬天，有好运和你一起。', phFrom: '比如：小阳',
    preview: '先看看效果', make: '生成链接', outTip: '复制下面的链接，微信发给 TA，点开就能看：', copy: '复制',
    credit: '抖音 @小阳从零学AI · 免费做，随便送', musicBy: '音乐：',
    bHand: '手势', bTheme: '换色', bScatter: '散开', bGather: '聚拢', bName: '名字', bHeart: '爱心', bMake: '我也做',
    pvEdit: '← 改一改', pvMake: '就这样，生成链接 →',
    handCta: '✋ 打开摄像头，用手控制圣诞树',
    music: '音乐开关',
    themes: { ice: '冰蓝', pink: '樱粉', gold: '暖金', green: '经典绿' },
    defaultMsg: '圣诞快乐！\n愿这个冬天，\n好运和你撞个满怀。',
    needName: '先写上 TA 的名字～',
    copied: '已复制！去微信粘贴发给 TA 吧 🎄',
    camLoading: '正在打开摄像头…（第一次要加载几秒）',
    pose: { open: '✋ 张开 → 散开', fist: '✊ 握拳 → 聚成树', pinch: '🤏 捏合 → TA 的名字', heart: '🫶 比心 → 爱心', mid: '✋ 张开手掌 / ✊ 握拳 / 🤏 捏合 / 🫶 双手比心', none: '把手举到镜头前（离镜头半米左右）', point: '☝️ 食指画圈 → 跟着转（画得越快转得越快）' },
    hintHandsM: '✋散开 ✊聚拢 ☝️画圈转 🤏名字 🫶爱心',
    hintHands: '✋ 张开 = 散开　✊ 握拳 = 聚拢　☝️ 食指画圈 = 跟着转　🤏 捏合 = 名字　🫶 比心 = 爱心',
    hintTapM: '点一下屏幕让树散开，再点一下聚回来',
    hintTap: '点一下让树散开 · 拖动可以转 · 试试 ✋ 手势',
    wechatCam: '微信里摄像头可能打不开：点右上角 ··· 选「在浏览器打开」再试。点屏幕一样能玩～',
    noCam: '这个浏览器打不开摄像头，点屏幕一样能玩～',
    camDenied: '摄像头权限被拒绝了：去浏览器设置里允许这个网站用摄像头，再点 ✋ 试试。点屏幕一样能玩～',
    camNotFound: '没找到能用的摄像头。点屏幕一样能玩～',
    camBusy: '摄像头被别的 App 占用了（比如视频通话），关掉再点 ✋。',
    camFail: '手势识别没加载成功（网络慢或手机不支持），可以再点一次 ✋ 试试。点屏幕一样能玩～',
    codeYou: '你', codeTitle: (n) => `一棵送给 ${n} 的圣诞树`, codeGather: '星尘聚成树', codeWrap: '缠上光带',
    codeOpen: '张开手', codeFist: '握拳', codeHeart: '比心',
  },
  en: {
    title: '🎄 A Christmas Tree for You',
    gateSomeone: 'Someone grew a Christmas tree for you',
    gateFrom: (f) => `${f} grew a Christmas tree for you`,
    gateBtn: 'Open it',
    makerTitle: 'Make a Christmas tree for someone 🎄',
    lTo: 'Their name', lMsg: 'A message for them (optional)', lFrom: 'Your name (optional)', lColor: 'Color',
    phTo: 'e.g. Emma', phMsg: 'Merry Christmas!\nWishing you a warm and lucky winter.', phFrom: 'e.g. Alex',
    preview: 'Preview', make: 'Create link', outTip: 'Copy this link and send it to them. They just tap to open it:', copy: 'Copy',
    credit: 'Free to make · free to share', musicBy: 'Music: ',
    bHand: 'Hands', bTheme: 'Color', bScatter: 'Scatter', bGather: 'Gather', bName: 'Name', bHeart: 'Heart', bMake: 'Make one',
    pvEdit: '← Edit', pvMake: 'Create link →',
    handCta: '✋ Turn on the camera and control the tree with your hand',
    music: 'Music on/off',
    themes: { ice: 'Ice Blue', pink: 'Sakura Pink', gold: 'Warm Gold', green: 'Classic Green' },
    defaultMsg: 'Merry Christmas!\nMay this winter bring you\nall the luck in the world.',
    needName: 'Add their name first~',
    copied: 'Copied! Paste it in a message and send it 🎄',
    camLoading: 'Opening the camera… (takes a few seconds the first time)',
    pose: { open: '✋ Open hand → scatter', fist: '✊ Fist → back into a tree', pinch: '🤏 Pinch → their name', heart: '🫶 Hand heart → heart', mid: '✋ Open hand / ✊ Fist / 🤏 Pinch / 🫶 Two-hand heart', none: 'Hold your hand up to the camera (about half a meter away)', point: '☝️ Draw circles with your finger → the tree follows (faster circles, faster spin)' },
    hintHandsM: '✋scatter ✊gather ☝️spin 🤏name 🫶heart',
    hintHands: '✋ Open = scatter　✊ Fist = gather　☝️ Circle your finger = spin　🤏 Pinch = name　🫶 Heart = heart',
    hintTapM: 'Tap the screen to scatter the tree, tap again to bring it back',
    hintTap: 'Click to scatter the tree · drag to spin · try ✋ hand gestures',
    wechatCam: 'The camera may not open inside WeChat: tap ··· at the top right and choose "Open in browser". Tapping the screen works too~',
    noCam: 'This browser can\'t open the camera. Tapping the screen works too~',
    camDenied: 'Camera access was blocked. Allow this site to use the camera in your browser settings, then tap ✋ again. Tapping the screen works too~',
    camNotFound: 'No camera found. Tapping the screen works too~',
    camBusy: 'Another app is using the camera (a video call?). Close it, then tap ✋.',
    camFail: 'Hand tracking didn\'t load (slow network or unsupported phone). Tap ✋ to try again. Tapping the screen works too~',
    codeYou: 'you', codeTitle: (n) => `a Christmas tree for ${n}`, codeGather: 'stardust → tree', codeWrap: 'wrap the light ribbon',
    codeOpen: 'open hand', codeFist: 'fist', codeHeart: 'heart',
  },
};
