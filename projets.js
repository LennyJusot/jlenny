/* ==========================================================
   TES PROJETS : ajoute ou modifie ici, toutes les pages suivent.
   La première image de chaque film est celle de l'accueil.
   ========================================================== */
const FILMS = [
  { id:"run-my-love", titre:"Run my love", role:"Montage", info:["Court métrage étudiant.","Monteur."],
    youtube:"tLw6YCK5Ri0", images:[["rml-1.jpg",900,473],["rml-2.jpg",900,473],["rml-3.jpg",900,473],["rml-affiche.jpg",300,427]] },
  { id:"a-mon-pere", titre:"À mon père", role:"Montage, image", info:["Court métrage, spécialité CAV, terminale.","Monteur, chef opérateur. Affiche créée avec Photoshop."],
    youtube:"BZjyb2i1vrg", images:[["pere-1.jpg",768,415],["pere-2.jpg",777,420],["pere-3.jpg",768,415],["pere-affiche.jpg",885,1311]] },
  { id:"the-gang", titre:"The Gang", role:"Montage, image", info:["Court métrage, option CAV, terminale.","Monteur, chef opérateur."],
    youtube:"xVVZdeZ58J4", images:[["gang-2.jpg",885,498],["gang-1.jpg",885,498]] },
  { id:"flashback", titre:"Flashback", role:"Montage, image", info:["Court métrage, spécialité CAV, première.","Monteur, chef opérateur."],
    youtube:"v9fWKKbNyr4", images:[["flashback-1.jpg",900,376],["flashback-2.jpg",900,380]] },
];
const ART = [
  { titre:"Explosion", info:"Simulation, éclairage. Blender.", image:["explosion.jpg",1920,1080], alt:"Mur de briques qui explose dans une lumière rouge" },
  { titre:"Ville", info:"Environnement, tilt-shift. Blender.", image:["ville.jpg",1080,1920], alt:"Rue de ville miniature en plongée, avec flou de profondeur" },
  { titre:"Dice", info:"Matières translucides. Blender.", image:["dice-scene.jpg",1600,900], alt:"Dés translucides dans des faisceaux de lumière" },
  { titre:"Forme abstraite", info:"Modélisation, verre. Blender.", image:["aurum.jpg",808,632], alt:"Rubans dorés entrelacés sur fond noir" },
  { titre:"Skate", info:"Animation. Blender.", image:["skate-poster.jpg",1280,718], video:"skate.mp4", alt:"Animation 3D d’un skateur sur une rampe" },
];
