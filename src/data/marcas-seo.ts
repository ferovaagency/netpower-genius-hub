// Textos SEO de las paginas de marca (/marcas/:slug).
//
// Las 7 marcas de infraestructura (tarea 7 de la auditoria del 15 dic 2026).
// El texto sale del catalogo real de la base (productos activos de cada marca
// leidos ese dia) y no promete nada que la marca no publique: no se dice
// "distribuidor autorizado" salvo donde esta verificado (Forza lista a
// Netpower IT en su directorio de distribuidores para Colombia).
// Volumen mensual de Ubersuggest (Colombia, es) en "keyword".
//
// Lo leen dos lugares:
//  - src/pages/BrandPage.tsx: titulo, meta, intro, bloque de texto, FAQ y schema.
//  - scripts/prerender.mjs: el mismo contenido en el HTML estatico.
// Por eso el objeto debe seguir siendo JSON valido (comillas dobles, sin
// comas finales ni comentarios dentro): el prerender lo parsea con JSON.parse.

export type MarcaSeo = {
  keyword: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
  html: string;
  faqs: { question: string; answer: string }[];
};

export const MARCAS_SEO: Record<string, MarcaSeo> = {
  "forza": {
    "keyword": "ups forza (480/mes, dificultad 13)",
    "metaTitle": "UPS Forza en Colombia: Online e Interactivas | Netpower IT",
    "metaDescription": "UPS Forza interactivas y online (Atlas, Zeus2), reguladores FVR, protectores Zion y estaciones portátiles. Precio en pesos y envío a toda Colombia.",
    "intro": "Netpower IT aparece en el directorio oficial de distribuidores de Forza para Colombia. Aquí tienes su catálogo con precio en pesos y garantía del fabricante. Si no sabes qué capacidad necesitas, escríbenos con el equipo que vas a proteger y te decimos cuál alcanza.",
    "html": "<h2>UPS y protección eléctrica Forza</h2><p>Forza fabrica UPS, reguladores, protectores de voltaje y equipos de energía portátil. Es una de las marcas de UPS más buscadas en Colombia, y la línea cubre desde la mini UPS para el router hasta UPS trifásicas para un centro de datos.</p><h3>Líneas Forza que manejamos</h3><ul><li><strong>UPS interactivas:</strong> series NT, BT, HT, SL y FX, de 500 a 2.400 VA, para computadores, puntos de venta y equipos de red. Las HT y FX traen pantalla LCD.</li><li><strong>UPS online de doble conversión:</strong> desde la FDC-RT1000 de 1 kVA y la FDC-1511RUL de 1,5 kVA, pasando por la serie Atlas de 3, 6 y 10 kVA, hasta la Zeus2 trifásica de 10, 15 y 20 kW. Son las que piden los servidores, los equipos médicos y la industria.</li><li><strong>Reguladores y protectores:</strong> reguladores FVR de 1.000 a 3.600 VA, protectores de voltaje Zion, supresores de picos y multitomas.</li><li><strong>Energía portátil:</strong> estaciones de energía FPP de 100 a 1.200 W y paneles solares plegables FPV de 60 a 200 W.</li><li><strong>Repuestos y gestión:</strong> baterías selladas FUB de 12 V (4,5 Ah y 9 Ah) y la tarjeta SNMP FDC-CD610 para monitorear la UPS por red.</li></ul><p>Para comparar con otras marcas, mira todas las <a href=\"/categoria/ups/interactiva\">UPS interactivas</a> y las <a href=\"/categoria/ups/online\">UPS online</a>. Si tu UPS ya no aguanta los cortes, revisa las <a href=\"/categoria/baterias-ups\">baterías para UPS</a>.</p>",
    "faqs": [
      {
        "question": "¿Qué UPS Forza sirve para un computador de oficina?",
        "answer": "Una interactiva de 750 a 1.000 VA, como la NT-751 o la BT-1001, alcanza para un computador con su monitor y da tiempo de guardar y apagar. Para un servidor conviene una online, como la FDC-1511RUL o la Atlas 3K."
      },
      {
        "question": "¿Qué diferencia hay entre la Forza Atlas y la Zeus2?",
        "answer": "Las dos son online de doble conversión. La Atlas va de 3 a 10 kVA: la de 3 kVA es monofásica a 120 V y las de 6 y 10 kVA son bifásicas 110/220 V. La Zeus2 es trifásica a 208 V, de 10 a 20 kW, para centros de datos y plantas."
      },
      {
        "question": "¿Las UPS Forza tienen garantía en Colombia?",
        "answer": "Sí, se venden con la garantía del fabricante. El tiempo cambia según el modelo; te lo confirmamos en la cotización."
      }
    ]
  },
  "apc": {
    "keyword": "ups apc (480/mes, dificultad 13)",
    "metaTitle": "UPS APC en Colombia: Easy UPS y Smart-UPS | Netpower IT",
    "metaDescription": "UPS APC by Schneider Electric: interactivas Easy UPS BV y BVX, online SRV y Smart-UPS SRT hasta 10 kVA, PDU y accesorios de rack. Envío a Colombia.",
    "intro": "Vendemos UPS y accesorios APC con precio en pesos y garantía del fabricante. Si no sabes qué capacidad necesitas, escríbenos con el equipo que vas a proteger y te decimos cuál alcanza.",
    "html": "<h2>UPS APC by Schneider Electric</h2><p>APC es la marca de UPS y protección eléctrica de Schneider Electric. Tiene líneas para el hogar, la oficina y el centro de datos, y estas son las que tenemos en el catálogo.</p><h3>Líneas APC que manejamos</h3><ul><li><strong>UPS interactivas:</strong> Easy UPS BV de 500 a 1.000 VA, BVX de 700 y 900 VA y la BX1600M de 1.600 VA, para computadores, puntos de venta y equipos de red.</li><li><strong>Easy UPS online (SRV):</strong> de 1, 2 y 3 kVA en torre o rack, la SRVSL2KRARK con batería de litio, la SRVPM6KIL bifásica de 6 kVA y la Easy de 10 kVA bifásica. Doble conversión a un costo más bajo que la gama Smart.</li><li><strong>Smart-UPS SRT:</strong> la línea online de gama alta de APC, de 2,2 a 10 kVA, para servidores y redes críticas. Tenemos banco de baterías externo para la SRT2200XLA.</li><li><strong>Accesorios de rack y monitoreo:</strong> PDU AP8841 y AP8932, organizador vertical de cables AR8615, sensor de temperatura y humedad NetBotz NBWS100H y tarjeta de red SNMP.</li><li><strong>Mini UPS:</strong> la CP12036LI de 12 V y 36 W, con batería de litio, para mantener el router y el módem durante un corte.</li></ul><p>Compara APC con otras marcas en <a href=\"/categoria/ups/online\">UPS online</a> y <a href=\"/categoria/ups/interactiva\">UPS interactivas</a>, o busca por capacidad, como las <a href=\"/categoria/ups/3-kva\">UPS de 3 kVA</a>.</p>",
    "faqs": [
      {
        "question": "¿Qué diferencia hay entre APC Easy UPS SRV y Smart-UPS SRT?",
        "answer": "Las dos son online de doble conversión. Smart-UPS SRT es la gama alta de APC, pensada para servidores y redes críticas, y sus versiones XL aceptan bancos de baterías externos para más autonomía. Easy UPS SRV es la línea online de menor costo."
      },
      {
        "question": "¿Qué UPS APC compro para mi computador?",
        "answer": "Una interactiva de 650 a 1.000 VA, como la Easy UPS BV650 o la BV1000, alcanza para un computador de escritorio con su monitor."
      },
      {
        "question": "¿Tienen UPS APC para rack?",
        "answer": "Sí. La Easy UPS SRV3KA viene en versión rack con rieles, y la SRVSL2KRARK es de rack con batería de litio. Para gabinetes también tenemos las PDU AP8841 y AP8932."
      }
    ]
  },
  "powest": {
    "keyword": "powest (1.300/mes, dificultad 50)",
    "metaTitle": "Powest en Colombia: UPS, Baterías y Paneles | Netpower IT",
    "metaDescription": "UPS Powest online de 1 a 300 kVA, baterías selladas y de ciclo profundo, bancos de baterías, paneles solares y variadores VFD. Envío a toda Colombia.",
    "intro": "Powest es la marca con más referencias en nuestro catálogo, con precio en pesos y garantía del fabricante. Si no sabes qué capacidad o qué batería necesitas, escríbenos con el modelo de tu equipo y te decimos cuál le sirve.",
    "html": "<h2>UPS, baterías y energía Powest</h2><p>Powest cubre casi todo lo que necesita una instalación eléctrica de respaldo: la UPS, sus baterías, el banco externo para más autonomía y, para quien quiere generar su propia energía, los paneles solares.</p><h3>Líneas Powest que manejamos</h3><ul><li><strong>UPS online:</strong> serie Winner y modelos en torre o rack de 1, 2, 3, 6 y 10 kVA para servidores y equipos críticos.</li><li><strong>UPS trifásicas para centros de datos e industria:</strong> serie EA99 de 10 a 80 kVA (las de 10 a 30 kVA vienen con banco de baterías) y serie HV33 de 60 a 300 kVA a 380/400/415 V.</li><li><strong>UPS interactivas:</strong> de 650, 1.250 y 2.200 VA para computadores y oficina.</li><li><strong>Baterías:</strong> selladas de 6 V y 12 V de 1,2 a 200 Ah, como la FL1290GS de 12 V y 9 Ah, y baterías de gel de ciclo profundo de 200 y 250 Ah.</li><li><strong>Bancos de baterías y chasis:</strong> bancos armados para 3, 5, 10, 15 y 30 minutos según la UPS, kits de baterías, chasis externos y cargadores adicionales.</li><li><strong>Energía solar:</strong> paneles monocristalinos de 40 a 550 W y conectores MC4.</li><li><strong>Variadores de frecuencia (VFD):</strong> de 0,75 a 7,5 kW (1 a 10 HP), monofásicos y trifásicos.</li></ul><p>Mira también todas las <a href=\"/categoria/baterias-ups\">baterías para UPS</a>, las <a href=\"/categoria/ups/online\">UPS online</a> y la categoría de <a href=\"/categoria/energia-solar\">energía solar</a>.</p>",
    "faqs": [
      {
        "question": "¿Qué batería Powest le sirve a mi UPS?",
        "answer": "La que tenga el mismo voltaje y el mismo tamaño que la que vas a cambiar. En UPS de oficina la más común es la de 12 V y 9 Ah (FL1290GS). Envíanos la etiqueta de tu batería o el modelo de la UPS y te confirmamos cuál es."
      },
      {
        "question": "¿Para qué sirve un banco de baterías Powest?",
        "answer": "Para alargar el tiempo que la UPS mantiene los equipos encendidos durante un corte. Cada banco está armado para una UPS y un tiempo de respaldo, por ejemplo 5, 10, 15 o 30 minutos."
      },
      {
        "question": "¿Qué es un variador de frecuencia (VFD)?",
        "answer": "Es un equipo que controla la velocidad de un motor eléctrico, por ejemplo en bombas, ventiladores o bandas transportadoras. Se elige por la potencia del motor en kW o HP y por el voltaje de la red."
      }
    ]
  },
  "cdp": {
    "keyword": "ups cdp (320/mes, dificultad 9)",
    "metaTitle": "UPS CDP en Colombia: R-UPR, R-Smart y Online | Netpower IT",
    "metaDescription": "UPS CDP interactivas R-UPR y R-Smart de 500 a 1.500 VA, UPS online UPO11 y reguladores de voltaje. Precio en pesos y envío a toda Colombia.",
    "intro": "Vendemos UPS y reguladores CDP con precio en pesos y garantía del fabricante. Si no sabes qué capacidad necesitas, escríbenos con el equipo que vas a proteger y te decimos cuál alcanza.",
    "html": "<h2>UPS y reguladores CDP</h2><p>CDP es una marca de UPS y reguladores muy usada en oficinas, comercios y hogares. Sus UPS interactivas combinan tomas con respaldo de batería y tomas que solo protegen contra picos, así que con un solo equipo cubres el computador y los periféricos.</p><h3>Líneas CDP que manejamos</h3><ul><li><strong>UPS interactivas R-UPR:</strong> de 500, 750 y 1.000 VA, con 8 salidas: 4 reguladas con respaldo de batería y 4 con supresión de picos.</li><li><strong>UPS interactivas R-Smart:</strong> la R-SMART1210 de 1.200 VA y la R-SMART1510 de 1.500 VA, con 10 salidas (5 con respaldo y 5 con supresión de picos), pantalla y monitoreo básico.</li><li><strong>UPS online:</strong> la UPO11-1.5 AX de 1.500 VA y 1.500 W, de doble conversión, para equipos que no toleran ni un corte breve.</li><li><strong>Reguladores:</strong> el R2C-AVR1008 de 1.000 VA con 8 tomas, para equipos que solo necesitan voltaje estable.</li></ul><p>Compara CDP con otras marcas en <a href=\"/categoria/ups/interactiva\">UPS interactivas</a> o busca por capacidad, como las <a href=\"/categoria/ups/1-kva\">UPS de 1 kVA</a>.</p>",
    "faqs": [
      {
        "question": "¿Qué significa que una UPS CDP tenga salidas con respaldo y salidas con supresión?",
        "answer": "Las salidas con respaldo siguen dando energía cuando se va la luz; ahí van el computador y el monitor. Las de supresión solo protegen contra picos y se apagan en un corte; sirven para la impresora o los parlantes."
      },
      {
        "question": "¿Qué UPS CDP sirve para un computador?",
        "answer": "Para un computador de oficina con su monitor, una R-UPR de 750 o 1.000 VA. Si quieres pantalla y más tomas, la R-Smart de 1.200 o 1.500 VA."
      },
      {
        "question": "¿CDP tiene UPS online?",
        "answer": "Sí. Tenemos la UPO11-1.5 AX de 1.500 VA, online de doble conversión, para servidores pequeños y equipos sensibles."
      }
    ]
  },
  "sat": {
    "keyword": "ups sat (90/mes)",
    "metaTitle": "UPS SAT en Colombia: Interactivas y Online | Netpower IT",
    "metaDescription": "UPS SAT interactivas UR de 750 a 2.000 VA y online UOL de 2, 3 y 6 kVA con pantalla LCD. Precio en pesos, garantía y envío a toda Colombia.",
    "intro": "Vendemos UPS SAT con precio en pesos y garantía del fabricante. Si no sabes qué capacidad necesitas, escríbenos con el equipo que vas a proteger y te decimos cuál alcanza.",
    "html": "<h2>UPS SAT interactivas y online</h2><p>SAT tiene dos líneas de UPS a 120 V: la interactiva UR para el puesto de trabajo y la online UOL para servidores y equipos que no aceptan ni un parpadeo.</p><h3>Líneas SAT que manejamos</h3><ul><li><strong>UPS interactivas UR con indicadores LED:</strong> UR750, UR1000, UR1500 y UR2000, para computadores, puntos de venta y equipos de red.</li><li><strong>UPS online UOL con pantalla LCD:</strong> la UOL2000 de 2 kVA y la <a href=\"/producto/ups-online-monofasica-sat-uol3\">UOL3000 de 3 kVA</a>, monofásicas, y la UOL6000 de 6 kVA bifásica, para servidores, racks de red y equipos médicos.</li></ul><p>La diferencia entre las dos líneas está en cómo entregan la energía. La interactiva deja pasar la red y actúa cuando detecta una falla. La online regenera la energía todo el tiempo, con transferencia de 0 ms, y por eso es la que se usa con servidores.</p><p>Compara SAT con otras marcas en <a href=\"/categoria/ups/online\">UPS online</a>, o busca por capacidad, como las <a href=\"/categoria/ups/3-kva\">UPS de 3 kVA</a> y las <a href=\"/categoria/ups/6-kva\">UPS de 6 kVA</a>.</p>",
    "faqs": [
      {
        "question": "¿Qué UPS SAT sirve para un servidor?",
        "answer": "Una online UOL. Para un servidor con su switch suele bastar la UOL2000 o la UOL3000; si es un rack completo, la UOL6000 de 6 kVA. Escríbenos con la carga y te confirmamos la capacidad."
      },
      {
        "question": "¿Qué UPS SAT compro para un computador de oficina?",
        "answer": "Una interactiva UR750 o UR1000 alcanza para un computador con su monitor y da tiempo de guardar y apagar durante un corte."
      },
      {
        "question": "¿La UPS SAT UOL6000 es monofásica?",
        "answer": "No, es bifásica a 120 V. Las UOL2000 y UOL3000 sí son monofásicas."
      }
    ]
  },
  "hpe": {
    "keyword": "servidores hpe (30/mes) · hpe colombia",
    "metaTitle": "Servidores HPE ProLiant en Colombia | Netpower IT",
    "metaDescription": "Servidores HPE ProLiant Gen11 y Gen12 en rack y torre: DL360, DL380, DL320, ML110, ML350 y MicroServer. Configuración a la medida y cotización.",
    "intro": "Cotizamos servidores HPE ProLiant configurados a la medida de tu empresa, con garantía del fabricante. Escríbenos con cuántos usuarios y aplicaciones vas a correr y te armamos la configuración.",
    "html": "<h2>Servidores HPE ProLiant</h2><p>HPE (Hewlett Packard Enterprise) fabrica la línea de servidores ProLiant, una de las más usadas en empresas para archivos, ERP, bases de datos y virtualización. Tenemos modelos de las generaciones Gen11 y Gen12, en rack y en torre.</p><h3>Modelos HPE que manejamos</h3><ul><li><strong>Servidores en rack:</strong> DL320 Gen11, DL360 Gen12 y DL380 Gen11 y Gen12 con procesadores Intel Xeon; DL365 Gen11 y DL145 Gen11 con procesadores AMD EPYC. Ocupan 1U o 2U en un gabinete de 19 pulgadas.</li><li><strong>Servidores en torre:</strong> ML110 Gen11 para oficinas pequeñas, ML350 Gen11 y Gen12 cuando se necesita más memoria y más discos.</li><li><strong>MicroServer Gen11:</strong> un servidor compacto para una oficina pequeña que necesita archivos compartidos y copias de seguridad.</li></ul><p>Los servidores no tienen precio publicado porque cambian según el procesador, la memoria, los discos, la controladora y la garantía. Te enviamos la cotización con la configuración exacta.</p><p>Un servidor necesita una <a href=\"/categoria/ups/online\">UPS online</a> que lo proteja y, si va en rack, un <a href=\"/categoria/infraestructura-tic/gabinetes-rack\">gabinete rack</a>. Mira también los demás <a href=\"/categoria/servidores\">servidores</a> y las <a href=\"/categoria/licencias\">licencias de software</a>.</p>",
    "faqs": [
      {
        "question": "¿Qué servidor HPE necesita una pyme?",
        "answer": "Para una oficina de hasta unos 20 usuarios suele bastar un servidor en torre de un procesador, como el ML110 Gen11, o el MicroServer Gen11 si el espacio es poco. Si se va a instalar en rack o va a crecer, conviene un DL360 o un DL380."
      },
      {
        "question": "¿Qué diferencia hay entre el HPE DL360 y el DL380?",
        "answer": "El DL360 ocupa 1U en el rack y es para cómputo denso. El DL380 ocupa 2U y admite más discos y tarjetas de expansión, por eso se usa para almacenamiento y virtualización."
      },
      {
        "question": "¿Por qué los servidores HPE se venden por cotización?",
        "answer": "Porque el precio depende de la configuración: procesador, memoria, discos, controladora y garantía. Nos cuentas qué vas a correr y te armamos la configuración y el precio."
      }
    ]
  },
  "dahua": {
    "keyword": "dahua colombia (320/mes, dificultad 11)",
    "metaTitle": "Dahua en Colombia: Monitores y Router | Netpower IT",
    "metaDescription": "Monitores Dahua de 22 y 24 pulgadas Full HD a 100 Hz con HDMI y VGA, y router Dahua AX15M. Precio en pesos, garantía y envío a toda Colombia.",
    "intro": "Vendemos monitores y equipos de red Dahua con precio en pesos y garantía del fabricante. Si buscas otro producto Dahua, escríbenos con la referencia y te decimos si podemos cotizarlo.",
    "html": "<h2>Monitores y red Dahua</h2><p>Dahua Technology es conocida por sus cámaras de videovigilancia, pero también fabrica monitores y equipos de red. En Netpower IT tenemos estos productos Dahua.</p><h3>Productos Dahua que manejamos</h3><ul><li><strong>Monitor Dahua de 22 pulgadas LM22-B200S:</strong> Full HD, 100 Hz, entradas HDMI y VGA y parlantes integrados. Según su ficha trae 36 meses de garantía.</li><li><strong>Monitor Dahua de 24 pulgadas LM24-B201S:</strong> Full HD con panel IPS, 100 Hz, entradas HDMI y VGA.</li><li><strong>Router Dahua AX15M:</strong> para la red de la casa o de una oficina pequeña.</li></ul><p>Los 100 Hz hacen que el movimiento del mouse y el desplazamiento de páginas se vean más fluidos que en un monitor de 60 Hz, y la entrada VGA permite conectar equipos antiguos sin adaptador.</p><p>Compara con otras marcas en <a href=\"/categoria/monitores\">monitores</a> o mira los equipos de <a href=\"/categoria/infraestructura-tic\">infraestructura TIC</a>.</p>",
    "faqs": [
      {
        "question": "¿Venden cámaras de seguridad Dahua?",
        "answer": "Hoy en la tienda tenemos monitores y un router Dahua. Si necesitas cámaras o grabadores Dahua, escríbenos con el proyecto y te decimos si podemos cotizarlo."
      },
      {
        "question": "¿El monitor Dahua de 24 pulgadas sirve para oficina?",
        "answer": "Sí. El LM24-B201S es Full HD con panel IPS, que mantiene los colores estables desde cualquier ángulo, y tiene HDMI y VGA para conectarlo a casi cualquier computador."
      },
      {
        "question": "¿Qué diferencia hay entre los monitores Dahua de 22 y 24 pulgadas?",
        "answer": "El de 24 pulgadas tiene panel IPS y más área de trabajo. El de 22 pulgadas ocupa menos espacio y trae parlantes integrados."
      }
    ]
  }
};
