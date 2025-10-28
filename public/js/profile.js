let currentUser = null;

document.addEventListener('DOMContentLoaded', async function() {
    // Проверяем авторизацию
    currentUser = await requireAuth();
    if (!currentUser) return;

    // Загружаем данные профиля
    await loadProfileData();
    
    // Настройка обработчиков событий
    setupEventListeners();
});

async function loadProfileData() {
    try {
        const response = await fetch('/api/profile');
        const data = await response.json();
        
        if (data.user) {
            displayProfileData(data.user);
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        showMessage('Ошибка загрузки профиля', 'error');
    }
}

function displayProfileData(user) {
    document.getElementById('profile-username').value = user.username;
    document.getElementById('profile-name').value = user.name;
    document.getElementById('profile-role').value = user.role;
    document.getElementById('user-name').textContent = user.name;

    // Отображаем аватар
    const avatarPreview = document.getElementById('avatar-preview');
    const noAvatar = document.getElementById('no-avatar');
    
    if (user.avatar) {
        avatarPreview.src = `/uploads/${user.avatar}`;
        avatarPreview.style.display = 'block';
        noAvatar.style.display = 'none';
    } else {
        avatarPreview.style.display = 'none';
        noAvatar.style.display = 'flex';
    }
}

function setupEventListeners() {
    // Обработчик выбора файла
    document.getElementById('avatar-input').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            previewAvatar(file);
        }
    });

    // Обработчик формы профиля
    document.getElementById('profile-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        await updateProfile();
    });
}

function previewAvatar(file) {
    const reader = new FileReader();
    const avatarPreview = document.getElementById('avatar-preview');
    const noAvatar = document.getElementById('no-avatar');
    
    reader.onload = function(e) {
        avatarPreview.src = e.target.result;
        avatarPreview.style.display = 'block';
        noAvatar.style.display = 'none';
    };
    
    reader.readAsDataURL(file);
}

async function updateProfile() {
    const formData = new FormData();
    const name = document.getElementById('profile-name').value;
    const avatarFile = document.getElementById('avatar-input').files[0];
    
    formData.append('name', name);
    if (avatarFile) {
        formData.append('avatar', avatarFile);
    }

    try {
        const response = await fetch('/api/profile/update', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            showMessage('Профиль успешно обновлен', 'success');
            // Обновляем данные в интерфейсе
            displayProfileData(data.user);
        } else {
            showMessage(data.error || 'Ошибка обновления профиля', 'error');
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        showMessage('Ошибка сети', 'error');
    }
}

function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';
    
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 3000);
}