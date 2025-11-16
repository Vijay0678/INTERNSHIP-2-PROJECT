"use strict";

const apiKey = "74ef720ef08bafdd5d54b864a86e51df";
const moviesContainer = document.getElementById("movies-container");
const prevPageBtn = document.getElementById("prev-page");
const nextPageBtn = document.getElementById("next-page");
const currentPageText = document.getElementById("current-page");

let currentPage = 1;

// Fetch and Display Movies
async function fetchMovies(page) {
    const url = `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&language=en-US&sort_by=popularity.desc&page=${page}`;

    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);

        const data = await res.json();
        displayMovies(data.results);
    } catch (error) {
        console.error("Error fetching movies:", error);
        moviesContainer.innerHTML = "<p>Failed to load movies.</p>";
    }
}

// Display Movies in Grid
function displayMovies(movies) {
    moviesContainer.innerHTML = "";

    if (movies.length === 0) {
        moviesContainer.innerHTML = "<p>No movies found.</p>";
        return;
    }

    movies.forEach(movie => {
        const movieCard = document.createElement("div");
        movieCard.classList.add("movie-card");

        const moviePoster = movie.poster_path 
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` 
            : "https://via.placeholder.com/500x750?text=Image+Not+Available";

        const movieTitle = movie.title || "Untitled";
        const releaseYear = movie.release_date ? movie.release_date.split("-")[0] : "N/A";
        const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";
        const genres = movie.genre_ids.slice(0, 2).map(genre => `<span class="genre">${getGenreName(genre)}</span>`).join("");

        movieCard.innerHTML = `
            <a href="details.html?id=${movie.id}">
		<img src="${moviePoster}" alt="${movieTitle}">
            	<div class="movie-info">
                	<h4>${movieTitle} (${releaseYear})</h4>
                	<div>${genres}</div>
                	<p class="rating">⭐ ${rating}</p>
            	</div>
	</a>
        `;

        moviesContainer.appendChild(movieCard);
    });
}

// Convert Genre IDs to Names
function getGenreName(id) {
    const genres = {
        28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy",
        80: "Crime", 99: "Documentary", 18: "Drama", 10751: "Family",
        14: "Fantasy", 36: "History", 27: "Horror", 10402: "Music",
        9648: "Mystery", 10749: "Romance", 878: "Sci-Fi", 10770: "TV Movie",
        53: "Thriller", 10752: "War", 37: "Western"
    };
    return genres[id] || "Unknown";
}

// Pagination Controls
prevPageBtn.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        fetchMovies(currentPage);
        updatePageText();
    }
});

nextPageBtn.addEventListener("click", () => {
    currentPage++;
    fetchMovies(currentPage);
    updatePageText();
});

// Update Page Number Display
function updatePageText() {
    currentPageText.textContent = `Page ${currentPage}`;
}

// Load Movies on Page Load
document.addEventListener("DOMContentLoaded", () => {
    fetchMovies(currentPage);
});

// Navgation dropdown lists
document.addEventListener("DOMContentLoaded", () => {
    const dropdowns = document.querySelectorAll(".dropdown");

    dropdowns.forEach((dropdown) => {
        const dropbtn = dropdown.querySelector(".dropbtn");

        dropbtn.addEventListener("click", (e) => {
            e.preventDefault(); // Prevents unwanted page jumps

            // Close all other dropdowns before opening a new one
            dropdowns.forEach(d => {
                if (d !== dropdown) {
                    d.classList.remove("active");
                }
            });

            // Toggle the current dropdown
            dropdown.classList.toggle("active");
        });

        // Close dropdown if user clicks outside
        document.addEventListener("click", (e) => {
            if (!dropdown.contains(e.target)) {
                dropdown.classList.remove("active");
            }
        });
    });
});


