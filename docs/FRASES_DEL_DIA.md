# Frases del día

146 frases de 83 autores, la mitad de mujeres y la mitad de hombres (73 y 73), en `data/frases.json`. Se muestran en Series resueltas, una por día según la fecha de Argentina y la misma para todos. Se recorren todas antes de volver a la primera.

## Agregar una frase

1. Sumar una línea a `frases` con `autor`, `texto` y `fuente`. El texto va sin comillas.
2. Si el autor es nuevo, agregarlo a `autores` con `nombre` y `rol`. El retrato es opcional: sin él se muestran las iniciales.
3. Ejecutar `npm run test:frases`.

Agregar frases cambia cuál corresponde a cada día futuro; no afecta nada más.

## Criterio

- Sólo frases con obra, carta, discurso o recopilación identificable. Las que no pudieron rastrearse se descartaron.
- Las 15 del libro de Fogler conservan la redacción de esa edición. Su procedencia queda sólo en los datos (`fogler`); la página no la muestra.
- Las que llevan `"traduccion": "propia"` se tradujeron para el sitio desde la fuente citada. Las demás están en castellano en el original o conservan la redacción del libro.
- Mujeres y hombres se alternan a lo largo del año. Al sumar frases, mantener el equilibrio.
- 4 llevan `atribuida`, y la página lo indica, porque no se halló la fuente original: Marie Curie, Galileo Galilei, Sócrates, Samuel Johnson.

## Retratos

De Wikimedia Commons, y el de Raquel Chan del sitio del CONICET, recortados y llevados a un mismo tono; los rostros no se alteran. El crédito se muestra debajo de cada frase. Sin una foto de licencia libre, se muestran las iniciales. Faltan los de Steve LeBlanc, Nick Seitz, Ben Sweetland y Robert J. Donovan.

**Sin banderas que no sean la argentina**, tampoco en prendedores, parches o uniformes. Si aparece una, se recorta el encuadre, se cambia la foto o quedan las iniciales; la foto no se retoca.

| Autor | Crédito |
|---|---|
| Marie Curie | Henri Manuel, dominio público |
| Humphry Davy | Thomas Phillips, dominio público |
| Santiago Ramón y Cajal | autor anónimo, 1899, dominio público |
| Michael Faraday | Thomas Phillips, 1842, dominio público |
| Charles Darwin | Maull & Fox, dominio público |
| Isaac Newton | Godfrey Kneller, 1689, dominio público |
| Florence Nightingale | Henry Hering, dominio público |
| Leonardo da Vinci | presunto autorretrato, dominio público |
| Marco Aurelio | foto de Daniel Martin, CC BY-SA 4.0 |
| Séneca | foto de Calidius, CC BY-SA 3.0 |
| Epicteto | W. Sonmans y M. Burghers, 1715, dominio público |
| Aristóteles | copia romana según Lisipo, dominio público |
| Sócrates | busto del Louvre, dominio público |
| Galileo Galilei | Justus Sustermans, 1636, dominio público |
| Louis Pasteur | Paul Nadar, dominio público |
| Claude Bernard | autor desconocido, dominio público |
| Albert Einstein | Orren Jack Turner, dominio público |
| Henri Poincaré | autor desconocido, dominio público |
| Booker T. Washington | Harris & Ewing, dominio público |
| Samuel Johnson | Joshua Reynolds, dominio público |
| Emmy Noether | autor desconocido, dominio público |
| Winston Churchill | fotografía de 1941, dominio público |
| Harry S. Truman | Frank Gatteri, dominio público |
| Luis Federico Leloir | autor desconocido, dominio público |
| G. K. Chesterton | E. H. Mills, dominio público |
| Werner Heisenberg | Bundesarchiv, Bild 183-R57262, CC BY-SA 3.0 DE |
| Carl Sagan | NASA/JPL, dominio público |
| Barbara McClintock | Smithsonian Institution, 1947, dominio público |
| Isaac Asimov | Phillip Leonian, dominio público |
| Yogi Berra | autor desconocido, 1956, dominio público |
| Rosalind Franklin | Cold Spring Harbor Laboratory, CC BY-SA 4.0 |
| Richard Feynman | The Big T, Caltech, 1959, dominio público |
| Jonas Salk | SAS Scandinavian Airlines, 1959, dominio público |
| Albert Szent-Györgyi | J. W. McGuire, c. 1948, dominio público |
| John Wooden | Associated Students, UCLA, dominio público |
| Carolyn Bertozzi | Christopher Michel, CC BY-SA 4.0 |
| Rosalyn Yalow | US Information Agency, dominio público |
| Rachel Carson | U.S. Fish and Wildlife Service, dominio público |
| Lise Meitner | Harris & Ewing, dominio público |
| Maria Mitchell | Nantucket Historical Association, sin restricciones conocidas |
| Maryam Mirzakhani | Gert-Martin Greuel, 2014, CC BY-SA 2.0 DE |
| Sofia Kovalévskaya | autor desconocido, dominio público |
| Sandra Díaz | Secretaría de Modernización, CC BY 2.5 AR |
| Sor Juana Inés de la Cruz | Miguel Cabrera, dominio público |
| Ada Lovelace | Antoine Claudet, 1843, dominio público |
| Frances Arnold | Christopher Michel, CC BY-SA 4.0 |
| Cecilia Payne-Gaposchkin | Smithsonian Institution, dominio público |
| Gertrude Elion | GlaxoSmithKline, CC BY 4.0 |
| Grace Hopper | Lynn Gilbert, 1978, CC BY-SA 4.0 |
| Émilie du Châtelet | Maurice Quentin de La Tour, dominio público |
| Lynn Margulis | Jpedreira, CC BY-SA 2.5 |
| Dorothy Hodgkin | Universidad de Bristol, CC BY-SA 2.0 |
| Vera Rubin | NOIRLab/NSF/AURA, 1972, CC BY 4.0 |
| Simone Weil | autor desconocido, 1943, dominio público |
| Raquel Chan | gentileza de la investigadora, CONICET, CC BY 2.5 AR |
| Donna Strickland | Bengt Nyman, CC BY 2.0 |
| Hertha Ayrton | autor desconocido, dominio público |
| Jane Marcet | autor desconocido, dominio público |
| Helen Keller | autor desconocido, c. 1904, dominio público |
| Eleanor Roosevelt | FDR Presidential Library & Museum, CC BY 2.0 |
| Hannah Arendt | Barbara Niggl Radloff, CC BY-SA 4.0 |
| Katalin Karikó | Christopher Michel, CC BY-SA 4.0 |
| Mary Somerville | Thomas Phillips, dominio público |
| Katherine Johnson | NASA, 1983, dominio público |
| Karen Hallberg | Karen Hallberg, CC BY-SA 4.0 |
| Gabriela González | Ministerio de Cultura de la Nación, CC BY-SA 2.0 |
| Chien-Shiung Wu | Smithsonian Institution, sin restricciones conocidas |
| Maria Goeppert Mayer | Fundación Nobel, dominio público |
| Mary Wollstonecraft | John Opie, dominio público |
| Virginia Woolf | George Charles Beresford, 1902, dominio público |
| Maria Montessori | autor desconocido, dominio público |
| Andrea Ghez | Christopher Michel, CC BY 4.0 |
| Paula Hammond | Christopher Michel, CC BY-SA 4.0 |
| Barbara Liskov | Kenneth C. Zirkel, CC BY-SA 3.0 |
| Karen Uhlenbeck | copyright C. J. Mozzochi, Princeton N.J. |
| Jane Goodall | Departamento de Estado de los Estados Unidos, dominio público |
| Gabriela Mistral | Anna Riwkin-Brick, dominio público |
| Rita Levi-Montalcini | Kurt Hagblom, 1986, dominio público |
| Ada Yonath | Chemical Heritage Foundation, CC BY-SA 3.0 |

## Fuentes

| Autor | Frase | Fuente |
|---|---|---|
| Winston Churchill | Éste no es el fin. Ni siquiera es el principio del fin. Tan sólo es… | En Fogler, Elementos de ingeniería de las reacciones químicas |
| Karen Hallberg | La ciencia es como tener una realidad aumentada: nos ayuda a ver al… | Entrevista en La Capital, 11 de mayo de 2019 |
| Steve LeBlanc | Los ingenieros químicos no son gente tranquila; gustan de altas pre… | En Fogler, Elementos de ingeniería de las reacciones químicas |
| Chien-Shiung Wu | Tengo confianza en la humanidad. Creo que algún día viviremos junto… | Citada por Chiang T.-C., Madame Wu Chien-Shiung, 2014 |
| Séneca | No es que no nos atrevamos porque las cosas sean difíciles: son dif… | Cartas a Lucilio, 104, 26 |
| Gabriela Mistral | Enseñar siempre: en el patio y en la calle como en la sala de clase. | Pensamientos pedagógicos |
| Isaac Asimov | Lo más triste de la vida en este momento es que la ciencia reúne co… | Book of Science and Nature Quotations, 1988 |
| Andrea Ghez | Para mí es más interesante cuando las cosas no funcionan. | Entrevista de la Fundación Nobel, 2020 |
| Michael Faraday | Nada es demasiado maravilloso para ser cierto, si es compatible con… | Diario de laboratorio, 19 de marzo de 1849 |
| Marie Curie | No hay que temer a nada en esta vida, sólo hay que entenderlo. | En Fogler, Elementos de ingeniería de las reacciones químicas (atribuida) |
| John Wooden | Preocúpate más por tu carácter que por tu reputación. Porque el car… | En Fogler, Elementos de ingeniería de las reacciones químicas |
| Eleanor Roosevelt | Tienes que hacer aquello que crees que no puedes hacer. | You Learn by Living, 1960 |
| Marco Aurelio | Al amanecer, cuando te cueste levantarte, ten presente: me levanto… | Meditaciones, V, 1 |
| Grace Hopper | La frase más peligrosa que puede usar un jefe de sistemas es “siemp… | Computerworld, 26 de enero de 1976 |
| Yogi Berra | El juego no se acaba hasta que se acaba. | En Fogler, Elementos de ingeniería de las reacciones químicas |
| Sor Juana Inés de la Cruz | Si Aristóteles hubiera guisado, mucho más hubiera escrito. | Respuesta a sor Filotea de la Cruz, 1691 |
| Epicteto | Ninguna cosa grande se produce de repente, como tampoco un racimo d… | Disertaciones, I, 15 |
| Paula Hammond | Cuando sigues tu curiosidad y tu pasión, quizás te encuentres en un… | Discurso de graduación, MIT, 2026 |
| Louis Pasteur | En los campos de la observación, el azar solo favorece a las mentes… | Discurso en la Universidad de Lille, 7 de diciembre de 1854 |
| Ada Lovelace | La máquina analítica teje patrones algebraicos tal como el telar de… | Notas sobre la máquina analítica, nota A, 1843 |
| G. K. Chesterton | No es que no puedan encontrar la solución. Es que no entienden el p… | En Fogler, Elementos de ingeniería de las reacciones químicas |
| Hannah Arendt | Lo esencial para mí es esto: tengo que comprender. | Entrevista de Günter Gaus, 1964 |
| Séneca | Para quien no sabe a qué puerto se dirige, ningún viento es favorab… | Cartas a Lucilio, 71, 3 |
| Gabriela González | Hay científicos dedicados a esto porque somos curiosos, queremos sa… | Entrevista en La Nación, 27 de junio de 2021 |
| Werner Heisenberg | Lo que observamos no es la naturaleza en sí misma, sino la naturale… | Física y filosofía, 1958 |
| Lynn Margulis | La vida no conquistó el planeta combatiendo, sino tejiendo redes. | Microcosmos, con Dorion Sagan, 1986 |
| Leonardo da Vinci | Así como el hierro se oxida por falta de uso y el agua se pudre o s… | Códice Atlántico |
| Sandra Díaz | Cada hebra es muy frágil, pero el tapiz en su conjunto tiene la rob… | Discurso del Premio Princesa de Asturias, 2019 |
| Henri Poincaré | La ciencia se hace con hechos, como una casa con piedras; pero una… | La ciencia y la hipótesis, 1902 |
| Hertha Ayrton | Es sabido que los errores son difíciles de matar, pero el que le at… | Carta a la Westminster Gazette, 14 de marzo de 1909 |
| Richard Feynman | El primer principio es que no debes engañarte a ti mismo, y tú eres… | Discurso «Cargo Cult Science», Caltech, 1974 |
| Vera Rubin | La ciencia es competitiva, agresiva, exigente. También es imaginati… | Discurso de graduación, Berkeley, 1996 |
| Charles Darwin | Quien se atreve a malgastar una hora de tiempo no ha descubierto el… | Carta a su hermana Susan, agosto de 1836 |
| Marie Curie | La vida no es fácil para ninguno de nosotros. ¿Y qué importa? Hay q… | Carta a su hermano Józef, 18 de marzo de 1894 |
| Isaac Newton | Si he visto más lejos, es por estar subido a hombros de gigantes. | Carta a Robert Hooke, 1676 |
| Rachel Carson | La finalidad de la ciencia es descubrir e iluminar la verdad. | Discurso del National Book Award, 1952 |
| Nick Seitz | Los campeones no desayunan cereal, desayunan contrincantes. | En Fogler, Elementos de ingeniería de las reacciones químicas |
| Katherine Johnson | Soy tan buena como cualquiera, pero no mejor. | Entrevista de la NASA, 2008 |
| Marco Aurelio | Como sean tus pensamientos habituales, así será tu mente; porque el… | Meditaciones, V, 16 |
| Cecilia Payne-Gaposchkin | La recompensa del joven científico es la emoción de ser la primera… | Conferencia del premio Henry Norris Russell, 1977 |
| Aristóteles | Es propio de una persona instruida buscar en cada materia la exacti… | Ética a Nicómaco, I, 3 |
| Gertrude Elion | No supe que había puertas cerradas para mí hasta que empecé a llama… | Citada por S. B. McGrayne, Nobel Prize Women in Science, 1993 |
| Séneca | Las personas, mientras enseñan, aprenden. | Cartas a Lucilio, 7, 8 |
| Virginia Woolf | Cierren con llave sus bibliotecas, si quieren; pero no hay puerta,… | Un cuarto propio, 1929 |
| Michael Faraday | Trabajar, terminar, publicar. | Consejo a William Crookes, citado por J. H. Gladstone, 1874 |
| Émilie du Châtelet | El amor al estudio es, de todas las pasiones, la que más contribuye… | Discurso sobre la felicidad |
| Epicteto | Primero dite a ti mismo quién quieres ser; después, haz lo que hace… | Disertaciones, III, 23 |
| Mary Wollstonecraft | Fortalezcan la mente femenina ampliándola, y se terminará la obedie… | Vindicación de los derechos de la mujer, 1792 |
| Albert Einstein | La imaginación es más importante que el conocimiento. El conocimien… | Entrevista de G. S. Viereck, The Saturday Evening Post, 1929 |
| Maria Goeppert Mayer | La física también es resolver rompecabezas, pero creados por la nat… | Citada por la Fundación Nobel, Women Who Changed Science |
| Claude Bernard | La ciencia aumenta nuestro poder en la medida en que rebaja nuestro… | Citada en Bulletin of the New York Academy of Medicine, 1928 |
| Albert Szent-Györgyi | Investigar consiste en ver lo que ve todo el mundo, y pensar en aqu… | En Fogler, Elementos de ingeniería de las reacciones químicas |
| Katalin Karikó | Se aprende más del fracaso, cuando las cosas no están funcionando b… | Entrevista en Issues in Science and Technology, 2024 |
| Henri Poincaré | El científico no estudia la naturaleza porque hacerlo sea útil; la… | Ciencia y método, 1908 |
| Jane Goodall | El mayor peligro para nuestro futuro es la apatía. | Revista Time, 26 de agosto de 2002 |
| Marco Aurelio | La mente convierte todo obstáculo a su actividad en una ayuda. | Meditaciones, V, 20 |
| Grace Hopper | Solemos olvidar que ninguna computadora hará jamás una pregunta nue… | OCLC Newsletter, 1987 |
| Séneca | Son más las cosas que nos asustan que las que nos dañan, y sufrimos… | Cartas a Lucilio, 13, 4 |
| Mary Somerville | Me parecía injusto que a las mujeres se les hubiera dado el deseo d… | Personal Recollections, 1873 |
| Galileo Galilei | En cuestiones de ciencia, la autoridad de mil no vale lo que el hum… | Citada por F. Arago (atribuida) |
| Frances Arnold | Si vas a cambiar el mundo, tienes que probar cosas realmente distin… | Entrevista de la Fundación Nobel, 2018 |
| Humphry Davy | Nada es tan fatal para el progreso de la mente humana como suponer… | Citada por D. Knight, Humphry Davy: Science and Power, 1998 |
| Helen Keller | El resultado más elevado de la educación es la tolerancia. | Optimismo, 1903 |
| Richard Feynman | Si queremos resolver un problema que nunca resolvimos, hay que deja… | Discurso «The Value of Science», 1955 |
| Donna Strickland | No todo el mundo piensa que la física es divertida, pero yo sí. | Brindis del banquete Nobel, 2018 |
| Louis Pasteur | La grandeza de las acciones humanas se mide por la inspiración que… | Discurso ante la Academia Francesa, 27 de abril de 1882 |
| Rosalyn Yalow | El mundo no puede permitirse perder el talento de la mitad de su ge… | Brindis del banquete Nobel, 1977 |
| Carl Sagan | Las afirmaciones extraordinarias requieren evidencia extraordinaria. | Cosmos, 1980 |
| Marie Curie | Nunca se advierte lo que ya se hizo; solo se ve lo que queda por ha… | Carta a su hermano Józef, 18 de marzo de 1894 |
| Sócrates | El primer paso para el conocimiento es reconocer que somos ignorant… | En Fogler, Elementos de ingeniería de las reacciones químicas (atribuida) |
| Dorothy Hodgkin | La química y los cristales me atraparon para toda la vida. | Citada por G. Ferry, Dorothy Hodgkin: A Life, 1998 |
| Epicteto | Es imposible que alguien empiece a aprender lo que cree que ya sabe. | Disertaciones, II, 17 |
| Florence Nightingale | Si nadie estuviera descontento con lo que tiene, el mundo nunca alc… | Cassandra, 1860 |
| Séneca | No es pobre quien tiene poco, sino quien desea más. | Cartas a Lucilio, 2, 6 |
| Maryam Mirzakhani | La belleza de la matemática solo se muestra a quienes la siguen con… | Entrevista del Clay Mathematics Institute, 2008 |
| Ben Sweetland | El éxito es un viaje, no un destino. | En Fogler, Elementos de ingeniería de las reacciones químicas |
| Maria Mitchell | En la ciencia hace falta, sobre todo, imaginación. No es toda matem… | Life, Letters, and Journals, 1896 |
| Marco Aurelio | La mejor manera de defenderse es no parecerse a quien nos hizo daño. | Meditaciones, VI, 6 |
| Gabriela Mistral | Dame sencillez y dame profundidad. | La oración de la maestra, 1919 |
| Charles Darwin | La ignorancia engendra confianza con más frecuencia que el conocimi… | El origen del hombre, 1871 |
| Andrea Ghez | La investigación básica se hace por curiosidad: esa es su naturalez… | Entrevista de la Fundación Nobel, 2020 |
| Michael Faraday | Sin el experimento no soy nada. | Citada por H. Bence Jones, The Life and Letters of Faraday, 1870 |
| Eleanor Roosevelt | El coraje es más estimulante que el miedo y, a la larga, es más fác… | You Learn by Living, 1960 |
| Henri Poincaré | Dudar de todo o creerlo todo son dos soluciones igualmente cómodas:… | La ciencia y la hipótesis, 1902 |
| Sor Juana Inés de la Cruz | No me parecía razón que estuviese vestida de cabellos cabeza que es… | Respuesta a sor Filotea de la Cruz, 1691 |
| Yogi Berra | Se puede ver mucho simplemente mirando. | En Fogler, Elementos de ingeniería de las reacciones químicas |
| Ada Lovelace | La máquina analítica no tiene pretensión alguna de originar nada. P… | Notas sobre la máquina analítica, nota G, 1843 |
| Samuel Johnson | Lo más importante no es el conocimiento, sino saber dónde encontrar… | En Fogler, Elementos de ingeniería de las reacciones químicas (atribuida) |
| Gertrude Elion | El Premio Nobel está bien, pero los medicamentos que desarrollé son… | The New York Times, 18 de octubre de 1988 |
| Séneca | Áspero es el camino que lleva a la cima de los honores. | Cartas a Lucilio, 84, 13 |
| Rachel Carson | Los materiales de la ciencia son los materiales de la vida misma. | Discurso del National Book Award, 1952 |
| Jonas Salk | La mayor recompensa por hacer es la oportunidad de hacer más. | Discurso de aceptación de la medalla del Congreso, 1956 |
| Ada Yonath | Me describieron como una soñadora, una fantasiosa, hasta como la to… | Citada por la Fundación Nobel, Women Who Changed Science |
| Werner Heisenberg | Experto es quien conoce algunos de los errores más gruesos que pued… | La parte y el todo, 1969 |
| Rita Levi-Montalcini | Si no me hubieran discriminado y perseguido, nunca habría recibido… | Entrevista en Scientific American |
| Albert Einstein | Lo eternamente incomprensible del mundo es que sea comprensible. | «Física y realidad», 1936 |
| Marie Curie | Soy de quienes piensan que la ciencia tiene una gran belleza. | Conferencia «El porvenir de la cultura», Madrid, 1933 |
| Marco Aurelio | Si algo te resulta difícil, no pienses que es imposible para el ser… | Meditaciones, VI, 19 |
| Rosalind Franklin | La ciencia y la vida cotidiana no pueden ni deben separarse. | Carta a su padre, 1940 |
| Richard Feynman | Para que una tecnología tenga éxito, la realidad debe estar por enc… | Informe sobre el accidente del Challenger, apéndice F, 1986 |
| Vera Rubin | Cada uno de ustedes puede cambiar el mundo, porque están hechos de… | Discurso de graduación, Berkeley, 1996 |
| Emmy Noether | Mis métodos son, en realidad, métodos de trabajo y de pensamiento;… | Carta a Helmut Hasse, 1931 |
| Santiago Ramón y Cajal | Todo hombre puede ser, si se lo propone, escultor de su propio cere… | Reglas y consejos sobre investigación científica |
| Sofia Kovalévskaya | El poeta tiene que percibir lo que otros no perciben y mirar más ho… | Carta citada por A. C. Leffler, 1895 |
| Epicteto | Si quieres hacer de algo un hábito, practícalo. | Disertaciones, II, 18 |
| Grace Hopper | Las cosas se administran; a las personas se las lidera. | OCLC Newsletter, 1987 |
| Isaac Newton | La verdad se encuentra siempre en la simplicidad, y no en la multip… | Manuscrito citado por F. E. Manuel, The Religion of Isaac Newton, 1974 |
| Barbara McClintock | Si sabes que tienes razón, no te preocupa. Sabes que, tarde o tempr… | Citada en World of Biology |
| Robert J. Donovan | Darse por vencido es la máxima tragedia. | En Fogler, Elementos de ingeniería de las reacciones químicas |
| Maria Montessori | La mejor instrucción es la que usa las palabras mínimas suficientes… | El descubrimiento del niño, 1948 |
| Séneca | Cuanto más recibe la mente, más se ensancha. | Cartas a Lucilio, 108, 2 |
| Cecilia Payne-Gaposchkin | Tu recompensa será que el horizonte se ensanche a medida que subes.… | An Autobiography and Other Recollections |
| Henri Poincaré | El pensamiento no es más que un relámpago en medio de una larga noc… | El valor de la ciencia, 1905 |
| Karen Uhlenbeck | Lo que hace falta es mostrarles a los estudiantes lo imperfecta que… | Entrevista en Math Horizons, 1996 |
| Michael Faraday | En la ciencia experimental, la naturaleza es nuestra amiga más amab… | Carta a John Tyndall, 19 de abril de 1851 |
| Barbara Liskov | Diseñar algo con la potencia justa es un arte. | Entrevista en Quanta Magazine, 2019 |
| Louis Pasteur | No existe una categoría de ciencias a la que pueda darse el nombre… | Revue Scientifique, 1871 |
| Émilie du Châtelet | Uno de los grandes secretos de la felicidad es moderar los deseos y… | Discurso sobre la felicidad |
| Marco Aurelio | Si alguien puede demostrarme que no pienso o no actúo bien, cambiar… | Meditaciones, VI, 21 |
| Marie Curie | No se puede esperar construir un mundo mejor sin mejorar a las pers… | Notas autobiográficas, en Pierre Curie, 1923 |
| Claude Bernard | El ser humano no puede aprender nada sino yendo de lo conocido a lo… | Citada en Bulletin of the New York Academy of Medicine, 1928 |
| Jane Marcet | También la naturaleza tiene su laboratorio, que es el universo, y e… | Conversaciones sobre química, 1806 |
| Booker T. Washington | El éxito se mide no tanto por la posición que uno ha alcanzado en l… | En Fogler, Elementos de ingeniería de las reacciones químicas |
| Katalin Karikó | Hacemos cosas que nadie hizo antes, y no sabemos si son posibles. | Entrevista en Issues in Science and Technology, 2024 |
| Charles Darwin | Los hechos falsos son muy perjudiciales para el progreso de la cien… | El origen del hombre, 1871 |
| Raquel Chan | El fracaso debe ser procesado como un componente fundamental del ap… | Entrevista en Forbes Argentina |
| Séneca | El fuego pone a prueba el oro; la adversidad, a las personas fuerte… | Sobre la providencia, 5 |
| Carolyn Bertozzi | Los químicos somos soñadores. Imaginamos moléculas nuevas y les dam… | Brindis del banquete Nobel, 2022 |
| Epicteto | No son las cosas las que perturban a las personas, sino sus opinion… | Enquiridión, 5 |
| Frances Arnold | La vida no son puertas que se cierran: deberían ser puertas que se… | Entrevista de la Fundación Nobel, 2018 |
| Humphry Davy | Cuanto más sabemos, más sentimos nuestra ignorancia. | Discurso ante la Royal Society, 30 de noviembre de 1825 |
| Helen Keller | Aunque el mundo está lleno de sufrimiento, también está lleno de su… | Optimismo, 1903 |
| Luis Federico Leloir | Nunca recibí tanto por tan poco. | Brindis del banquete Nobel, Estocolmo, 1970 |
| Rachel Carson | Nadie podría escribir con verdad sobre el mar y dejar afuera la poe… | Discurso del National Book Award, 1952 |
| Richard Feynman | Aprendí muy temprano la diferencia entre saber el nombre de algo y… | What Do You Care What Other People Think?, 1988 |
| Simone Weil | La atención es la forma más rara y más pura de la generosidad. | Carta a Joë Bousquet, 1942 |
| Carl Sagan | Nuestras preferencias no determinan lo que es verdad. | «Wonder and Skepticism», 1995 |
| Sandra Díaz | Aún estamos a tiempo de retejer este tapiz y de reentretejernos en… | Discurso del Premio Princesa de Asturias, 2019 |
| Marco Aurelio | No discutas más sobre cómo debe ser una buena persona: sé una. | Meditaciones, X, 16 |
| Lise Meitner | La ciencia lleva a buscar con desinterés la verdad y la objetividad… | Conferencia ante la comisión austríaca de la UNESCO, 1953 |
| Henri Poincaré | Con la lógica se demuestra; con la intuición se inventa. | Ciencia y método, 1908 |
| Florence Nightingale | Qué poco puede hacerse bajo el espíritu del miedo. | Carta a Hannah Nicholson, 1846 |
| Harry S. Truman | Si no toleras el calor, sal de la cocina. | En Fogler, Elementos de ingeniería de las reacciones químicas |
| Maryam Mirzakhani | La mayor parte del tiempo, hacer matemática es para mí como una lar… | Entrevista del Clay Mathematics Institute, 2008 |
| Albert Einstein | Procura no ser un hombre de éxito, sino más bien un hombre valioso. | Citada en la revista LIFE, 2 de mayo de 1955 |
| Maria Mitchell | No podemos dar nada por sentado, más allá de las primeras fórmulas… | Life, Letters, and Journals, 1896 |
