IP-MEDIC 前端 · Netlify Drop 拖拽包
=====================================

怎么部署（30 秒）：
1. 打开 https://app.netlify.com/drop
2. 把本文件夹（或同目录的 IP-MEDIC-前端-netlify-drop.zip）直接拖进页面
3. 等 10 秒左右，Netlify 给一个 https://xxxx.netlify.app 地址
4. 扫码入口：https://xxxx.netlify.app/go

注意（重要）：
- Netlify 只能跑静态站点，本包**没有**后端（server.py / SQLite / 上传接口 / 管理后台）。
- 在这个地址上：页面能正常打开、能做六维/指数/画布/主页，但数据只存在浏览器本机，
  上传不会进服务器库，也没有 /admin 管理后台。
- 要「扫码上传进服务器 + 管理后台」，需要把 server.py 部署到支持 Python 的平台
  （Render / Fly.io / Zeabur / 自己的服务器），或者用固定域名隧道。详见
  IP-MEDIC/docs/部署-上线方案.md。

如果只是让学生扫码看页面/试用：这个包就够了。
