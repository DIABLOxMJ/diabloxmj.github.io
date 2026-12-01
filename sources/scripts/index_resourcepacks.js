if (typeof PlaySound !== 'function') {
	function PlaySound(basePath = '', filename) {
		const audio = new Audio(`${basePath}sources/sound/${filename}`);
		audio.volume = 0.25;
		audio.play().catch(() => {});
	}
}

function initPackViewer(containerMenuId, containerMainId, containerDownloadId, basePath = '') {
	const containerMenu = document.getElementById(containerMenuId);
	const containerMain = document.getElementById(containerMainId);
	const containerDownload = document.getElementById(containerDownloadId);

	if (!containerMenu || !containerMain) return;

	const sourceFile = (basePath + 'sources/data/index_resourcepacks.json');

	// Étape 1 : Charger l'index central contenant les versions et les chemins de fichiers associés
	fetch(sourceFile)
		.then(response => {
			if (!response.ok) throw new Error("Impossible de charger index_resourcepacks.json");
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
				btnSelector.textContent = item.title; // il récupère l'information contenu dans "title" du fichier fetch listpacks

				if (index == 0) btnSelector.classList.add('active');

				btnSelector.addEventListener('click', () => {
					PlaySound(basePath, 'click.mp3'); // joue un son
					
					Array.from(listContainer.children).forEach(child => child.classList.remove('active'));
					btnSelector.classList.add('active');

					// Étape 2 : Charger dynamiquement le fichier JSON spécifique à cette version au clic
					loadPacks(basePath, sourceFile, containerMain, index);
					loadDownloads(basePath, sourceFile, containerDownload, index);
					loadImgs(basePath, sourceFile, containerDownload, index);
				});

				listContainer.appendChild(btnSelector);
			});

			// Charger dynamiquement la première version par défaut au chargement initial
			loadPacks(basePath, sourceFile, containerMain, 0);
			loadDownloads(basePath, sourceFile, containerDownload, 0);
			loadImgs(basePath, sourceFile, containerDownload, 0);
		})
		.catch(error => {
			console.error("(initPackViewer) Erreur lors de l'initialisation des versions :", error);
		});
}

// Nouvelle fonction intermédiaire asynchrone pour récupérer les données du fichier externe avant de l'afficher
function loadPacks(basePath, baseFile, containerMain, index) {
	// Nettoyer le conteneur principal et afficher un message de chargement temporaire
	containerMain.innerHTML = '<p>Chargement de la liste...</p>';
	fetch(baseFile)
		.then(response => {
			if (!response.ok) throw new Error("Impossible de charger index_resourcepacks.json");
			return response.json();
		})
		.then(data => {
			containerMain.innerHTML = '';
			const item = data[index];
			
			const card = document.createElement('div');
			card.className = 'frame-card-pack';

			const infosDiv = document.createElement('div');
			infosDiv.className = 'frame-card-pack-info';
			
			const title = document.createElement('h2');
			
			// Si un lien ou un site officiel est présent dans le JSON pour ce mod
			if (item.link) {
				const titleLink = document.createElement('a');
				titleLink.href = item.link;
				titleLink.target = '_blank';
				titleLink.textContent = item.title;
				title.appendChild(titleLink);
			} else {
				title.textContent = item.title;
			}

			const separator = document.createElement('hr');

			const img = document.createElement('img');
			img.src = basePath + item.ico;
			img.alt = item.title;
			img.className = 'frame-card-pack-img';

			const description = document.createElement('p');
			description.className = 'frame-card-pack-description';
			if (item.sourceCreator) {
				description.innerHTML = item.description.replace('<var01>', '<a href="' + item.sourceLink + '" target="_blank" rel="noopener noreferrer">' + item.sourceCreator + '</a>');
			} else {
				description.textContent = item.description;
			}

			card.appendChild(title);
			card.appendChild(separator);
			infosDiv.appendChild(img);
			infosDiv.appendChild(description);
			card.appendChild(infosDiv);
			containerMain.appendChild(card);
		})
		.catch(error => {
			containerMain.innerHTML = '<p>⚠ Impossible de charger les données pour cette version.</p>';
		});
}

function loadDownloads(basePath, baseFile, containerMain, index) {
	// Nettoyer le conteneur principal et afficher un message de chargement temporaire
	containerMain.innerHTML = ''
	fetch(baseFile)
		.then(response => {
			if (!response.ok) throw new Error("Impossible de charger index_resourcepacks.json");
			return response.json();
		})
		.then(data => {
			
			const item = data[index];
			const indexFilter = index;
			
			const listContainer = document.createElement('div'); // génère une nouvelle zone de balisage "div"
			containerMain.appendChild(listContainer); // fait apparaitre le div frame
			
			data.forEach((item, index) => {
				const targets = Object.keys(item.list);

				targets.forEach((targetKey) => {
					if (index == indexFilter) {
						const dataItem = item.list[targetKey];
						
						const title = document.createElement('p');
						title.textContent = dataItem.version

						// Download Button
						const btnDownload = document.createElement('button'); // génère un objet de type bouton dans la div
						btnDownload.className = 'button'; // utilise un .button présent dans le css
						btnDownload.id = 'buttonDownload'; // on ajoute une id au bouton pour ajouter du css dédié
						btnDownload.textContent = '\u{1F4E5}';
						btnDownload.title = 'Télécharger';

						btnDownload.addEventListener('click', () => { // création d'un événement clickable
							PlaySound(basePath, 'click.mp3'); // joue un son
						
							Array.from(listContainer.children).forEach(child => child.classList.remove('item-selection'));
							btnDownload.classList.add('item-selection');
							
							const sourceDownload = document.createElement('a'); // génère un objet de type a dans le bouton pour créer un téléchargement
							sourceDownload.href = basePath + dataItem.download; // on créer le point de redirection vers le fichier à télécharger
							document.body.appendChild(sourceDownload); // on créer l'interaction
							sourceDownload.click(); // on rend l'interaction' clickable
							document.body.removeChild(sourceDownload); // on supprime l'interaction une fois valider
						});

						// Changelogs Button
						const btnChangelogs = document.createElement('button'); // génère un objet de type bouton dans la div
						btnChangelogs.className = 'button'; // utilise un .button présent dans le css
						btnChangelogs.id = 'buttonChangelogs'; // on ajoute une id au bouton pour ajouter du css dédié
						btnChangelogs.textContent = '\u{1F4C3}';
						btnChangelogs.title = 'Changelogs';

						btnChangelogs.addEventListener('click', () => { // création d'un événement clickable
							PlaySound(basePath, 'click.mp3'); // joue un son
						
							Array.from(listContainer.children).forEach(child => child.classList.remove('item-selection'));
							btnChangelogs.classList.add('item-selection');

							const frameBox = document.getElementById('frameBox');
							const frameBoxBG = document.getElementById('frameBox-bg');
							const frameBoxTitle = document.getElementById('frameBox-title');
							const frameBoxData = document.getElementById('frameBox-data');

							const sourceLogs = `${basePath}sources/data/Changelogs/${item.name}/${dataItem.version}.txt`;
							fetch(sourceLogs)
								.then(response => {
									if (!response.ok) throw new Error("Fichier introuvable : " + `${basePath}sources/data/Changelogs/${item.name}/${dataItem.version}.txt`);
									return response.text();
								})
								.then(text => {
									frameBox.classList.remove('hidden');
									frameBoxBG.classList.remove('hidden');
									frameBoxTitle.textContent = `Changelog - ${item.title} ${dataItem.version}`;
									frameBoxData.textContent = text;

									const FrameBoxClose = () => {
										PlaySound(basePath, 'click.mp3'); // joue un son
										frameBox.classList.add('hidden');
										frameBoxBG.classList.add('hidden');
										frameBox.querySelector('#frameBox-close').removeEventListener('click', FrameBoxClose);
									};
									frameBox.querySelector('#frameBox-close').addEventListener('click', FrameBoxClose);
								});
							});

						const listData = document.createElement('div'); // génère une nouvelle zone de balisage "div"
						listData.className = 'frame-download'; // utilise un .frame présent dans le css
						listData.appendChild(btnDownload);
						listData.appendChild(btnChangelogs);
						listData.appendChild(title);
						listContainer.appendChild(listData); // fait apparaitre le div frame
					};
				});
			});
		})
		.catch(error => {
			console.error("(loadDownloads) Erreur lors de l'initialisation des versions :", error);
		});
}

// Système de visionneuse d'image
let imgList = [];
let currentImgIndex = 0;

const btnPrev = document.getElementById('btnPrev');
const btnNext = document.getElementById('btnNext');
const viewerImage = document.getElementById('viewerImage');

btnPrev.addEventListener('click', imgPrev);
btnNext.addEventListener('click', imgNext);

viewerImage.addEventListener('click', () => {
	viewerImage.classList.toggle('zoomed');
});

function loadImgs(basePath, baseFile, containerMain, index) {
	containerMain.innerHTML = ''
	fetch(baseFile)
	.then(response => {
		if (!response.ok) throw new Error("Impossible de charger index_resourcepacks.json");
		return response.json();
	})
	.then(data => {
		const item = data[index];
		if (!item) throw new Error("Aucun élément trouvé à cet index");
		const indexFilter = index;
		
		viewerImage.src = "";
		imgList = [];
		currentImgIndex = 0;
		
		data.forEach((item, index) => {
			if (index == indexFilter) {
				for (let i = 1; i <= 9; i++) {
					if (item.screen[i]) {
						imgList.push(basePath + item.screen[i]);
					}
				}
			};
			if (imgList.length > 0) {
				viewerImage.src = imgList[0];
			}
		});
		
		createDots(imgList);
		updateViewer();
	})
	.catch(error => {
		console.error("(loadImgs) Erreur lors de l'initialisation des informations :", error);
	});
}

function createDots(list) {
	const container = document.getElementById('dotsContainer');
	container.innerHTML = '';
	
	list.forEach((_, index) => {
		const dot = document.createElement('div');
		dot.classList.add('dot');
		if (index === 0) dot.classList.add('active');
		dot.addEventListener('click', () => goToImage(index));
		container.appendChild(dot);
	});
}

function updateViewer() {
	if (imgList.length === 0) return;
	viewerImage.classList.remove('zoomed');
	console.log("debug : " + imgList[currentImgIndex]);
	viewerImage.src = imgList[currentImgIndex];
	const dots = document.querySelectorAll('.dot');
	dots.forEach((dot, index) => {
		if (index === currentImgIndex) {
			dot.classList.add('active');
		} else {
			dot.classList.remove('active');
		}
	});
}

function goToImage(index) {
	currentImgIndex = index;
	updateViewer();
}

function imgPrev() {
	if (imgList.length === 0) return;
	currentImgIndex = (currentImgIndex - 1 + imgList.length) % imgList.length;
	updateViewer();
}

function imgNext() {
	if (imgList.length === 0) return;
	currentImgIndex = (currentImgIndex + 1) % imgList.length;
	updateViewer();
}