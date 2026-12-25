/* Los cuentos incluidos. Cada texto es una página. Los sonidos salen solos de
   las palabras del texto (ver la lista en sonidos.js). */
globalThis.CUENTOS = [
  {
    id: 'granja', titulo: 'La granja que no podía dormir', cielo: 'noche', tapa: ['noche', 'vaca', 'caballo', 'oveja'],
    paginas: [
      'Era de noche en la granja y todos querían descansar. Pero alguien hacía ruido. ¿Quién sería?',
      '—¡Muuu! —dijo la vaca—. Yo no soy, yo solo busco mi manta. Entonces el perro levantó una oreja y ladró: ¡guau, guau!',
      'La oveja se despertó de un salto. El pato salió del agua muy enojado. ¡Cuac! ¡Así no se puede soñar!',
      'Todos fueron en fila hasta el granero. Golpearon la puerta: toc, toc, toc. Adentro algo respiraba muy, muy fuerte.',
      '¡Era el caballo! Estaba dormido panza arriba y roncaba como un gigante. A su lado, un ratón chiquitito se tapaba los oídos.',
      'Los animales se rieron bajito y se acurrucaron junto a él. Y cuando cantó el gallo, nadie, nadie, lo escuchó.',
    ],
  },
  {
    id: 'tormenta', titulo: 'Tito y la tormenta', cielo: 'gris', tapa: ['trueno', 'lluvia', 'gato', 'puerta'],
    paginas: [
      'Tito vivía en una casa pequeña al final del camino. Una tarde, el viento empezó a mover las cortinas.',
      'Primero llegó la lluvia, despacito. Después, ¡pum!, un trueno enorme. El corazón de Tito saltó como un conejo.',
      'Algo rasguñaba la puerta. Tito respiró hondo, giró la manilla y miró. ¡Era un gato todo mojado!',
      '—¿Tú también tienes miedo? —preguntó Tito. El gato dijo miau, que en idioma de gato quiere decir: un poquito.',
      'Se sentaron juntos frente a la chimenea. Afuera seguía la tormenta. Adentro, una manta alcanzaba para dos.',
      'Cuando salió el sol, un pájaro cantó en la ventana. Tito sonrió. El miedo, compartido, se había hecho chiquitito.',
    ],
  },
  {
    id: 'tren', titulo: 'El tren que quería ver el mar', cielo: 'dia', tapa: ['abeja', 'tren', 'mar', 'buho'],
    paginas: [
      'Había una vez un tren rojo que cruzaba montañas todos los días. Pero nunca, nunca, había visto el mar.',
      'Una mañana sonó la campana de la estación. —Hoy cambiamos de ruta —dijo la maquinista, y le guiñó un ojo.',
      'En el primer túnel saludó a un búho. En el puente, una rana saltó de piedra en piedra para verlo pasar.',
      'Un auto azul quiso ganarle una carrera. Una abeja se subió al techo y viajó gratis hasta el último cerro.',
      'Y entonces lo vio: grande, brillante, lleno de olas. El tren se quedó tan quieto que se oían sus propios latidos.',
      '—¿Volveremos mañana? —preguntó. La maquinista tocó el silbato. Y toda la playa le regaló un aplauso.',
    ],
  },
  {
    id: 'leon', titulo: 'El león que perdió su voz', cielo: 'tarde', tapa: ['pajaro', 'leon', 'rana', 'tambor'],
    paginas: [
      'Una mañana, el león abrió la boca para saludar a la selva. Pero no salió nada. ¡Había perdido la voz!',
      'Probó la voz del pájaro, pero le quedaba muy finita. Probó la de la rana, y le dieron cosquillas en la lengua.',
      'Entonces oyó un tambor a lo lejos. Siguió los pasos de una tortuga, despacio, muy despacio, hasta una cueva.',
      'Allí ardía una fogata, y una hada anciana revolvía su sopa. —Tu voz no se perdió —le dijo—. Está cansada de gritar.',
      'El león tomó sopa, calló un ratito y escuchó: el viento, los grillos, su propio corazón.',
      'Al amanecer abrió la boca y salió un rugido suave, suave. ¡Bravo!, gritó la selva. Era el rugido más lindo del mundo.',
    ],
  },
  {
    id: 'vaca', titulo: 'La vaca que quería volar', cielo: 'dia', tapa: ['pajaro', 'vaca', 'viento', 'aplauso'],
    paginas: [
      'En un campo muy verde vivía Matilde, una vaca con un sueño enorme. Quería volar como un pájaro.',
      'Primero se ató dos hojas gigantes a los costados. Corrió, saltó y… ¡muuu! Cayó sentada en un charco.',
      'Después le pidió consejo a la oveja. —Necesitas ser liviana como la lana —le dijo. Matilde comió solo flores un día entero, y le dio muchísima hambre.',
      'Una tarde llegó un viento juguetón. Los niños del pueblo corrían con un volantín, y a uno se le ocurrió una idea.',
      'Le pusieron a Matilde un columpio en el árbol más alto. Arriba, abajo, arriba… ¡El viento le hacía cosquillas en la panza!',
      '—¡Estoy volando! —gritó la vaca. Todos le regalaron un aplauso. Porque a veces los sueños se cumplen de otra manera.',
    ],
  },
  {
    id: 'luna', titulo: 'La luna no quiere apagarse', cielo: 'noche', tapa: ['noche', 'rana', 'perro', 'gato'],
    paginas: [
      'Una noche, la luna decidió que no se iría a acostar. —Quiero jugar un ratito más —dijo.',
      'Alumbró tanto que nadie podía cerrar los ojos. El perro le ladró. El gato se tapó con la cola.',
      'La rana cantó su canción más lenta: croac… croac… Pero la luna aplaudía y pedía otra.',
      'Entonces se oyeron unos pasos, y una niña abrió la ventana. —Luna, ¿tienes miedo de perderte algo? La luna se puso colorada. —Un poquito —contestó.',
      '—Yo te guardo el día —prometió la niña—, y mañana te lo cuento. Los grillos bajaron la voz para escuchar mejor.',
      'La luna bostezó, se arropó con una nube y se quedó dormida. Y la niña también. Buenas noches.',
    ],
  },
  {
    id: 'caballo', titulo: 'Veloz, el caballo lento', cielo: 'tarde', tapa: ['pajaro', 'caballo', 'oveja', 'campana'],
    paginas: [
      'Había un caballo que se llamaba Veloz, pero era el más lento de todos. Se detenía a oler cada flor.',
      'El día de la gran carrera sonó la campana. Todos salieron disparados. Veloz salió… caminando.',
      'En la primera curva vio una oveja con la lana atascada en una rama. Los demás pasaron de largo. Él se detuvo a ayudarla.',
      'Más allá, un pájaro pequeñito había caído de su nido. Veloz agachó la cabeza y lo subió despacio, muy despacio.',
      'Cuando llegó a la meta, ya no quedaba nadie corriendo. Pero la oveja y el pajarito lo esperaban con una corona de flores.',
      '—Llegaste último —le dijeron—, y justo a tiempo. A Veloz le latía fuerte el corazón. ¡Qué linda carrera!',
    ],
  },
  {
    id: 'bruja', titulo: 'La puerta del árbol viejo', cielo: 'tarde', tapa: ['magia', 'puerta', 'fuego', 'rana'],
    paginas: [
      'En el medio del bosque había un árbol con una puerta diminuta. Nadie sabía quién vivía ahí.',
      'Una niña llamada Inés se agachó y golpeó con un dedo: toc, toc. Adentro se oyeron unos pasos muy chiquitos.',
      'Abrió un duende con delantal. —¡Llegas justo! Se me escapó la magia de la sopa y está saltando por toda la cocina.',
      'Junto al fuego había una rana que cantaba al revés, tres cucharas bailando y una zanahoria con sombrero.',
      'Inés pensó un momento. Luego dijo muy seria: —Por favor. Y como las palabras amables son mágicas, todo volvió a la olla.',
      'Tomaron sopa hasta que cantaron los grillos. Desde entonces, cuando Inés pasa por el árbol, la puerta le guiña un ojo.',
    ],
  },
  {
    id: 'barco', titulo: 'El barco de papel', cielo: 'dia', tapa: ['lluvia', 'mar', 'rana', 'campana'],
    paginas: [
      'Después de la lluvia, Tomás hizo un barco de papel y lo puso en un charco. —Buen viaje —le dijo.',
      'El barco bajó por la calle como por un río. Una rana subió a bordo y se nombró capitana.',
      'Pasaron bajo un puente. Pasaron junto a una iglesia, y la campana los saludó: ¡tilín, talán!',
      'De pronto, el agua se hizo ancha, salada y brillante. ¡Era el mar! Las olas eran altas como casas.',
      '—Soy de papel —tembló el barco. —Eres de viaje —respondió la capitana—. Y el viento los empujó con cuidado.',
      'Llegaron a una isla donde otro niño lo recogió. Lo secó al sol, le dibujó un corazón y lo puso otra vez en el agua.',
    ],
  },
  {
    id: 'orquesta', titulo: 'La orquesta de la cocina', cielo: 'dia', tapa: ['aplauso', 'tambor', 'gato', 'campana'],
    paginas: [
      'El domingo la abuela no tenía tambor, pero tenía una olla. ¡Pum, pum, pum! Así empezó todo.',
      'Camila tomó dos tapas y las hizo chocar. El abuelo encontró una campana de cuando era chico.',
      'El perro quiso cantar. El gato dijo miau en el momento perfecto, y todos creyeron que lo había ensayado.',
      'Afuera pasó un tren y también se sumó. Hasta la lluvia tocó en la ventana con sus deditos.',
      'Entonces alguien golpeó la puerta: toc, toc, toc. ¡Era la vecina! Todos se quedaron quietos. ¿Vendría enojada?',
      'La vecina levantó una cuchara de palo. —¿Les falta una directora? Y el edificio entero estalló en un aplauso.',
    ],
  },
  {
    id: 'dragon', titulo: 'El dragón que tenía frío', cielo: 'gris', tapa: ['viento', 'fuego', 'corazon', 'oveja'],
    paginas: [
      'En lo alto de una montaña vivía un dragón pequeño. Cuando estornudaba, sonaba como un trueno, y todos creían que era feroz. En verdad, solo tenía frío.',
      'El viento entraba en su cueva y le helaba la nariz. Quería encender un fuego, pero solo le salían burbujas.',
      'Una noche oyó pasos en la nieve. Era una oveja perdida, blanca como la montaña. —¿Me vas a comer? —preguntó.',
      '—¿Yo? ¡Si solo como manzanas! —dijo el dragón. La oveja se rio tanto que se le pasó el susto.',
      'Se sentó a su lado, y su lana era tibia. El dragón sintió algo calentito en el corazón. Hizo ¡hip!, y salió una llama.',
      'Ahora en esa cueva siempre hay fuego encendido. Y si pasas por ahí, te invitan a comer manzanas asadas.',
    ],
  },
  {
    id: 'silencio', titulo: 'En busca del silencio', cielo: 'noche', tapa: ['noche', 'mar', 'auto', 'viento'],
    paginas: [
      'Bruno quería escuchar el silencio. Nunca lo había oído, porque en su ciudad siempre sonaba alguna bocina.',
      'Se subió con su papá a un auto y viajaron lejos, donde terminan las calles. —Aquí tiene que estar —dijo Bruno.',
      'Se sentaron frente al mar. Pero las olas hablaban sin parar. Se fueron al campo, y las vacas conversaban.',
      'Subieron a un cerro, y el viento les contó un secreto. Bruno suspiró. —El silencio no existe, papá.',
      'El papá lo abrazó. Bruno apoyó la oreja en su pecho y oyó un corazón tranquilo: pum, pum… pum, pum.',
      'Bruno sonrió y cerró los ojos. No era el silencio. Era algo mucho mejor. Y se quedó dormido.',
    ],
  },
];
