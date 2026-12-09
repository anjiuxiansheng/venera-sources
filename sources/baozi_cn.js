class BaozimhCN extends ComicSource {
  name = "包子漫画";
  key = "baozimh_cn";
  version = "1.0.0";
  minAppVersion = "1.0.0";
  url = "https://raw.githubusercontent.com/anjiuxiansheng/venera-sources/main/sources/baozi_cn.js";

  static base = "https://www.cnbzmg.com";
  static headers = {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,zh-Hant;q=0.8",
  };

  static abs(url) {
    if (!url) return "";
    if (url.startsWith("//")) return "https:" + url;
    if (url.startsWith("http")) return url;
    return BaozimhCN.base + (url.startsWith("/") ? url : "/" + url);
  }

  static parseCard(a) {
    let href = a.attributes["href"] || "";
    let m = href.match(/\/comic\/([a-zA-Z0-9_-]+)/);
    if (!m) return null;
    let title = (a.attributes["title"] || a.attributes["aria-label"] || "").trim();
    let img = a.querySelector("img") || a.querySelector("amp-img");
    let cover = "";
    if (img) {
      cover = BaozimhCN.abs(img.attributes["src"] || img.attributes["data-src"] || "");
      if (!title) title = (img.attributes["alt"] || "").trim();
    }
    if (!title) return null;
    return new Comic({ id: m[1], title: title, cover: cover });
  }

  search = {
    load: async (keyword, options, page) => {
      page = page || 1;
      let url = `${BaozimhCN.base}/search?q=${encodeURIComponent(keyword)}`;
      if (page > 1) url += `&page=${page}`;
      let res = await Network.get(url, BaozimhCN.headers);
      if (res.status !== 200) throw `Invalid status: ${res.status}`;
      let doc = new HtmlDocument(res.body);
      let comics = [];
      let seen = {};
      for (let a of doc.querySelectorAll("a.comics-card__poster")) {
        let c = BaozimhCN.parseCard(a);
        if (c && !seen[c.id]) {
          seen[c.id] = true;
          comics.push(c);
        }
      }
      return { comics: comics, maxPage: comics.length > 0 ? page + 1 : page };
    },
    optionList: [],
  };

  comic = {
    loadInfo: async (id) => {
      id = String(id);
      let res = await Network.get(`${BaozimhCN.base}/comic/${id}`, BaozimhCN.headers);
      if (res.status !== 200) throw `Invalid status: ${res.status}`;
      let doc = new HtmlDocument(res.body);

      let h1 = doc.querySelector(".comics-detail__title");
      let title = h1 ? h1.text.trim() : "";
      if (!title) {
        let t = doc.querySelector("title");
        title = t ? t.text.replace(/\s*-\s*包子漫[畫画].*$/, "").trim() : id;
      }

      let authorEl = doc.querySelector(".comics-detail__author");
      let author = authorEl ? authorEl.text.trim() : "";

      let cover = "";
      for (let im of doc.querySelectorAll(".comics-detail amp-img, .comics-detail img")) {
        let src = im.attributes["src"] || im.attributes["data-src"] || "";
        if (src && !src.includes("default_cover") && !src.includes("nocover")) {
          cover = BaozimhCN.abs(src);
          break;
        }
      }
      if (!cover) cover = `https://static-tw.baozimh.com/cover/${id}.jpg?w=285&h=375&q=100`;

      let descEl = doc.querySelector(".comics-detail__description, .supporting-text p");
      let description = descEl ? descEl.text.trim() : "";

      let rows = [];
      for (let a of doc.querySelectorAll("a.comics-chapters__item")) {
        let href = a.attributes["href"] || "";
        let m = href.match(/section_slot=(\d+)[^0-9]*chapter_slot=(\d+)/);
        if (!m) continue;
        let name = (a.attributes["title"] || a.text || "").trim();
        if (!name) continue;
        rows.push({ sec: parseInt(m[1]), slot: parseInt(m[2]), name: name });
      }
      rows.sort((x, y) => x.slot - y.slot || x.sec - y.sec);

      let chapters = new Map();
      let seen = {};
      for (let r of rows) {
        let key = `${r.sec}_${r.slot}`;
        if (seen[key]) continue;
        seen[key] = true;
        chapters.set(key, r.name);
      }

      let tags = {};
      if (author) tags["作者"] = [author];

      return new ComicDetails({
        title: title,
        cover: cover,
        description: description,
        subtitle: author,
        tags: tags,
        chapters: chapters,
        url: `${BaozimhCN.base}/comic/${id}`,
      });
    },

    loadEp: async (comicId, epId) => {
      let parts = String(epId).split("_");
      let sec = parts[0] || "0";
      let slot = parts[1] || "0";
      let url = `${BaozimhCN.base}/comic/chapter/${comicId}/${sec}_${slot}.html`;
      let headers = Object.assign({}, BaozimhCN.headers, {
        Referer: `${BaozimhCN.base}/comic/${comicId}`,
      });
      let res = await Network.get(url, headers);
      if (res.status !== 200) throw `Invalid status: ${res.status}`;
      let doc = new HtmlDocument(res.body);

      let images = [];
      let seen = {};
      for (let img of doc.querySelectorAll('amp-img[id^="chapter-img-"]')) {
        let src = img.attributes["data-src"] || img.attributes["src"] || "";
        src = BaozimhCN.abs(src);
        if (!src || seen[src]) continue;
        seen[src] = true;
        images.push(src);
      }
      if (images.length === 0) throw "No images (locked chapter?)";
      return { images: images };
    },

    onImageLoad: (url, comicId, epId) => {
      return {
        headers: {
          Referer: `${BaozimhCN.base}/comic/chapter/${comicId}/0_0.html`,
          "User-Agent": BaozimhCN.headers["User-Agent"],
        },
      };
    },

    link: {
      domains: ["www.cnbzmg.com", "cnbzmg.com", "www.twbzmg.com", "twbzmg.com"],
      linkToId: (url) => {
        if (!url) return null;
        let m = String(url).match(/\/comic\/([a-zA-Z0-9_-]+)/);
        if (!m) return null;
        if (m[1] === "chapter") {
          let m2 = String(url).match(/\/comic\/chapter\/([a-zA-Z0-9_-]+)/);
          return m2 ? m2[1] : null;
        }
        return m[1];
      },
    },
  };
}
