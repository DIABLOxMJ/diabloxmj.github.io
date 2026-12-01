if (typeof PlaySound !== 'function') {
	function PlaySound(basePath = '', filename) {
		const audio = new Audio(`${basePath}sources/sound/${filename}`);
		audio.volume = 0.25;
		audio.play().catch(() => {});
	}
}

function initModVersionList(containerMenuId, containerMainId, basePath = '') {
	const containerMenu = document.getElementById(containerMenuId);
	const containerMain = document.getElementById(containerMainId);

	if (!containerMenu || !containerMain) return;

	const sourceFile = (basePath + 'sources/data/index_modversion.json');

	// Étape 1 : Charger l'index central contenant les versions et les chemins de fichiers associés
	fetch(sourceFile)
		.then(response => {
			if (!response.ok) throw new Error("Impossible de charger index_modversion.json");
			return response.json();
		})
		.then(data => {
			if (data.length === 0) return;

			containerMenu.innerHTML = '';
			
			const listContainer = document.createElement('div'); // génère une nouvelle zone de balisage "div"
			listContainer.className = 'frame-card'; // utilise un .frame présent dans le css
			containerMenu.appendChild(listContainer); // fait apparaitre le div frame
			data.forEach((item, index) => {
				const btnSelector = document.createElement('button'); // génère un objet de type bouton dans la div
				btnSelector.className = 'button'; // utilise un .button présent dans le css
				btnSelector.textContent = item.id; // il récupère l'information contenu dans "id" du fichier fetch modversion

				if (index == 0) btnSelector.classList.add('active');
				if (index == 0) defaultFile = item.file;
				
				btnSelector.addEventListener('click', () => {
					PlaySound(basePath, 'click.mp3'); // joue un son
					
					Array.from(listContainer.children).forEach(child => child.classList.remove('active'));
					btnSelector.classList.add('active');
					extractFile = item.file; // il récupère la redirection de la liste des mods
					
					// Étape 2 : Charger dynamiquement le fichier JSON spécifique à cette version au clic
					loadModsLists(basePath, extractFile, containerMain);
					//loadDownloads(basePath, extractFile, containerDownload);
				});

				listContainer.appendChild(btnSelector);
			});

			// Charger dynamiquement la première version par défaut au chargement initial
			console.log("(initModVersionList) defaultFile : " + defaultFile);
			loadModsLists(basePath, defaultFile, containerMain);
			//loadDownloads(basePath, extractFile, containerDownload);
		})
		.catch(error => {
			console.error("(initModVersionList) Erreur lors de l'initialisation des versions :", error);
		});
}

// On charge le contenu avant de l'afficher dans viewMods
function loadModsLists(basePath, baseFile, containerMain) {
	console.log("(loadModsLists) baseFile : " + baseFile);
	// Nettoyer le conteneur principal et afficher un message de chargement temporaire
	containerMain.innerHTML = '<p>Chargement de la liste...</p>';
	
	const sourceFile = (basePath + baseFile);

	fetch(sourceFile)
		.then(response => {
			if (!response.ok) throw new Error("Impossible de charger : " + sourceFile);
			return response.json();
		})
		.then(modData => {
			// Le fichier de version peut contenir soit un objet associatif {}, soit un tableau [{}] selon ta structure
            // On extrait les éléments pour construire notre liste finale
            let modObject = {};
            if (Array.isArray(modData)) {
                modData.forEach(element => {
                    modObject = { ...modObject, ...element };
                });
            } else {
                modObject = modData;
            }
			viewMods(basePath, modObject, containerMain);
		})
		.catch(error => {
            console.error("Erreur lors du chargement de la liste de mods :", error);
			containerMain.innerHTML = '<p>⚠ Impossible de charger les données pour cette version.</p>';
		});
}

// On traite les informations pour générer l'affichage sur la page
function viewMods(basePath, dataBase, containerMain) {
	containerMain.innerHTML = '';
	
    const dataLists = Object.values(dataBase);

	if (dataLists.length === 0) {
        mainContainer.innerHTML = '<p>⚠ Aucun mod enregistré pour cette version.</p>';
        return;
    }

	dataLists.forEach(item => {
		const modCard = document.createElement('div'); // génère une nouvelle zone de balisage "div"
		modCard.className = 'frame-modCard'; // utilise un .frame présent dans le css

		const modInfo = document.createElement('div'); // génère une nouvelle zone de balisage "div"
		modInfo.className = 'frame-modInfo'; // utilise un .frame présent dans le css

        const img = document.createElement('img');
		img.className = 'frame-icon'; // utilise un .frame présent dans le css
        img.src = item.img;
        img.alt = item.title;

		const modData = document.createElement('div'); // génère une nouvelle zone de balisage "div"
		modData.className = 'frame-modData'; // utilise un .frame présent dans le css

		const title = document.createElement('div'); // génère une nouvelle zone de balisage "div"
		title.className = 'frame-modTitle'; // utilise un .frame présent dans le css
		title.textContent = item.title;

		const description = document.createElement('p'); // génère une nouvelle zone de balisage "p"
		description.className = 'frame-modDesc'; // utilise un .frame présent dans le css
		description.textContent = item.description;

		const required = document.createElement('p'); // génère une nouvelle zone de balisage "p"
		required.className = 'frame-modReq'; // utilise un .frame présent dans le css
		
		const requiredLists = Object.values(item.required || {});
        if (requiredLists.length > 0) {
            required.textContent = "Dépendance : ";
            requiredLists.forEach((req, idx) => {
                const requiredListsLink = document.createElement('a');
                requiredListsLink.className = '';
                requiredListsLink.href = req.link;
                requiredListsLink.target = "_blank";
                requiredListsLink.textContent = req.Title;

                required.appendChild(requiredListsLink);

                if (idx < requiredLists.length - 1) {
                    const separator = document.createTextNode(idx === requiredLists.length - 2 ? ' et ' : ', ');
                    required.appendChild(separator);
                }
            });
        } else {
            required.textContent = "Dépendance : Aucune";
        }
	
		const modAction = document.createElement('div'); // génère une nouvelle zone de balisage "div"
		modAction.className = 'frame-modAction'; // utilise un .frame présent dans le css
	
		const btnSource = document.createElement('a'); // génère une nouvelle zone de balisage "a"
		btnSource.className = 'button'; // utilise un .frame présent dans le css
		btnSource.classList.add('link');
        btnSource.href = item.link;
        btnSource.target = "_blank";
        btnSource.textContent = 'Page Officiel';
        btnSource.addEventListener('click', () => {
            PlaySound('click.mp3', basePath);
        });

		const btnDownload = document.createElement('a'); // génère une nouvelle zone de balisage "a"
		btnDownload.className = 'button'; // utilise un .frame présent dans le css
		btnDownload.classList.add('active');
        btnDownload.href = item.download;
        btnDownload.target = "_blank";
        btnDownload.textContent = 'Télécharger';
        btnDownload.addEventListener('click', () => {
            PlaySound('click.mp3', basePath);
        });

		const version = document.createElement('p'); // génère une nouvelle zone de balisage "p"
		version.className = 'frame-version'; // utilise un .frame présent dans le css
		version.textContent = item.mod_version;

        modInfo.appendChild(title);
        modInfo.appendChild(description);
        modInfo.appendChild(required);
		modAction.appendChild(btnSource);
		modAction.appendChild(btnDownload);
		modAction.appendChild(version);
        
        modCard.appendChild(img);
        modCard.appendChild(modInfo);
        modCard.appendChild(modAction);

		containerMain.appendChild(modCard);
    });
}