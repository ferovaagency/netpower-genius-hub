-- Tarea 8 del plan SEO (15 dic 2026): 5 articulos del blog con intencion de compra.
-- Volumenes Ubersuggest, Colombia, espanol: inversor hibrido 720, ups 3kva 390,
-- bateria 12v 9ah 320, bateria para ups 260, unidad de rack 40, ups para servidor(es) 30.
-- Idempotente: si el slug ya existe no lo toca. Despues de aplicarla, un nuevo
-- despliegue en Vercel genera el HTML estatico y agrega las 5 URLs al sitemap.
INSERT INTO public.blogs (slug, h1, keyword_principal, keywords_secundarias, industria, tipo,
  frase_inicial, resumen_intro, contenido_html, cierre_html, meta_title, meta_description,
  autor, publicado, fecha_publicacion)
VALUES
(
  $t$ups-para-servidor$t$, $t$UPS para servidor: cómo elegir la capacidad y el tipo$t$, $t$ups para servidor$t$, ARRAY[$k$ups para servidores$k$, $k$ups online para servidor$k$, $k$ups rack para servidor$k$, $k$ups 3kva$k$]::text[], $t$Energía y respaldo$t$, $t$comercial$t$,
  $t$Para un servidor conviene una UPS online de doble conversión con onda senoidal pura, dimensionada por los vatios que el servidor consume de verdad más un 30 % de margen, y con un puerto para que el servidor se apague solo antes de que se agote la batería.$t$,
  $t$Un servidor no puede parpadear cuando se va la luz, y un apagón a mitad de una escritura puede dañar una base de datos. Aquí verás qué tipo de UPS sirve para un servidor, cómo calcular la capacidad sin sobredimensionar, cuánto tiempo de respaldo pedir y qué cambia cuando el servidor va en un rack.$t$,
  $html$<h2>Por qué un servidor pide una UPS online</h2>
<p>Una <strong>UPS interactiva</strong> deja pasar la energía de la red y solo cambia a batería cuando detecta una falla, con unos milisegundos de transferencia. Para un computador de oficina eso no se nota. Una <strong>UPS online de doble conversión</strong> hace otra cosa: convierte siempre la corriente alterna en continua y luego otra vez en alterna, así que el servidor nunca toca la energía de la calle y no hay tiempo de transferencia (0 ms).</p>
<p>Para un servidor esto importa por tres razones:</p>
<ul>
<li><strong>Onda senoidal pura:</strong> las fuentes de poder de los servidores traen PFC activo y trabajan mejor con onda senoidal que con la onda simulada de las UPS más económicas.</li>
<li><strong>Sin corte en la transferencia:</strong> el servidor no ve el cambio a batería.</li>
<li><strong>Regulación permanente:</strong> los bajones y picos de voltaje no llegan a los discos ni a la tarjeta madre.</li>
</ul>
<p>Todas las referencias de la categoría <a href="/categoria/ups/online">UPS online</a> cumplen estas tres condiciones.</p>

<h2>Cómo calcular la capacidad</h2>
<p>El error más común es sumar la potencia que dice la fuente de poder. Un servidor con <strong>dos fuentes redundantes de 800 W</strong> no consume 1.600 W: las dos fuentes se reparten la carga y cada una está ahí por si la otra falla. El consumo real casi siempre es mucho menor y se ve en la consola de administración del servidor (en HPE, en iLO) o con un medidor.</p>
<ol>
<li>Anota el consumo real de cada equipo que va a la UPS: servidor, switch, firewall, NAS.</li>
<li>Súmalo y multiplica por 1,3 para dejar un 30 % de margen.</li>
<li>Compara ese total con los <strong>vatios</strong> de la UPS, no con los VA. Una UPS online de 3.000 VA entrega entre 2.400 y 3.000 W según el modelo.</li>
</ol>
<p><strong>Ejemplo:</strong> un servidor que consume 450 W, un switch de 60 W y un firewall de 40 W suman 550 W; con margen, 715 W. Una UPS online de 1 kVA (900 W) alcanza, pero deja poco tiempo de respaldo. Una de 2 o 3 kVA trabaja más descansada y dura más.</p>

<h2>Cuánto tiempo de respaldo pedir</h2>
<p>La UPS no está para que el servidor siga funcionando horas sin luz (eso es trabajo de una planta eléctrica), sino para que aguante los cortes cortos y, si el corte sigue, se apague de forma ordenada. En la práctica se pide:</p>
<ul>
<li><strong>Mínimo:</strong> el tiempo que tarda el servidor en apagarse limpio, más un margen. Suelen ser de 5 a 10 minutos.</li>
<li><strong>Si hay planta eléctrica:</strong> el tiempo que tarda la planta en arrancar y estabilizarse.</li>
<li><strong>Si quieres pasar cortes largos:</strong> una UPS que acepte bancos de baterías externos.</li>
</ul>
<p>Como referencia real, APC publica para su Easy UPS SRV3KA de 3.000 VA unos 4 minutos con la carga completa (2.400 W) y de 10 a 12 minutos con la mitad de la carga. Por eso conviene que la UPS no trabaje cerca del límite. Si necesitas más tiempo, el <a href="/producto/banco-baterias-powest-3kva-14">banco de baterías Powest para 3 kVA</a> amplía la autonomía de la UPS Powest. En <a href="/blog/cuanto-dura-una-ups-de-3-kva">cuánto dura una UPS de 3 kVA</a> está el cálculo completo.</p>

<h2>Apagado automático: el detalle que más se olvida</h2>
<p>Si el corte dura más que la batería y nadie está en la oficina, el servidor se apaga de golpe igual que sin UPS. Para evitarlo, la UPS tiene que avisarle al servidor que se está quedando sin batería:</p>
<ul>
<li><strong>Por USB o RS-232:</strong> sirve cuando hay un solo servidor conectado a la UPS.</li>
<li><strong>Por red con tarjeta SNMP:</strong> la UPS avisa a varios servidores y equipos a la vez, envía correos y se puede monitorear desde el navegador. Para las UPS Powest de rack existe la <a href="/producto/snmp-ups-rack-3-6-10-kva">tarjeta SNMP para 3, 6 y 10 kVA</a>.</li>
</ul>
<p>Configura el apagado con tiempo de sobra y pruébalo una vez desconectando la UPS de la pared.</p>

<h2>Torre o rack, 120 V o 220 V</h2>
<p>Si el servidor va en un gabinete, elige una UPS de formato rack o convertible para que quede en el mismo mueble. Ocupa 2 unidades (2U) en la mayoría de modelos de 1 a 3 kVA; en <a href="/blog/medidas-de-rack">medidas de rack</a> está cómo contar el espacio.</p>
<p>Hasta 3 kVA las UPS trabajan a 120 V con tomas normales. Desde 6 kVA es común que entrada y salida sean de 208 a 240 V, como en la <a href="/producto/ups-powest-6kva-rack-online">UPS Powest 6 kVA rack</a>, y eso pide revisar la instalación eléctrica con un electricista antes de comprar.</p>

<h2>Qué UPS mirar según el servidor</h2>
<table>
<thead><tr><th>Servidor y equipos</th><th>Capacidad orientativa</th><th>Dónde verla</th></tr></thead>
<tbody>
<tr><td>Un servidor torre pequeño o un NAS</td><td>1 a 1,5 kVA online</td><td><a href="/categoria/ups/1-kva">UPS 1 kVA</a></td></tr>
<tr><td>Un servidor de rack con switch y firewall</td><td>2 a 3 kVA online</td><td><a href="/categoria/ups/3-kva">UPS 3 kVA</a></td></tr>
<tr><td>Varios servidores o un rack lleno</td><td>6 kVA online, a 208/220 V</td><td><a href="/categoria/ups/6-kva">UPS 6 kVA</a></td></tr>
</tbody>
</table>
<p>Algunas referencias que solemos instalar con servidores: la <a href="/producto/ups-forza-atlas-3k-online">Forza Atlas 3K</a> (3.000 VA / 3.000 W, rack o torre de 2U), la <a href="/producto/ups-apc-easy-srv3ka-rack-3000v">APC Easy SRV3KA rack</a> (3.000 VA / 2.400 W, con rieles) y la <a href="/producto/ups-powest-3kva-online-rack">Powest 3 kVA online rack</a>. Los servidores están en la categoría de <a href="/categoria/servidores">servidores</a>.</p>$html$,
  $html$<h2>En resumen</h2>
<p>Para un servidor, la UPS correcta es online de doble conversión, dimensionada por el consumo real y con apagado automático configurado.</p>
<ul>
<li>Mide el consumo real del servidor; no sumes la potencia de las fuentes redundantes.</li>
<li>Deja un 30 % de margen sobre los vatios de la UPS.</li>
<li>Pide al menos el tiempo que tarda el servidor en apagarse limpio.</li>
<li>Conecta la UPS al servidor por USB o SNMP y prueba el apagado.</li>
</ul>
<h2>Preguntas frecuentes</h2>
<h3>¿Puedo usar una UPS interactiva para un servidor?</h3>
<p>Para un servidor de pruebas o uno que no es crítico, una interactiva con onda senoidal pura puede servir. Para un servidor de producción conviene una online, porque no tiene tiempo de transferencia y regula el voltaje todo el tiempo.</p>
<h3>¿De cuántos kVA debe ser la UPS para un servidor?</h3>
<p>Depende del consumo real, no del tamaño del servidor. Un servidor de rack con su switch y firewall suele quedar bien cubierto con una UPS online de 2 o 3 kVA; varios servidores en un rack lleno piden 6 kVA o más.</p>
<h3>¿La UPS apaga el servidor sola?</h3>
<p>Solo si están conectados por USB, RS-232 o red (SNMP) y el software de apagado está configurado. Sin esa conexión, el servidor se apaga de golpe cuando se agota la batería.</p>
<h3>¿Cada cuánto se cambian las baterías de la UPS de un servidor?</h3>
<p>Las baterías selladas de plomo-ácido de las UPS se cambian por lo general cada 3 a 5 años; el calor del cuarto acorta esa vida. La pantalla o el software de la UPS avisan cuando la batería falla la prueba.</p>$html$,
  $t$UPS para servidor: cómo elegir capacidad y tipo$t$, $t$Qué UPS comprar para un servidor: por qué online, cómo calcular los vatios reales, cuánto respaldo pedir y cuándo pasar a 6 kVA o a bancos externos.$t$,
  'Equipo Netpower IT', true, '2026-12-15T16:55:00.000Z'
),
(
  $t$medidas-de-rack$t$, $t$Medidas de un rack: unidades (U), ancho y fondo$t$, $t$medidas de rack$t$, ARRAY[$k$unidad de rack$k$, $k$rack 19 pulgadas$k$, $k$medidas rack$k$, $k$rack de comunicaciones medidas$k$, $k$gabinete rack$k$]::text[], $t$Redes e infraestructura$t$, $t$comercial$t$,
  $t$Un rack estándar mide 19 pulgadas (482,6 mm) de ancho de panel, su altura se cuenta en unidades (1U = 44,45 mm) y el fondo se elige según el equipo más profundo que vas a montar.$t$,
  $t$Comprar un gabinete que se queda corto de altura o de fondo es uno de los errores más caros al armar un cuarto de comunicaciones. Aquí verás qué es una unidad de rack, qué significan las medidas de un gabinete, cómo contar las U que necesitas y qué fondo pide cada tipo de equipo.$t$,
  $html$<h2>Qué es una unidad de rack (U)</h2>
<p>La altura de los racks y de los equipos que se montan en ellos se mide en <strong>unidades de rack</strong>, que se escriben <strong>U</strong> (o RU). Según el estándar EIA-310:</p>
<ul>
<li><strong>1U = 1,75 pulgadas = 44,45 mm</strong> de altura.</li>
<li>Un equipo de 2U ocupa 88,9 mm; uno de 4U, 177,8 mm.</li>
<li>Cada U tiene tres perforaciones por lado en los parales, así que es fácil contar el espacio libre en el gabinete.</li>
</ul>
<p>Un gabinete de 42U, por ejemplo, tiene 42 unidades útiles en sus parales; la altura exterior del mueble es mayor porque suma techo, base y ruedas o patas.</p>

<h2>Qué significa 19 pulgadas</h2>
<p>"Rack de 19 pulgadas" se refiere al <strong>ancho del panel frontal</strong> de los equipos: 482,6 mm, contando las orejas por donde se atornillan. El espacio libre entre los parales es de unos 450 mm. Switches, patch panels, servidores, UPS de rack, bandejas y multitomas usan este mismo ancho, por eso un equipo de una marca encaja en el gabinete de otra.</p>
<p>El ancho exterior del gabinete es otra cosa: suele ser de 60 cm, o de 80 cm cuando se quiere espacio a los lados para pasar y organizar cables.</p>

<h2>Cómo leer las medidas de un gabinete</h2>
<p>Los gabinetes se describen con tres números: <strong>ancho x fondo x altura en U</strong>. Así están nombrados los de nuestro catálogo:</p>
<table>
<thead><tr><th>Tipo</th><th>Medidas (ancho x fondo, altura)</th><th>Uso típico</th></tr></thead>
<tbody>
<tr><td>Gabinete de pared abierto</td><td>51 x 36 cm, 6U</td><td>Patch panel y switch en oficina pequeña</td></tr>
<tr><td>Gabinete de pared cerrado</td><td>60 x 35 cm (5U) y 60 x 50 cm (6U, 9U, 11U)</td><td>Red de una sede, NVR de cámaras</td></tr>
<tr><td>Gabinete de piso</td><td>60 x 60 cm, de 14U a 45U</td><td>Red, cámaras y equipos poco profundos</td></tr>
<tr><td>Gabinete de piso profundo</td><td>60 x 80 cm y 80 x 100 cm, de 34U a 45U</td><td>Servidores de rack y UPS</td></tr>
</tbody>
</table>
<p>Todos están en la categoría de <a href="/categoria/infraestructura-tic/gabinetes-rack">gabinetes y racks de comunicaciones</a>.</p>

<h2>Cómo calcular cuántas U necesitas</h2>
<ol>
<li>Haz la lista de equipos y anota la altura de cada uno en la ficha. Referencias comunes: patch panel de 24 puertos, 1U; switch de 24 o 48 puertos, 1U; organizador horizontal, 1U o 2U; servidor de rack, 1U o 2U; UPS de 1 a 3 kVA de rack, 2U; bandeja para equipos que no son de rack, 1U o 2U.</li>
<li>Suma las U.</li>
<li>Agrega al menos un 30 % de espacio libre para crecer y para dejar huecos de ventilación.</li>
<li>Elige el gabinete con la altura inmediatamente superior.</li>
</ol>
<p><strong>Ejemplo:</strong> 2 patch panels (2U), 2 organizadores (2U), 2 switches (2U), una bandeja para el NVR (2U) y una UPS de rack (2U) suman 10U. Con margen, 13U: un gabinete de piso de 14U, o uno de 20U si piensas agregar un servidor.</p>

<h2>Qué fondo elegir</h2>
<p>El fondo lo decide el equipo más profundo:</p>
<ul>
<li><strong>Solo red (patch panels y switches):</strong> 35 a 60 cm alcanza.</li>
<li><strong>NVR, routers y equipos de escritorio:</strong> van sobre una bandeja; la <a href="/producto/bandeja-sencilla-ventilada-1-u">bandeja de 1U x 35 cm</a> sirve en gabinetes poco profundos y la <a href="/producto/bandeja-completa-ventilada-1-u-3">de 1U x 65 cm ajustable</a> en los de piso.</li>
<li><strong>Servidores y UPS de rack:</strong> suelen medir más de 60 cm de fondo, así que lo normal es un gabinete de 80 o 100 cm. Confirma la profundidad en la ficha del servidor antes de comprar.</li>
</ul>
<p>Deja también espacio atrás para los cables de poder y para que salga el aire caliente.</p>

<h2>Lo que va dentro del gabinete</h2>
<p>Además de los equipos, un gabinete bien armado lleva organizadores de cable y una multitoma o PDU para repartir la energía. Para racks de 2 y 4 postes está el <a href="/producto/organizador-vertical-cables-al">organizador vertical APC AR8615</a>, y para la energía, PDU como la <a href="/producto/unidad-pdu-vetical-2g-rack-ap8">APC AP8932</a>, que se monta vertical y no ocupa U. Si el gabinete va a tener servidores, mira también <a href="/blog/ups-para-servidor">qué UPS elegir para un servidor</a>, y para el cableado, la guía de <a href="/blog/patch-panel-y-cable-utp">patch panel y cable UTP</a>.</p>$html$,
  $html$<h2>En resumen</h2>
<p>Las medidas de un rack se leen en tres datos: 19 pulgadas de ancho de panel, la altura en U (1U = 44,45 mm) y el fondo del gabinete.</p>
<ul>
<li>Suma las U de tus equipos y agrega un 30 % de espacio libre.</li>
<li>Elige el fondo por el equipo más profundo; para servidores, 80 o 100 cm.</li>
<li>Usa gabinete de pared para red y cámaras de una sede pequeña, y de piso para servidores.</li>
</ul>
<h2>Preguntas frecuentes</h2>
<h3>¿Cuánto mide 1U en centímetros?</h3>
<p>1U mide 4,445 cm de alto (1,75 pulgadas). Un equipo de 2U mide 8,89 cm y uno de 4U, 17,78 cm.</p>
<h3>¿Cuánto mide un rack de 42U?</h3>
<p>Tiene 42 unidades útiles, es decir 1,87 m de espacio para equipos en los parales. La altura exterior del gabinete es mayor porque suma el techo y la base; revísala en la ficha si el techo del cuarto es bajo.</p>
<h3>¿Todos los equipos de rack son de 19 pulgadas?</h3>
<p>En redes y servidores, sí: es el estándar EIA-310 y lo usan switches, patch panels, servidores y UPS de rack. Existen racks de 23 pulgadas en telecomunicaciones de operador, pero no son comunes en oficinas.</p>
<h3>¿Qué diferencia hay entre rack y gabinete?</h3>
<p>Un rack abierto es solo la estructura con los parales. Un gabinete es un rack cerrado con puertas y paredes, que protege los equipos del polvo y permite cerrar con llave.</p>$html$,
  $t$Medidas de un rack: unidades (U), ancho y fondo$t$, $t$Cuánto mide una unidad de rack, qué significa 19 pulgadas, qué fondo elegir y cómo calcular cuántas U necesita tu gabinete de comunicaciones.$t$,
  'Equipo Netpower IT', true, '2026-12-15T16:54:00.000Z'
),
(
  $t$bateria-12v-9ah$t$, $t$Batería 12V 9Ah para UPS: medidas, duración y reemplazo$t$, $t$bateria 12v 9ah$t$, ARRAY[$k$bateria para ups$k$, $k$bateria 12v 9ah precio$k$, $k$bateria sellada 12v 9ah$k$, $k$bateria ups 12v$k$]::text[], $t$Energía y respaldo$t$, $t$comercial$t$,
  $t$La batería 12V 9Ah es la batería sellada de plomo-ácido (VRLA/AGM) que usan la mayoría de UPS pequeñas y medianas; mide unos 151 x 65 x 94 mm, se cambia cada 3 a 5 años y se reemplaza por otra del mismo voltaje, tamaño y tipo de terminal.$t$,
  $t$Cuando una UPS empieza a pitar sin razón o se apaga apenas se va la luz, casi siempre el problema es la batería. Aquí verás qué significan los 12V y los 9Ah, qué medidas y terminales revisar, si puedes poner una de 9Ah donde había una de 7Ah y cuánto dura antes de cambiarla.$t$,
  $html$<h2>Qué significan 12V y 9Ah</h2>
<p><strong>12V</strong> es el voltaje nominal: cada batería tiene seis celdas de 2 V. <strong>9Ah</strong> (amperios hora) es la capacidad, y aquí hay un detalle que explica por qué las UPS duran poco a plena carga: esos 9Ah se miden descargando la batería en 20 horas, con una corriente de apenas 0,45 A.</p>
<p>Cuando la descarga es rápida, la capacidad útil baja. En la ficha técnica de una batería 12V 9Ah típica (UPG 40748) se ve así:</p>
<table>
<thead><tr><th>Tiempo de descarga</th><th>Capacidad útil</th></tr></thead>
<tbody>
<tr><td>20 horas</td><td>9,0 Ah</td></tr>
<tr><td>10 horas</td><td>8,3 Ah</td></tr>
<tr><td>5 horas</td><td>7,7 Ah</td></tr>
<tr><td>1 hora</td><td>5,4 Ah</td></tr>
</tbody>
</table>
<p>Una UPS descarga sus baterías en minutos, así que la energía que realmente aprovecha es bastante menor que los 108 Wh que da la cuenta de 12 V x 9 Ah. Por eso el tiempo de respaldo se toma de la tabla del fabricante de la UPS y no de una multiplicación.</p>

<h2>Medidas y terminales</h2>
<p>La batería 12V 9Ah tiene un formato casi universal:</p>
<ul>
<li><strong>Medidas:</strong> unos 151 mm de largo, 65 mm de ancho y 94 mm de alto (cerca de 100 mm contando los terminales).</li>
<li><strong>Peso:</strong> entre 2,3 y 2,5 kg.</li>
<li><strong>Terminales:</strong> tipo faston. El F1 es la lengüeta angosta (4,8 mm) y el F2, la ancha (6,3 mm). Las UPS usan casi siempre F2; revisa el conector de los cables de tu UPS antes de comprar.</li>
<li><strong>Tecnología:</strong> plomo-ácido regulada por válvula (VRLA) con separadores AGM. No necesita agua ni mantenimiento y se puede instalar en cualquier posición.</li>
</ul>
<p>Dos ejemplos de nuestro catálogo: la <a href="/producto/bateria-sellada-ups-forza-fu-2">Forza FUB-1290</a> (12V 9Ah, AGM) y la <a href="/producto/bateria-sellada-12v-9ah-ref-fl">FL1290GS</a> (12V 9Ah, terminal F2, unos 151 x 65 x 94 mm y 2,45 kg).</p>

<h2>¿Sirve una 12V 9Ah en lugar de una 12V 7Ah?</h2>
<p>En la mayoría de UPS, sí. Las baterías 12V 7Ah y 12V 9Ah suelen tener la misma caja de 151 x 65 mm, el mismo voltaje y los mismos terminales, y la de 9Ah da algo más de tiempo de respaldo. Antes de cambiarla revisa tres cosas:</p>
<ol>
<li>Que la altura entre en el compartimiento de la UPS.</li>
<li>Que el terminal sea el mismo (F1 o F2).</li>
<li>Que, si la UPS lleva dos o más baterías, cambies todas al tiempo y por el mismo modelo. Una batería nueva junto a una vieja se desgasta más rápido.</li>
</ol>
<p>Lo que nunca se cambia es el voltaje: una UPS que pide baterías de 12V no funciona con una de 6V ni con una de litio de otro voltaje.</p>

<h2>Cuánto dura una batería de UPS y cómo saber si está mala</h2>
<p>Una batería sellada de plomo-ácido en una UPS dura por lo general de <strong>3 a 5 años</strong>. El calor es lo que más la acorta: cada grado por encima de 25 °C le resta vida, así que una UPS en un cuarto cerrado y caliente necesitará baterías antes. También pierde carga guardada: según la misma ficha de UPG, después de 6 meses sin cargar le queda cerca del 83 % y al año, cerca del 64 %.</p>
<p>Señales de que hay que cambiarla:</p>
<ul>
<li>La UPS pita o marca falla de batería en la prueba automática.</li>
<li>Se apaga apenas se va la luz, aunque antes aguantaba varios minutos.</li>
<li>La batería está hinchada o deformada. En ese caso, desconéctala y cámbiala cuanto antes.</li>
</ul>

<h2>Qué batería pide cada UPS</h2>
<p>Las UPS interactivas de 500 a 1.000 VA suelen llevar una sola batería 12V 7Ah o 9Ah. Las de 1.500 VA en adelante y las online llevan dos o más en serie, y las grandes usan bancos completos que se venden como kit, como el <a href="/producto/kit-baterias-ups-3kva-rack">kit de baterías para UPS de 3 kVA rack</a>. En la categoría de <a href="/categoria/baterias-ups">baterías para UPS</a> están todas; si no sabes cuál lleva tu equipo, el modelo de la UPS basta para decírtelo.</p>
<p>Si tu UPS ya tiene varios años y las baterías no dan, compara el costo de cambiarlas con el de una nueva: en una <a href="/categoria/ups/1-kva">UPS de 1 kVA</a> a veces conviene renovar el equipo completo.</p>$html$,
  $html$<h2>En resumen</h2>
<p>La batería 12V 9Ah es el repuesto más común de las UPS: se elige por voltaje, medidas y terminal, y se cambia cada 3 a 5 años.</p>
<ul>
<li>Revisa las medidas (151 x 65 x 94 mm) y el terminal (F1 o F2) de la batería actual.</li>
<li>Puedes usar 9Ah donde había 7Ah si cabe y el terminal coincide.</li>
<li>Si la UPS lleva varias baterías, cámbialas todas al tiempo.</li>
<li>Mantén la UPS en un lugar fresco para que la batería dure más.</li>
</ul>
<h2>Preguntas frecuentes</h2>
<h3>¿Cuánto dura una batería 12V 9Ah en una UPS?</h3>
<p>En años, de 3 a 5 con temperatura normal. En minutos de respaldo depende de la carga: el dato correcto está en la tabla de autonomía del fabricante de la UPS.</p>
<h3>¿Una batería 12V 9Ah sirve para cualquier UPS?</h3>
<p>Sirve para las UPS que usan baterías de 12V con caja de 151 x 65 mm y el mismo terminal. Las UPS que llevan varias baterías necesitan el mismo número y todas iguales.</p>
<h3>¿Se puede cargar una batería de UPS que estuvo guardada?</h3>
<p>Sí, si no se descargó por completo durante mucho tiempo. Una batería que pasó meses descargada puede no recuperar su capacidad; en ese caso hay que cambiarla.</p>
<h3>¿Qué diferencia hay entre una batería AGM y una de gel?</h3>
<p>Las dos son selladas y sin mantenimiento. La AGM entrega mejor las descargas rápidas, por eso es la que usan las UPS; la de gel se usa más en sistemas solares de ciclo profundo.</p>$html$,
  $t$Batería 12V 9Ah para UPS: medidas y cuándo cambiarla$t$, $t$Medidas, terminales y vida útil de la batería 12V 9Ah para UPS, cómo saber si sirve en lugar de la 12V 7Ah y cuándo hay que cambiarla.$t$,
  'Equipo Netpower IT', true, '2026-12-15T16:53:00.000Z'
),
(
  $t$inversor-hibrido$t$, $t$Inversor híbrido: qué es y cómo elegirlo$t$, $t$inversor hibrido$t$, ARRAY[$k$inversor hibrido 5kw$k$, $k$inversor solar hibrido$k$, $k$inversor hibrido sin baterias$k$, $k$inversor on grid$k$]::text[], $t$Energía solar$t$, $t$comercial$t$,
  $t$Un inversor híbrido es el equipo que combina en un solo aparato los paneles solares, las baterías y la red eléctrica: usa primero la energía solar, guarda en baterías lo que sobra y, a diferencia de un inversor on-grid, puede seguir alimentando la casa o la oficina cuando se va la luz.$t$,
  $t$La pregunta que más recibimos sobre energía solar es si el sistema sigue funcionando cuando se va la luz. La respuesta depende del inversor. Aquí verás qué es un inversor híbrido, en qué se diferencia de uno on-grid y de uno off-grid, cómo calcular la potencia que necesitas y qué revisar antes de comprar.$t$,
  $html$<h2>On-grid, off-grid e híbrido: la diferencia</h2>
<p>Todo sistema solar necesita un inversor, porque los paneles y las baterías entregan corriente continua y los equipos de la casa o la oficina usan corriente alterna. Hay tres tipos:</p>
<table>
<thead><tr><th>Tipo</th><th>Baterías</th><th>¿Funciona si se va la luz?</th><th>Para qué sirve</th></tr></thead>
<tbody>
<tr><td>On-grid (conectado a la red)</td><td>No</td><td>No</td><td>Bajar la factura de energía</td></tr>
<tr><td>Off-grid (aislado)</td><td>Sí</td><td>Sí, no depende de la red</td><td>Lugares sin red eléctrica</td></tr>
<tr><td>Híbrido</td><td>Sí (en la mayoría)</td><td>Sí, con las baterías</td><td>Ahorrar y tener respaldo</td></tr>
</tbody>
</table>
<p>El punto clave: un inversor <strong>on-grid se apaga cuando falla la red</strong>. Es una protección obligatoria llamada anti-isla, que evita enviar energía a las líneas mientras los técnicos las reparan. Por eso, con un sistema on-grid, aunque haya sol, la casa se queda sin luz durante un corte.</p>

<h2>Cómo funciona un inversor híbrido</h2>
<p>Un inversor híbrido trae en el mismo equipo un controlador de carga solar (normalmente MPPT), un cargador de baterías desde la red y el inversor. Se configura con un orden de prioridad, por ejemplo:</p>
<ol>
<li>De día, los equipos usan la energía de los paneles.</li>
<li>Lo que sobra carga las baterías.</li>
<li>De noche, o cuando se va la luz, los equipos toman energía de las baterías.</li>
<li>Si las baterías se agotan, el inversor toma energía de la red y las recarga.</li>
</ol>
<p>En el mercado colombiano el nombre "híbrido" se usa para dos cosas. Los equipos "todo en uno" que combinan paneles, baterías y red pero no envían excedentes a la red, y los híbridos que además pueden inyectar a la red lo que sobra. Si quieres entregar excedentes, el equipo tiene que permitirlo y la conexión se tramita ante el operador de red según la Resolución CREG 174 de 2021.</p>

<h2>Cómo calcular la potencia</h2>
<p>La potencia del inversor (en kW o kVA) es lo que puede alimentar al mismo tiempo. Para calcularla:</p>
<ol>
<li>Haz la lista de lo que quieres tener encendido durante un corte: nevera, luces, computadores, router, televisor.</li>
<li>Suma los vatios de cada equipo.</li>
<li>Ten en cuenta los arranques: neveras, bombas y motores piden en el arranque varias veces su consumo normal.</li>
<li>Deja un margen de 25 a 30 %.</li>
</ol>
<p>Como orientación, un inversor de 1 kVA cubre luces, router, computador y televisor; uno de 3 kVA suma una nevera; los de 5 kW o más se usan en casas completas o negocios con más carga. Los equipos de 6 kVA o más suelen trabajar a 240 V o en fase partida (120/240 V), que es la instalación de muchas casas en Colombia.</p>
<p>La potencia del inversor no dice cuánto tiempo dura el respaldo: eso lo deciden las baterías. Y los paneles se dimensionan por la energía que consumes al día. Por eso conviene diseñar el sistema completo y no comprar el inversor solo.</p>

<h2>Qué revisar antes de comprar</h2>
<ul>
<li><strong>Onda senoidal pura:</strong> indispensable para computadores, neveras con inverter y equipos con motor.</li>
<li><strong>Voltaje de baterías:</strong> 12, 24 o 48 V. Cuanto más grande el sistema, mayor el voltaje, para manejar menos corriente.</li>
<li><strong>Tipo de batería compatible:</strong> plomo-ácido (AGM o gel) o litio (LiFePO4). El litio dura más ciclos pero el inversor tiene que soportarlo.</li>
<li><strong>Entrada de paneles:</strong> la potencia y el voltaje máximo de paneles que acepta el controlador MPPT.</li>
<li><strong>Ampliación:</strong> algunos modelos se conectan en paralelo para sumar potencia más adelante. Para los híbridos Powest de 6 kVA existe el <a href="/producto/kit-paralelo-ups-hibrida-6kva">kit de paralelo ACCPARAL-9352</a>.</li>
<li><strong>Monitoreo:</strong> pantalla, aplicación o tarjeta de comunicación para ver producción y consumo.</li>
</ul>

<h2>Qué tenemos en Netpower</h2>
<p>El <a href="/producto/inversor-solar-all-in-one-1kva">inversor solar All In One de 1 kVA</a> funciona como híbrido para cargas pequeñas: integra controlador solar, cargador desde la red e inversor de onda senoidal pura (1.000 VA / 800 W), y trabaja con baterías de 12 o 24 V según la variante. Los <a href="/producto/inversor-solar-all-in-one-3kva">All In One de 3 kVA</a>, <a href="/producto/inversor-solar-all-in-one-6kva">6 kVA</a> y <a href="/producto/inversor-solar-all-in-one-12kv">12 kVA</a> que vendemos son on-grid: bajan la factura, pero se apagan cuando falla la red.</p>
<p>Si lo que buscas es respaldo para equipos de oficina y no ahorro en la factura, una UPS puede ser la solución más simple: mira <a href="/blog/regulador-de-voltaje-o-ups">regulador de voltaje o UPS</a>. Y para decidir si te conviene un sistema con baterías, lee <a href="/blog/paneles-solares-con-baterias-o-a-la-red">paneles solares con baterías o conectados a la red</a>. Todo el catálogo está en <a href="/categoria/energia-solar">energía solar</a>.</p>$html$,
  $html$<h2>En resumen</h2>
<p>Un inversor híbrido ahorra energía como uno on-grid y además da respaldo con baterías cuando se va la luz.</p>
<ul>
<li>Si solo quieres bajar la factura, basta un on-grid; si quieres respaldo, necesitas híbrido u off-grid.</li>
<li>Calcula la potencia por lo que quieres tener encendido al mismo tiempo, con margen para los arranques.</li>
<li>El tiempo de respaldo lo dan las baterías, no el inversor.</li>
<li>Para entregar excedentes a la red, el equipo debe permitirlo y la conexión se tramita ante el operador de red.</li>
</ul>
<h2>Preguntas frecuentes</h2>
<h3>¿Un inversor híbrido funciona sin baterías?</h3>
<p>Algunos modelos sí funcionan sin baterías, alimentando los equipos con los paneles y la red, pero sin baterías no hay respaldo cuando se va la luz. Revisa en la ficha si el modelo lo permite.</p>
<h3>¿Qué pasa con un inversor on-grid cuando se va la luz?</h3>
<p>Se apaga, aunque haya sol. Es la protección anti-isla, obligatoria para no enviar energía a la red mientras está en reparación.</p>
<h3>¿De cuántos kW debe ser el inversor híbrido para una casa?</h3>
<p>Depende de lo que quieras tener encendido al mismo tiempo. Para luces, computador, router y televisor alcanza 1 kVA; con nevera, 3 kVA; para una casa completa con más carga se usan equipos de 5 kW o más.</p>
<h3>¿Puedo vender a la red la energía que sobra?</h3>
<p>Sí, si el inversor permite inyectar a la red y la conexión se aprueba ante el operador de red según la Resolución CREG 174 de 2021. Los equipos que solo funcionan aislados de la red no lo permiten.</p>$html$,
  $t$Inversor híbrido: qué es, diferencias y cómo elegirlo$t$, $t$Qué es un inversor híbrido, en qué se diferencia de uno on-grid y off-grid, cómo calcular su potencia y qué revisar antes de comprarlo en Colombia.$t$,
  'Equipo Netpower IT', true, '2026-12-15T16:52:00.000Z'
),
(
  $t$cuanto-dura-una-ups-de-3-kva$t$, $t$¿Cuánto dura una UPS de 3 kVA sin luz?$t$, $t$ups 3kva$t$, ARRAY[$k$cuanto dura una ups$k$, $k$ups 3kva cuanto dura$k$, $k$autonomia ups 3kva$k$, $k$ups 3000va$k$]::text[], $t$Energía y respaldo$t$, $t$comercial$t$,
  $t$Una UPS de 3 kVA con sus baterías internas dura por lo general entre 3 y 5 minutos a plena carga y entre 10 y 15 minutos a media carga; con menos carga o con bancos de baterías externos, el tiempo sube a media hora o más.$t$,
  $t$La UPS de 3 kVA es la más buscada para proteger servidores, racks de red y equipos de laboratorio, y la primera pregunta siempre es cuánto aguanta. Aquí verás tiempos reales publicados por los fabricantes, por qué la autonomía depende tanto de la carga, cómo estimar la tuya y cómo ampliarla.$t$,
  $html$<h2>Tiempos reales de una UPS de 3 kVA</h2>
<p>El tiempo de respaldo (la autonomía) siempre se da para una carga determinada. Estos son datos publicados en las fichas de modelos de 3 kVA que vendemos:</p>
<table>
<thead><tr><th>UPS</th><th>Potencia</th><th>A plena carga</th><th>A media carga</th></tr></thead>
<tbody>
<tr><td><a href="/producto/apc-easy-srv3ka-3000va-torre">APC Easy SRV3KA torre</a></td><td>3.000 VA / 2.400 W</td><td>Unos 4 minutos</td><td>De 10 a 12 minutos</td></tr>
<tr><td><a href="/producto/ups-apc-easy-srv3ka-rack-3000v">APC Easy SRV3KA rack</a></td><td>3.000 VA / 2.400 W</td><td>Unos 4 minutos</td><td>De 10 a 12 minutos</td></tr>
</tbody>
</table>
<p>Fíjate en algo: al bajar la carga a la mitad, el tiempo no se duplica, casi se triplica. Eso pasa porque las baterías entregan más energía cuando se descargan despacio. Una batería 12V 9Ah, por ejemplo, entrega sus 9Ah en una descarga de 20 horas pero solo unos 5,4Ah si se descarga en una hora (lo explicamos en <a href="/blog/bateria-12v-9ah">batería 12V 9Ah</a>).</p>
<p>La conclusión práctica: <strong>una UPS de 3 kVA cargada a la mitad dura mucho más que una de 1,5 kVA al tope</strong>. Comprar con margen no es desperdicio, es tiempo de respaldo.</p>

<h2>Cómo estimar cuánto te va a durar a ti</h2>
<ol>
<li>Suma los vatios reales de lo que conectas a la UPS. En servidores, mira el consumo en la consola de administración, no la potencia de la fuente.</li>
<li>Divide ese total por los vatios de la UPS para saber qué porcentaje de carga tendrá. Por ejemplo, 1.200 W en una UPS de 2.400 W es media carga.</li>
<li>Busca en la tabla de autonomía del fabricante el tiempo para ese porcentaje. Todos los fabricantes la publican en la ficha o en su calculadora.</li>
</ol>
<p>No calcules el tiempo multiplicando voltios por amperios hora de las baterías: da números muy optimistas, porque no cuenta que las baterías rinden menos en descargas rápidas ni las pérdidas del inversor de la UPS.</p>

<h2>Qué cambia el tiempo de respaldo</h2>
<ul>
<li><strong>La carga:</strong> es lo que más pesa. A menor carga, más tiempo, y no en línea recta.</li>
<li><strong>La edad de las baterías:</strong> con los años pierden capacidad. Una UPS de 4 años puede durar la mitad que cuando era nueva.</li>
<li><strong>La temperatura:</strong> el calor acorta la vida de las baterías y el frío reduce lo que entregan en el momento.</li>
<li><strong>La tecnología:</strong> las UPS online consumen algo de energía en la doble conversión, pero a cambio entregan onda senoidal pura y 0 ms de transferencia. Para servidores siguen siendo la opción correcta.</li>
</ul>

<h2>Cómo ampliar la autonomía</h2>
<p>Si 10 minutos no te alcanzan, hay tres caminos:</p>
<ul>
<li><strong>Bajar la carga:</strong> conecta a la UPS solo lo que debe seguir encendido. La impresora láser, por ejemplo, no debería ir a la UPS.</li>
<li><strong>Agregar baterías externas:</strong> solo en modelos que lo permiten (suelen llamarse de "autonomía extendida"). Para la UPS Powest de 3 kVA está el <a href="/producto/banco-baterias-powest-3kva-14">banco de baterías Powest 3 kVA</a>, que según su ficha lleva el respaldo a unos 14 minutos en total junto con el banco interno, y el <a href="/producto/chasis-externo-powest-bateri-a">chasis externo para baterías de 1 a 3 kVA</a> con su <a href="/producto/cable-conexion-banco-baterias-2">cable de conexión</a>.</li>
<li><strong>Subir de capacidad:</strong> pasar a una <a href="/categoria/ups/6-kva">UPS de 6 kVA</a> deja la carga en un porcentaje más bajo y alarga el tiempo.</li>
</ul>
<p>Si el objetivo son horas de respaldo, la UPS ya no es la herramienta adecuada: lo que se usa es una planta eléctrica, con la UPS cubriendo los minutos mientras arranca, o un sistema con <a href="/blog/inversor-hibrido">inversor híbrido</a> y baterías.</p>

<h2>Qué UPS de 3 kVA elegir</h2>
<p>Para servidores y racks: una online de doble conversión, como la <a href="/producto/ups-forza-atlas-3k-online">Forza Atlas 3K</a> (3.000 VA / 3.000 W, rack o torre), la <a href="/producto/ups-online-forza-fdc-3011rul">Forza FDC-3011RUL</a> (3.000 W, certificación UL 1778) o la <a href="/producto/ups-online-powest-winner-3kva">Powest Winner 3 kVA</a> (2.700 W). Para equipos de oficina que toleran unos milisegundos de transferencia, una interactiva como la <a href="/producto/ups-interactiva-3000va-microne">Micronet 3000 VA</a> cuesta menos. Todas están en <a href="/categoria/ups/3-kva">UPS de 3 kVA</a>, y en <a href="/blog/ups-para-servidor">UPS para servidor</a> verás cómo elegir la capacidad paso a paso.</p>$html$,
  $html$<h2>En resumen</h2>
<p>Una UPS de 3 kVA dura unos minutos a plena carga y bastante más a media carga; la tabla de autonomía del fabricante es la única fuente confiable.</p>
<ul>
<li>Calcula el porcentaje de carga con los vatios reales de tus equipos.</li>
<li>Busca el tiempo en la tabla de autonomía del modelo.</li>
<li>Si no alcanza, baja la carga, agrega baterías externas o sube de capacidad.</li>
<li>Cambia las baterías cada 3 a 5 años para no perder autonomía.</li>
</ul>
<h2>Preguntas frecuentes</h2>
<h3>¿Cuántos minutos dura una UPS de 3 kVA?</h3>
<p>Con baterías internas, por lo general entre 3 y 5 minutos a plena carga y entre 10 y 15 minutos a media carga. Con poca carga o bancos externos puede pasar de media hora.</p>
<h3>¿Cuántos vatios aguanta una UPS de 3 kVA?</h3>
<p>Entre 1.800 y 3.000 W según el modelo. Las interactivas económicas rondan los 1.800 W; las online modernas entregan de 2.400 a 3.000 W.</p>
<h3>¿Cuánto dura la batería de una UPS de 3 kVA antes de cambiarla?</h3>
<p>Las baterías selladas de plomo-ácido duran de 3 a 5 años. En cuartos calientes duran menos.</p>
<h3>¿Puedo conectar una nevera a una UPS de 3 kVA?</h3>
<p>No es lo ideal: los motores piden mucha corriente al arrancar y descargan rápido las baterías. Para respaldar neveras y electrodomésticos se usa un inversor con baterías o una planta eléctrica.</p>$html$,
  $t$¿Cuánto dura una UPS de 3 kVA sin luz? Tiempos reales$t$, $t$Cuánto aguanta una UPS de 3 kVA con carga completa y con media carga, por qué el tiempo no baja en línea recta y cómo ampliarlo con baterías externas.$t$,
  'Equipo Netpower IT', true, '2026-12-15T16:51:00.000Z'
)
ON CONFLICT (slug) DO NOTHING;
