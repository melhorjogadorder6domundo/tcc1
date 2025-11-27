let recipes = JSON.parse(localStorage.getItem("recipes")) || [
  // aqui vão as receitas iniciais (vegana, doce, fit, salgadas, vegetarianas)
];

/* ============================================================
   🔥 ELEMENTOS DA PÁGINA
============================================================ */

const recipesGrid = document.getElementById("recipesGrid");
const searchInput = document.getElementById("search");
const filterCategory = document.getElementById("filterCategory");
const recipeModal = document.getElementById("recipeModal");
const addBtn = document.getElementById("addBtn");
const editBtn = document.getElementById("editBtn");
const cancelBtn = document.getElementById("cancelBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalTitle = document.getElementById("modalTitle");
const recipeForm = document.getElementById("recipeForm");
const formErrorMsg = document.getElementById("formErrorMsg");

const acessibilidadeBtn = document.getElementById("acessibilidadeBtn");
const accessibilityTools = document.getElementById("accessibilityTools");

let isEditMode = false;
let editingId = null;
let editingActive = false; // para mostrar botão editar nas receitas

/* ============================================================
   🔥 SALVAR NO LOCALSTORAGE
============================================================ */

function saveRecipes() {
  localStorage.setItem("recipes", JSON.stringify(recipes));
}

/* ============================================================
   🔥 RENDERIZAR RECEITAS
============================================================ */

function renderRecipes() {
  const text = searchInput.value.toLowerCase();
  const category = filterCategory.value;

  recipesGrid.innerHTML = "";

  const filteredRecipes = recipes.filter(r =>
    (category === "all" || r.category === category) &&
    r.title.toLowerCase().includes(text)
  );

  if (filteredRecipes.length === 0) {
    recipesGrid.innerHTML = "<p>Nenhuma receita cadastrada.</p>";
    return;
  }

  filteredRecipes.forEach(receita => {
    const div = document.createElement("div");
    div.className = "recipe";

    div.innerHTML = `
      <img src="${receita.image}" alt="Imagem da receita ${receita.title}" />
      <h3>${receita.title}</h3>
      <p><strong>Categoria:</strong> ${receita.category}</p>
      <p><strong>Calorias:</strong> ${receita.calories}</p>
      <p><strong>Ingredientes:</strong> ${receita.ingredients.join(", ")}</p>
      <p><strong>Modo de preparo:</strong></p>
      <ol>${receita.steps.map(step => `<li>${step}</li>`).join("")}</ol>
      <p><strong>Tags:</strong> ${receita.tags ? receita.tags.join(", ") : ""}</p>
    `;

    if (editingActive) {
      const btn = document.createElement("button");
      btn.className = "btn secondary";
      btn.textContent = "Editar";
      btn.setAttribute("aria-label", `Editar receita ${receita.title}`);
      btn.addEventListener("click", () => editRecipe(receita.id));
      div.appendChild(btn);
    }

    recipesGrid.appendChild(div);
  });
}

/* ============================================================
   🔥 ABRIR E FECHAR MODAL
============================================================ */

function openModal(edit = false, recipe = null) {
  isEditMode = edit;
  editingId = edit && recipe ? recipe.id : null;

  modalTitle.textContent = edit ? "Editar Receita" : "Adicionar Receita";
  formErrorMsg.textContent = "";

  if (edit && recipe) {
    recipeForm.title.value = recipe.title;
    recipeForm.category.value = recipe.category;
    recipeForm.calories.value = recipe.calories;
    recipeForm.ingredients.value = recipe.ingredients.join(", ");
    recipeForm.steps.value = recipe.steps.join("; ");
    recipeForm.image.value = recipe.image;
    recipeForm.tags.value = recipe.tags ? recipe.tags.join(", ") : "";
  } else {
    recipeForm.reset();
  }

  recipeModal.classList.add("active");
  recipeForm.title.focus();
}

function closeModal() {
  recipeModal.classList.remove("active");
  editingId = null;
  isEditMode = false;
  formErrorMsg.textContent = "";
}

/* ============================================================
   🔥 VALIDAR FORMULÁRIO
============================================================ */

function validateForm(data) {
  if (!data.title.trim()) return "Título é obrigatório.";
  if (!data.category) return "Categoria é obrigatória.";
  if (isNaN(data.calories) || data.calories < 0) return "Calorias inválidas.";
  if (!data.ingredients.length) return "Informe ao menos um ingrediente.";
  if (!data.steps.length) return "Informe o modo de preparo.";
  if (!data.image.trim()) return "URL da imagem é obrigatória.";
  return "";
}

/* ============================================================
   🔥 EDITAR RECEITA
============================================================ */

function editRecipe(id) {
  const recipe = recipes.find(r => r.id === id);
  if (!recipe) return;
  openModal(true, recipe);
}

/* ============================================================
   🔥 SALVAR RECEITA (ADICIONAR OU EDITAR)
============================================================ */

recipeForm.onsubmit = e => {
  e.preventDefault();

  const newRecipe = {
    id: isEditMode ? editingId : Date.now(),
    title: recipeForm.title.value.trim(),
    category: recipeForm.category.value,
    calories: Number(recipeForm.calories.value),
    ingredients: recipeForm.ingredients.value.split(",").map(i => i.trim()).filter(Boolean),
    steps: recipeForm.steps.value.split(";").map(i => i.trim()).filter(Boolean),
    image: recipeForm.image.value.trim(),
    tags: recipeForm.tags.value.split(",").map(i => i.trim()).filter(Boolean),
  };

  const error = validateForm(newRecipe);
  if (error) {
    formErrorMsg.textContent = error;
    return;
  }

  if (isEditMode) {
    const index = recipes.findIndex(r => r.id === editingId);
    if (index > -1) {
      recipes[index] = newRecipe;
    }
  } else {
    recipes.push(newRecipe);
  }

  saveRecipes();
  renderRecipes();
  closeModal();
};

/* ============================================================
   🔥 EVENTOS DOS BOTÕES E FILTROS
============================================================ */

addBtn.onclick = () => openModal(false);

cancelBtn.onclick = () => closeModal();
closeModalBtn.onclick = () => closeModal();

searchInput.oninput = renderRecipes;
filterCategory.onchange = renderRecipes;

editBtn.onclick = () => {
  editingActive = !editingActive;
  editBtn.textContent = editingActive ? "✎ Modo de Edição Ativo" : "✎ Editar Receitas";
  renderRecipes();
};

/* ============================================================
   🔥 FECHAR MODAL COM ESCAPE
============================================================ */

window.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    if (recipeModal.classList.contains("active")) {
      closeModal();
      addBtn.focus();
    }
    // Fechar painel acessibilidade se aberto
    if (!accessibilityTools.classList.contains("hidden")) {
      accessibilityTools.classList.add("hidden");
      acessibilidadeBtn.setAttribute("aria-expanded", "false");
      acessibilidadeBtn.focus();
    }
  }
});

/* ============================================================
   🔥 RENDERIZAÇÃO INICIAL
============================================================ */

renderRecipes();

/* ============================================================
   🔥 SISTEMA DE ACESSIBILIDADE
============================================================ */

acessibilidadeBtn.addEventListener("click", () => {
  const isHidden = accessibilityTools.classList.contains("hidden");
  accessibilityTools.classList.toggle("hidden");
  acessibilidadeBtn.setAttribute("aria-expanded", isHidden.toString());
  if (isHidden) {
    accessibilityTools.querySelector("button").focus();
  } else {
    acessibilidadeBtn.focus();
  }
});

document.getElementById("toggleContrast").addEventListener("click", () => {
  document.documentElement.classList.toggle("high-contrast");
});

document.getElementById("toggleDaltonism").addEventListener("click", () => {
  document.documentElement.classList.toggle("daltonism");
});

document.getElementById("toggleDarkMode").addEventListener("click", () => {
  document.documentElement.classList.toggle("dark-mode");
});

document.getElementById("increaseFont").addEventListener("click", () => {
  let currentSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
  if (currentSize < 24) {
    document.documentElement.style.fontSize = (currentSize + 2) + "px";
  }
});

document.getElementById("decreaseFont").addEventListener("click", () => {
  let currentSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
  if (currentSize > 12) {
    document.documentElement.style.fontSize = (currentSize - 2) + "px";
  }
});
// ---------------------- LOGIN / CADASTRO ----------------------

// Pegando elementos dos modais
const loginModal = document.getElementById('loginModal');
const registerModal = document.getElementById('registerModal');

const loginNav = document.getElementById('loginNav');
const registerNav = document.getElementById('registerNav');

const closeLoginBtn = document.getElementById('closeLoginBtn');
const closeRegisterBtn = document.getElementById('closeRegisterBtn');

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

// Abrir modais
loginNav.addEventListener('click', (e) => {
  e.preventDefault();
  loginModal.style.display = 'flex';
  loginModal.setAttribute('aria-hidden', 'false');
  loginForm.querySelector('input').focus();
});

registerNav.addEventListener('click', (e) => {
  e.preventDefault();
  registerModal.style.display = 'flex';
  registerModal.setAttribute('aria-hidden', 'false');
  registerForm.querySelector('input').focus();
});

// Fechar modais
closeLoginBtn.addEventListener('click', () => {
  loginModal.style.display = 'none';
  loginModal.setAttribute('aria-hidden', 'true');
});

closeRegisterBtn.addEventListener('click', () => {
  registerModal.style.display = 'none';
  registerModal.setAttribute('aria-hidden', 'true');
});

// Fechar modais com ESC
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (loginModal.style.display === 'flex') {
      loginModal.style.display = 'none';
      loginModal.setAttribute('aria-hidden', 'true');
    }
    if (registerModal.style.display === 'flex') {
      registerModal.style.display = 'none';
      registerModal.setAttribute('aria-hidden', 'true');
    }
  }
});

// Submissão simples de formulários
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = loginForm.email.value.trim();
  const password = loginForm.password.value.trim();

  if (!email || !password) {
    alert('Preencha todos os campos do login.');
    return;
  }

  console.log('Login:', { email, password });
  alert('Login enviado! (ver console)');
  loginModal.style.display = 'none';
});

registerForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = registerForm.name.value.trim();
  const email = registerForm.email.value.trim();
  const password = registerForm.password.value.trim();

  if (!name || !email || !password) {
    alert('Preencha todos os campos do cadastro.');
    return;
  }

  console.log('Cadastro:', { name, email, password });
  alert('Cadastro enviado! (ver console)');
  registerModal.style.display = 'none';
});