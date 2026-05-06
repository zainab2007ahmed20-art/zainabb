const shopLat = 30.5081;
const shopLng = 47.8168;
const maxDistance = 7;
var map= L.map('map').setView([shopLat, shopLng], 13);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
    attribution:'OpenStreetMap'
}).addTo(map);
var marker = L.marker([shopLat, shopLng],{
    draggable: true
}).addTo(map);
marker.on('dragend', function(e){
    var coords = marker.getLatLng();
    checkArea(coords.lat, coords.lng);
});
map.locate({setView: true, maxZoom: 16});
map.on('locationfound', function(e){
    marker.setLatLng(e.latlng);
    checkArea(e.latlng.lat, e.latlng.lng);
});
function checkArea(lat, lng){
    const distance = calculateDistance(shopLat, shopLng, lat, lng);
    const status = document.getElementById('status-message');
    const submitBtn = document.getElementById('submit-btn');
    if(distance <= maxDistance){
        document.getElementById('user-coords').value = `https://www.google.com/maps?q=${lat},${lng}`;
        status.innerText = "المنطقة ضمن نطاق التوصيل";
        status.style.color='green'
        submitBtn.disabled = false;
    }
    else{
        status.style.color= "red";
        submitBtn.disabled = true;
        alert('عذرا التوصيل فقط لمركز البصرة');
    }
}
function calculateDistance(lat1, lon1, lat2, lon2){
    const R = 6371;
    const dLat = (lat2 - lat1)* Math.PI / 180;
    const dLon = (lon2 - lon1)* Math.PI / 180;
    const a =Math.sin(dLat/2)* Math.sin(dLat /2)+
    Math.cos(lat1*Math.PI /180)*Math.cos(lat2* Math.PI /180)*
    Math.sin(dLon /2)*Math.sin(dLon /2);
    const c = 2 *Math.atan2(Math.sqrt(a),Math.sqrt(1 - a));
return R*c;
}
document.getElementById('orderForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    const submitBtn = document.getElementById('submit-btn');
    const fileInput = document.getElementById('cake_design');
    const file = fileInput.files[0];
    submitBtn.innerText = "جاري رفع الصورة... ⏳";
    submitBtn.disabled = true;
    let imageUrl = "لم يتم رفع صورة";
    if (file) {
        try {
            const options ={
                maxSizeMB: 0.2,
                maxWidthOrHeight: 1024,
                useWebWorker: true,
                fileType:'image/webP'
            };
    const compressedFile = await imageCompression(file, options);
    const formData =new FormData();
    formData.append('image', compressedFile);
    const apiKey = "b10db95e87f26313d2a785c1b73d0a53"
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`,{
        method: "POST",
        body: formData});
        const data = await response.json();
        if(data.success){
            imageUrl = data.data.url;
        }
    }catch(error){
        console.error("خطأ", error);
        imageUrl ="فشل الرفع";
    }}      
    const name = encodeURIComponent(document.getElementById('name').value);
    const phone = encodeURIComponent(document.getElementById('phone').value);
    const locationUrl = encodeURIComponent(document.getElementById('user-coords').value);
    const notes = encodeURIComponent(document.getElementById('notes').value);
    const myNumber = "9647725739614"; 
    const message = "*طلب كيك جديد*" + "%0A%0A" +
                    "*الاسم:* " + name + "%0A" +
                    "*الهاتف:* " + phone + "%0A" +
                    "*الموقع:* " + locationUrl + "%0A" +
                    "*رابط التصميم:* " + imageUrl + "%0A" +
                    "*الملاحظات:* " + notes;
    window.open(`https://wa.me/" + myNumber + "?text=" + message, "_blank"`);
    submitBtn.innerText = "تثبيت الطلب";
    submitBtn.disabled = false;
});