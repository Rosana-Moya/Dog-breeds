'use strict';

const userInput = document.querySelector('.js__userInput');
const searchBtn = document.querySelector('.js__searchBtn');
const resultsSection = document.querySelector('.js__resultsSection');

// Creamos una lista para guardar todas las razas disponibles
let allBreeds = [];

// ✅ 1. Obtener lista de razas al cargar la página
fetch('https://dog.ceo/api/breeds/list/all')
  .then(response => response.json())
  .then(data => {
    // La respuesta es un objeto con razas principales y subrazas
    const breedData = data.message;

    // Convertimos el objeto a un array de strings. Incluye subrazas si hay
    allBreeds = Object.entries(breedData).flatMap(([mainBreed, subBreeds]) => {
      if (subBreeds.length === 0) {
        return [mainBreed];
      } else {
        return subBreeds.map(sub => `${mainBreed}/${sub}`);
      }
    });

    // Habilitamos autocompletado
    addAutocompleteToInput(allBreeds);
  });

// ✅ 2. Función que agrega autocompletado al input
function addAutocompleteToInput(breedsList) {
  userInput.addEventListener('input', function () {
    const inputValue = this.value.toLowerCase();
    closeSuggestions();

    if (!inputValue) return;

    const suggestions = breedsList.filter(breed =>
      breed.toLowerCase().startsWith(inputValue)
    );

    const suggestionBox = document.createElement('ul');
    suggestionBox.classList.add('autocomplete-list');

    suggestions.slice(0, 5).forEach(breed => {
      const item = document.createElement('li');
      item.textContent = breed;
      item.addEventListener('click', function () {
        userInput.value = breed;
        closeSuggestions();
      });
      suggestionBox.appendChild(item);
    });

    this.parentNode.appendChild(suggestionBox);
  });

  // Cerrar la lista si se hace clic fuera
  document.addEventListener('click', function (e) {
    if (e.target !== userInput) {
      closeSuggestions();
    }
  });

  function closeSuggestions() {
    const lists = document.querySelectorAll('.autocomplete-list');
    lists.forEach(list => list.remove());
  }
}

// ✅ 3. Función para manejar la búsqueda
const handleClickSearchBtn = (ev) => {
  ev.preventDefault();

  const breed = userInput.value.trim().toLowerCase();

  if (breed === '') {
    resultsSection.innerHTML = 'Debes escribir el nombre de una raza de perro para buscar.';
    return;
  }

  // Buscamos 4 imágenes aleatorias de la raza
  fetch(`https://dog.ceo/api/breed/${breed}/images/random/4`)
    .then(response => response.json())
    .then(data => {
      if (data.status === 'error') {
        resultsSection.innerHTML = `No se encontró la raza "${breed}".`;
        return;
      }

      // Mostramos las 4 imágenes
      const imagesHtml = data.message
        .map(imgUrl => `<img src="${imgUrl}" alt="Imagen de ${breed}" class="dog-img">`)
        .join('');

      resultsSection.innerHTML = `
        <h3>Raza: ${breed}</h3>
        <div class="image-grid">
          ${imagesHtml}
        </div>
      `;
    })
    .catch(error => {
      console.error(error);
      resultsSection.innerHTML = 'Ha ocurrido un error al comunicarse con el servidor.';
    });
};

// ✅ 4. Evento click
searchBtn.addEventListener('click', handleClickSearchBtn);
