/* 访问统计（Cloudflare Web Analytics）。等页面完全加载、浏览器空闲后才加载，不拖慢网页。
   整站访问：每个页面引入本文件即可。
   动作统计：xmTrack('产品/动作') 会在后台悄悄打开 /e/产品/动作.html，Cloudflare 记一次该路径的浏览。
   新动作要在 e/ 里建同名文件（复制任意一个改名即可），没有对应文件的不会被记。 */
(function () {
  var TOKEN = '873ef293b24542c5bf3f31abefbb67f3';
  function idle(f) { (window.requestIdleCallback || function (g) { setTimeout(g, 1200); })(f, { timeout: 4000 }); }
  function later(f) { if (document.readyState === 'complete') idle(f); else addEventListener('load', function () { idle(f); }); }
  later(function () {
    var s = document.createElement('script');
    s.defer = true; s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', JSON.stringify({ token: TOKEN }));
    document.head.appendChild(s);
  });
  var done = {};
  window.xmTrack = function (name, every) {
    if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name)) return;
    if (!every && done[name]) return; done[name] = 1;
    later(function () {
      var f = document.createElement('iframe');
      f.src = '/e/' + name + '.html'; f.tabIndex = -1; f.title = '';
      f.setAttribute('aria-hidden', 'true');
      f.style.cssText = 'position:fixed;left:-10px;top:-10px;width:1px;height:1px;border:0;opacity:0;pointer-events:none';
      document.body.appendChild(f);
      setTimeout(function () { f.remove(); }, 20000);
    });
  };
  // 来源：各平台主页/简介里的链接加 ?from=dy 之类，就能分清谁从哪来
  try {
    var from = (new URLSearchParams(location.search).get('from') || '').toLowerCase();
    var KNOWN = { dy: 1, xhs: 1, bili: 1, wx: 1, sph: 1, yt: 1, tt: 1, ig: 1, x: 1 };
    if (from && /^[a-z0-9]{1,12}$/.test(from)) xmTrack('src/' + (KNOWN[from] ? from : 'other'));
  } catch (e) {}
})();
