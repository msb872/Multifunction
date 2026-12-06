    // عملکرد تغییر تب‌ها
    function openTab(evt, tabName) {
      var i, tabcontent, tablinks;
      tabcontent = document.getElementsByClassName("tabcontent");
      for (i = 0; i < tabcontent.length; i++) {
        tabcontent[i].style.display = "none";
      }
      tablinks = document.getElementsByClassName("tablinks");
      for (i = 0; i < tablinks.length; i++) {
        tablinks[i].className = tablinks[i].className.replace(" active", "");
      }
      document.getElementById(tabName).style.display = "block";
      evt.currentTarget.className += " active";
    }
    // فعال‌سازی تب پیش‌فرض
    // تب پیش‌فرض در بخش راه‌اندازی پایین فعال می‌شود.

    // ------------------------------
    // تب بارکد
    const guidelines = {
      "CODE128": "هر نوع کاراکتر مجاز است.",
      "CODE39": "فقط شامل حروف انگلیسی بزرگ، اعداد و کاراکترهای خاص مانند '-' مجاز است.",
      "EAN13": "اطلاعات باید شامل 12 یا 13 رقم باشد. در صورت 12 رقم، رقم کنترل محاسبه می‌شود.",
      "EAN8": "اطلاعات باید شامل 7 یا 8 رقم باشد. در صورت 7 رقم، رقم کنترل محاسبه می‌شود.",
      "ITF": "اطلاعات باید شامل تعداد ارقام زوج باشد.",
      "CODABAR": "شامل اعداد و کاراکترهای خاص مانند '-' و '$' است.",
      "MSI": "تنها شامل اعداد است.",
      "GS1-128": "مشابه Code 128 می‌باشد؛ اطلاعات باید شامل تنها ارقام باشد."
    };
    function updateGuideline() {
      const selectedFormat = document.getElementById("format").value;
      document.getElementById("formatGuideline").textContent = guidelines[selectedFormat] || "";
    }
    updateGuideline();
    document.getElementById("format").addEventListener("change", updateGuideline);
    document.getElementById("barcodeInput").addEventListener("input", function() {
      document.getElementById("charCount").textContent = this.value.length;
    });
    function generateBarcodes() {
      const container = document.getElementById("barcodeContainer");
      container.innerHTML = "";
      const lines = document.getElementById("barcodeInput").value.split("\n");
      const format = document.getElementById("format").value;
      lines.forEach(line => {
        let trimmed = line.trim();
        if(trimmed === "") return;
        let barcodeValue = trimmed;
        if(format === "EAN13") {
          if(!/^\d{12,13}$/.test(trimmed)){
            let errorMsg = document.createElement("div");
            errorMsg.style.color = "red";
            errorMsg.textContent = `ورودی "${trimmed}" برای EAN 13 نامعتبر است.`;
            container.appendChild(errorMsg);
            return;
          }
          if(trimmed.length === 12){
            let sum = 0;
            for(let i=0; i<trimmed.length; i++){
              let d = parseInt(trimmed.charAt(i), 10);
              let weight = ((i+1) % 2 === 0) ? 3 : 1;
              sum += d*weight;
            }
            let checkDigit = (10 - (sum % 10)) % 10;
            barcodeValue = trimmed + checkDigit;
          }
        } else if(format === "EAN8") {
          if(!/^\d{7,8}$/.test(trimmed)){
            let errorMsg = document.createElement("div");
            errorMsg.style.color = "red";
            errorMsg.textContent = `ورودی "${trimmed}" برای EAN 8 نامعتبر است.`;
            container.appendChild(errorMsg);
            return;
          }
          if(trimmed.length === 7){
            let sum = 0;
            for(let i=0; i<trimmed.length; i++){
              let d = parseInt(trimmed.charAt(i), 10);
              let weight = ((i+1) % 2 !== 0) ? 3 : 1;
              sum += d*weight;
            }
            let checkDigit = (10 - (sum % 10)) % 10;
            barcodeValue = trimmed + checkDigit;
          }
        } else if(format === "GS1-128") {
          if(!/^\d+$/.test(trimmed)){
            let errorMsg = document.createElement("div");
            errorMsg.style.color = "red";
            errorMsg.textContent = `ورودی "${trimmed}" برای GS1-128 نامعتبر است.`;
            container.appendChild(errorMsg);
            return;
          }
        }
        let canvas = document.createElement("canvas");
        let barcodeFormat = (format === "GS1-128") ? "CODE128" : format;
        const options = { format: barcodeFormat, displayValue: true, margin: 10 };
        if(format === "GS1-128") { options.gs1 = true; }
        try {
          JsBarcode(canvas, barcodeValue, options);
          canvas.setAttribute("data-barcode-text", trimmed);
          container.appendChild(canvas);
        } catch(error) {
          let errorMsg = document.createElement("div");
          errorMsg.style.color = "red";
          errorMsg.textContent = `خطا در ساخت بارکد برای ورودی: "${trimmed}"`;
          container.appendChild(errorMsg);
        }
      });
    }
    function sanitizeFilename(text) {
      let name = text.replace(/\s+/g, '_').replace(/[^\w\\-]/g, '');
      return name === "" ? "barcode" : name;
    }
    function saveBarcodes(type) {
      const canvases = document.querySelectorAll("#barcodeContainer canvas");
      canvases.forEach(canvas => {
        let barcodeText = canvas.getAttribute("data-barcode-text");
        let filename = sanitizeFilename(barcodeText) + `.${type}`;
        let link = document.createElement("a");
        link.href = canvas.toDataURL(`image/${type}`);
        link.download = filename;
        link.click();
      });
    }
    function savePDF() {
      const { jsPDF } = window.jspdf;
      const canvases = document.querySelectorAll("#barcodeContainer canvas");
      if(canvases.length === 0) return;
      const doc = new jsPDF('p', 'mm', 'a4');
      canvases.forEach((canvas, index) => {
        const imgData = canvas.toDataURL("image/png");
        if(index > 0) doc.addPage();
        doc.addImage(imgData, "PNG", 10, 10, 190, 50);
      });
      doc.save("barcodes.pdf");
    }

    // ------------------------------
    // تب QR Code
    document.getElementById("qrInput").addEventListener("input", function(){
      document.getElementById("qrCharCount").textContent = this.value.length;
    });
    function generateQRCodes(){
      const container = document.getElementById("qrCodeContainer");
      container.innerHTML = "";
      const lines = document.getElementById("qrInput").value.split("\n");
      lines.forEach(line => {
        const trimmed = line.trim();
        if(trimmed === "") return;
        let itemDiv = document.createElement("div");
        itemDiv.className = "qr-item";
        let qrDiv = document.createElement("div");
        qrDiv.setAttribute("data-qr-text", trimmed);
        new QRCode(qrDiv, {
          text: trimmed,
          width: 160,
          height: 160,
          colorDark: "#000000",
          colorLight: "#ffffff",
          correctLevel: QRCode.CorrectLevel.H
        });
        itemDiv.appendChild(qrDiv);
        let caption = document.createElement("div");
        caption.className = "caption";
        caption.textContent = trimmed;
        itemDiv.appendChild(caption);
        container.appendChild(itemDiv);
      });
    }
    function saveQRCodes(){
      const qrContainers = document.querySelectorAll("#qrCodeContainer .qr-item > div");
      qrContainers.forEach(qrDiv => {
        let text = qrDiv.getAttribute("data-qr-text");
        let dataUrl;
        let canvas = qrDiv.querySelector("canvas");
        if(canvas){
          dataUrl = canvas.toDataURL("image/png");
        } else {
          let img = qrDiv.querySelector("img");
          if(img) { dataUrl = img.src; }
        }
        if(dataUrl){
          let link = document.createElement("a");
          link.href = dataUrl;
          link.download = "QR-" + sanitizeFilename(text) + ".png";
          link.click();
        }
      });
    }

    // ------------------------------
    // تب کاهش حجم تصویر
    let loadedImage;
    document.getElementById("imageInput").addEventListener("change", function(e){
      const file = e.target.files[0];
      if(!file) return;
      const reader = new FileReader();
      const originalFileSize = file.size;
      reader.onload = function(event){
        loadedImage = new Image();
        loadedImage.__originalFileSize = originalFileSize;
        loadedImage.onload = function(){
          const status = document.getElementById("compressPreviewStatus");
          const empty = document.getElementById("compressEmptyState");
          if(status) status.textContent = `${loadedImage.width} × ${loadedImage.height} px`;
          if(empty) empty.style.display = "none";
          updateCompressedImage();
        };
        loadedImage.src = event.target.result;
      };
      reader.readAsDataURL(file);
      document.getElementById("originalSize").textContent = (originalFileSize/1024).toFixed(2) + " KB";
      const percentEl = document.getElementById("compressionPercent");
      if(percentEl) percentEl.textContent = "--";
    });
    function updateQuality(value){
      document.getElementById("qualityValue").textContent = value;
      updateCompressedImage();
    }
    function updateCompressedImage(){
      if(!loadedImage || !loadedImage.src) return;
      const canvas = document.getElementById("compressedCanvas");
      const ctx = canvas.getContext("2d");
      let scaleFactor = 0.5;
      canvas.width = loadedImage.width * scaleFactor;
      canvas.height = loadedImage.height * scaleFactor;
      ctx.drawImage(loadedImage, 0, 0, canvas.width, canvas.height);
      let qualityVal = document.getElementById("qualitySlider").value;
      let format = document.getElementById("saveFormat").value;
      let dataUrl;
      if(format === "jpeg"){
        dataUrl = canvas.toDataURL("image/jpeg", qualityVal/100);
      } else {
        dataUrl = canvas.toDataURL("image/png");
      }
      const compSize = getApproxFileSize(dataUrl);
      const compressedKb = compSize / 1024;
      document.getElementById("compressedSize").textContent = compressedKb.toFixed(2) + " KB";
      const originalBytes = loadedImage.__originalFileSize || 0;
      const percentEl = document.getElementById("compressionPercent");
      if(percentEl && originalBytes > 0){
        const reduction = Math.max(0, (1 - compSize / originalBytes) * 100);
        percentEl.textContent = reduction.toFixed(1) + "%";
      }
      const previewStatus = document.getElementById("compressPreviewStatus");
      if(previewStatus && loadedImage) {
        previewStatus.textContent = `${loadedImage.width} × ${loadedImage.height} px • ${format === "jpeg" ? "JPG" : "PNG"}`;
      }
    }
    function getApproxFileSize(dataUrl){
      let base64Str = dataUrl.split(',')[1];
      let padding = (base64Str.slice(-2) === "==") ? 2 : (base64Str.slice(-1) === "=" ? 1 : 0);
      let sizeInBytes = Math.ceil(base64Str.length * 3/4) - padding;
      return sizeInBytes;
    }
    function saveCompressedImage(){
      const canvas = document.getElementById("compressedCanvas");
      let qualityVal = document.getElementById("qualitySlider").value;
      let format = document.getElementById("saveFormat").value;
      let dataUrl;
      if(format === "jpeg"){
        dataUrl = canvas.toDataURL("image/jpeg", qualityVal/100);
      } else {
        dataUrl = canvas.toDataURL("image/png");
      }
      let link = document.createElement("a");
      link.href = dataUrl;
      link.download = "compressedImage." + (format === "jpeg" ? "jpg" : "png");
      link.click();
    }

    // ------------------------------
    // تب ویرایش عکس
    let editImage = new Image();
    let editRotation = 0;
    document.getElementById("editImageInput").addEventListener("change", function(e){
      const file = e.target.files[0];
      if(!file) return;
      const reader = new FileReader();
      reader.onload = function(event){
        editImage = new Image();
        editImage.onload = function(){
          editRotation = 0;
          const emptyState = document.getElementById("editEmptyState");
          const previewStatus = document.getElementById("editPreviewStatus");
          if(emptyState) emptyState.style.display = "none";
          if(previewStatus) previewStatus.textContent = `${editImage.width} × ${editImage.height} px`;
          updateEditImage();
        };
        editImage.src = event.target.result;
      };
      reader.readAsDataURL(file);
    });
    function updateEditImage(){
      if(!editImage.src) return;
      const canvas = document.getElementById("editCanvas");
      const ctx = canvas.getContext("2d");

      // دریافت تنظیمات تصویر
      let brightness = document.getElementById("brightnessSlider").value;
      document.getElementById("brightnessValue").textContent = brightness;
      let contrast = document.getElementById("contrastSlider").value;
      document.getElementById("contrastValue").textContent = contrast;
      let blur = document.getElementById("blurSlider").value;
      document.getElementById("blurValue").textContent = blur;
      let opacity = document.getElementById("opacitySlider").value;
      document.getElementById("opacityValue").textContent = opacity;
      let filterOption = document.getElementById("filterSelect").value;
      let angle = editRotation;
      let rad = angle * Math.PI/180;

      // تعیین ابعاد تصویر اولیه
      let width = editImage.width;
      let height = editImage.height;

      // چک کردن تنظیمات تغییر اندازه وارد شده توسط کاربر (بر حسب سانتی‌متر)
      let rw = parseFloat(document.getElementById("resizeWidth").value);
      let rh = parseFloat(document.getElementById("resizeHeight").value);
      const pxPerCm = 96/2.54; // تقریبی 37.8 پیکسل به ازای هر سانتی‌متر
      if(!isNaN(rw) && rw > 0 && !isNaN(rh) && rh > 0){
        width = rw * pxPerCm;
        height = rh * pxPerCm;
      }

      // تنظیم ابعاد بوم بر اساس چرخش
      if(angle % 180 !== 0){
        canvas.width = height;
        canvas.height = width;
      } else {
        canvas.width = width;
        canvas.height = height;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(canvas.width/2, canvas.height/2);
      ctx.rotate(rad);
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) blur(${blur}px) opacity(${opacity}%)`;
      if(filterOption === "invert"){
        ctx.filter += " invert(100%)";
      } else if(filterOption === "grayscale"){
        ctx.filter += " grayscale(100%)";
      }
      // تصویر را در بوم کشیده و ابعاد جدید را اعمال می‌کند
      ctx.drawImage(editImage, -width/2, -height/2, width, height);
      ctx.restore();
      if(filterOption === "vignette"){
        let grd = ctx.createRadialGradient(canvas.width/2, canvas.height/2, Math.min(canvas.width, canvas.height)/2*0.5,
                              canvas.width/2, canvas.height/2, Math.max(canvas.width, canvas.height)/2);
        grd.addColorStop(0, "rgba(0,0,0,0)");
        grd.addColorStop(1, "rgba(0,0,0,0.5)");
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
    function resetEditImage(){
      document.getElementById("brightnessSlider").value = 100;
      document.getElementById("contrastSlider").value = 100;
      document.getElementById("blurSlider").value = 0;
      document.getElementById("opacitySlider").value = 100;
      document.getElementById("filterSelect").value = "none";
      editRotation = 0;
      updateEditImage();
    }
    function rotateEditImage(){
      editRotation = (editRotation + 90) % 360;
      updateEditImage();
    }
    function saveEditImage(){
      const canvas = document.getElementById("editCanvas");
      let format = document.getElementById("saveEditFormat").value;
      let dataUrl;
      if(format === "jpeg"){
        dataUrl = canvas.toDataURL("image/jpeg");
      } else {
        dataUrl = canvas.toDataURL("image/png");
      }
      let link = document.createElement("a");
      link.href = dataUrl;
      link.download = "editedImage." + (format === "jpeg" ? "jpg" : "png");
      link.click();
    }

    // ------------------------------
    // تب گالری تصاویر
    document.getElementById("imageUpload").addEventListener("change", function(event){
      const files = Array.from(event.target.files || []);
      const galleryContainer = document.getElementById("galleryContainer");
      galleryContainer.innerHTML = "";
      files.forEach(file => {
        const reader = new FileReader();
        reader.onload = function(e){
          const imageBox = document.createElement("div");
          imageBox.className = "image-box";

          const img = document.createElement("img");
          img.src = e.target.result;
          img.alt = file.name;

          const description = document.createElement("textarea");
          description.placeholder = "توضیحات تصویر";

          const saveButton = document.createElement("button");
          saveButton.type = "button";
          saveButton.textContent = "ذخیره تکی";
          saveButton.addEventListener("click", () =>
            saveSingleGalleryImage(img.src, description.value, file.name)
          );

          imageBox.append(img, description, saveButton);
          galleryContainer.appendChild(imageBox);
        };
        reader.readAsDataURL(file);
      });
    });

    function saveSingleGalleryImage(imgSrc, description, filename){
      let canvas = document.createElement("canvas");
      let ctx = canvas.getContext("2d");
      let img = new Image();
      img.onload = function(){
        canvas.width = img.width;
        canvas.height = img.height + 50;
        ctx.drawImage(img, 0, 0);
        ctx.fillStyle = "black";
        ctx.font = "16px Arial";
        ctx.fillText(description, 10, img.height + 20);
        let link = document.createElement("a");
        link.href = canvas.toDataURL("image/png");
        link.download = filename.split('.')[0] + ".png";
        link.click();
      };
      img.src = imgSrc;
    }
    function saveGalleryPDF(){
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();
      const images = document.querySelectorAll(".image-box img");
      const descriptions = document.querySelectorAll(".image-box textarea");
      images.forEach((img, index) => {
        if(index > 0) doc.addPage();
        let imgProps = doc.getImageProperties(img.src);
        let pdfWidth = doc.internal.pageSize.getWidth();
        let pdfHeight = doc.internal.pageSize.getHeight();
        let imgWidth = imgProps.width;
        let imgHeight = imgProps.height;
        let scaleFactor = 100 / imgWidth;
        let displayWidth = imgWidth * scaleFactor;
        let displayHeight = imgHeight * scaleFactor;
        let x = (pdfWidth - displayWidth) / 2;
        let y = (pdfHeight - displayHeight) / 2 - 10;
        doc.addImage(img.src, "PNG", x, y, displayWidth, displayHeight);
        let text = descriptions[index].value;
        doc.text(text, pdfWidth/2, y + displayHeight + 10, {align:"center"});
      });
      doc.save("gallery.pdf");
    }
    function saveGalleryHTML(){
      let htmlContent = "<html><head><meta charset='UTF-8'><title>گالری تصاویر</title></head><body style='text-align\:center;font-family\:Arial;'>";
      const images = document.querySelectorAll(".image-box img");
      const descriptions = document.querySelectorAll(".image-box textarea");
      images.forEach((img, index) => {
        htmlContent += `<div style='border:1px solid #ccc;padding:10px;margin:10px;display\:inline-block;'>
          <img src="${img.src}" style='width\:auto;max-width:100%;'><p>${descriptions[index].value}</p></div>`;
      });
      htmlContent += "</body></html>";
      let blob = new Blob([htmlContent], { type: "text/html" });
      let link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "gallery.html";
      link.click();
    }

    // ------------------------------
    // تبدیل واحدهای عمومی و تخصصی
    (function(){
      const unitGroups = {
        length: { mm: ['میلی‌متر',.001], cm: ['سانتی‌متر',.01], dm: ['دسی‌متر',.1], m: ['متر',1], km: ['کیلومتر',1000], inch: ['اینچ',.0254], ft: ['فوت',.3048], yd: ['یارد',.9144], mi: ['مایل',1609.344], nm: ['مایل دریایی',1852], um: ['میکرومتر',.000001] },
        weight: { mcg: ['میکروگرم',.000001], mg: ['میلی‌گرم',.001], g: ['گرم',1], kg: ['کیلوگرم',1000], tonne: ['تن متریک',1000000], ct: ['قیراط',.2], oz: ['اونس',28.349523125], lb: ['پوند',453.59237], st: ['استون (سنگ)',6350.29318] },
        volume: { ml: ['میلی‌لیتر',.001], cl: ['سانتی‌لیتر',.01], dl: ['دسی‌لیتر',.1], l: ['لیتر',1], m3: ['متر مکعب',1000], cm3: ['سانتی‌متر مکعب',.001], tsp: ['قاشق چای‌خوری (۵ ml)',.005], tbsp: ['قاشق غذاخوری (۱۵ ml)',.015], cup: ['پیمانه آمریکایی',.236588], floz: ['اونس مایع آمریکا',.0295735], pint: ['پینت آمریکا',.473176], quart: ['کوارت آمریکا',.946353], gal: ['گالن آمریکا',3.785411784] },
        time: { ms: ['میلی‌ثانیه',.001], s: ['ثانیه',1], min: ['دقیقه',60], h: ['ساعت',3600], day: ['روز',86400], week: ['هفته',604800], month: ['ماه تقریبی (۳۰ روز)',2592000], year: ['سال معمولی (۳۶۵ روز)',31536000] },
        area: { mm2: ['میلی‌متر مربع',.000001], cm2: ['سانتی‌متر مربع',.0001], m2: ['متر مربع',1], km2: ['کیلومتر مربع',1000000], ha: ['هکتار',10000], acre: ['ایکر',4046.8564224], ft2: ['فوت مربع',.09290304], yd2: ['یارد مربع',.83612736] },
        speed: { mps: ['متر بر ثانیه',1], kmh: ['کیلومتر بر ساعت',1/3.6], mph: ['مایل بر ساعت',.44704], knot: ['گره دریایی',.514444], fps: ['فوت بر ثانیه',.3048] },
        pressure: { pa: ['پاسکال',1], kpa: ['کیلوپاسکال',1000], mpa: ['مگاپاسکال',1000000], bar: ['بار',100000], mbar: ['میلی‌بار',100], atm: ['اتمسفر',101325], psi: ['پوند بر اینچ مربع',6894.757], mmhg: ['میلی‌متر جیوه',133.322] },
        energy: { j: ['ژول',1], kj: ['کیلوژول',1000], cal: ['کالری کوچک',4.184], kcal: ['کیلوکالری (کیلوکالری غذایی)',4184], wh: ['وات‌ساعت',3600], kwh: ['کیلووات‌ساعت',3600000], btu: ['واحد حرارتی بریتانیا',1055.056], ev: ['الکترون‌ولت',1.602176634e-19] },
        power: { w: ['وات',1], kw: ['کیلووات',1000], mw: ['مگاوات',1000000], hp: ['اسب بخار مکانیکی',745.699872], ps: ['اسب بخار متریک',735.49875] },
        data: { bit: ['بیت',1], byte: ['بایت',8], kb: ['کیلوبایت (۱۰۰۰ بایت)',8000], kib: ['کیبی‌بایت (۱۰۲۴ بایت)',8192], mb: ['مگابایت (۱۰۰۰ کیلوبایت)',8000000], mib: ['مبی‌بایت',8388608], gb: ['گیگابایت',8000000000], gib: ['گیبی‌بایت',8589934592], tb: ['ترابایت',8000000000000], tib: ['تبی‌بایت',8796093022208] },
        frequency: { hz: ['هرتز',1], khz: ['کیلوهرتز',1000], mhz: ['مگاهرتز',1000000], ghz: ['گیگاهرتز',1000000000], rpm: ['دور بر دقیقه',1/60] },
        force: { n: ['نیوتن',1], kn: ['کیلو نیوتن',1000], dyn: ['داین',.00001], kgf: ['کیلوگرم‌نیرو',9.80665], lbf: ['پوند‌نیرو',4.448221615] }
      };
      const temperatureUnits = { c:'سانتی‌گراد', f:'فارنهایت', k:'کلوین' };
      const categoryEl = document.getElementById('category');
      function updateUnitSelectors(){
        if(!categoryEl) return;
        const category=categoryEl.value, from=document.getElementById('inputUnit'), to=document.getElementById('outputUnit');
        from.innerHTML=''; to.innerHTML='';
        const units=category==='temperature'?temperatureUnits:unitGroups[category];
        Object.entries(units).forEach(([key, value])=>{
          const name=Array.isArray(value)?value[0]:value;
          [from,to].forEach(select=>{const option=document.createElement('option');option.value=key;option.textContent=name;select.appendChild(option);});
        });
        if(to.options.length>1) to.selectedIndex=1;
      }
      function convertUnits(){
        const category=categoryEl.value, value=Number(document.getElementById('inputValue').value);
        const from=document.getElementById('inputUnit').value, to=document.getElementById('outputUnit').value;
        const result=document.getElementById('result');
        if(document.getElementById('inputValue').value.trim()==='' || !Number.isFinite(value)){result.textContent='لطفاً یک عدد معتبر وارد کنید.';return;}
        let output;
        if(category==='temperature'){
          let c=value;
          if(from==='f') c=(value-32)*5/9; else if(from==='k') c=value-273.15;
          output=to==='c'?c:to==='f'?c*9/5+32:c+273.15;
        } else {
          const units=unitGroups[category]; output=value*units[from][1]/units[to][1];
        }
        result.textContent=`${new Intl.NumberFormat('fa-IR',{maximumFractionDigits:10}).format(output)} ${category==='temperature'?temperatureUnits[to]:((unitGroups[category][to]||[])[0]||'')}`;
      }
      window.updateUnitSelectors=updateUnitSelectors; window.convertUnits=convertUnits;
      if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',updateUnitSelectors); else updateUnitSelectors();
    })(); // پایان تبدیل واحد

    // ------------------------------
    // محاسبات درصدی، تخفیف و ماشین‌حساب
    (function(){
      const $=id=>document.getElementById(id);
      const num=id=>{const el=$(id);return el && el.value.trim()!==''?Number(el.value):NaN;};
      const fmt=value=>new Intl.NumberFormat('fa-IR',{maximumFractionDigits:8}).format(value);
      const show=(id,text)=>{if($(id)) $(id).textContent=text;};
      $('percentOfBtn')?.addEventListener('click',()=>{
        const a=num('percentA'),b=num('percentB');
        if(!Number.isFinite(a)||!Number.isFinite(b)||b===0){show('percentResult','لطفاً آ و ب را وارد کنید؛ عدد ب نباید صفر باشد.');return;}
        show('percentResult',`${fmt(a)} برابر با ${fmt(a/b*100)}٪ از ${fmt(b)} است.`);
      });
      $('percentValueBtn')?.addEventListener('click',()=>{
        const a=num('percentA'),b=num('percentB');
        if(!Number.isFinite(a)||!Number.isFinite(b)){show('percentResult','لطفاً درصد آ و مقدار ب را وارد کنید.');return;}
        show('percentResult',`${fmt(a)}٪ از ${fmt(b)} برابر است با ${fmt(a/100*b)}.`);
      });
      $('percentChangeBtn')?.addEventListener('click',()=>{
        const old=num('changeOld'),now=num('changeNew');
        if(!Number.isFinite(old)||!Number.isFinite(now)||old===0){show('changeResult','مقادیر معتبر وارد کنید؛ مقدار اولیه نباید صفر باشد.');return;}
        const change=(now-old)/Math.abs(old)*100;
        show('changeResult',change>0?`افزایش ${fmt(change)}٪`:change<0?`کاهش ${fmt(Math.abs(change))}٪`:'بدون تغییر (۰٪)');
      });
      $('priceCalcBtn')?.addEventListener('click',()=>{
        const base=num('basePrice'),discount=num('discountRate'),tax=num('taxRate');
        if(!Number.isFinite(base)||!Number.isFinite(discount)||!Number.isFinite(tax)||base<0||discount<0||discount>100||tax<0){show('priceResult','مقادیر معتبر وارد کنید. تخفیف باید بین صفر تا ۱۰۰ باشد.');return;}
        const discountAmount=base*discount/100, afterDiscount=base-discountAmount, taxAmount=afterDiscount*tax/100, final=afterDiscount+taxAmount;
        show('priceResult',`مبلغ تخفیف: ${fmt(discountAmount)} | مالیات: ${fmt(taxAmount)} | مبلغ نهایی: ${fmt(final)}`);
      });
      $('basicCalcBtn')?.addEventListener('click',()=>{
        const a=num('calcA'),b=num('calcB'),op=$('calcOperator').value;
        if(!Number.isFinite(a)||!Number.isFinite(b)){show('basicCalcResult','لطفاً هر دو عدد را وارد کنید.');return;}
        if(op==='/'&&b===0){show('basicCalcResult','تقسیم بر صفر امکان‌پذیر نیست.');return;}
        const result=op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:a/b;
        show('basicCalcResult',`نتیجه: ${fmt(result)}`);
      });
    })();

// ------------------------------
// بهبودهای رابط کاربری و اتصال رویدادها
(function initAppEnhancements(){
  const $ = id => document.getElementById(id);

  function toast(message){
    const el = $("toast");
    if(!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }
  window.showToast = toast;

  // تب‌ها بدون inline onclick
  document.querySelectorAll(".tablinks").forEach(btn => {
    btn.addEventListener("click", () => openTab({currentTarget:btn}, btn.dataset.tab));
  });
  const firstTab = $("defaultOpen");
  if(firstTab) firstTab.click();

  // دکمه‌های اصلی
  $("generateBarcodesBtn")?.addEventListener("click", generateBarcodes);
  $("saveBarcodePngBtn")?.addEventListener("click", () => saveBarcodes("png"));
  $("saveBarcodeJpgBtn")?.addEventListener("click", () => saveBarcodes("jpg"));
  $("saveBarcodePdfBtn")?.addEventListener("click", savePDF);
  $("generateQrBtn")?.addEventListener("click", generateQRCodes);
  $("saveQrBtn")?.addEventListener("click", saveQRCodes);
  $("saveCompressedBtn")?.addEventListener("click", saveCompressedImage);
  $("resetEditBtn")?.addEventListener("click", resetEditImage);
  $("rotateEditBtn")?.addEventListener("click", rotateEditImage);
  $("saveEditBtn")?.addEventListener("click", saveEditImage);
  $("applyResizeBtn")?.addEventListener("click", updateEditImage);
  $("saveGalleryPdfBtn")?.addEventListener("click", saveGalleryPDF);
  $("saveGalleryHtmlBtn")?.addEventListener("click", saveGalleryHTML);
  $("convertBtn")?.addEventListener("click", convertUnits);
  $("category")?.addEventListener("change", updateUnitSelectors);
  $("qualitySlider")?.addEventListener("input", e => updateQuality(e.target.value));
  $("saveFormat")?.addEventListener("change", updateCompressedImage);

  ["brightnessSlider","contrastSlider","blurSlider","opacitySlider"].forEach(id => {
    $(id)?.addEventListener("input", updateEditImage);
  });
  $("filterSelect")?.addEventListener("change", updateEditImage);

  // تغییر حالت روشن/تاریک و ذخیره انتخاب کاربر
  const savedTheme = localStorage.getItem("multiToolTheme");
  if(savedTheme === "dark") document.documentElement.dataset.theme = "dark";

  $("themeToggle")?.addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme === "dark";
    if(dark){
      delete document.documentElement.dataset.theme;
      localStorage.setItem("multiToolTheme","light");
      $("themeToggle").textContent = "🌙 حالت شب";
    }else{
      document.documentElement.dataset.theme = "dark";
      localStorage.setItem("multiToolTheme","dark");
      $("themeToggle").textContent = "☀️ حالت روز";
    }
  });
  if(savedTheme === "dark" && $("themeToggle")) $("themeToggle").textContent = "☀️ حالت روز";

  $("clearGalleryBtn")?.addEventListener("click", () => {
    $("galleryContainer").innerHTML = "";
    $("imageUpload").value = "";
    toast("گالری پاک شد.");
  });

  // راهنمای کوتاه هنگام ذخیره بدون داده
  window.__guard = function(condition, message){
    if(!condition){ toast(message); return false; }
    return true;
  };

  // مقداردهی اولیه تبدیل واحد
  updateUnitSelectors();

  // Enter در تبدیل واحد
  $("inputValue")?.addEventListener("keydown", e => {
    if(e.key === "Enter") convertUnits();
  });
})();


// ------------------------------
// اسکن QR و انواع بارکد با دوربین یا فایل تصویر
(function initScanner(){
  const $ = id => document.getElementById(id);
  const startBtn = $("startScannerBtn");
  if(!startBtn) return;
  let html5Scanner = null;
  let nativeStream = null;
  let nativeDetector = null;
  let scanLoop = null;
  let active = false;
  const supportedFormats = ["qr_code","aztec","code_128","code_39","code_93","codabar","data_matrix","ean_13","ean_8","itf","pdf417","upc_a","upc_e"];

  function setStatus(message){ $("scanStatus").textContent = message; }
  function showResult(value){
    $("scanResult").value = value || "";
    if(value){ setStatus("کد با موفقیت شناسایی شد."); stopScanner(); }
  }
  async function stopScanner(){
    active = false;
    if(scanLoop){ cancelAnimationFrame(scanLoop); scanLoop = null; }
    if(nativeStream){ nativeStream.getTracks().forEach(track => track.stop()); nativeStream = null; }
    const video = $("reader").querySelector("video");
    if(video) video.srcObject = null;
    if(html5Scanner){
      try { if(html5Scanner.isScanning) await html5Scanner.stop(); } catch(e) {}
      try { await html5Scanner.clear(); } catch(e) {}
      html5Scanner = null;
    }
    $("startScannerBtn").disabled = false;
    $("stopScannerBtn").disabled = true;
  }
  async function startNative(){
    if(!("BarcodeDetector" in window) || !navigator.mediaDevices?.getUserMedia) throw new Error("native scanner unavailable");
    nativeDetector = new BarcodeDetector({formats:supportedFormats});
    nativeStream = await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
    const video = document.createElement("video");
    video.setAttribute("playsinline","");
    video.muted = true;
    video.autoplay = true;
    video.srcObject = nativeStream;
    $("reader").replaceChildren(video);
    await video.play();
    active = true;
    $("startScannerBtn").disabled = true;
    $("stopScannerBtn").disabled = false;
    setStatus("در حال اسکن؛ کد را مقابل دوربین قرار دهید.");
    const tick = async () => {
      if(!active) return;
      try{
        if(video.readyState >= 2){
          const codes = await nativeDetector.detect(video);
          if(codes.length){ showResult(codes[0].rawValue); return; }
        }
      }catch(e){}
      if(active) scanLoop = requestAnimationFrame(tick);
    };
    tick();
  }
  async function startFallback(){
    if(!window.Html5Qrcode) throw new Error("کتابخانه اسکن در دسترس نیست. اتصال اینترنت را بررسی کنید.");
    html5Scanner = new Html5Qrcode("reader");
    await html5Scanner.start({facingMode:"environment"},{fps:10,qrbox:{width:240,height:240}},decoded => showResult(decoded),()=>{});
    active = true;
    $("startScannerBtn").disabled = true;
    $("stopScannerBtn").disabled = false;
    setStatus("در حال اسکن؛ کد را مقابل دوربین قرار دهید.");
  }
  startBtn.addEventListener("click", async ()=>{
    setStatus("در حال آماده‌سازی دوربین...");
    try{
      try{ await startNative(); }
      catch(nativeError){
        if(nativeStream){nativeStream.getTracks().forEach(t=>t.stop());nativeStream=null;}
        await startFallback();
      }
    }catch(error){
      setStatus(error.message || "دسترسی به دوربین ممکن نیست. مجوز دوربین و اتصال امن HTTPS را بررسی کنید.");
      $("startScannerBtn").disabled = false;
      $("stopScannerBtn").disabled = true;
    }
  });
  $("stopScannerBtn").addEventListener("click", async ()=>{await stopScanner();setStatus("اسکن متوقف شد.");});
  $("scanImageInput").addEventListener("change", async e=>{
    const file=e.target.files?.[0]; if(!file) return;
    try{
      if("BarcodeDetector" in window){
        const detector=new BarcodeDetector({formats:supportedFormats});
        const bitmap=await createImageBitmap(file);
        const results=await detector.detect(bitmap);
        bitmap.close?.();
        if(results.length) showResult(results.map(x=>x.rawValue).join("\n"));
        else setStatus("کدی در تصویر پیدا نشد.");
      }else if(window.Html5Qrcode){
        const temp=new Html5Qrcode("reader");
        const result=await temp.scanFile(file,true);
        showResult(result);
        await temp.clear();
      }else setStatus("امکان اسکن تصویر در این مرورگر فراهم نیست.");
    }catch(err){setStatus("اسکن تصویر ناموفق بود؛ تصویر واضح‌تری انتخاب کنید.");}
    e.target.value="";
  });
  $("copyScanResultBtn").addEventListener("click", async ()=>{
    const value=$("scanResult").value;
    if(!value){setStatus("هنوز نتیجه‌ای برای کپی وجود ندارد.");return;}
    try{await navigator.clipboard.writeText(value);setStatus("نتیجه کپی شد.");}
    catch(e){$("scanResult").select();document.execCommand("copy");setStatus("نتیجه کپی شد.");}
  });
  $("openScanResultBtn").addEventListener("click", ()=>{
    const value=$("scanResult").value.trim();
    if(/^https?:\/\//i.test(value)) window.open(value,"_blank","noopener,noreferrer");
    else setStatus("نتیجه اسکن یک نشانی اینترنتی معتبر نیست.");
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden && active) stopScanner();});
})();
