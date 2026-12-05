function initSocialButton(container01Id, container02Id, container03Id, basePath = '') {
	const container01 = document.getElementById(container01Id);
	const container02 = document.getElementById(container02Id);
	const container03 = document.getElementById(container03Id);

	const sourceFile = (basePath + 'sources/data/index_socials.json');

	// Étape 1 : Charger l'index central contenant les versions et les chemins de fichiers associés
	fetch(sourceFile)
		.then(response => {
			if (!response.ok) throw new Error("Impossible de charger index_socials.json");
			return response.json();
		})
		.then(data => {
			if (data.length === 0) return;

			container01.innerHTML = '';
			container02.innerHTML = '';
			container03.innerHTML = '';
			
			data.forEach((item, index) => {
				const btnSocial = document.createElement('a');
				btnSocial.className = 'frame-card';
				btnSocial.href = item.link;
				btnSocial.target = "_blank";
				btnSocial.rel = "noopener noreferrer";

				const img = document.createElement('img');
				img.src = item.ico;
				img.alt = item.title;

				const btnText = document.createElement('div');
				btnText.className = 'frame-card-text';

				const title = document.createElement('h3');
				title.textContent = item.title;

				const description = document.createElement('p');
				description.innerHTML = item.description;

				
				btnSocial.appendChild(img);
				btnText.appendChild(title);
				btnText.appendChild(description);
				btnSocial.appendChild(btnText);

				btnSocial.addEventListener('click', () => {

					loadPacks(basePath, sourceFile, containerMain, index);
					loadDownloads(basePath, sourceFile, containerDownload, index);
					loadImgs(basePath, sourceFile, containerDownload, index);
				});
				if (item.type == "communication") {
					container01.appendChild(btnSocial);
				} else if (item.type == "media") {
					container02.appendChild(btnSocial);
				} else {
					container03.appendChild(btnSocial);
				}
			});
		})
		.catch(error => {
			console.error("(initPackViewer) Erreur lors de l'initialisation des versions :", error);
		});
}