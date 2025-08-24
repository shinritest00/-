document.addEventListener('DOMContentLoaded', () => {
    // --- 状態管理 ---
    let recipes = []; 
    let editingRecipeId = null; // 修正中のレシピIDを保持する変数

    // --- DOM要素 ---
    const screens = { list: document.getElementById('screen-recipe-list'), add: document.getElementById('screen-add-recipe'), detail: document.getElementById('screen-recipe-detail') };
    const emptyStateMessage = document.getElementById('empty-state-message');
    const recipeGrid = document.getElementById('recipe-grid');
    const addRecipeButton = document.getElementById('add-recipe-button');
    const formTitle = document.getElementById('form-title');
    const imageSelector = document.getElementById('image-selector');
    const imagePreview = document.getElementById('image-preview');
    const titleInput = document.getElementById('recipe-title-input');
    const tagsInput = document.getElementById('recipe-tags-input');
    const saveButton = document.getElementById('save-button');
    const cancelButton = document.getElementById('cancel-button');
    const backToListButton = document.getElementById('back-to-list-button');
    const detailRecipeTitle = document.getElementById('detail-recipe-title');
    const detailRecipeImage = document.getElementById('detail-recipe-image');
    const detailTagsText = document.getElementById('detail-tags-text');

    // --- 関数 ---
    const showScreen = (screenName) => { Object.values(screens).forEach(s => s.classList.add('hidden')); screens[screenName].classList.remove('hidden'); };
    const saveRecipes = () => { localStorage.setItem('my-recipe-book', JSON.stringify(recipes)); };
    const loadRecipes = () => { const data = localStorage.getItem('my-recipe-book'); recipes = data ? JSON.parse(data) : []; };

    // タグを個別のバッジとして表示するHTMLを生成
    const createTagsHTML = (tagsString, className = 'tag') => {
        if (!tagsString) return '';
        return tagsString.trim().split(/\s+/).filter(tag => tag).map(tag => `<span class="${className}">${tag}</span>`).join('');
    };

    // レシピ一覧の描画
    const renderRecipeList = () => {
        if (recipes.length === 0) {
            emptyStateMessage.classList.remove('hidden');
            recipeGrid.classList.add('hidden');
        } else {
            emptyStateMessage.classList.add('hidden');
            recipeGrid.classList.remove('hidden');
            recipeGrid.innerHTML = ''; 
            recipes.forEach(recipe => {
                const card = document.createElement('div');
                card.className = 'recipe-card';
                card.dataset.id = recipe.id;
                card.innerHTML = `
                    <div class="recipe-card-clickable" data-id="${recipe.id}">
                        <img src="${recipe.imageUrl}" alt="${recipe.title}">
                        <div class="recipe-card-content">
                            <p class="title">${recipe.title}</p>
                            <div class="recipe-card-tags">${createTagsHTML(recipe.tags)}</div>
                        </div>
                    </div>
                    <div class="recipe-card-actions">
                        <button class="action-button edit-btn" data-id="${recipe.id}">修正</button>
                        <button class="action-button delete-btn" data-id="${recipe.id}">削除</button>
                    </div>
                `;
                recipeGrid.appendChild(card);
            });
        }
    };
    
    // 詳細画面の表示
    const showRecipeDetail = (recipeId) => {
        const recipe = recipes.find(r => r.id === recipeId);
        if (!recipe) return; 
        detailRecipeTitle.textContent = recipe.title;
        detailRecipeImage.src = recipe.imageUrl;
        detailTagsText.innerHTML = createTagsHTML(recipe.tags, 'tag') || 'タグ未設定';
        showScreen('detail');
    };

    // 修正モードの開始
    const startEditing = (recipeId) => {
        const recipe = recipes.find(r => r.id === recipeId);
        if (!recipe) return;
        editingRecipeId = recipeId;
        formTitle.textContent = 'レシピを修正';
        saveButton.textContent = 'この内容で更新する';
        titleInput.value = recipe.title;
        tagsInput.value = recipe.tags;
        imagePreview.src = recipe.imageUrl;
        imagePreview.style.display = 'block';
        imageSelector.value = '';
        showScreen('add');
    };

    // 新規追加モードへのリセット
    const resetToAddMode = () => {
        editingRecipeId = null;
        formTitle.textContent = '新しいレシピを保存';
        saveButton.textContent = 'この内容で保存する';
        titleInput.value = '';
        tagsInput.value = '';
        imageSelector.value = '';
        imagePreview.src = '';
        imagePreview.style.display = 'none';
    };

    // --- イベントリスナー ---
    addRecipeButton.addEventListener('click', () => { resetToAddMode(); showScreen('add'); });
    cancelButton.addEventListener('click', () => { showScreen('list'); });
    backToListButton.addEventListener('click', () => { showScreen('list'); });

    recipeGrid.addEventListener('click', (e) => {
        const target = e.target;
        const clickableArea = target.closest('.recipe-card-clickable');
        const recipeId = target.closest('.recipe-card').dataset.id;

        if (target.classList.contains('edit-btn')) {
            startEditing(target.dataset.id);
        } else if (target.classList.contains('delete-btn')) {
            if (confirm('このレシピを本当に削除しますか？')) {
                recipes = recipes.filter(r => r.id !== target.dataset.id);
                saveRecipes();
                renderRecipeList();
            }
        } else if (clickableArea) {
            showRecipeDetail(clickableArea.dataset.id);
        }
    });

    imageSelector.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => { imagePreview.src = e.target.result; imagePreview.style.display = 'block'; };
            reader.readAsDataURL(file);
        }
    });

    saveButton.addEventListener('click', () => {
        const title = titleInput.value.trim();
        const tags = tagsInput.value.trim();
        const imageUrl = imagePreview.src;

        if (!title || !imageUrl) {
            alert('画像とレシピ名を入力してください！');
            return;
        }

        if (editingRecipeId) {
            const recipeIndex = recipes.findIndex(r => r.id === editingRecipeId);
            if (recipeIndex > -1) {
                recipes[recipeIndex] = { ...recipes[recipeIndex], title, tags, imageUrl };
            }
        } else {
            const newRecipe = { id: `recipe_${Date.now()}`, title, imageUrl, tags };
            recipes.push(newRecipe);
        }
        
        saveRecipes();
        renderRecipeList();
        showScreen('list');
    });

    // --- アプリの初期化 ---
    loadRecipes();
    renderRecipeList();
    showScreen('list');
});