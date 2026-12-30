// 电信口令兑换（多号）：模板由抓包脚本按尾号存本地，凭证不出手机
const CODES = ["羊帆电信", "福羊添翼", "电信年末福利"];
let keys = [];
try { keys = JSON.parse($persistentStore.read("telecom_tpl_list") || "[]"); } catch (e) {}
if (!keys.length && $persistentStore.read("telecom_convert_tpl")) keys = ["telecom_convert_tpl"];
if (!keys.length) {
  $notification.post("电信口令兑换", "还没有模板", "先在电信App手动兑一次任意口令抓模板");
  $done();
} else {
  const jobs = [];
  keys.forEach(k => {
    try {
      const tpl = JSON.parse($persistentStore.read(k));
      const LABELS={"telecom_tpl_9536":"9536","telecom_tpl_8836":"8836"}; const BYIDX=["9536","8836","7886","7910"]; const tel = LABELS[k] || BYIDX[keys.indexOf(k)] || ("号"+(keys.indexOf(k)+1));
      CODES.forEach(code => jobs.push({ tpl, tel, code }));
    } catch (e) {}
  });
  let i = 0;
  const results = [];
  function next() {
    if (i >= jobs.length) {
      const tails=jobs.map(j=>j.tel).filter((v,i,a)=>a.indexOf(v)===i).join("、");
      $notification.post("电信口令兑换", tails+" 兑完", results.length ? results.join("；") : "都兑过了");
      $done();
      return;
    }
    const job = jobs[i++];
    const obj = JSON.parse(job.tpl.body);
    obj.code = job.code;
    $httpClient.post({ url: job.tpl.url, headers: job.tpl.headers, body: JSON.stringify(obj) }, (err, resp, data) => {
      let msg = "请求失败";
      try {
        const j = JSON.parse(data);
        msg = j.errorMsg || j.msg || (j.success ? "兑换成功" : "失败" + (j.errorCode || ""));
      } catch (e) { if (data) msg = data.substr(0, 40); }
      if (msg.indexOf("成功")>-1) results.push(job.tel + " " + job.code + " 成功");
      else if (msg.indexOf("已使用")<0 && msg.indexOf("上限")<0) results.push(job.tel + " " + job.code + ":" + msg);
      setTimeout(next, 1200);
    });
  }
  next();
}
