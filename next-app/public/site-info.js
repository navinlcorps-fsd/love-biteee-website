"use strict";
(() => {
  // src/client/site-info.ts
  window.SITE_INFO = { business: "", email: "", phone: "", hours: "", address: "", grievanceName: "", grievanceEmail: "" };
  (function() {
    var i = window.SITE_INFO, el = document.getElementById("siteinfo");
    if (!el) return;
    var box = el;
    function row(label, val, link) {
      if (!val) return;
      var p = document.createElement("p"), b = document.createElement("b");
      b.textContent = label + ": ";
      p.append(b);
      if (link) {
        var a = document.createElement("a");
        a.href = link + val;
        a.textContent = val;
        p.append(a);
      } else p.append(val);
      box.append(p);
    }
    var any = i.business || i.email || i.phone || i.address;
    if (any) {
      var h = document.createElement("h2");
      h.textContent = "Our details";
      box.append(h);
    }
    row("Business name", i.business);
    row("Email", i.email, "mailto:");
    row("Phone", i.phone, "tel:");
    row("Hours", i.hours);
    row("Address", i.address);
    if (i.grievanceName || i.grievanceEmail) {
      var g = document.createElement("h2");
      g.textContent = "Grievance contact";
      box.append(g);
      row("Name", i.grievanceName);
      row("Email", i.grievanceEmail, "mailto:");
    }
  })();
})();
