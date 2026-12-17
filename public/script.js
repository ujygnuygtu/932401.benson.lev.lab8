const resultCount = document.getElementById('resultCount');

const adsList = document.getElementById('adsList');

const dialog = document.getElementById('adDialog');

const form = document.getElementById('adForm');

const addBtn = document.getElementById('addBtn');

const cancelBtn = document.getElementById('cancelBtn');

const titleInput = document.getElementById('title');
const descriptionInput = document.getElementById('description');
const priceInput = document.getElementById('price');
const categoryInput = document.getElementById('category');
const statusInput = document.getElementById('status');
const adIdInput = document.getElementById('adId');
const statusContainer = document.getElementById('statusContainer');

let ads = [];


async function loadAds() {
    try {
        const search = document.getElementById('searchInput').value;
        const category = document.getElementById('categoryFilter').value;
        const minPrice = document.getElementById('minPrice').value;
        const maxPrice = document.getElementById('maxPrice').value;

        const min = minPrice === '' ? null : Number(minPrice);
        const max = maxPrice === '' ? null : Number(maxPrice);

        const emptyMessage = document.getElementById('emptyMessage');

        if (min !== null && max !== null && min > max) {
            emptyMessage.hidden = false;
            emptyMessage.textContent =
                'Минимальная цена не может быть больше максимальной';

            adsList.innerHTML = '';
            resultCount.textContent = 'Найдено: 0';
            return;
        }

        const params = new URLSearchParams();

        if (search) params.append('search', search);
        if (category) params.append('category', category);
        if (min !== null) params.append('minPrice', min);
        if (max !== null) params.append('maxPrice', max);

        const response = await fetch(`/api/ads?${params.toString()}`);

        if (!response.ok) {
            throw new Error('Не удалось загрузить объявления');
        }

        ads = await response.json();
        renderAds();

    } catch (error) {
        console.error('Ошибка:', error);
    }
}


document.getElementById('searchInput').addEventListener('input', loadAds);

document.getElementById('categoryFilter').addEventListener('change', loadAds);

document.getElementById('minPrice').addEventListener('input', loadAds);

document.getElementById('maxPrice').addEventListener('input', loadAds);

document.getElementById('resetBtn').addEventListener('click', function() {
    document.getElementById('searchInput').value = '';
    document.getElementById('categoryFilter').value = '';
    document.getElementById('minPrice').value = '';
    document.getElementById('maxPrice').value = '';

    loadAds();
});


function renderAds() {
    adsList.innerHTML = '';

    const emptyMessage = document.getElementById('emptyMessage');

    emptyMessage.hidden = ads.length > 0;

    document.getElementById('emptyMessage').textContent = 'Объявления не найдены';

    ads.forEach(function(ad) {
        const card = document.createElement('div');
        card.className = 'ad-card';

        const title = document.createElement('h3');
        title.textContent = ad.title;

        const description = document.createElement('p');
        description.textContent = ad.description;

        const price = document.createElement('p');
        price.textContent = `Цена: ${ad.price} руб.`;

        const category = document.createElement('p');
        category.textContent = `Категория: ${ad.category}`;

        const status = document.createElement('span');

        status.className = `status-badge ${ad.status}`;

        status.textContent =
            ad.status === 'active' ? 'Активно' :
            ad.status === 'sold' ? 'ПРОДАНО' :
            'В архиве';

        const editButton = document.createElement('button');
        editButton.className = 'editBtn';
        editButton.dataset.id = ad.id;
        editButton.textContent = 'Редактировать';

        const deleteButton = document.createElement('button');
        deleteButton.className = 'deleteBtn';
        deleteButton.dataset.id = ad.id;
        deleteButton.textContent = 'Удалить';

        card.appendChild(title);
        card.appendChild(description);
        card.appendChild(price);
        card.appendChild(category);
        card.appendChild(status);
        card.appendChild(editButton);
        card.appendChild(deleteButton);

        adsList.appendChild(card);
    });

    resultCount.textContent = `Найдено: ${ads.length}`;
}

loadAds();

addBtn.addEventListener('click', function() {
    form.reset();

    adIdInput.value = '';

    statusInput.value = 'active';
    statusContainer.hidden = true;

    dialog.showModal();
});

cancelBtn.addEventListener('click', function() {
    dialog.close();
});


form.addEventListener('submit', async function(event) {
    event.preventDefault();

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    const price = Number(priceInput.value);
    const category = categoryInput.value;
    const status = statusInput.value;
    const id = adIdInput.value;

    if (
        title === '' ||
        description === '' ||
        priceInput.value.trim() === '' ||
        !Number.isFinite(price) ||
        price < 0
    ) {
        alert('Проверьте правильность заполнения формы');
        return;
    }

    const adData = {
        title,
        description,
        price,
        category,
        status
    };

    try {
        let response;

        if (id === '') {
            response = await fetch('/api/ads', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(adData)
            });
        } else {
            response = await fetch(`/api/ads/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(adData)
            });
        }

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Ошибка сохранения');
        }

        dialog.close();
        form.reset();
        await loadAds();

    } catch (error) {
        console.error('Ошибка:', error);
        alert(error.message);
    }
});

adsList.addEventListener('click', async function(event) {
    if (event.target.classList.contains('deleteBtn')) {
        const id = event.target.dataset.id;

        const confirmed = confirm('вы действительно хотите удалить объявление?');

        if (!confirmed) {
            return;
        }

        try {
            const response = await fetch(`/api/ads/${id}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'ошибка удаления');
            }

            await loadAds();

        } catch (error) {
            console.error('ошибка:', error);
            alert(error.message);
        }
    }
});

adsList.addEventListener('click', function(event) {
    if (event.target.classList.contains('editBtn')) {

        const id = Number(event.target.dataset.id);

        const ad = ads.find(function(item) {
            return item.id === id;
        });

        if (!ad) {
            return;
        }

        adIdInput.value = ad.id;
        titleInput.value = ad.title;
        descriptionInput.value = ad.description;
        priceInput.value = ad.price;
        categoryInput.value = ad.category;
        

        statusInput.value = ad.status;
        statusContainer.hidden = false;

        dialog.showModal();
    }
});