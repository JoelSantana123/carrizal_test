# Fighting Carrizal 2.0 · Duelo online

1. En el PC de Joel haz doble clic en **Jugar-online.cmd**. Conserva en la carpeta el HTML, cloudflared.exe, sala.cjs y node_modules. El lanzador necesita Node.js, ya instalado en este PC.
2. Deja abierta la consola. Se abrirá la sala en el navegador. Si no se abre, copia la dirección de **TU PARTIDA** en tu navegador.
3. Pulsa **Copiar enlace** y pásaselo en privado a tu amigo. También aparece junto a **INVITACION** en la consola. Cada ejecución genera una dirección distinta.
4. Tu amigo abre el enlace completo en su navegador. Puede usar un móvil en horizontal. No necesita instalar nada. El juego pesa unos 39 MB y puede tardar en cargar.
5. Cada uno elige su luchador. El anfitrión elige el escenario. Para repetir el duelo ambos debéis pulsar **Revancha**. Si el invitado se desconecta, puede volver con el mismo enlace mientras la consola siga abierta. La selección empieza de nuevo.
6. Para terminar cierra la ventana de consola. Salir al menú del juego deja el enlace activo mientras el proceso siga abierto.

Esta versión usa un [túnel temporal de Cloudflare](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/). Cualquier persona con la invitación puede descargar el juego y ocupar la plaza libre. No publiques el enlace. El servidor solo entrega el HTML del juego. La conexión WebRTC intenta comunicarse directamente con el rival y puede revelar la IP a ese jugador. El indicador P2P significa conexión directa. SALA significa que el tráfico pasa por el servidor de la partida. Ambos muestran el tiempo de ida y vuelta en milisegundos. El PC anfitrión calcula el combate. Mantén su pestaña activa.

Si aparece «Plaza ocupada», cierra las pestañas duplicadas y vuelve a entrar. Si falla el enlace, espera unos segundos y vuelve a cargar la página en Chrome, Edge o Safari fuera del navegador de mensajería. Si el túnel se ha cerrado, ejecuta el lanzador de nuevo y comparte el enlace nuevo.

# Móvil

Puedes pasar el HTML completo al móvil y abrirlo en un navegador que permita ejecutar archivos locales. Si solo aparece una vista previa, puedes usar el acceso por Wi-Fi.

En el PC con Node instalado, abre Jugar-en-movil.cmd. Conecta el teléfono a la misma red doméstica y escribe la dirección completa de la ventana en Chrome o Safari. Si Windows pregunta por el cortafuegos, limita el acceso a la red privada de confianza. No necesitas abrir puertos en el router. La dirección cambia en cada inicio. Cierra la ventana para dejar de compartir.

En horizontal el combate ocupa casi toda la pantalla con controles semitransparentes en abanico (en vertical quedan debajo). La palanca izquierda es flotante y elige la dirección de todos tus golpes y especiales (empujar suave anda, al borde corre, abajo atraviesa plataformas). Toca Golpe, Especial o el botón Extra (antigua diagonal W) para atacar al instante sin soltar; mantén Fuerte para cargar ataques potentes. Escudo bloquea quieto (o hace tech al caer) y esquiva al inclinar la palanca. En el borde los botones cambian a Atq. borde, Subir, Rodar, Salto y Soltar. Final brilla al llegar a 100%, y con la definitiva de Carmen Rosa puedes tocar directamente la pantalla para lanzar recetas. En Pausa y Ajustes tienes la guía táctil y la vibración.
# Fighting Carrizal 1.0 · Ratón y teclado

Abre Fighting-Carrizal.html en un navegador de escritorio. El archivo incluye todo lo necesario para jugar sin conexión. En Combate eliges los personajes y las reglas en la misma pantalla. M cambia el formato, P alterna entre jugar y observar, V cambia las vidas y B cambia el escenario. Haz clic en una plaza o usa Tab para editarla. Intro confirma y Espacio inicia el combate con las plazas pendientes al azar. Q y E cambian el aspecto. La música empieza tras la primera interacción. Puedes regularla en la portada o en Ajustes. En Entrenamiento el rival está quieto, hay vidas infinitas, recargas más cortas y energía completa.

## Cómo ganar

Expulsa tres veces al rival. El porcentaje mide el daño acumulado. Cuanto más alto, más lejos sale despedido. Carlo pesa más. Joel es más rápido. Si te caes, muévete hacia el muelle, salta y apunta arriba con el especial para volver.

## Controles

- A y D mueven. S baja de una plataforma o acelera la caída. Espacio salta y permite un segundo salto.
- Mueve la mira respecto al pecho de tu luchador. La guía inferior muestra el golpe y el especial. La zona central está sobre tu propio personaje.
- Clic izquierdo ataca. En suelo mantén pulsado y suelta para cargar. Mayús + clic izquierdo o clic derecho activa el especial.
- R mantiene el escudo. Se recarga al soltarlo. X esquiva hacia el movimiento o la mira. Solo puedes esquivar una vez por salto.
- C o R + clic agarra de cerca incluso contra un escudo. Apunta durante el agarre para lanzar.
- T activa la definitiva al llegar a 100 de energía. Y hace una burla. Esc pausa y abre la guía.

| Mira | Clic en suelo | Clic en aire | Especial Joel / Carlo en suelo | Especial aéreo |
|---|---|---|---|---|
| Centro | Combo de tres clics | Golpe a ambos lados | Corona / colada | Corona / colada |
| Izquierda o derecha | Directo o embestida al correr | Patada frontal o de talón al retroceder | Gorra / saque | Gorra / saque |
| Arriba | Gancho | Elevador | Rueda / pan | Rescate |
| Abajo | Patada baja | Picado | Flexión / barrida | Flexión / barrida |

El impulso lateral y la caída comparten un uso hasta aterrizar. El rescate es independiente. En el aire mantén S (palanca abajo en móvil) y usa Especial lateral o abajo para impulso o caída. H, W, E y Q activan los cuatro especiales tanto en suelo como en aire.

## Personajes

Joel lanza su gorra de ida y vuelta, patea una rueda, recupera hasta 14 puntos de daño con la Corona y esquiva con una flexión. Su definitiva combina dominada y patada. Al alcanzar un 70 % de daño recibe 25 de energía adicional.

Carlo dispara pelotas y lanza una bolsa de pan que se abre en tres barras. La ropa ralentiza al rival. Su definitiva encadena dos pelotazos y un remate. Tres impactos activan Hiperactivo, que aumenta la velocidad y reduce las recargas.

## Proyecto

Para editar abre index.html junto a sus scripts y carpetas. Ejecuta node empaquetar.cjs para regenerar el HTML portátil. Fighting-Carrizal-clasico.html conserva la versión histórica independiente con sus controles antiguos.


## Carlo en el aire · 1.1

Usa clic izquierdo o desliza desde Golpe en el móvil. Carlo conserva la orientación del despegue para distinguir delante y detrás. Apunta arriba para el gesto de los dos dedos, delante para barrer con la pala, detrás para el codazo o abajo para levantar y soltar el disco de hormigón de 30 kg. Cada Carlo mantiene un disco hasta lanzar otro o reiniciar la partida. Ambos luchadores pueden saltar encima.

## Nala · 1.2

Perrita muy rápida y asustadiza con hurtbox más pequeña. Dispara pis que deja charcos resbaladizos (Lado / aire centro), deja cacas trampa que ralentizan y lanzan (Arriba), invoca una galleta para empezar a girar lento y desatar un tornado controlable estilo Meta Knight (Centro), y huye de un susto dejando un charco (Abajo). Su definitiva (Galletón) encadena un mega tornado y una coz final. En el aire conserva orientación: Orejas (arriba), Mordisco (delante), Patas traseras (detrás) y Regalito aéreo (abajo). Si recibe un golpe fuerte se asusta, deja un charco de pis automático y corre más rápido.

## Carmen Rosa · 1.3

Lenta y mareada de pastillas. Con su muleta tiene muchísimo alcance, pero tras recibir un par de golpes la pierde durante 10 segundos y debe pegar con los puños haciendo muy poco daño. Lanza recetas de la Seguridad Social y pastillas (Lado), golpea hacia arriba con la almohada y planea suavemente si mantienes pulsado en el aire (Arriba / Rescate), lanza gotas de colirio que escuecen los ojos (Abajo), y llena su barra de helado bajo el porcentaje golpeando para comerse un Cornetto (Centro) que cura más cuanto mayor sea su daño y tira el papel al suelo. Con T (Farmacia) asciende rodeada de pastillas musculares y recetas que puede disparar hacia donde apunte. La pantalla principal muestra 2 luchadores aleatorios en cada visita.

## Maruca · 1.4

Tía mayor lenta y especialista en distancia y proyectiles. Pega cuerpo a cuerpo con su tablet y limpia hacia arriba con un paño cuyo hitbox aguanta activo durante todo el barrido. Patea a una mini-Nala que sale rodando hecha bola y luego corre y salta como un perro real de vuelta hacia Maruca haciendo daño en todo el recorrido (Lado / aire centro), suelta fichas de puzle que giran y dan 3 saltos hacia el rival —2 pequeños y el 3.º más alto— (Arriba), dispara una onda desde la tablet (Centro) y deja caer una lavadora en el suelo (Abajo) que cualquiera de los dos jugadores puede golpear para lanzarla haciendo gran daño y empuje. Su definitiva (Puzlón) desata una lluvia de arretrancos (martillos oxidados, platos y tazas de vajilla, sartenes viejas), puzles gigantes, lavadora turbo y mini-Nala.

## Bordes estilo Smash · 1.5

Al caer o usar el rescate cerca de los cantos del muelle principal, los luchadores se agarran automáticamente al borde con animación, frames de invulnerabilidad (escalados según el % de daño y anulados al re-agarrar sin pisar tierra), desalojo si el borde está ocupado (*Ledge Trump*) y resistencia de agarre distinta por personaje (Carlo 5,5 s, Joel 4,2 s, Carmen Rosa 3,4 s con muleta / 2,1 s sin ella, Maruca 3,0 s, Nala 2,8 s). Desde el borde tienes 5 opciones: subir normal (dirección hacia dentro), salto de borde (Espacio), rodar con invulnerabilidad (X o R), ataque de borde propio de cada luchador (clic / Golpe) o soltarte (S o dirección hacia fuera).
Tras elegir a los luchadores, selecciona Muelle Carrizal para jugar con plataformas y bordes, o Casa de Maruca para luchar en suelo continuo con expulsiones superiores y laterales.
1.7 · Leandro Santana (Cubataman). Cuatro botellazos sin bloqueo rompen la botella. Sus golpes de cristal hacen un 80 % más de daño, redondeado hacia arriba, durante 10 s. Especial lateral para rally, Salto para levantar el coche, arriba en el aire para recuperación bebiendo, arriba en suelo para pala, centro para Arehucas y abajo para derrape. La definitiva es Cubatazo. El callejón mantiene escala fija. Los límites de expulsión se actualizaron en la versión 2.5.
 

## Leandro · 1.8

En el aire, apunta y pulsa el clic izquierdo o desliza Golpe. Arriba barre con la pala, adelante golpea con la botella, atrás da un talonazo y abajo pisa. Apunta cerca del cuerpo para la patada giratoria. La dirección se toma según hacia dónde mira Leandro al saltar.

Con clic derecho o Especial hacia arriba en el aire bebe y se impulsa una vez hasta volver al suelo o al borde. El barrido no consume esa recuperación. En el suelo el especial superior sigue siendo la pala.

## Recuperaciones · 1.9

Clic derecho o Mayús + clic hacia arriba, también desde el suelo. En móvil desliza Especial hacia arriba. El clic izquierdo y Golpe conservan el ataque normal. Recuperas el uso al aterrizar o agarrarte al borde. Para el antiguo especial superior de suelo usa W, clic central o desliza Especial en diagonal ascendente en móvil.

- Joel da un salto corto sobre el cuaderno. Muévete con A/D o la palanca. Ataca para interrumpir el planeo o pulsa abajo para caer.
- Carlo sube casi en vertical y remata una pelota con una inclinación máxima de unos 18 grados respecto a la horizontal. Sin dirección mira al rival. Puedes forzar el lado con A/D o la palanca.
- Nala se impulsa al lanzar la papelera. Golpea al caer y se vacía contra el suelo, las plataformas o la pesa. Cada lanzamiento solo daña una vez.
- Carmen y Maruca conservan la almohada y el paño. Leandro se impulsa bebiendo.

## Movimiento y ataques · 2.1

Mantén A/D o la palanca para pasar de andar a correr. Durante la carrera apunta en el sentido de avance y da un toque de Golpe o clic izquierdo para embestir. En tierra mantén Golpe o el clic izquierdo y suelta hacia arriba, abajo o al frente para un ataque cargado. La carga empieza a los 0,18 s y llega al máximo a los 0,95 s.

En el aire Joel puede dar un gancho ascendente, un puñetazo hacia delante, un talonazo hacia atrás o un pisotón hacia abajo. Delante y detrás dependen de la orientación de Joel. Especial hacia arriba sigue activando el cuaderno.

## Lita · 2.2

Especial abajo (Q) levanta un ropero en tierra o en el aire. Tarda 1,65 s en cargarse. Puedes caminar y saltar con él. Golpe o Especial abajo lo lanza en la dirección apuntada. Hace del 25 al 47 % según la carga. Si te golpean o usas la recuperación, lo sueltas. Tras una caída de más de 104 unidades respecto a los pies de Lita al soltarlo se rompe. Si queda en pie, ambos jugadores pueden saltarlo o romperlo de dos golpes. No caduca.

Especial lateral da un cholazo. Especial al centro lanza una tortita de carnaval que rebota una vez. W o Especial diagonal ascendente sirve para rezar y quitarse 12 puntos de daño. Especial arriba activa Ascenso. T o Final desencadena Repique, una lluvia de seis campanas.
2.2.1 · El ropero sale a la altura del pecho y solo aterriza a la altura de los pies de Lita al lanzarlo o por debajo. Una tortita acertada sin bloqueo aporta 34 puntos de definitiva, también tras rebotar.

## Lita · 2.3

En el aire, apunta a la espalda de Lita y pulsa ataque. El cholazo directo hace 15 de daño. La chola sale hacia atrás, vuela 0,23 s antes de empezar a caer y puede expulsar al rival. Hace 9 de daño y aplica un 80 % del empuje base si el golpe directo falló. Solo conecta una vez por ataque.

Cada tortita que acierta sin bloqueo enciende una marca bajo el retrato. La tercera activa Bendición durante 5 s y reduce un 35 % el daño y el empuje de los golpes fuertes. Repique termina con una campana grande. Mantén y suelta el ataque en el suelo para usar el cholazo grande, el barrido abajo o el campanazo arriba.

## Expulsiones y cargados · 2.5

El círculo avisa de la distancia al límite de expulsión. Vuelve hacia el escenario antes de cruzar la línea lateral. Por arriba solo hay KO si un golpe te impulsa con suficiente velocidad al cruzar el techo. Saltar, recuperarte o rozar el límite sin fuerza suficiente permite seguir jugando. En el muelle también puedes perder una vida por abajo.

Al soltar un ataque cargado, el lateral da un paso al frente, el superior cubre ambos lados sobre la cabeza y el barrido alcanza también a quienes estén detrás. El arco muestra el alcance del ataque.

## Roberto · 2.6

Especial se activa con Mayús + clic izquierdo, clic derecho o deslizando el botón Especial en móvil.

- Centro (E) deja una nube durante 5 s. Hace 3 de daño cada medio segundo mientras el rival siga dentro sin escudo. No lo inmoviliza.
- Lateral (H) lanza el plato. Repite el lateral mientras el indicador diga Soltar para dejarlo caer y disparar las copas en dos arcos hacia delante.
- Arriba (W) activa el gancho de recuperación sin coste de protogemas.
- Los ataques cargados, aéreos direccionales, remates del combo, embestidas y lanzamientos acertados dan una protogema hasta un máximo de tres. Abajo (Q) las reserva para el siguiente puñetazo que conecte. La raya dorada bajo las gemas indica que está preparado.
- Final (T) golpea el suelo y envía dos ondas de cristal. Burla (Y) abre los brazos.


## Versión 2.9

- Leandro puede cargar SUM en el aire con E. S permite caer y atravesar las plataformas elevadas durante la carga.
- Nala carga Mordida manteniendo Q o Especial hacia abajo. Suelta para lanzarla, o espera 1,05 segundos para la carga máxima. En móvil arrastra Especial hacia abajo sin soltar.
- Durante los giros de E y T, usa A/D para dirigir a Nala, mantén Espacio para ganar altura o S para descender. En móvil usa palanca y Salto.
- La cámara de la casa es fija y el muelle mantiene un margen de movimiento antes de seguir a los luchadores.


## Versión 3.0

El recuadro lateral muestra cuántas unidades quedan hasta el KO. En la casa puedes caminar fuera del encuadre y regresar. En el muelle sigue habiendo vacío tras el borde.

Carlo barre con la pala al atacar hacia arriba desde el suelo. Mantén y suelta el ataque para cargarlo.

Estrella controla el espacio. H o especial lateral lanza tres frascos de incienso. Las zarzas brotan por proximidad o tras 2,2 segundos en el suelo. W o diagonal táctil invoca a la Jefa del Cielo sobre la posición del rival. E cura hasta 12 puntos y aumenta el daño durante cuatro segundos. Q levanta dos raíces. Especial arriba recupera con hojas. T despliega el jardín. Ataque normal hacia abajo en el aire vacía la bolsa de nachos.

