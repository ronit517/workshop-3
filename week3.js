const API_URL = 'http://localhost:3000/movies';

const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');

let allMovies = []; // stores all movies from server

// ----------------------
// Render Movies
// ----------------------
function renderMovies(moviesToDisplay) {
    movieListDiv.innerHTML = '';

    if (moviesToDisplay.length === 0) {
        movieListDiv.innerHTML = '<p>No movies found.</p>';
        return;
    }

    moviesToDisplay.forEach(movie => {
        const div = document.createElement('div');
        div.classList.add('movie-item');

        div.innerHTML = `
            <p><strong>${movie.title}</strong> (${movie.year}) - ${movie.genre}</p>
            <button onclick="editMoviePrompt(${movie.id}, '${movie.title}', ${movie.year}, '${movie.genre}')">Edit</button>
            <button onclick="deleteMovie(${movie.id})">Delete</button>
        `;

        movieListDiv.appendChild(div);
    });
}

// ----------------------
// Fetch Movies (GET)
// ----------------------
function fetchMovies() {
    fetch(API_URL)
        .then(res => res.json())
        .then(movies => {
            allMovies = movies;
            renderMovies(allMovies);
        })
        .catch(err => console.error('Fetch error:', err));
}

fetchMovies(); // Load when page opens

// ----------------------
// Search Filter
// ----------------------
searchInput.addEventListener('input', () => {
    const searchTerm = searchInput.value.toLowerCase();

    const filtered = allMovies.filter(movie =>
        movie.title.toLowerCase().includes(searchTerm) ||
        movie.genre.toLowerCase().includes(searchTerm)
    );

    renderMovies(filtered);
});

// ----------------------
// Add Movie (POST)
// ----------------------
form.addEventListener('submit', function (e) {
    e.preventDefault();

    const newMovie = {
        title: document.getElementById('title').value,
        genre: document.getElementById('genre').value,
        year: parseInt(document.getElementById('year').value)
    };

    fetch(API_URL, {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMovie)
    })
        .then(res => res.json())
        .then(() => {
            form.reset();
            fetchMovies(); // refresh UI
        })
        .catch(err => console.error('Add error:', err));
});

// ----------------------
// Edit Movie (Prompt UI)
// ----------------------
function editMoviePrompt(id, currentTitle, currentYear, currentGenre) {
    const newTitle = prompt("New title:", currentTitle);
    const newYear = prompt("New year:", currentYear);
    const newGenre = prompt("New genre:", currentGenre);

    if (!newTitle || !newYear || !newGenre) return;

    const updatedMovie = {
        id,
        title: newTitle,
        year: parseInt(newYear),
        genre: newGenre
    };

    updateMovie(id, updatedMovie);
}

// ----------------------
// Update Movie (PUT)
// ----------------------
function updateMovie(id, updatedMovieData) {
    fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedMovieData)
    })
        .then(res => res.json())
        .then(() => fetchMovies())
        .catch(err => console.error("Update error:", err));
}

// ----------------------
// Delete Movie (DELETE)
// ----------------------
function deleteMovie(id) {
    fetch(`${API_URL}/${id}`, { method: "DELETE" })
        .then(() => fetchMovies())
        .catch(err => console.error("Delete error:", err));
}