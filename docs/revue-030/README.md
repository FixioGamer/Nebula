# Revue artistique du banc orbital · Étape 030

Les images ci-dessous viennent du moteur de NEBULA. Même graine `banc-d-essai`, préréglage Élevée, cadrage par défaut à 40°, exposition fixe sans correction, adaptation de résolution coupée. Captures PNG en 640 × 420 sous Chromium avec rendu logiciel, assemblées en JPEG pour cette page. À gauche, la version de l’étape 029. À droite, la révision 030.

## Plein jour

![Comparaison des bandes nuageuses en plein jour](orbite.jpg)

Les nuages initiaux reprenaient une déformation du terrain. Le nouveau champ utilise ses propres centres de rotation tirés de la graine. Les bandes suivent la latitude, les structures fines restent indépendantes des tourbillons. La seconde passe réduit les filaments étirés de la première. Le ciel reste sombre et l’océan bleu profond. Les nuages restent une couche bidimensionnelle.

## Terminateur et croissant

![Passage du jour à la nuit et croissant avant et après](nuit.jpg)

Les normales des montagnes pouvaient renvoyer du Soleil côté nuit. Un masque progressif d’éclairage direct atténue les reflets parasites à l’horizon géométrique. Les forts reflets et l’épaisseur du halo restent à juger sur écran natif. Cette correction est une approximation graphique.

## Bord et côtes

![Recadrage du bord atmosphérique et de la côte](details.jpg)

Les deux cadrages changent ici. L’ancien bord remplissait l’écran sans montrer le ciel. La nouvelle vue recule la caméra. Le repère côtier passe de +10° à −34° pour montrer la transition entre mer et terre. Le mélange de couleur et de rugosité au rivage adoucit la transition, mais les texels restent visibles.

## Priorités de rendu

1. En approche, remplacer la carte globale seule par du détail local progressif, en gardant la ligne de côte stable entre les distances.
2. Donner une épaisseur aux nuages, puis comparer leurs ombres à lumière rasante et à midi.
3. Refaire la comparaison sur la machine cible, en contrôlant la résolution, le coût GPU et le niveau des hautes lumières.

Les huit critères de [référence](../REFERENCES_VISUELLES.md) sont examinés ici sur les rendus du moteur. La comparaison photographique externe et la validation WebGPU sur RTX 4060 restent à effectuer.
