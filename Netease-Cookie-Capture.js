// 网易云 Cookie 获取脚本 (Surge)
// 触发：网易云 App 的 music.163.com 请求，打开网易云 App 点一下就行
// 作用：从请求头 Cookie 里取完整 Cookie（须含 MUSIC_U），存起来，方便复制发给助手
// 只读 Cookie，不改请求、不改账号、不做签到。
// 另：同时抓 X-antiCheatToken 请求头（看视频得云贝的广告接口可能要它；
// 文档说只有每日推歌需要，但看视频一直报 2001，缺的可能就是它）。
// Token 抓到后存 NETEASE_ANTICHEATTOKEN，同样去日志/BoxJS 复制发给助手。

const COOKIE_KEY = 'NETEASE_COOKIE';
const TOKEN_KEY = 'NETEASE_ANTICHEATTOKEN';

function main() {
  const headers = ($request && $request.headers) || {};

  // 先抓 antiCheatToken（不依赖 Cookie 是否含 MUSIC_U，只要请求头里有就存）
  const token = headers['X-antiCheatToken'] || headers['x-antiCheatToken'] || headers['x-anticheattoken'] || '';
  if (token) {
    const prevToken = $persistentStore.read(TOKEN_KEY) || '';
    $persistentStore.write(token, TOKEN_KEY);
    console.log('[NetEase-Token] 已保存: ' + token);
    if (prevToken !== token) {
      $notification.post(
        '网易云 Token 已获取',
        '已保存，去 Surge 日志 / BoxJS 复制',
        '打开网易云 App 已抓到 X-antiCheatToken'
      );
    } else {
      console.log('[NetEase-Token] 和上次一样，不再弹通知');
    }
  }

  const cookie = headers['Cookie'] || headers['cookie'] || '';

  if (!cookie || cookie.indexOf('MUSIC_U=') === -1) {
    console.log('[NetEase-Cookie] 请求里没有 MUSIC_U，跳过');
    $done({});
    return;
  }

  const prev = $persistentStore.read(COOKIE_KEY) || '';

  // 存起来（BoxJS 里能看到，Surge 日志里也有）
  $persistentStore.write(cookie, COOKIE_KEY);
  console.log('[NetEase-Cookie] 已保存: ' + cookie);

  // 只有新抓到或变了才弹通知，避免每次打开都弹；Cookie 太长，通知里不贴全文，去日志/BoxJS 复制
  if (prev !== cookie) {
    $notification.post(
      '网易云 Cookie 已获取',
      '已保存，去 Surge 日志 / BoxJS 复制',
      '打开网易云 App 已抓到 Cookie（含 MUSIC_U）'
    );
  } else {
    console.log('[NetEase-Cookie] 和上次一样，不再弹通知');
  }
  $done({});
}

main();
