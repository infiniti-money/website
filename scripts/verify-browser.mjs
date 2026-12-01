import assert from "node:assert/strict";
import {mkdirSync} from "node:fs";
import {pathToFileURL} from "node:url";
const base=process.argv[2]||"http://127.0.0.1:5175";
assert.equal(new URL(base).hostname,"127.0.0.1");
assert(process.env.PLAYWRIGHT_MODULE,"Chromium test runner is required");
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch({headless:true});
mkdirSync(".sites-runtime/browser",{recursive:true});
try{
  for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
    const context=await browser.newContext({viewport,colorScheme:"dark",reducedMotion:"reduce",serviceWorkers:"block"});
    await context.route("**/*",route=>{
      const url=new URL(route.request().url());
      return url.origin===base?route.continue():route.abort();
    });
    const page=await context.newPage();
    const tag=String(viewport.width);
    try{
      await page.goto(base+"/",{waitUntil:"domcontentloaded"});
      const control=page.getByRole("button",{name:/Giao diện:/});
      await control.waitFor();
      await page.waitForFunction(()=>{const b=document.querySelector("button.theme-switch");return b&&!b.disabled;});
      await page.waitForFunction(()=>document.documentElement.dataset.infinitiTheme==="dark");
      await control.click();
      await page.waitForFunction(()=>document.documentElement.dataset.infinitiTheme==="light");
      assert.equal(await page.evaluate(()=>localStorage.getItem("infiniti-theme")),"light");
      await page.screenshot({path:".sites-runtime/browser/home-light-"+tag+".png",animations:"disabled"});
      await control.click();
      await page.waitForFunction(()=>document.documentElement.dataset.infinitiTheme==="dark"&&localStorage.getItem("infiniti-theme")==="dark");
      await page.waitForFunction(()=>{const h=document.querySelector(".service-teaser h2");return h&&getComputedStyle(h).color==="rgb(229, 237, 249)";});
      const colors=await page.locator(".service-teaser").evaluate(el=>({bg:getComputedStyle(el).backgroundImage,fg:getComputedStyle(el.querySelector("h2")).color}));
      assert(colors.bg.includes("32, 51, 77"),"dark service teaser background");
      assert.equal(colors.fg,"rgb(229, 237, 249)");
      await page.screenshot({path:".sites-runtime/browser/home-dark-"+tag+".png",animations:"disabled"});
      await page.goto(base+"/dich-vu",{waitUntil:"domcontentloaded"});
      await page.waitForFunction(()=>document.documentElement.dataset.infinitiTheme==="dark");
      await page.locator('a[href*="service=camera"]').first().click();
      const dialog=page.getByRole("dialog",{name:"Đặt lịch kỹ thuật"});
      await dialog.waitFor();
      assert.equal(await dialog.locator('select[name="service"]').inputValue(),"camera");
      await page.screenshot({path:".sites-runtime/browser/booking-"+tag+".png",animations:"disabled"});
      await dialog.getByRole("button",{name:"Đóng",exact:true}).click();
      await dialog.waitFor({state:"hidden"});
      await page.goto(base+"/lich-ky-thuat",{waitUntil:"domcontentloaded"});
      await page.getByRole("link",{name:"Đăng nhập để xem lịch"}).waitFor();
      console.log("PASS Chromium theme, navigation, booking modal, private history at "+tag+"px");
      // Local fixture sign-in; never use a production cookie.
      const adminView=page.waitForResponse(r=>r.url()===base+"/api/admin/view?tab=overview"&&r.status()===200);
      await page.goto(base+"/signin-with-chatgpt?return_to=%2Fadmin",{waitUntil:"domcontentloaded"});
      const summary=await (await adminView).json();
      assert(summary.orders.length<=5&&summary.bookings.length<=4&&!Object.hasOwn(summary,"customers"));
      await page.getByRole("heading",{name:"Cảnh báo tồn kho",exact:false}).waitFor();
      await page.getByRole("button",{name:"Xuất báo cáo CSV"}).waitFor();
      await page.waitForFunction(()=>{const btn=document.querySelector(".report-export");return btn&&!btn.disabled;});
      await page.waitForFunction(()=>{const sidebar=document.querySelector(".admin-sidebar");const button=document.querySelector(".admin-header .btn-outline");return sidebar&&button&&getComputedStyle(sidebar).backgroundColor==="rgb(23, 38, 58)"&&getComputedStyle(button).backgroundColor==="rgb(23, 38, 58)"&&getComputedStyle(button).color==="rgb(229, 237, 249)";});
      await page.screenshot({path:".sites-runtime/browser/admin-overview-"+tag+".png",animations:"disabled"});
      const products=page.waitForResponse(r=>r.url().startsWith(base+"/api/admin/products/page?")&&r.status()===200);
      if(await page.getByRole("button",{name:"Menu quản trị"}).isVisible())await page.getByRole("button",{name:"Menu quản trị"}).click();
      await page.getByRole("button",{name:"Sản phẩm",exact:true}).click();
      assert((await (await products).json()).rows.length<=25);
      await page.getByRole("textbox",{name:"Tìm sản phẩm trong quản trị"}).waitFor();
      const customers=page.waitForResponse(r=>r.url().startsWith(base+"/api/admin/customers/page?")&&r.status()===200);
      if(await page.getByRole("button",{name:"Menu quản trị"}).isVisible())await page.getByRole("button",{name:"Menu quản trị"}).click();
      await page.getByRole("button",{name:"Khách hàng",exact:true}).click();
      assert((await (await customers).json()).rows.length<=25);
      await page.getByRole("textbox",{name:"Tìm khách hàng"}).waitFor();
      console.log("PASS Chromium scoped dashboard, product and customer pagination at "+tag+"px");
    }catch(error){
      await page.screenshot({path:".sites-runtime/browser/failure-"+tag+".png",animations:"disabled"}).catch(()=>{});
      throw error;
    }finally{await context.close();}
  }
}finally{await browser.close();}
