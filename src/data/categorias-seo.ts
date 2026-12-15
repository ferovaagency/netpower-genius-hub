// Textos SEO de las paginas de categoria (/categoria/:slug).
//
// Palabras clave elegidas con Ubersuggest (Colombia, es) el 26 nov 2026 y
// cruzadas con las consultas que ya traen impresiones en Search Console.
// Volumen mensual entre parentesis.
//
// Lo leen dos lugares:
//  - src/pages/ShopPage.tsx: titulo, meta descripcion, bloque de texto y FAQ.
//  - scripts/prerender.mjs: el mismo contenido en el HTML estatico.
// Por eso el objeto debe seguir siendo JSON valido (comillas dobles, sin
// comas finales ni comentarios dentro): el prerender lo parsea con JSON.parse.

export type CategoriaSeo = {
  keyword: string;
  metaTitle: string;
  metaDescription: string;
  html: string;
  faqs: { question: string; answer: string }[];
};

export const CATEGORIAS_SEO: Record<string, CategoriaSeo> = {
  "ups": {
    "keyword": "ups en colombia (1.600) · ups para computador (210) · ups online (260) · ups interactiva (260) · ups 3kva (390)",
    "metaTitle": "UPS en Colombia: Online e Interactivas | Netpower IT",
    "metaDescription": "UPS online e interactivas Forza, APC, CDP, SAT y Powest para computador, servidores y oficina. Desde mini UPS para router hasta 20 kVA. Envío a Colombia.",
    "html": "<h2>Cómo elegir una UPS</h2><p>Una UPS (sistema de alimentación ininterrumpida) mantiene encendidos tus equipos cuando se va la luz y los protege de picos y bajones de voltaje. Para elegirla hay que responder dos preguntas: qué vas a conectar y cuánto tiempo necesitas que aguante.</p><h3>UPS interactiva u online</h3><p>Una <strong>UPS interactiva</strong> deja pasar la energía de la red y entra a actuar cuando detecta una falla. Es la opción para un computador de escritorio, un punto de venta o un televisor. Una <strong>UPS online de doble conversión</strong> entrega siempre energía regenerada, con onda senoidal pura y 0 ms de transferencia: es la que piden los servidores, los equipos médicos y cualquier carga que no tolera ni un parpadeo.</p><h3>Qué capacidad necesito</h3><ul><li><strong>Router, módem o cámaras:</strong> una <a href=\"/producto/mini-ups-forza-dc-140usb-14w\">mini UPS para router</a> mantiene el Wi-Fi durante varias horas.</li><li><strong>Un computador de oficina:</strong> de 650 a 1.000 VA interactiva.</li><li><strong>Servidor pequeño o rack de red:</strong> de 1 a 3 kVA online, como la <a href=\"/producto/ups-online-monofasica-sat-uol3\">SAT UOL3000 de 3 kVA</a>.</li><li><strong>Data center o planta:</strong> de 6 a 20 kVA online bifásicas o trifásicas.</li></ul><p>Suma los vatios de lo que vas a conectar y elige una UPS con al menos un 30 % de margen. Si necesitas más autonomía, muchas UPS online aceptan <a href=\"/categoria/baterias-ups\">bancos de baterías externos</a>.</p>",
    "faqs": [
      { "question": "¿Cuál es la diferencia entre una UPS y un regulador de voltaje?", "answer": "El regulador corrige subidas y bajadas de voltaje, pero si se va la luz el equipo se apaga. La UPS hace eso mismo y además tiene baterías, así que el equipo sigue funcionando durante el corte." },
      { "question": "¿Cuánto dura encendido un computador con una UPS?", "answer": "Depende del consumo y de la capacidad de la batería. Una UPS interactiva de 1.000 VA suele dar entre 10 y 20 minutos a un computador de oficina, tiempo suficiente para guardar y apagar con seguridad." },
      { "question": "¿Qué UPS necesito para un servidor?", "answer": "Una UPS online de doble conversión, porque entrega onda senoidal pura sin tiempo de transferencia. Para un servidor con su switch, una de 1 a 3 kVA suele ser suficiente; escríbenos con la carga y te recomendamos la capacidad exacta." }
    ]
  },
  "reguladores-de-voltaje": {
    "keyword": "regulador de voltaje (14.800) · regulador de voltaje para nevera (1.900) · regulador de voltaje para pc (390) · regulador de voltaje para tv (320) · regulador de voltaje precio (210) · regulador de voltaje forza (210) · Ubersuggest Colombia, 15 dic 2026",
    "metaTitle": "Reguladores de Voltaje para PC, TV y Nevera | Netpower IT",
    "metaDescription": "Reguladores de voltaje Forza, CDP, Powest y Wattana de 600 a 3.600 VA para computador, oficina, televisor y electrodomésticos. Envío a toda Colombia.",
    "html": "<h2>Qué hace un regulador de voltaje</h2><p>La energía que llega al enchufe no siempre está en 120 voltios: sube, baja y trae picos cuando cae un rayo o vuelve la luz después de un corte. Un <strong>regulador de voltaje</strong> corrige esas subidas y bajones de forma automática y entrega a tus equipos un voltaje estable, así duran más y no se reinician ni se queman las fuentes de poder.</p><h3>Regulador de voltaje o UPS</h3><p>El regulador estabiliza el voltaje, pero no tiene batería: si se va la luz, el equipo se apaga. Una <a href=\"/categoria/ups\">UPS</a> hace lo mismo y además mantiene el equipo encendido durante el corte. Si lo que te preocupa son los bajones y picos de la red, basta un regulador; si no puedes perder lo que estás haciendo cuando se va la luz, necesitas una UPS.</p><h3>Qué capacidad necesito</h3><ul><li><strong>Computador de oficina con monitor:</strong> un regulador de 1.000 VA, como el <a href=\"/producto/forza-fvr-1011usb-volt-reg\">Forza FVR-1011</a> o el <a href=\"/producto/regulador-voltaje-escritorio-c\">CDP R2C-AVR1008</a>.</li><li><strong>Televisor, consola o equipo de sonido:</strong> de 1.000 a 1.200 VA.</li><li><strong>Varios equipos de un puesto de trabajo o electrodomésticos:</strong> de 2.000 a 3.600 VA, como el <a href=\"/producto/forza-avr-fvr-2201-2200va\">Forza FVR-2201</a> o el <a href=\"/producto/regulador-voltaje-wattana-2000\">Wattana de 2.000 VA</a>.</li></ul><p>Suma los vatios de lo que vas a conectar y elige un regulador con margen. Los equipos con motor o compresor, como neveras y aires acondicionados, consumen varias veces su potencia normal en el arranque; para ellos conviene sobredimensionar y consultarnos con la potencia que dice la placa del equipo.</p><h3>Tomas reguladas y tomas con supresión</h3><p>Muchos reguladores traen 8 tomas: unas reguladas, para el computador y el monitor, y otras solo con supresión de picos, para impresoras y cargadores. La impresora láser no debe ir en una toma regulada: su consumo al calentar es muy alto.</p><p>Manejamos reguladores <a href=\"/marcas/forza\">Forza</a>, <a href=\"/marcas/cdp\">CDP</a>, <a href=\"/marcas/powest\">Powest</a> y <a href=\"/marcas/wattana\">Wattana</a>. Si necesitas respaldo durante los cortes, mira las <a href=\"/categoria/ups\">UPS</a> y sus <a href=\"/categoria/baterias-ups\">baterías</a>.</p>",
    "faqs": [
      {
        "question": "¿Cuál es la diferencia entre un regulador de voltaje y una UPS?",
        "answer": "El regulador corrige subidas y bajones de voltaje, pero no tiene batería: si se va la luz, el equipo se apaga. La UPS regula y además mantiene el equipo encendido durante el corte."
      },
      {
        "question": "¿Qué regulador de voltaje necesito para un computador?",
        "answer": "Para un computador de escritorio con su monitor, un regulador de 1.000 VA es suficiente. Si vas a conectar también un televisor, parlantes u otro equipo, sube a 2.000 VA."
      },
      {
        "question": "¿Sirve un regulador de voltaje para una nevera?",
        "answer": "Sí, siempre que tenga la capacidad suficiente para el arranque del compresor, que consume varias veces la potencia normal de la nevera. Escríbenos con la potencia de la placa de tu nevera y te decimos qué regulador le sirve."
      },
      {
        "question": "¿Puedo conectar una impresora láser al regulador?",
        "answer": "No en una toma regulada. Las impresoras láser consumen mucho al calentar y pueden sobrecargar el regulador. Conéctala en una toma con solo supresión de picos o directo a la pared."
      }
    ]
  },
  "baterias-ups": {
    "keyword": "bateria ups (480) · baterias para ups (320) · batería para ups (260) · batería 12v 9ah para ups (140)",
    "metaTitle": "Baterías para UPS 12V y Bancos Externos | Netpower IT",
    "metaDescription": "Baterías selladas para UPS de 12V (4,5Ah, 9Ah, 12Ah, 100Ah) y bancos de baterías externos Powest para más autonomía. Envío a toda Colombia.",
    "html": "<h2>Baterías de reemplazo para UPS</h2><p>La batería es la parte de la UPS que se desgasta: una batería sellada de plomo-ácido dura en promedio de 3 a 5 años, según la temperatura y la cantidad de cortes. Cuando la UPS empieza a pitar sin razón, se apaga apenas se va la luz o el indicador de batería se enciende, casi siempre es hora de cambiarla.</p><h3>Cómo encontrar la batería correcta</h3><ul><li><strong>Voltaje:</strong> casi todas las UPS de oficina usan baterías de 12V.</li><li><strong>Capacidad (Ah):</strong> la de 7Ah y la de 9Ah son las más comunes en UPS de 500 a 1.500 VA; la de 4,5Ah se usa en equipos pequeños.</li><li><strong>Tamaño y terminal:</strong> deben coincidir con el compartimiento de la UPS. Revisa la etiqueta de la batería que vas a cambiar.</li></ul><p>Tenemos <a href=\"/marcas/forza\">baterías selladas Forza</a> de 12V en 4,5Ah y 9Ah, baterías de 12Ah y de 100Ah, y baterías de ciclo profundo para sistemas solares.</p><h3>Bancos de baterías externos</h3><p>Si la autonomía de tu UPS no alcanza, un banco de baterías externo la multiplica. Los bancos Powest vienen armados para 5, 10, 15 y 30 minutos de respaldo según la UPS. Dinos el modelo de tu <a href=\"/categoria/ups\">UPS</a> y cuánto tiempo necesitas, y te decimos qué banco le sirve.</p>",
    "faqs": [
      { "question": "¿Cada cuánto se cambia la batería de una UPS?", "answer": "Cada 3 a 5 años en condiciones normales. En lugares calurosos o con muchos cortes de luz puede durar menos." },
      { "question": "¿Puedo poner una batería de más amperios en mi UPS?", "answer": "Solo si tiene el mismo voltaje y cabe en el compartimiento. Una batería de 9Ah en lugar de 7Ah da algo más de autonomía, pero la UPS debe poder cargarla; si tienes duda, consúltanos con el modelo." },
      { "question": "¿Qué es un banco de baterías externo?", "answer": "Es un gabinete con baterías adicionales que se conecta a la UPS para alargar el tiempo de respaldo. Se usa en UPS online de varios kVA que alimentan servidores o equipos críticos." }
    ]
  },
  "servidores": {
    "keyword": "servidor rack (260) · servidor para empresa (50) · servidores hpe (30) · servidores (pos. 5,5 en Search Console)",
    "metaTitle": "Servidores HPE ProLiant y Lenovo para Empresas | Netpower IT",
    "metaDescription": "Servidores HPE ProLiant DL380, DL360, ML350, MicroServer y Lenovo ThinkSystem en rack o torre. Cotiza la configuración para tu empresa en Colombia.",
    "html": "<h2>Servidores para empresas</h2><p>Un servidor centraliza los archivos, el ERP, la facturación electrónica, las bases de datos y las máquinas virtuales de una empresa. A diferencia de un computador de escritorio, está hecho para funcionar las 24 horas, con memoria con corrección de errores, discos intercambiables en caliente y fuentes redundantes.</p><h3>Servidor en torre o en rack</h3><p>Un <strong>servidor en torre</strong>, como el HPE ProLiant ML110 o ML350, o el MicroServer para oficinas pequeñas, se pone en el piso o sobre un escritorio y no necesita gabinete. Un <strong>servidor en rack</strong>, como el HPE ProLiant DL360, DL380 o el <a href=\"/producto/servidor-lenovo-thinksystem-sr\">Lenovo ThinkSystem SR630 V4</a>, se monta en un <a href=\"/categoria/infraestructura-tic\">gabinete de 19 pulgadas</a> junto con el switch y el patch panel, y ocupa 1U o 2U.</p><h3>Cómo dimensionarlo</h3><ul><li><strong>Usuarios y aplicaciones:</strong> no es lo mismo un servidor de archivos para 10 personas que un ERP con 50 usuarios simultáneos.</li><li><strong>Almacenamiento:</strong> cuántos TB necesitas hoy y en tres años, y con qué nivel de RAID.</li><li><strong>Virtualización:</strong> si vas a correr varias máquinas virtuales, prioriza núcleos y memoria.</li></ul><p>Los servidores se configuran a la medida, por eso se venden bajo cotización. Todo servidor debería ir con una <a href=\"/categoria/ups\">UPS online</a> y con sus <a href=\"/categoria/licencias\">licencias de software</a>.</p>",
    "faqs": [
      { "question": "¿Qué servidor necesita una pyme?", "answer": "Para una oficina de hasta unos 20 usuarios suele bastar un servidor en torre de un procesador, como el HPE ProLiant ML110 o el MicroServer. Si va a crecer o se instalará en rack, conviene un DL360 o DL380." },
      { "question": "¿Por qué los servidores no tienen precio publicado?", "answer": "Porque el precio cambia según el procesador, la memoria, los discos, la controladora y la garantía. Te armamos la configuración que necesitas y te enviamos la cotización." },
      { "question": "¿Qué diferencia hay entre Gen11 y Gen12 en HPE ProLiant?", "answer": "Gen12 es la generación más reciente, con procesadores Intel Xeon de última generación y mejoras de seguridad y eficiencia. Gen11 sigue siendo una opción sólida con muy buena relación costo-rendimiento." }
    ]
  },
  "energia-solar": {
    "keyword": "paneles solares (14.800) · precio paneles solares (2.400) · inversor solar (1.000) · baterias para paneles solares (880) · paneles solares en colombia (590)",
    "metaTitle": "Paneles Solares, Inversores y Baterías | Netpower IT",
    "metaDescription": "Paneles solares Powest monocristalinos de 40W a 550W, inversores solares all in one de 1 a 12 kVA y baterías de ciclo profundo. Envío a Colombia.",
    "html": "<h2>Energía solar para casa y empresa</h2><p>Un sistema solar tiene tres piezas: los <strong>paneles solares</strong>, que convierten la luz en electricidad; el <strong>inversor</strong>, que la transforma en corriente alterna para tus equipos; y, si quieres energía de noche o durante cortes, las <strong>baterías</strong>.</p><h3>Paneles solares</h3><p>Manejamos paneles monocristalinos Powest de 40W y 60W, útiles para iluminación y sistemas pequeños, y de 120W, 160W, 300W, 360W, 450W y 550W para instalaciones residenciales y comerciales. Los monocristalinos PERC rinden más por metro cuadrado, algo clave cuando el techo es pequeño.</p><h3>Inversores solares</h3><p>Los inversores all in one integran inversor, cargador y controlador en un solo equipo. Los hay de 1 kVA para una casa con consumos básicos y de 3, 6 y 12 kVA on-grid para hogares grandes, negocios y pequeñas industrias. También tenemos controladores de carga y conectores MC4.</p><h3>Baterías para paneles solares</h3><p>Un sistema solar necesita <strong>baterías de ciclo profundo</strong>, hechas para descargarse y recargarse a diario. Las baterías de gel y AGM de 12V y 100Ah o 250Ah son las más usadas. Mira también nuestras <a href=\"/categoria/baterias-ups\">baterías de 12V</a>.</p><h3>Cómo dimensionar tu sistema</h3><p>Parte de tu consumo en kWh al mes (está en tu factura de energía) y de las horas de sol de tu ciudad. Con esos dos datos calculamos cuántos paneles, qué inversor y cuántas baterías necesitas.</p>",
    "faqs": [
      { "question": "¿Cuántos paneles solares necesita una casa en Colombia?", "answer": "Depende del consumo. Una casa que gasta 200 kWh al mes necesita en promedio entre 4 y 6 paneles de 450 a 550W, según las horas de sol de la ciudad. Envíanos tu factura y lo calculamos." },
      { "question": "¿Qué diferencia hay entre un sistema on-grid y uno con baterías?", "answer": "Un sistema on-grid se conecta a la red y reduce la factura, pero se apaga si se va la luz. Un sistema con baterías (híbrido u off-grid) guarda energía para la noche y para los cortes." },
      { "question": "¿Qué batería sirve para paneles solares?", "answer": "Una batería de ciclo profundo, de gel o AGM, de 12V. Las baterías comunes de carro o de UPS no están hechas para descargas diarias y se dañan rápido en un sistema solar." }
    ]
  },
  "monitores": {
    "keyword": "monitor 24 pulgadas (1.900) · monitor para computador (590) · monitor 24 pulgadas hp (210) · monitor benq (pos. 2,2 en Search Console)",
    "metaTitle": "Monitores de 24 y 27 Pulgadas Full HD | Netpower IT",
    "metaDescription": "Monitores de 22, 24, 27 y 32 pulgadas Full HD con panel IPS: BenQ, HP, ASUS, Dahua, AOC, LG, ViewSonic y Caixun. Garantía y envío a Colombia.",
    "html": "<h2>Cómo elegir un monitor para computador</h2><p>Un buen monitor cambia la forma de trabajar: menos cansancio visual, más espacio para varias ventanas y colores más fieles. Para elegirlo, fíjate en cuatro cosas.</p><h3>Tamaño</h3><p>El <strong>monitor de 24 pulgadas</strong> es el más vendido para oficina: cabe en cualquier escritorio y con Full HD se ve nítido a la distancia normal de trabajo. Los de <strong>27 pulgadas</strong> dan más espacio para hojas de cálculo y diseño, y los de 22 pulgadas sirven en puestos pequeños o recepciones.</p><h3>Tipo de panel</h3><p>Los paneles <strong>IPS</strong> mantienen los colores estables desde cualquier ángulo, algo que se nota al compartir pantalla o al usar dos monitores juntos. Casi todos los modelos que vendemos son IPS.</p><h3>Frecuencia</h3><p>60Hz alcanza para ofimática. Con 75Hz o 100Hz el movimiento del mouse y el desplazamiento de páginas se ven más fluidos, y además sirven para juegos casuales.</p><h3>Conexiones y extras</h3><p>Revisa que tenga la entrada de tu equipo: HDMI para portátiles y PC actuales, VGA para equipos antiguos y DisplayPort en algunos modelos. Si trabajas muchas horas, busca tecnologías de cuidado visual como el Eye-Care del <a href=\"/producto/monitor-ben-q-24-gw2480-fhd-hd\">BenQ GW2480</a>. Para más espacio de trabajo, el <a href=\"/producto/monitor-caixun-27-c27x3f-fhd-h\">Caixun C27X3F de 27 pulgadas</a> llega a 100Hz y trae parlantes.</p><p>Complementa tu puesto con un <a href=\"/categoria/accesorios\">combo de teclado y mouse</a>.</p>",
    "faqs": [
      { "question": "¿Qué monitor de 24 pulgadas es mejor para oficina?", "answer": "Uno con panel IPS, resolución Full HD y alguna tecnología de cuidado visual (sin parpadeo y con filtro de luz azul). El BenQ GW2480 y el HP V24i son buenos ejemplos." },
      { "question": "¿Full HD es suficiente en 27 pulgadas?", "answer": "Para ofimática, navegación y video, sí, a la distancia normal de un escritorio. Para edición de fotos o trabajo muy cerca de la pantalla conviene una resolución mayor." },
      { "question": "¿Puedo conectar el monitor a mi portátil?", "answer": "Sí, por HDMI, que traen casi todos los portátiles. Si tu portátil solo tiene USB-C, necesitas un adaptador USB-C a HDMI." }
    ]
  },
  "licencias": {
    "keyword": "licencia office (2.900) · licencia office 365 (2.900) · licencia windows 11 pro (1.300) · comprar licencia office (320) · licencia office 365 precio colombia (170)",
    "metaTitle": "Licencias Office 365 y Windows 11 Pro | Netpower IT",
    "metaDescription": "Licencias originales de Microsoft 365 Personal, Family, Apps for Business y Business Standard, y Windows 11 Pro OEM. Entrega digital en Colombia.",
    "html": "<h2>Licencias de Microsoft originales</h2><p>Una licencia original te da actualizaciones de seguridad, soporte del fabricante y tranquilidad ante una auditoría. Las claves piratas o “de por vida” muy baratas suelen bloquearse a los pocos meses y dejan el equipo expuesto.</p><h3>¿Qué licencia de Office necesito?</h3><ul><li><strong>Microsoft 365 Personal:</strong> un usuario, hasta 5 dispositivos a la vez (PC, Mac, tablet y celular), con Word, Excel, PowerPoint, Outlook y 1 TB en OneDrive.</li><li><strong>Microsoft 365 Family:</strong> lo mismo para hasta 6 usuarios, cada uno con su propio 1 TB.</li><li><strong>Microsoft 365 Apps for Business:</strong> las aplicaciones de escritorio para empresas, con OneDrive, sin correo corporativo.</li><li><strong>Microsoft 365 Business Standard:</strong> aplicaciones de escritorio más correo empresarial con tu dominio, Teams y SharePoint.</li></ul><p>Las licencias de Microsoft 365 son suscripciones anuales: se renuevan cada año y siempre tienes la versión más reciente.</p><h3>Windows 11 Pro</h3><p>Windows 11 Pro agrega sobre la versión Home funciones pensadas para empresas: cifrado BitLocker, unión a dominio, escritorio remoto y administración de políticas. La licencia OEM queda asociada al equipo donde se instala por primera vez.</p><p>Todas las licencias se entregan de forma digital. Si vas a montar un <a href=\"/categoria/servidores\">servidor</a> o renovar los computadores de tu empresa, cotiza las licencias en el mismo pedido.</p>",
    "faqs": [
      { "question": "¿La licencia de Office 365 es de por vida?", "answer": "No. Microsoft 365 es una suscripción anual que se renueva cada año. A cambio, siempre tienes la última versión, actualizaciones y almacenamiento en OneDrive." },
      { "question": "¿Qué diferencia hay entre Microsoft 365 Personal y Family?", "answer": "Personal es para un usuario y Family para hasta 6 usuarios. Ambas incluyen las mismas aplicaciones y 1 TB en la nube por usuario." },
      { "question": "¿Qué significa que Windows 11 Pro sea OEM?", "answer": "Que la licencia queda ligada al primer equipo donde se activa. Es la forma más económica de licenciar un computador nuevo o recién armado." }
    ]
  },
  "infraestructura-tic": {
    "keyword": "patch panel (2.400) · cable utp cat 6 (720) · patch panel 24 puertos (480) · gabinete rack (260) · cable utp cat 6 exterior (170)",
    "metaTitle": "Cable UTP, Patch Panel y Gabinetes Rack | Netpower IT",
    "metaDescription": "Cableado estructurado: cable UTP cat 5e, 6 y 6A en bobinas de 305 m, patch panel de 24 puertos, jacks, patch cords y gabinetes rack. Envío a Colombia.",
    "html": "<h2>Cableado estructurado para tu red</h2><p>La red de una oficina depende tanto del cableado como de los equipos. Un cableado bien hecho, con cable de la categoría correcta, patch panel y gabinete ordenado, evita caídas, facilita encontrar fallas y aguanta los cambios de los próximos años.</p><h3>Cable UTP: cat 5e, cat 6 o cat 6A</h3><ul><li><strong>Cat 5e:</strong> hasta 1 Gbps. Sirve para redes pequeñas y cámaras.</li><li><strong>Cat 6:</strong> 1 Gbps con más margen y hasta 10 Gbps en tramos cortos. Es el estándar actual para oficinas.</li><li><strong>Cat 6A:</strong> 10 Gbps en los 100 metros. Recomendado para data centers y redes nuevas que deben durar.</li></ul><p>Usa <strong>cable outdoor</strong> en tramos exteriores y <strong>LSZH</strong> (libre de halógenos) en edificios donde la norma lo pide. Lo vendemos en bobinas de 305 metros.</p><h3>Patch panel, jacks y patch cords</h3><p>El <strong>patch panel de 24 puertos</strong> recibe en el gabinete todos los cables que vienen de los puestos de trabajo; desde ahí, <strong>patch cords</strong> cortos los conectan al switch. Cada puesto lleva un <strong>jack</strong> y su face plate. Todos los elementos deben ser de la misma categoría que el cable.</p><h3>Gabinetes rack</h3><p>Los gabinetes de piso de 34U, 40U y 45U, en fondos de 60, 80 y 100 cm, alojan patch panels, switches, <a href=\"/categoria/servidores\">servidores</a> y la <a href=\"/categoria/ups\">UPS</a>. Agrega organizadores, tapas ciegas, kit de ventilación y barraje a tierra para un montaje ordenado y seguro.</p>",
    "faqs": [
      { "question": "¿Qué cable UTP es mejor, cat 6 o cat 6A?", "answer": "Para una oficina estándar, cat 6 es suficiente. Si la red debe soportar 10 Gbps en toda su extensión o es un proyecto nuevo pensado a largo plazo, conviene cat 6A." },
      { "question": "¿Para qué sirve un patch panel?", "answer": "Organiza en un solo punto todos los cables que llegan de los puestos de trabajo. Así, para cambiar o probar una conexión se mueve un patch cord en el gabinete y no hay que tocar el cableado de la pared." },
      { "question": "¿De qué tamaño debe ser el gabinete rack?", "answer": "Suma las unidades (U) de todo lo que vas a montar y deja al menos un 30 % libre para crecer. Si vas a poner servidores, elige fondo de 80 o 100 cm." }
    ]
  },
  "accesorios": {
    "keyword": "mouse inalambrico (9.900) · disco duro externo (8.100) · teclado y mouse inalambrico (2.900) · combo teclado y mouse (720) · disco duro externo 1tb (1.900)",
    "metaTitle": "Combos Teclado y Mouse, Discos Externos y Más | Netpower IT",
    "metaDescription": "Combos de teclado y mouse inalámbricos Logitech, mouse, diademas, cámaras web, discos duros externos ADATA y SSD Kingston. Envío a toda Colombia.",
    "html": "<h2>Accesorios para computador y oficina</h2><p>Los accesorios son lo que más usas cada día frente al computador. Uno bueno se nota en la comodidad y en lo que dura; uno malo, en la muñeca y en el bolsillo.</p><h3>Combos de teclado y mouse</h3><p>Los <strong>combos de teclado y mouse Logitech</strong> son los más pedidos por las empresas porque se compran por docenas y todos los puestos quedan iguales. El <a href=\"/producto/combo-logitech-mk270\">MK270</a> es el inalámbrico más vendido; el MK120 y el MK200 son alámbricos y muy económicos; el MK295 agrega clics silenciosos y el MK345 un teclado de tamaño completo con reposamuñecas. Los inalámbricos usan un solo receptor USB para los dos equipos.</p><h3>Mouse inalámbrico</h3><p>Hay <strong>mouse inalámbricos</strong> compactos para llevar con el portátil, como el Logitech M187 y el Pebble M350, y modelos ergonómicos verticales, como el Lift, para jornadas largas.</p><h3>Discos duros externos y SSD</h3><p>Un <strong>disco duro externo</strong> es la forma más simple de hacer copias de seguridad. Los ADATA HD330, HD680 y HD710 Pro de 1 y 2 TB son antigolpes, y el HD710 Pro además resiste agua y polvo. Si necesitas velocidad, un SSD externo como el ADATA SD620 o el Kingston XS1000 copia archivos varias veces más rápido. También tenemos SSD internos M.2 para actualizar equipos.</p><h3>Videollamadas</h3><p>Diademas Logitech como la H390 y cámaras web como la C920s o la Brio completan el puesto de trabajo remoto. Y para una pantalla más grande, mira nuestros <a href=\"/categoria/monitores\">monitores</a>.</p>",
    "faqs": [
      { "question": "¿Qué combo de teclado y mouse Logitech comprar?", "answer": "Para oficina, el MK270 inalámbrico es el más equilibrado entre precio y duración. Si buscas lo más económico, el MK120 alámbrico. Para silencio en espacios compartidos, el MK295." },
      { "question": "¿Disco duro externo o SSD externo?", "answer": "El disco duro externo da más capacidad por menos dinero y es ideal para copias de seguridad. El SSD externo es más rápido, liviano y resistente a golpes, mejor si mueves archivos grandes a menudo." },
      { "question": "¿Cuánto duran las pilas de un mouse inalámbrico Logitech?", "answer": "Según el modelo, entre 12 y 24 meses con uso normal de oficina, porque el mouse entra en reposo cuando no se usa." }
    ]
  }
};
