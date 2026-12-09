# venera-sources

个人自用的 [Venera](https://github.com/venera-app/venera) 漫画源订阅，全部为中文站点。
**每一个源都经过实测**（搜索 → 章节 → 图片三步全通才算收录），不是抄来凑数的列表。

## 订阅

在 Venera 里：**漫画源 → 右上角 + → 从网络导入**，填：

```
https://raw.githubusercontent.com/anjiuxiansheng/venera-sources/main/index.json
```

> raw 的 CDN 有约 5 分钟缓存：这边刚改完源，App 立刻点「检查更新」可能还是旧版本，等几分钟再试。
>
> jsDelivr 镜像也能用（`https://cdn.jsdelivr.net/gh/anjiuxiansheng/venera-sources@main/index.json`），但它对分支的缓存长达 12 小时，**只适合当 raw 打不开时的备用**，不适合日常更新。

## 收录的 16 个源

| 源 | key | 说明 |
|---|---|---|
| GoDa漫画 | goda | 605 章 |
| 优酷漫画 | ykmh | 645 章 |
| 动漫屋 | dm5 | 3 章 |
| 图库漫画 | tuku_cc | 3 章 |
| 嬉皮漫画 | hipmh | 602 章 |
| 漫客栈 | mkzhan | 56 章 |
| 漫蛙吧 | manwaba | 1 章 |
| 瓜子漫画 | guazimanhua | 447 章 |
| 腾讯动漫 | tencent_comics | 625 章 |
| 腾讯动漫（正版） | qq_comic_official | 625 章 |
| 腾讯动漫（正版 v1） | qq_comic_official_v1 | 625 章 |
| 飞翔漫画 | ffppt | 50 章 |
| 包子漫画 | baozi_cn | 996 章 |
| 读漫屋 | dumanwu | 378 章 |
| 好看漫画 | haokan_txt | 277 章 |
| 漫画1234 | mh1234 | 海贼王 2557 章 |

*章数为最近一次实测样本的章节数，仅表示"能拿到章节"，不代表每部作品都全。*

## 收录标准

1. 搜索能返回结果
2. 详情页能拿到章节列表
3. **章节能拿到真实图片**（状态 200/206，字节数 > 3000）

第 3 条是硬门槛。很多站能搜到、能列章节，但每话塞一张 3KB 的占位 gif——那不是源，是空壳。这类已全部剔除。

## 更新

源脚本会随站点改版失效。本仓库只收录当前实测可用的，失效的会被移出。
在 Venera 里点「检查更新」即可拉到最新版本。

## 说明

- 所有脚本仅做「把公开网页的阅读结构解析出来」这件事，不托管、不存储任何漫画内容。
- 各站点的图片版权归原作者与平台所有，请支持正版。
- 脚本里的 `url` 字段指向本仓库，点「检查更新」会把源更新到本仓库的版本。
