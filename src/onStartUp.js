async function fetchData() {
	// Load the database bundled with this repository, not the upstream live database.
	const request = new Request("./data.js");
	let response = null;
	if (typeof caches !== "undefined") {
		const cache = await caches.open("rrdex-scalemons-v1");
		response = await cache.match(request);
		if (!response) {
			response = await fetch(request);
			await cache.put(request, response.clone());
		}
	} else {
		response = await fetch(request);
	}

	if (!response || !response.ok)
		throw new Error("Could not load the local Pokémon database (data.js).");

	let data = await response.text();
	data = new Function("return " + data + ";")();

	// Replace only the six base stats using the supplied Scalemons dataset.
	// The CSV index corresponds to the species ID used by this Pokédex.
	const statsResponse = await fetch("./scalemons_stats.json");
	if (!statsResponse.ok)
		throw new Error("Could not load scalemons_stats.json.");
	const statsByID = await statsResponse.json();

	for (const [id, stats] of Object.entries(statsByID)) {
		const mon = data.species[id];
		if (!mon)
			continue; // Some CSV indices do not exist in this version of the Pokédex.
		mon.stats = stats;
		// Suppress obsolete Radical Red stat-change annotations.
		if (mon.changes && typeof mon.changes === "object")
			delete mon.changes.stats;
	}

	species = data.species;
	moves = data.moves;
	abilities = data.abilities;
	items = data.items;
	areas = data.areas;
	tmMoves = data.tmMoves;
	tutorMoves = data.tutorMoves;
	trainers = data.trainers;
	natures = data.natures;
	eggGroups = data.eggGroups;
	types = data.types;
	splits = data.splits;
	evolutions = data.evolutions;
	scaledLevels = data.scaledLevels;
	capIDs = data.capIDs;
	sprites = data.sprites;
	
	loadingScreen.className = "hide";
	document.querySelector("main").className = "";
}

async function onStartup() {
	
	await fetchData();
	
	setupTables();
	
	setupFilters();
	
	if(Array.prototype.equals)
			console.warn("Overriding existing Array.prototype.equals. Possible causes: New API defines the method, there's a framework conflict or you've got double inclusions in your code.");
	// attach the .equals method to Array's prototype to call it on any array
	Array.prototype.equals = function (array) {
		// if the other array is a falsy value, return
		if (!array)
			return false;
		// if the argument is the same array, we can be sure the contents are same as well
		if(array === this)
			return true;
		// compare lengths - can save a lot of time 
		if (this.length != array.length)
			return false;
	
		for (var i = 0, l=this.length; i < l; i++) {
			// Check if we have nested arrays
			if (this[i] instanceof Array && array[i] instanceof Array) {
				// recurse into the nested arrays
				if (!this[i].equals(array[i]))
					return false;       
			}           
			else if (this[i] != array[i]) { 
				// Warning - two different object instances will never be equal: {x:20} != {x:20}
				return false;   
			}           
		}       
		return true;
	}
	// Hide method from for-in loops
	Object.defineProperty(Array.prototype, "equals", {enumerable: false});
}

onStartup();