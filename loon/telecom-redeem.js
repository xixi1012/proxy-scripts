// 电信口令兑换：模板由抓包脚本存本地 telecom_convert_tpl，凭证不出手机
const CODES = ["羊帆电信", "福羊添翼", "电信年末福利"];
const tplRaw = $persistentStore.read("telecom_convert_tpl");
if (!tplRaw) {
  $notification.post("电信口令兑换", "还没有模板", "先在电信App手动兑一次任意口令抓模板");
  $done();
} else {
  const tpl = JSON.parse(tplRaw);
  let i = 0;
  const results = [];
  function next() {
    if (i >= CODES.length) {
      $notification.post("电信口令兑换", "完成", results.join("；"));
      $done();
      return;
    }
    const code = CODES[i++];
    let body = tpl.body;
    try {
      const obj = JSON.parse(body);
      for (const k in obj) {
        if (typeof obj[k] === "string" && /[\u4e00-\u9fa5]/.test(obj[k])) obj[k] = code;
      }
      body = JSON.stringify(obj);
    } catch (e) {
      body = body.replace(/=[^&]*[\u4e00-\u9fa5][^&]*/, "=" + encodeURIComponent(code));
    }
    $httpClient.post({ url: tpl.url, headers: tpl.headers, body: body }, (err, resp, data) => {
      let msg = "请求失败";
      try {
        const j = JSON.parse(data);
        msg = j.msg || j.message || j.respDesc || JSON.stringify(j).substr(0, 60);
      } catch (e) { if (data) msg = data.substr(0, 60); }
      results.push(code + ":" + msg);
      setTimeout(next, 1500);
    });
  }
  next();
}
