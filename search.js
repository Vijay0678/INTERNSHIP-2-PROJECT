"use strict";

const apiKey = "74ef720ef08bafdd5d54b864a86e51df";
const urlParams = new URLSearchParams(window.location.search);
const query = urlParams.get("query");

document.addEventListener("DOMContentLoaded", () => {
    if (query) {
        fetchSearchResults(query);
    }
});

async function fetchSearchResults(query) {
    const genreId = getGenreId(query); // Check if query is a genre

    if (genreId) {
        // If it's a genre, fetch both movies & TV shows in that genre
        const [movies, tvShows] = await Promise.all([
            fetchGenreResults(genreId, "movie"),
            fetchGenreResults(genreId, "tv")
        ]);

        if (movies.length > 0 || tvShows.length > 0) {
            displayResults([...movies, ...tvShows]);
        } else {
            document.getElementById("search-results").innerHTML = "<p>No results found for this genre.</p>";
        }
    } else {
        // Regular title/person search
        const searchUrl = `https://api.themoviedb.org/3/search/multi?api_key=${apiKey}&query=${query}&language=en-US`;
        const res = await fetch(searchUrl);
        const data = await res.json();

        if (data.results.length > 0) {
            displayResults(data.results);
        } else {
            fetchSimilarTitles(query);
        }
    }
}

async function fetchSimilarTitles(query) {
    const searchUrl = `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&sort_by=popularity.desc&language=en-US`;
    const res = await fetch(searchUrl);
    const data = await res.json();

    const similarMovies = data.results.filter(movie =>
        movie.title.toLowerCase().includes(query.toLowerCase())
    );

    if (similarMovies.length > 0) {
        displayResults(similarMovies, true);
    } else {
        document.getElementById("search-results").innerHTML = "<p>No results found.</p>";
    }
}

async function fetchPersonMovies(personId) {
    const personMoviesUrl = `https://api.themoviedb.org/3/person/${personId}/combined_credits?api_key=${apiKey}&language=en-US`;
    const res = await fetch(personMoviesUrl);
    const data = await res.json();
    return data.cast.filter(item => item.poster_path);
}

async function displayResults(results, isSimilar = false) {
    const searchResults = document.getElementById("search-results");
    searchResults.innerHTML = "";

    if (isSimilar) {
        searchResults.innerHTML = "<h3>Showing Similar Results</h3>";
    }

    let searchGrid = document.createElement("div");
    searchGrid.classList.add("search-grid");
    searchResults.appendChild(searchGrid);

    let row = [];

    for (const item of results) {
        if (item.media_type === "person") {
            const personMovies = await fetchPersonMovies(item.id);
            if (personMovies.length > 0) {
                const personContainer = document.createElement("div");
                personContainer.classList.add("search-category");
                personContainer.innerHTML = `<h3>Movies & Series by ${item.name}</h3>`;
                searchResults.appendChild(personContainer);

                let personGrid = document.createElement("div");
                personGrid.classList.add("search-grid");
                personContainer.appendChild(personGrid);

                let personRow = [];

                personMovies.forEach(movie => {
                    const card = createCard(movie);
                    personRow.push(card);

                    if (personRow.length === 5) {
                        appendRow(personGrid, personRow);
                        personRow = [];
                    }
                });

                if (personRow.length > 0) {
                    fillEmptySpaces(personRow);
                    appendRow(personGrid, personRow);
                }
            }
        } else if (item.poster_path) {
            const card = createCard(item);
            row.push(card);

            if (row.length === 5) {
                appendRow(searchGrid, row);
                row = [];
            }
        }
    }

    if (row.length > 0) {
        fillEmptySpaces(row);
        appendRow(searchGrid, row);
    }
}

function createCard(item) {
    const card = document.createElement("a"); // Make the whole card a hyperlink
    card.classList.add("search-card");
    
    // Determine if it's a movie or a TV show
    const mediaType = item.media_type === "tv" ? "tv" : "movie";  

    // Use "type" instead of "media_type" in the URL
    card.href = `details.html?id=${item.id}&type=${mediaType}`; // Correctly pass ID & media type
    card.style.textDecoration = "none"; // Remove underline from text

    const rating = item.vote_average ? item.vote_average.toFixed(1) : "N/A";
    const genreNames = item.genre_ids ? getGenres(item.genre_ids) : "Unknown Genre";

    card.innerHTML = `
        <img src="https://image.tmdb.org/t/p/w500${item.poster_path}" alt="${item.title || item.name}">
        <div class="search-info">
            <h4>${item.title || item.name}</h4>
            <p>Released: ${item.release_date || item.first_air_date || "N/A"}</p>
            <p>Genre: ${genreNames}</p>
            <p><span style="color: gold;">⭐</span> ${rating}</p>
        </div>
    `;

    return card;
}

function appendRow(grid, row) {
    const rowContainer = document.createElement("div");
    rowContainer.classList.add("search-row");

    row.forEach(card => rowContainer.appendChild(card));
    grid.appendChild(rowContainer);
}

function fillEmptySpaces(row) {
    while (row.length < 5) {
        const emptyCard = document.createElement("div");
        emptyCard.classList.add("search-card", "empty-card");
        row.push(emptyCard);
    }
}

// Function to map genre IDs to names
function getGenres(genreIds) {
    const genreMap = {
        28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime",
        99: "Documentary", 18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History",
        27: "Horror", 10402: "Music", 9648: "Mystery", 10749: "Romance", 878: "Sci-Fi",
        10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western"
    };

    return genreIds.map(id => genreMap[id] || "Unknown").join(", ");
}

function getGenreId(query) {
    const genreMap = {
        "action": 28, "adventure": 12, "animation": 16, "comedy": 35, "crime": 80,
        "documentary": 99, "drama": 18, "family": 10751, "fantasy": 14, "history": 36,
        "horror": 27, "music": 10402, "mystery": 9648, "romance": 10749, "sci-fi": 878,
        "thriller": 53, "war": 10752, "western": 37
    };

    query = query.toLowerCase();
    return genreMap[query] || null;
}

async function fetchGenreResults(genreId, type) {
    const genreUrl = `https://api.themoviedb.org/3/discover/${type}?api_key=${apiKey}&with_genres=${genreId}&language=en-US&sort_by=popularity.desc`;
    const res = await fetch(genreUrl);
    const data = await res.json();
    return data.results;
}