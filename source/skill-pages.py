"""Crawlable, language-specific practice pages; called by build.py."""
SLUGS = ['reading-workshop','number-workshop','word-building','reading-comprehension','ten-frames','place-value','number-lines']
COPY = {
'en': {
 'titles':['Reading workshop','Number workshop','Word building: read, build and spell','Reading comprehension: find the evidence','Ten-frames: see how many','Place value: tens and ones','Number lines: jump through ten'],
 'ui':['Try the activity','How to practise together','Worked example','Printable practice','Print or save as PDF','Answers for the adult','Related activities','Teaching references','Name','Date'],
 'intro':'Choose one small task, model it together, then let your child try. Use familiar letter–sound patterns and numbers. Stop for a break when needed.',
 'scope':'These are starter activities alongside teaching, not a diagnosis, treatment or complete intervention. References support the teaching approaches; DysKids itself has not been evaluated in a clinical trial. The reading research cited is in English; local spelling patterns need language-specific teaching.',
 'readsteps':['Choose a word with letter–sound links your child already knows. An adult models the sounds without adding an extra vowel.','Blend the sounds, build the word with tiles, then hide the model and spell it.','Read a short passage together. Ask what happened and point to the sentence that supports the answer.'],
 'numsteps':['Model the amount with counters or a drawing. Ask what each mark represents.','Connect the picture to a number and an equation. Explain one step aloud.','Try a similar example independently, then compare methods without a timer.'],
 'word':'map', 'parts':'m · a · p', 'wordtask':'Read the word. Copy it once. Cover it and write it from memory. Check each letter; ask an adult to model a sound you do not know.',
 'story':'Mia puts a red cup on the table. She fills the cup with water. A cat drinks from the cup.',
 'questions':['Where does Mia put the cup? Underline the words that tell you.','What does the cat drink?','Tell the story in one sentence.'],
 'storyanswers':'On the table; water; accept a summary about Mia filling a cup and a cat drinking from it.',
 'frame':'Show 8 counters in a ten-frame. Two spaces are empty: 8 + 2 = 10. Fill the top row first so five is easy to recognise.',
 'frametasks':['Draw 6 counters in the first frame. How many spaces are empty?','Draw 9 counters in the second frame. Complete 9 + ___ = 10.','Use two frames to show 13. Complete 13 = 10 + ___.'],
 'place':'24 is 2 tens and 4 ones. Exchange one ten for 10 ones: the same 24 is 1 ten and 14 ones. The amount stays the same.',
 'placetasks':['Draw 3 tens and 2 ones. Write the number.','Show 24 in two ways using tens and ones.','Complete 4 tens + 7 ones = ___.'],
 'line':'For 8 + 5, start at 8. Jump 2 to reach 10, then 3 to reach 13. The jumps total 5, so 8 + 5 = 13.',
 'linetasks':['Mark 8, 10 and 13 on the line. Draw the jumps for 8 + 5.','Solve 9 + 4 with two jumps through 10.','Solve 14 − 6: jump back to 10, then keep going.'],
 'mathanswers':['6 + 4 = 10; 9 + 1 = 10; 13 = 10 + 3.','32; 2 tens + 4 ones or 1 ten + 14 ones; 47.','8 → 10 → 13; 9 → 10 → 13; 14 → 10 → 8.'],
},
'fr': {
 'titles':['Atelier de lecture','Atelier des nombres','Construire des mots : lire et écrire','Comprendre un texte : chercher les indices','Cadres de dix : voir les quantités','Valeur de position : dizaines et unités','Droite numérique : passer par dix'],
 'ui':['Essayer l’activité','Comment pratiquer ensemble','Exemple expliqué','Fiche à imprimer','Imprimer ou enregistrer en PDF','Réponses pour l’adulte','Activités associées','Références pédagogiques','Prénom','Date'],
 'intro':'Choisissez une petite tâche. Montrez un exemple, puis laissez votre enfant essayer avec des sons et des nombres déjà connus. Faites une pause si nécessaire.',
 'scope':'Ces activités complètent un enseignement ; elles ne constituent ni un diagnostic, ni un traitement, ni une intervention complète. Les références concernent les méthodes, pas une validation clinique de DysKids. Les recherches en lecture citées portent sur l’anglais ; les correspondances du français nécessitent un enseignement adapté.',
 'readsteps':['Choisissez un mot dont les correspondances entre lettres et sons sont connues. L’adulte modèle les sons sans ajouter de voyelle.','Fusionnez les sons et construisez le mot avec des lettres. Cachez le modèle, puis écrivez le mot.','Lisez un court texte ensemble. Racontez ce qui arrive et montrez la phrase qui justifie la réponse.'],
 'numsteps':['Représentez la quantité avec des jetons ou un dessin. Expliquez ce que représente chaque élément.','Reliez le dessin au nombre et au calcul. Expliquez une étape à voix haute.','Essayez un autre exemple, puis comparez les méthodes sans chronomètre.'],
 'word':'sac','parts':'s · a · c','wordtask':'Lisez le mot, copiez-le, puis cachez-le et écrivez-le de mémoire. Vérifiez chaque lettre. Demandez à un adulte de montrer un son inconnu.',
 'story':'Mia pose une tasse rouge sur la table. Elle remplit la tasse avec de l’eau. Un chat boit dans la tasse.',
 'questions':['Où Mia pose-t-elle la tasse ? Soulignez les mots qui le disent.','Que boit le chat ?','Racontez cette histoire en une phrase.'],
 'storyanswers':'Sur la table ; de l’eau ; accepter un résumé où Mia remplit une tasse et un chat y boit.',
 'frame':'Placez 8 jetons dans un cadre de dix. Il reste 2 cases : 8 + 2 = 10. Remplissez d’abord la ligne du haut pour reconnaître cinq.',
 'frametasks':['Dessinez 6 jetons dans le premier cadre. Combien de cases restent vides ?','Dessinez 9 jetons dans le deuxième cadre. Complétez 9 + ___ = 10.','Représentez 13 avec deux cadres. Complétez 13 = 10 + ___.'],
 'place':'24 correspond à 2 dizaines et 4 unités. Échangez une dizaine contre 10 unités : 24 correspond aussi à 1 dizaine et 14 unités. La quantité reste la même.',
 'placetasks':['Dessinez 3 dizaines et 2 unités. Écrivez le nombre.','Représentez 24 de deux façons avec des dizaines et des unités.','Complétez 4 dizaines + 7 unités = ___.'],
 'line':'Pour 8 + 5, partez de 8. Avancez de 2 jusqu’à 10, puis de 3 jusqu’à 13. Les sauts font 5 : 8 + 5 = 13.',
 'linetasks':['Placez 8, 10 et 13 sur la droite. Tracez les sauts de 8 + 5.','Calculez 9 + 4 en passant par 10.','Calculez 14 − 6 : reculez jusqu’à 10, puis continuez.'],
 'mathanswers':['6 + 4 = 10 ; 9 + 1 = 10 ; 13 = 10 + 3.','32 ; 2 dizaines + 4 unités ou 1 dizaine + 14 unités ; 47.','8 → 10 → 13 ; 9 → 10 → 13 ; 14 → 10 → 8.'],
},
'nl': {
 'titles':['Leeswerkplaats','Getallenwerkplaats','Woorden bouwen: lezen en spellen','Begrijpend lezen: zoek het bewijs','Tienframes: hoeveel zie je?','Plaatswaarde: tientallen en eenheden','Getallenlijnen: springen via tien'],
 'ui':['Probeer de activiteit','Samen oefenen','Uitgewerkt voorbeeld','Oefenblad om te printen','Printen of opslaan als PDF','Antwoorden voor de volwassene','Andere activiteiten','Onderwijsbronnen','Naam','Datum'],
 'intro':'Kies één kleine taak. Doe het eerst samen voor en laat je kind daarna proberen. Gebruik bekende klank-tekenkoppelingen en getallen. Neem zo nodig een pauze.',
 'scope':'Dit zijn startactiviteiten naast onderwijs, geen diagnose, behandeling of volledig interventieprogramma. De bronnen ondersteunen de aanpak; DysKids zelf is niet klinisch onderzocht. Het aangehaalde leesonderzoek gaat over Engels; Nederlandse spellingpatronen vragen passend onderwijs.',
 'readsteps':['Kies een woord met bekende klank-tekenkoppelingen. De volwassene doet de klanken voor zonder een extra klinker.','Voeg de klanken samen en bouw het woord met letters. Verberg het voorbeeld en schrijf het woord.','Lees samen een korte tekst. Vertel wat er gebeurt en wijs de zin aan die je antwoord ondersteunt.'],
 'numsteps':['Toon de hoeveelheid met fiches of een tekening. Leg uit wat elk onderdeel betekent.','Koppel het beeld aan een getal en een som. Leg één stap hardop uit.','Probeer een vergelijkbare opgave en bespreek de aanpak zonder tijdsdruk.'],
 'word':'kat','parts':'k · a · t','wordtask':'Lees het woord en schrijf het over. Dek het af en schrijf het uit je hoofd. Controleer elke letter. Vraag een volwassene een onbekende klank voor te doen.',
 'story':'Mia zet een rode beker op de tafel. Ze vult de beker met water. Een kat drinkt uit de beker.',
 'questions':['Waar zet Mia de beker? Onderstreep de woorden die dit vertellen.','Wat drinkt de kat?','Vertel het verhaal in één zin.'],
 'storyanswers':'Op de tafel; water; accepteer een samenvatting over Mia die een beker vult en een kat die eruit drinkt.',
 'frame':'Leg 8 fiches in een tienframe. Er zijn 2 lege vakjes: 8 + 2 = 10. Vul eerst de bovenste rij zodat vijf herkenbaar is.',
 'frametasks':['Teken 6 fiches in het eerste frame. Hoeveel vakjes blijven leeg?','Teken 9 fiches in het tweede frame. Vul aan: 9 + ___ = 10.','Toon 13 met twee frames. Vul aan: 13 = 10 + ___.'],
 'place':'24 bestaat uit 2 tientallen en 4 eenheden. Wissel een tiental voor 10 eenheden: hetzelfde getal is 1 tiental en 14 eenheden. De hoeveelheid blijft gelijk.',
 'placetasks':['Teken 3 tientallen en 2 eenheden. Schrijf het getal.','Toon 24 op twee manieren met tientallen en eenheden.','Vul aan: 4 tientallen + 7 eenheden = ___.'],
 'line':'Begin voor 8 + 5 bij 8. Spring 2 naar 10 en dan 3 naar 13. Samen zijn de sprongen 5: 8 + 5 = 13.',
 'linetasks':['Markeer 8, 10 en 13 op de lijn. Teken de sprongen van 8 + 5.','Los 9 + 4 op met twee sprongen via 10.','Los 14 − 6 op: spring terug naar 10 en ga verder.'],
 'mathanswers':['6 + 4 = 10; 9 + 1 = 10; 13 = 10 + 3.','32; 2 tientallen + 4 eenheden of 1 tiental + 14 eenheden; 47.','8 → 10 → 13; 9 → 10 → 13; 14 → 10 → 8.'],
},
'de': {
 'titles':['Lesewerkstatt','Zahlenwerkstatt','Wörter bauen: lesen und schreiben','Leseverständnis: Belege finden','Zehnerfelder: Mengen erkennen','Stellenwert: Zehner und Einer','Zahlenstrahl: über die Zehn springen'],
 'ui':['Aktivität ausprobieren','Gemeinsam üben','Erklärtes Beispiel','Übungsblatt zum Drucken','Drucken oder als PDF speichern','Lösungen für Erwachsene','Weitere Aktivitäten','Pädagogische Quellen','Name','Datum'],
 'intro':'Wählt eine kleine Aufgabe. Macht sie zuerst gemeinsam vor, dann versucht es das Kind. Nutzt bekannte Laut-Buchstaben-Verbindungen und Zahlen. Macht bei Bedarf eine Pause.',
 'scope':'Diese Einstiegsaufgaben ergänzen Unterricht. Sie sind keine Diagnose, Behandlung oder vollständige Förderung. Die Quellen stützen die Methoden; DysKids selbst wurde nicht klinisch geprüft. Die Leseforschung bezieht sich auf Englisch; deutsche Schreibmuster brauchen passenden Unterricht.',
 'readsteps':['Wählt ein Wort mit bekannten Laut-Buchstaben-Verbindungen. Ein Erwachsener macht die Laute ohne zusätzlichen Vokal vor.','Verbindet die Laute und legt das Wort mit Buchstaben. Verdeckt die Vorlage und schreibt das Wort.','Lest einen kurzen Text. Erzählt, was passiert, und zeigt den Satz, der eure Antwort belegt.'],
 'numsteps':['Stellt die Menge mit Plättchen oder einer Zeichnung dar. Erklärt, was jedes Zeichen bedeutet.','Verbindet das Bild mit der Zahl und der Rechnung. Erklärt einen Schritt laut.','Versucht eine ähnliche Aufgabe und vergleicht eure Wege ohne Zeitdruck.'],
 'word':'Oma','parts':'O · m · a','wordtask':'Lies das Wort und schreibe es ab. Verdecke es und schreibe es aus dem Gedächtnis. Prüfe jeden Buchstaben. Lass dir unbekannte Laute vormachen.',
 'story':'Mia stellt einen roten Becher auf den Tisch. Sie füllt den Becher mit Wasser. Eine Katze trinkt aus dem Becher.',
 'questions':['Wohin stellt Mia den Becher? Unterstreiche die passenden Wörter.','Was trinkt die Katze?','Erzähle die Geschichte in einem Satz.'],
 'storyanswers':'Auf den Tisch; Wasser; eine Zusammenfassung über Mia, die einen Becher füllt, und eine Katze, die daraus trinkt.',
 'frame':'Lege 8 Plättchen in ein Zehnerfeld. Zwei Felder sind leer: 8 + 2 = 10. Fülle zuerst die obere Reihe, damit fünf gut erkennbar ist.',
 'frametasks':['Zeichne 6 Plättchen ins erste Feld. Wie viele Plätze bleiben frei?','Zeichne 9 Plättchen ins zweite Feld. Ergänze 9 + ___ = 10.','Zeige 13 mit zwei Feldern. Ergänze 13 = 10 + ___.'],
 'place':'24 sind 2 Zehner und 4 Einer. Tausche einen Zehner gegen 10 Einer: 24 sind auch 1 Zehner und 14 Einer. Die Menge bleibt gleich.',
 'placetasks':['Zeichne 3 Zehner und 2 Einer. Schreibe die Zahl.','Zeige 24 auf zwei Arten mit Zehnern und Einern.','Ergänze 4 Zehner + 7 Einer = ___.'],
 'line':'Starte für 8 + 5 bei 8. Springe 2 bis 10 und dann 3 bis 13. Die Sprünge ergeben 5: 8 + 5 = 13.',
 'linetasks':['Markiere 8, 10 und 13. Zeichne die Sprünge für 8 + 5.','Löse 9 + 4 mit zwei Sprüngen über 10.','Löse 14 − 6: Springe zurück bis 10 und dann weiter.'],
 'mathanswers':['6 + 4 = 10; 9 + 1 = 10; 13 = 10 + 3.','32; 2 Zehner + 4 Einer oder 1 Zehner + 14 Einer; 47.','8 → 10 → 13; 9 → 10 → 13; 14 → 10 → 8.'],
},
'es': {
 'titles':['Taller de lectura','Taller de números','Formar palabras: leer y escribir','Comprensión lectora: buscar pistas','Marcos de diez: reconocer cantidades','Valor posicional: decenas y unidades','Recta numérica: saltar pasando por diez'],
 'ui':['Probar la actividad','Cómo practicar juntos','Ejemplo explicado','Ficha para imprimir','Imprimir o guardar como PDF','Respuestas para el adulto','Actividades relacionadas','Referencias educativas','Nombre','Fecha'],
 'intro':'Elegid una tarea pequeña. Mostrad primero un ejemplo y dejad que el niño lo intente. Usad relaciones entre letras y sonidos y números conocidos. Descansad cuando sea necesario.',
 'scope':'Estas actividades iniciales complementan la enseñanza. No son un diagnóstico, tratamiento ni intervención completa. Las referencias respaldan los métodos; DysKids no ha sido evaluado en un ensayo clínico. La investigación lectora citada se refiere al inglés; la ortografía española requiere enseñanza específica.',
 'readsteps':['Elegid una palabra con relaciones entre letras y sonidos conocidas. Un adulto modela los sonidos sin añadir otra vocal.','Unid los sonidos y formad la palabra con letras. Ocultad el modelo y escribid la palabra.','Leed un texto corto juntos. Contad lo que ocurre y señalad la frase que justifica la respuesta.'],
 'numsteps':['Representad la cantidad con fichas o un dibujo. Explicad qué representa cada marca.','Relacionad el dibujo con el número y la operación. Explicad un paso en voz alta.','Probad un ejemplo parecido y comparad los métodos sin cronómetro.'],
 'word':'sol','parts':'s · o · l','wordtask':'Lee la palabra y cópiala. Tápala y escríbela de memoria. Comprueba cada letra. Pide a un adulto que modele los sonidos desconocidos.',
 'story':'Mia pone una taza roja en la mesa. Llena la taza con agua. Un gato bebe de la taza.',
 'questions':['¿Dónde pone Mia la taza? Subraya las palabras que lo indican.','¿Qué bebe el gato?','Cuenta la historia en una frase.'],
 'storyanswers':'En la mesa; agua; aceptar un resumen sobre Mia llenando una taza y un gato bebiendo de ella.',
 'frame':'Coloca 8 fichas en un marco de diez. Quedan 2 espacios: 8 + 2 = 10. Llena primero la fila superior para reconocer cinco.',
 'frametasks':['Dibuja 6 fichas en el primer marco. ¿Cuántos espacios quedan vacíos?','Dibuja 9 fichas en el segundo marco. Completa 9 + ___ = 10.','Representa 13 con dos marcos. Completa 13 = 10 + ___.'],
 'place':'24 son 2 decenas y 4 unidades. Cambia una decena por 10 unidades: 24 también es 1 decena y 14 unidades. La cantidad no cambia.',
 'placetasks':['Dibuja 3 decenas y 2 unidades. Escribe el número.','Representa 24 de dos maneras con decenas y unidades.','Completa 4 decenas + 7 unidades = ___.'],
 'line':'Para 8 + 5, empieza en 8. Salta 2 hasta 10 y luego 3 hasta 13. Los saltos suman 5: 8 + 5 = 13.',
 'linetasks':['Marca 8, 10 y 13 en la recta. Dibuja los saltos de 8 + 5.','Resuelve 9 + 4 con dos saltos pasando por 10.','Resuelve 14 − 6: retrocede hasta 10 y continúa.'],
 'mathanswers':['6 + 4 = 10; 9 + 1 = 10; 13 = 10 + 3.','32; 2 decenas + 4 unidades o 1 decena + 14 unidades; 47.','8 → 10 → 13; 9 → 10 → 13; 14 → 10 → 8.'],
}}

HUB = {
'en': ['Sam has a bag. A map is in the bag.', ['Read the two sentences with an adult. Circle the word “bag”.','What is in the bag? Write or draw your answer.','Choose one familiar word. Build it with letters, cover it and write it.'], 'A map; accept any accurately built familiar word.', 'Start with 12 counters: one full ten-frame and 2 more. Add 3 counters. There are now 10 and 5: 12 + 3 = 15.', ['Draw 12 counters, then add 3. Write the total.','Show the total as tens and ones.','Mark 12 and 15 on a number line and draw the jump.'], '15; 1 ten and 5 ones; a forward jump of 3.'],
'fr': ['Sam a un sac. Une carte est dans le sac.', ['Lisez les deux phrases avec un adulte. Entourez le mot « sac ».','Que contient le sac ? Écrivez ou dessinez la réponse.','Choisissez un mot connu. Construisez-le, cachez-le et écrivez-le.'], 'Une carte ; accepter un mot connu correctement construit.', 'Représentez 12 jetons : un cadre de dix rempli et 2 jetons. Ajoutez 3 jetons. Il y a maintenant 10 et 5 : 12 + 3 = 15.', ['Dessinez 12 jetons, puis ajoutez-en 3. Écrivez le total.','Représentez le total en dizaines et unités.','Placez 12 et 15 sur une droite et tracez le saut.'], '15 ; 1 dizaine et 5 unités ; un saut de 3 vers la droite.'],
'nl': ['Sam heeft een tas. In de tas zit een kaart.', ['Lees de twee zinnen met een volwassene. Omcirkel “tas”.','Wat zit er in de tas? Schrijf of teken je antwoord.','Kies een bekend woord. Bouw het met letters, dek het af en schrijf het.'], 'Een kaart; accepteer een correct gebouwd bekend woord.', 'Begin met 12 fiches: een vol tienframe en 2 extra. Voeg 3 fiches toe. Nu zijn het 10 en 5: 12 + 3 = 15.', ['Teken 12 fiches en voeg er 3 toe. Schrijf het totaal.','Toon het totaal met tientallen en eenheden.','Markeer 12 en 15 op een getallenlijn en teken de sprong.'], '15; 1 tiental en 5 eenheden; een sprong van 3 vooruit.'],
'de': ['Sam hat eine Tasche. Eine Karte ist in der Tasche.', ['Lies die zwei Sätze mit einem Erwachsenen. Kreise „Tasche“ ein.','Was ist in der Tasche? Schreibe oder zeichne deine Antwort.','Wähle ein bekanntes Wort. Lege es mit Buchstaben, verdecke es und schreibe es.'], 'Eine Karte; ein richtig gelegtes bekanntes Wort akzeptieren.', 'Beginne mit 12 Plättchen: ein volles Zehnerfeld und 2 weitere. Lege 3 dazu. Nun sind es 10 und 5: 12 + 3 = 15.', ['Zeichne 12 Plättchen und lege 3 dazu. Schreibe die Summe.','Zeige die Summe mit Zehnern und Einern.','Markiere 12 und 15 am Zahlenstrahl und zeichne den Sprung.'], '15; 1 Zehner und 5 Einer; ein Sprung von 3 nach rechts.'],
'es': ['Sam tiene una bolsa. Hay un mapa en la bolsa.', ['Lee las dos frases con un adulto. Rodea la palabra «bolsa».','¿Qué hay en la bolsa? Escribe o dibuja tu respuesta.','Elige una palabra conocida. Fórmala con letras, tápala y escríbela.'], 'Un mapa; aceptar una palabra conocida formada correctamente.', 'Empieza con 12 fichas: un marco de diez lleno y 2 fichas más. Añade 3. Ahora hay 10 y 5: 12 + 3 = 15.', ['Dibuja 12 fichas y añade 3. Escribe el total.','Representa el total con decenas y unidades.','Marca 12 y 15 en una recta y dibuja el salto.'], '15; 1 decena y 5 unidades; un salto de 3 hacia la derecha.'],
}

def build_skill_pages(write, languages):
    import html
    e = html.escape
    def frame(n=0):
        return '<div class="paper-frame" aria-hidden="true">'+''.join('<span>'+('●' if i<n else '')+'</span>' for i in range(10))+'</div>'
    line = '<div class="paper-line" aria-hidden="true">'+''.join(f'<span>{n}</span>' for n in range(21))+'</div>'
    for lang in languages:
        c=COPY[lang]; u=c['ui']
        for i,slug in enumerate(SLUGS):
            reading=i in (0,2,3)
            route=['readinglab','numberlab','readinglab/build','readinglab/meaning','numberlab/frames','numberlab/place','numberlab/line'][i]
            example=(c['word']+' → '+c['parts']) if i==2 else c['story'] if i in (0,3) else c['frame'] if i in (1,4) else c['place'] if i==5 else c['line']
            steps=c['readsteps'] if reading else c['numsteps']
            tasks=[c['wordtask']] if i==2 else c['questions'] if i in (0,3) else c['frametasks'] if i in (1,4) else c['placetasks'] if i==5 else c['linetasks']
            answers=c['word'] if i==2 else c['storyanswers'] if i in (0,3) else c['mathanswers'][0 if i in (1,4) else 1 if i==5 else 2]
            if i in (0,1):
                hub=HUB[lang]; offset=0 if i==0 else 3
                example,tasks,answers=hub[offset:offset+3]
            graphic = frame(10) + frame(5) if i == 1 else frame(8) if i == 4 else ''
            sheetgraphic=(frame()+frame()) if i==1 else (frame()+frame()+frame()+frame()) if i==4 else line if i==6 else ''
            reference=21 if reading and i!=3 else 14 if i==3 else 26
            refname={21:'Foundational Skills to Support Reading for Understanding (2016, revised 2019)',14:'Improving Reading Comprehension (2010)',26:'Assisting Students Struggling with Mathematics (2021)'}[reference]
            related=range(7) if i in (0,1) else ([0,2,3] if reading else [1,4,5,6])
            links=''.join(f'<li><a href="/{lang}/{SLUGS[j]}/">{e(c["titles"][j])}</a></li>' for j in related if j!=i)
            worksheet=f'<section id="practice-sheet" class="instruction-sheet"><p class="sheet-brand">DysKids · {e(u[3])}</p><h2>{e(c["titles"][i])}</h2><p>{e(u[8])}: ____________________ &nbsp; {e(u[9])}: __________</p><p>{e(c["word"] if i==2 else example if i==0 else c["story"] if i==3 else "")}</p><ol class="blank-steps">'+''.join(f'<li>{e(t)}<div class="writing-space"></div><div class="writing-space"></div></li>' for t in tasks)+f'</ol>{sheetgraphic}<p class="sheet-credit">© 2026 Said Amghar · dyskids.app/{lang}/{slug}/</p></section>'
            body=f'<article class="skill-page"><p><a href="/{lang}/">DysKids</a></p><h1>{e(c["titles"][i])}</h1><p>{e(c["intro"])}</p><div class="actions"><a class="primary start-link" href="/{lang}/#{route}">{e(u[0])}</a><a href="#practice-sheet">{e(u[3])}</a></div><h2>{e(u[1])}</h2><ol>'+''.join(f'<li>{e(t)}</li>' for t in steps)+f'</ol><section class="skill-example"><h2>{e(u[2])}</h2><p>{e(example)}</p>{graphic}</section><h2>{e(u[3])}</h2><button type="button" class="print-help" data-print-sheet>{e(u[4])}</button>{worksheet}<details class="print-help"><summary>{e(u[5])}</summary><p>{e(answers)}</p></details><h2>{e(u[6])}</h2><ul>{links}</ul><h2>{e(u[7])}</h2><p><a href="https://ies.ed.gov/ncee/wwc/PracticeGuide/{reference}">IES / What Works Clearinghouse: {e(refname)}</a></p><p class="muted">{e(c["scope"])}</p></article>'
            write(lang,slug+'/',c['titles'][i],c['titles'][i]+'. '+c['intro'],body)
