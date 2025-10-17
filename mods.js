// mods.js - إدارة المودات
// تأكد من تحميل firebase-config.js أولاً

// رفع مود جديد
function uploadMod(modData) {
    const user = auth.currentUser;
    
    if (!user) {
        alert('⚠️ يجب تسجيل الدخول أولاً!');
        signInWithGoogle();
        return;
    }

    // عرض تحميل
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'جاري الرفع...';

    // إنشاء مراجع للملفات
    const imageRef = storage.ref().child(`mods/images/${Date.now()}_${modData.image.name}`);
    const fileRef = storage.ref().child(`mods/files/${Date.now()}_${modData.file.name}`);

    // رفع الملفات
    Promise.all([
        imageRef.put(modData.image),
        fileRef.put(modData.file)
    ]).then((snapshots) => {
        // الحصول على روابط التحميل
        return Promise.all([
            snapshots[0].ref.getDownloadURL(),
            snapshots[1].ref.getDownloadURL()
        ]);
    }).then((urls) => {
        // حفظ البيانات في Firestore
        return db.collection('mods').add({
            title: modData.title,
            description: modData.description,
            type: modData.type,
            version: modData.version,
            imageUrl: urls[0],
            fileUrl: urls[1],
            author: {
                uid: user.uid,
                name: user.displayName,
                photo: user.photoURL
            },
            uploadDate: new Date(),
            downloads: 0,
            likes: 0
        });
    }).then(() => {
        alert('✅ تم رفع المود بنجاح!');
        document.getElementById('uploadForm').reset();
        loadMods(); // إعادة تحميل المودات
    }).catch((error) => {
        console.error('❌ خطأ في الرفع:', error);
        alert('❌ حدث خطأ في رفع المود: ' + error.message);
    }).finally(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = 'رفع المود';
    });
}

// تحميل وعرض المودات
function loadMods() {
    const modsGrid = document.getElementById('modsGrid');
    if (!modsGrid) return;

    modsGrid.innerHTML = '<p>جاري تحميل المودات...</p>';

    db.collection('mods')
        .orderBy('uploadDate', 'desc')
        .limit(12)
        .get()
        .then((querySnapshot) => {
            modsGrid.innerHTML = '';
            
            if (querySnapshot.empty) {
                modsGrid.innerHTML = '<p>لا توجد مودات بعد. كن أول من يرفع مود! 🎮</p>';
                return;
            }

            querySnapshot.forEach((doc) => {
                const mod = doc.data();
                const modId = doc.id;
                
                const modCard = createModCard(mod, modId);
                modsGrid.appendChild(modCard);
            });
        })
        .catch((error) => {
            console.error('خطأ في تحميل المودات:', error);
            modsGrid.innerHTML = '<p>حدث خطأ في تحميل المودات</p>';
        });
}

// إنشاء كارت المود
function createModCard(mod, modId) {
    const card = document.createElement('div');
    card.className = 'mod-card';
    card.innerHTML = `
        <div class="mod-image" style="background-image: url('${mod.imageUrl || 'https://via.placeholder.com/300x150/8b5cf6/000000?text=No+Image'}')">
            ${!mod.imageUrl ? 'صورة المود' : ''}
        </div>
        <h4 class="mod-title">${mod.title}</h4>
        <p class="mod-description">${mod.description}</p>
        <div class="mod-meta">
            <span class="mod-type">${getTypeText(mod.type)}</span>
            <span class="mod-version">${mod.version}</span>
        </div>
        <div class="mod-author">
            <img src="${mod.author.photo || 'https://via.placeholder.com/30/8b5cf6/ffffff?text=U'}" alt="صورة الناشر" class="author-photo">
            <span>${mod.author.name}</span>
        </div>
        <div class="mod-stats">
            <span>⬇️ ${mod.downloads || 0}</span>
            <span>❤️ ${mod.likes || 0}</span>
        </div>
        <button class="download-btn" onclick="downloadMod('${modId}')">
            تحميل المود
        </button>
    `;
    
    return card;
}

// تحميل المود
function downloadMod(modId) {
    const user = auth.currentUser;
    
    if (!user) {
        alert('⚠️ يجب تسجيل الدخول لتحميل المودات!');
        signInWithGoogle();
        return;
    }

    // زيادة عداد التحميلات
    db.collection('mods').doc(modId).update({
        downloads: firebase.firestore.FieldValue.increment(1)
    });

    // الحصول على رابط التحميل
    db.collection('mods').doc(modId).get()
        .then((doc) => {
            if (doc.exists) {
                const mod = doc.data();
                window.open(mod.fileUrl, '_blank');
            }
        })
        .catch((error) => {
            console.error('خطأ في التحميل:', error);
            alert('حدث خطأ في التحميل');
        });
}

// تحويل نوع المود لنص عربي
function getTypeText(type) {
    const types = {
        'mcpack': 'MCPack',
        'mcaddon': 'MCAddon', 
        'mcworld': 'MCWorld'
    };
    return types[type] || type;
}

// إعداد استماع الفورم
document.addEventListener('DOMContentLoaded', function() {
    const uploadForm = document.getElementById('uploadForm');
    if (uploadForm) {
        uploadForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const modData = {
                title: document.getElementById('modName').value,
                description: document.getElementById('modDescription').value,
                type: document.getElementById('modType').value,
                version: document.getElementById('modVersion').value,
                image: document.getElementById('modImage').files[0],
                file: document.getElementById('modFile').files[0]
            };

            // التحقق من البيانات
            if (!modData.title || !modData.description || !modData.type || !modData.version) {
                alert('⚠️ يرجى ملء جميع الحقول المطلوبة!');
                return;
            }

            if (!modData.file) {
                alert('⚠️ يرجى اختيار ملف المود!');
                return;
            }

            // إذا ما في صورة، استخدم صورة افتراضية
            if (!modData.image) {
                // إنشاء صورة افتراضية
                const canvas = document.createElement('canvas');
                canvas.width = 300;
                canvas.height = 150;
                const ctx = canvas.getContext('2d');
                
                // خلفية بنفسجية
                ctx.fillStyle = '#8b5cf6';
                ctx.fillRect(0, 0, 300, 150);
                
                // نص
                ctx.fillStyle = '#ffffff';
                ctx.font = '20px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(modData.title, 150, 75);
                
                // تحويل لـ file
                canvas.toBlob(function(blob) {
                    modData.image = new File([blob], 'default.png', { type: 'image/png' });
                    uploadMod(modData);
                });
            } else {
                uploadMod(modData);
            }
        });
    }

    // تحميل المودات عند فتح الصفحة
    loadMods();
});