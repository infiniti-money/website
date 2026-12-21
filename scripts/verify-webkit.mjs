import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";

const base=process.argv[2]||"http://127.0.0.1:5175";
assert.equal(new URL(base).hostname,"127.0.0.1","Chỉ kiểm thử WebKit trên máy chủ loopback");
assert(process.env.PLAYWRIGHT_MODULE,"Thiếu Playwright runner");
const {webkit}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const browser=await webkit.launch({headless:true});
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
      await page.getByRole("button",{name:/Giao diện:/}).waitFor();
      const motion=await page.evaluate(()=>({
        reduced:matchMedia("(prefers-reduced-motion: reduce)").matches,
        scroll:getComputedStyle(document.documentElement).scrollBehavior,
        width:document.documentElement.scrollWidth,
        viewport:document.documentElement.clientWidth
      }));
      assert.equal(motion.reduced,true,"WebKit reduced-motion");
      assert.equal(motion.scroll,"auto","WebKit reduced-motion scroll");
      assert(motion.width<=motion.viewport,"Trang chủ không được tràn ngang tại "+tag+"px");
      const theme=page.getByRole("button",{name:/Giao diện:/});
      await theme.click();
      await page.waitForFunction(()=>document.documentElement.dataset.infinitiTheme==="light");
      await theme.click();
      await page.waitForFunction(()=>document.documentElement.dataset.infinitiTheme==="dark");
      await page.screenshot({path:".sites-runtime/browser/webkit-home-"+tag+".png",animations:"disabled"});
      await page.goto(base+"/dich-vu",{waitUntil:"domcontentloaded"});
      await page.locator('a[href*="service=camera"]').first().click();
      const dialog=page.getByRole("dialog",{name:"Đặt lịch kỹ thuật"});
      await dialog.waitFor();
      assert.equal(await dialog.locator('select[name="service"]').inputValue(),"camera");
      await page.screenshot({path:".sites-runtime/browser/webkit-booking-"+tag+".png",animations:"disabled"});
      await page.goto(base+"/lich-ky-thuat",{waitUntil:"domcontentloaded"});
      await page.getByRole("link",{name:"Đăng nhập để xem lịch"}).waitFor();
      console.log("PASS WebKit responsive, theme, booking and private route at "+tag+"px");
    }catch(error){
      await page.screenshot({path:".sites-runtime/browser/webkit-failure-"+tag+".png",animations:"disabled"}).catch(()=>{});
      throw error;
    }finally{await context.close();}
  }
}finally{await browser.close();}
