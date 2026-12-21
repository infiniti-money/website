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
      // Xác minh skip link là điểm dừng bàn phím đầu tiên và Enter chuyển focus tới main.
      const skipLink=page.getByRole("link",{name:"Bỏ qua điều hướng và đến nội dung chính"});
      await page.keyboard.press("Tab");
      assert(await skipLink.evaluate(el=>el===document.activeElement),"skip link phải nhận focus đầu tiên");
      assert(await skipLink.isVisible(),"skip link phải hiển thị khi nhận focus");
      await page.keyboard.press("Enter");
      await page.waitForFunction(()=>document.activeElement?.id==="main-content");
      assert.equal(await page.locator("#main-content").getAttribute("tabindex"),"-1");
      assert(await page.locator("#main-content").evaluate(el=>getComputedStyle(el).outlineStyle!=="none"&&parseFloat(getComputedStyle(el).outlineWidth)>0),"landmark phải có focus indicator nhìn thấy được sau khi bỏ qua điều hướng");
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
      // Dashboard sáng và tối đều phải có ảnh sau khi dữ liệu sẵn sàng.
      const adminTheme=page.getByRole("button",{name:/Giao diện:/});
      await adminTheme.click();
      await page.waitForFunction(()=>localStorage.getItem("infiniti-theme")==="system");
      await adminTheme.click();
      await page.waitForFunction(()=>document.documentElement.dataset.infinitiTheme==="light");
      await page.waitForFunction(()=>getComputedStyle(document.querySelector(".admin-sidebar")).backgroundColor==="rgb(255, 255, 255)");
      await page.screenshot({path:".sites-runtime/browser/admin-light-"+tag+".png",animations:"disabled"});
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
      // Dữ liệu hoàn toàn giả, API chỉ gọi loopback.
      const fixture={name:"QA Chromium "+tag,category:"Phụ kiện",price:100000,original_price:100000,stock:1,image:"/product-placeholder.svg",description:"Local fixture",specs:"QA",tag:"QA",active:1};
      const made=await context.request.post(base+"/api/admin/products",{data:fixture,headers:{origin:base}});
      assert.equal(made.status(),200);
      const {id}=await made.json();
      let orderId;
      try{
        await page.goto(base+"/?product="+encodeURIComponent(id),{waitUntil:"domcontentloaded"});
        const product=page.getByRole("dialog");
        await product.getByRole("button",{name:"Thêm vào giỏ hàng",exact:true}).click();
        await page.getByRole("button",{name:"Giỏ hàng 1",exact:true}).waitFor();
        // Mở giỏ bằng header nếu cửa sổ chi tiết vẫn còn mở.
        if(await product.getByRole("button",{name:"Thêm vào giỏ hàng",exact:true}).isVisible())await product.getByRole("button",{name:"Đóng",exact:true}).click();
        if(!await page.getByRole("dialog",{name:"Giỏ hàng của bạn"}).isVisible())await page.getByRole("button",{name:"Giỏ hàng 1",exact:true}).click();
        const cart=page.getByRole("dialog",{name:"Giỏ hàng của bạn"});
        await cart.getByRole("button",{name:"Tăng "+fixture.name,exact:true}).waitFor();
        assert(await cart.getByRole("button",{name:"Tăng "+fixture.name,exact:true}).isDisabled());
        await cart.getByRole("button",{name:/Tiến hành đặt hàng/}).click();
        const checkout=page.getByRole("dialog",{name:"Thông tin đặt hàng"});
        await checkout.locator('[name="name"]').fill("Khách kiểm thử");
        await checkout.locator('[name="phone"]').fill("0900000000");
        await checkout.locator('[name="address"]').fill("Địa chỉ kiểm thử cục bộ");
        assert(await checkout.locator('[value="cod"]').isChecked());
        assert(await checkout.locator('[value="payos"]').isDisabled());
        await page.screenshot({path:".sites-runtime/browser/checkout-"+tag+".png",animations:"disabled"});
        const response=page.waitForResponse(r=>r.url()===base+"/api/checkout"&&r.request().method()==="POST");
        await checkout.getByRole("button",{name:"Xác nhận đặt hàng"}).click();
        const placed=await response;assert.equal(placed.status(),201);
        const {order}=await placed.json();orderId=order.id;
        assert.equal(order.total,130000);assert.equal(order.payment_status,"unpaid");
        await page.getByRole("button",{name:"Giỏ hàng 0",exact:true}).waitFor();
        console.log("PASS Chromium checkout COD, stock guard and disabled payOS at "+tag+"px");
      }finally{
        if(orderId){const cancelled=await context.request.patch(base+"/api/admin/orders/"+orderId,{data:{status:"cancelled"},headers:{origin:base}});assert.equal(cancelled.status(),200);}
        await context.request.patch(base+"/api/admin/products/"+id,{data:{...fixture,active:0},headers:{origin:base}});
      }
    }catch(error){
      await page.screenshot({path:".sites-runtime/browser/failure-"+tag+".png",animations:"disabled"}).catch(()=>{});
      throw error;
    }finally{await context.close();}
  }
  // Chế độ màu tương phản cao phải giữ skip link có nền, viền và focus outline rõ ràng.
  const contrastContext=await browser.newContext({viewport:{width:390,height:844},forcedColors:"active",serviceWorkers:"block"});
  await contrastContext.route("**/*",route=>{
    const url=new URL(route.request().url());
    return url.origin===base?route.continue():route.abort();
  });
  try{
    const contrastPage=await contrastContext.newPage();
    await contrastPage.goto(base+"/",{waitUntil:"domcontentloaded"});
    const contrastSkip=contrastPage.getByRole("link",{name:"Bỏ qua điều hướng và đến nội dung chính"});
    await contrastPage.keyboard.press("Tab");
    assert(await contrastSkip.isVisible(),"skip link phải hiển thị trong forced-colors khi nhận focus");
    const contrastStyle=await contrastSkip.evaluate(el=>({
      forcedColorAdjust:getComputedStyle(el).forcedColorAdjust,
      borderStyle:getComputedStyle(el).borderTopStyle,
      outlineStyle:getComputedStyle(el).outlineStyle,
    }));
    assert.equal(contrastStyle.forcedColorAdjust,"none");
    assert.equal(contrastStyle.borderStyle,"solid");
    assert.equal(contrastStyle.outlineStyle,"solid");
    console.log("PASS Chromium forced-colors skip link");
  }finally{await contrastContext.close();}
}finally{await browser.close();}
