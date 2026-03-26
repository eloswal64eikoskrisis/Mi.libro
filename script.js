// --- 1. ESTADO DE LA APLICACIÓN ---
let myStory = {
    title: "Mi Historia",
    chapters: [{ title: "Inicio", content: "Bienvenido. Usa el editor abajo para empezar a escribir." }]
};

let currentChapterIndex = 0;

// Al cargar la página, intentamos recuperar del LocalStorage
const savedData = localStorage.getItem('mi_historia_data');
if (savedData) {
    myStory = JSON.parse(savedData);
}

// --- 2. LÓGICA DE INTERFAZ ---

function renderIndex() {
    const list = document.getElementById('chapter-list');
    list.innerHTML = ""; 
    myStory.chapters.forEach((chap, index) => {
        const li = document.createElement('li');
        li.innerText = chap.title;
        if(index === currentChapterIndex) li.classList.add('active');
        li.onclick = () => loadChapter(index);
        list.appendChild(li);
    });
}

function loadChapter(index) {
    if (index < 0 || index >= myStory.chapters.length) return;
    currentChapterIndex = index;
    const chapter = myStory.chapters[index];
    
    document.getElementById('story-title').innerText = chapter.title;
    document.getElementById('content').innerText = chapter.content;
    
    localStorage.setItem('last_chapter_read', index);
    renderIndex();
}

// --- 3. ESCRITURA Y GUARDADO ---

document.getElementById('save-btn').onclick = () => {
    const titleInp = document.getElementById('new-title');
    const contentInp = document.getElementById('new-content');

    if (titleInp.value && contentInp.value) {
        myStory.chapters.push({ title: titleInp.value, content: contentInp.value });
        updateStorage();
        titleInp.value = "";
        contentInp.value = "";
        renderIndex();
        alert("¡Guardado exitosamente!");
    }
};

function updateStorage() {
    localStorage.setItem('mi_historia_data', JSON.stringify(myStory));
}

// --- 4. EXPORTAR E IMPORTAR (LA MAGIA DE ARCHIVOS) ---

// Exportar: De la App al PC
document.getElementById('export-btn').onclick = () => {
    const dataStr = JSON.stringify(myStory, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = "mi_historia.json";
    link.click();
    URL.revokeObjectURL(url);
};

// Importar: Del PC a la App
const fileInput = document.getElementById('import-input');
document.getElementById('import-trigger').onclick = () => fileInput.click();

fileInput.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const importedData = JSON.parse(event.target.result);
            if (importedData.chapters) {
                myStory = importedData;
                updateStorage(); // Guardar lo nuevo en LocalStorage
                loadChapter(0);  // Ir al inicio de la nueva historia
                alert("¡Historia cargada con éxito!");
            }
        } catch (err) {
            alert("Error: El archivo no es válido.");
        }
    };
    reader.readAsText(file);
};

// --- 5. CONTROLES EXTRAS ---
document.getElementById('prev-btn').onclick = () => loadChapter(currentChapterIndex - 1);
document.getElementById('next-btn').onclick = () => loadChapter(currentChapterIndex + 1);
document.getElementById('theme-btn').onclick = () => document.body.classList.toggle('dark-mode');

function changeFontSize(delta) {
    const el = document.getElementById('content');
    const size = parseFloat(window.getComputedStyle(el).fontSize);
    el.style.fontSize = (size + delta) + "px";
}

// --- INICIO ---
renderIndex();
const last = localStorage.getItem('last_chapter_read');
loadChapter(last ? parseInt(last) : 0);