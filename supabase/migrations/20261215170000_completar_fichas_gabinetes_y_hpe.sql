-- Completar fichas en noindex: 4 servidores HPE y 15 gabinetes (15 dic 2026).
--
-- Por que: estas 19 fichas no tienen precio y les falta foto y/o descripcion,
-- asi que src/lib/ficha-completa.ts y scripts/prerender.mjs las dejan en
-- "noindex" y fuera del sitemap. Con foto + descripcion >= 50 caracteres + SKU
-- el siguiente build las anuncia solo.
--
-- - Servidores HPE (4): descripcion, especificaciones, preguntas, meta y foto.
--   Datos tomados del numero de parte HPE (-DM5, configuracion para
--   Latinoamerica) y cruzados con fichas de distribuidores. Quedan indexables.
-- - Gabinetes (15): solo descripcion, especificaciones y meta, sacadas del
--   nombre (ancho x fondo x U). No tienen marca registrada, asi que no hay foto
--   de fabricante verificable: siguen en noindex hasta que se cargue su foto.
--
-- No toca precio, stock, SKU, nombre, slug ni estado activo. Categoria: solo
-- mueve el DL365 (P81431-DM5) de "Accesorios" a "Servidores", con el si de Mafe.
-- Solo actua si la ficha sigue vacia (descripcion < 50 caracteres) y solo pone
-- foto si no tiene ninguna, para no pisar trabajo hecho a mano despues.
-- Mafe dio el si el 15 dic 2026. Pendiente de aplicar en produccion.

begin;

-- E-2434-0151
update public.products set
  description = $t$<h2>HPE ProLiant MicroServer Gen11 con Intel Xeon E-2434 (P74441-DM5)</h2>
<p>El <strong>HPE ProLiant MicroServer Gen11 P74441-DM5</strong> es un servidor en formato torre ultra micro pensado para oficinas pequeñas y sucursales que necesitan un servidor real sin cuarto de datos. Esta configuración para Latinoamérica viene con procesador <strong>Intel Xeon E-2434 de 4 núcleos</strong>, <strong>16 GB de memoria DDR5</strong> y <strong>dos discos de 1 TB</strong> instalados.</p>
<h2>Qué incluye esta configuración</h2>
<ul>
<li><strong>Procesador:</strong> 1 Intel Xeon E-2434 de 4 núcleos a 3,4 GHz.</li>
<li><strong>Memoria:</strong> 16 GB DDR5 sin búfer (UDIMM).</li>
<li><strong>Almacenamiento:</strong> 4 bahías LFF (3,5") no hot-plug, con 2 discos de 1 TB instalados.</li>
<li><strong>Energía:</strong> fuente externa de 180 W.</li>
<li><strong>Gestión remota:</strong> HPE iLO 6, propio de la generación Gen11.</li>
</ul>
<h2>Para qué sirve</h2>
<p>Es una buena opción para servidor de archivos, controlador de dominio, copias de seguridad o aplicaciones de gestión en una oficina. Al ser una torre compacta, se instala sobre un escritorio o una repisa.</p>
<p>En NetPower IT lo cotizamos para empresas en toda Colombia. Escríbenos y te confirmamos disponibilidad, precio y tiempo de entrega.</p>$t$,
  short_description = $t$Servidor torre HPE ProLiant MicroServer Gen11 P74441-DM5: Intel Xeon E-2434 de 4 núcleos, 16 GB DDR5, 4 bahías LFF con 2 discos de 1 TB y fuente de 180 W.$t$,
  specs = $t${"Marca": "HPE", "Modelo": "ProLiant MicroServer Gen11", "Número de parte": "P74441-DM5", "Procesador": "Intel Xeon E-2434, 4 núcleos, 3,4 GHz", "Memoria": "16 GB DDR5 UDIMM", "Bahías": "4 LFF (3,5\") no hot-plug", "Almacenamiento incluido": "2 discos de 1 TB", "Fuente de poder": "Externa de 180 W", "Formato": "Torre ultra micro", "Gestión": "HPE iLO 6", "Región": "Latinoamérica (LA)", "__faqs": "[{\"question\": \"¿Qué número de parte tiene este MicroServer?\", \"answer\": \"Es el HPE P74441-DM5, la configuración para Latinoamérica con Xeon E-2434, 16 GB y dos discos de 1 TB.\"}, {\"question\": \"¿Los discos son hot-plug?\", \"answer\": \"No. Las 4 bahías LFF de esta configuración son no hot-plug: para cambiar un disco hay que apagar el servidor.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio y disponibilidad actualizados.\"}]"}$t$::jsonb,
  meta_title = $t$HPE MicroServer Gen11 Xeon E-2434 16GB 2TB P74441-DM5$t$,
  meta_description = $t$Servidor HPE ProLiant MicroServer Gen11 P74441-DM5: Xeon E-2434 de 4 núcleos, 16 GB DDR5 y 2 discos de 1 TB. Cotízalo en NetPower IT Colombia.$t$,
  images = case when coalesce(array_length(images,1),0) = 0 then array[$t$https://uyqroiydexhdazxzrypd.supabase.co/storage/v1/object/public/product-images/servidor-hpe-proliant-microser.jpg$t$] else images end,
  updated_at = now()
where sku = $t$E-2434-0151$t$
  and length(coalesce(description,'')) < 50;

-- P79813-DM5-0153
update public.products set
  description = $t$<h2>HPE ProLiant DL145 Gen11 con AMD EPYC 8124P (P79813-DM5)</h2>
<p>El <strong>HPE ProLiant DL145 Gen11 P79813-DM5</strong> es un servidor de rack de 2U de poca profundidad, diseñado para sitios remotos y entornos de borde (edge) como plantas, tiendas o sucursales. Esta configuración para Latinoamérica trae un procesador <strong>AMD EPYC 8124P de 16 núcleos</strong> y <strong>64 GB de memoria</strong>.</p>
<h2>Qué incluye esta configuración</h2>
<ul>
<li><strong>Procesador:</strong> 1 AMD EPYC 8124P de 16 núcleos a 2,45 GHz.</li>
<li><strong>Memoria:</strong> 64 GB (2 módulos de 32 GB registrados, DDR5).</li>
<li><strong>Almacenamiento:</strong> 2 bahías SFF (2,5"), controladora HPE MR216i-p y dispositivo de arranque HPE NS204i-u.</li>
<li><strong>Energía:</strong> 2 fuentes de 700 W.</li>
<li><strong>Gestión remota:</strong> HPE iLO 6.</li>
</ul>
<h2>Para qué sirve</h2>
<p>Sirve para correr aplicaciones cerca de donde se generan los datos: video vigilancia, puntos de venta, control industrial o virtualización en una sede sin centro de datos.</p>
<p>En NetPower IT lo cotizamos para empresas en toda Colombia. Escríbenos y te confirmamos disponibilidad, precio y tiempo de entrega.</p>$t$,
  short_description = $t$Servidor de rack HPE ProLiant DL145 Gen11 P79813-DM5: AMD EPYC 8124P de 16 núcleos, 64 GB DDR5, 2 bahías SFF, MR216i-p, arranque NS204i-u y 2 fuentes de 700 W.$t$,
  specs = $t${"Marca": "HPE", "Modelo": "ProLiant DL145 Gen11", "Número de parte": "P79813-DM5", "Procesador": "AMD EPYC 8124P, 16 núcleos, 2,45 GHz (1 instalado)", "Memoria": "64 GB (2 x 32 GB RDIMM DDR5)", "Bahías": "2 SFF (2,5\")", "Controladora": "HPE MR216i-p", "Dispositivo de arranque": "HPE NS204i-u", "Fuentes de poder": "2 x 700 W", "Formato": "Rack 2U", "Gestión": "HPE iLO 6", "Región": "Latinoamérica (LA)", "__faqs": "[{\"question\": \"¿Para qué está pensado el DL145 Gen11?\", \"answer\": \"Es el servidor de HPE para sitios remotos y de borde: sedes, plantas o tiendas donde no hay centro de datos.\"}, {\"question\": \"¿Trae discos de datos?\", \"answer\": \"Esta configuración trae el dispositivo de arranque NS204i-u y 2 bahías SFF para los discos que elijas. Te los cotizamos junto con el servidor.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio y disponibilidad actualizados.\"}]"}$t$::jsonb,
  meta_title = $t$HPE ProLiant DL145 Gen11 EPYC 8124P 64GB P79813-DM5$t$,
  meta_description = $t$Servidor HPE ProLiant DL145 Gen11 P79813-DM5 para sitios de borde: AMD EPYC 8124P de 16 núcleos, 64 GB y 2 fuentes de 700 W. Cotízalo en NetPower IT.$t$,
  images = case when coalesce(array_length(images,1),0) = 0 then array[$t$https://cdn.cs.1worldsync.com/39/d0/39d0af28-b0bd-4951-bfa0-61c98e9075b4.jpg$t$] else images end,
  updated_at = now()
where sku = $t$P79813-DM5-0153$t$
  and length(coalesce(description,'')) < 50;

-- P81495-DM5-0156
update public.products set
  description = $t$<h2>HPE ProLiant DL380 Gen11 con Intel Xeon Silver 4510 (P81495-DM5)</h2>
<p>El <strong>HPE ProLiant DL380 Gen11 P81495-DM5</strong> es el servidor de rack de 2U más usado de HPE para virtualización, bases de datos y aplicaciones de negocio. Esta configuración para Latinoamérica trae un procesador <strong>Intel Xeon Silver 4510 de 12 núcleos</strong>, <strong>64 GB de memoria</strong> y <strong>dos SSD de 480 GB</strong>.</p>
<h2>Qué incluye esta configuración</h2>
<ul>
<li><strong>Procesador:</strong> 1 Intel Xeon Silver 4510 de 12 núcleos a 2,4 GHz.</li>
<li><strong>Memoria:</strong> 64 GB (2 módulos de 32 GB registrados, DDR5).</li>
<li><strong>Almacenamiento:</strong> 8 bahías SFF (2,5") con 2 SSD de 480 GB y controladora HPE MR416i-o.</li>
<li><strong>Energía:</strong> 2 fuentes de 800 W.</li>
<li><strong>Gestión remota:</strong> HPE iLO 6.</li>
</ul>
<h2>Para qué sirve</h2>
<p>Es una base sólida para virtualizar varios servidores en uno, alojar el ERP o la base de datos de la empresa y crecer en memoria y discos a medida que lo necesites.</p>
<p>En NetPower IT lo cotizamos para empresas en toda Colombia. Escríbenos y te confirmamos disponibilidad, precio y tiempo de entrega.</p>$t$,
  short_description = $t$Servidor de rack 2U HPE ProLiant DL380 Gen11 P81495-DM5: Xeon Silver 4510 de 12 núcleos, 64 GB DDR5, 8 bahías SFF con 2 SSD de 480 GB, MR416i-o y 2 fuentes de 800 W.$t$,
  specs = $t${"Marca": "HPE", "Modelo": "ProLiant DL380 Gen11", "Número de parte": "P81495-DM5", "Procesador": "Intel Xeon Silver 4510, 12 núcleos, 2,4 GHz (1 instalado)", "Memoria": "64 GB (2 x 32 GB RDIMM DDR5)", "Bahías": "8 SFF (2,5\")", "Almacenamiento incluido": "2 SSD de 480 GB", "Controladora": "HPE MR416i-o", "Fuentes de poder": "2 x 800 W", "Formato": "Rack 2U", "Gestión": "HPE iLO 6", "Región": "Latinoamérica (LA)", "__faqs": "[{\"question\": \"¿Cuántos discos puedo instalar?\", \"answer\": \"Tiene 8 bahías SFF de 2,5\\\". Vienen 2 SSD de 480 GB, así que quedan 6 libres.\"}, {\"question\": \"¿Las fuentes son redundantes?\", \"answer\": \"Trae 2 fuentes de 800 W, de modo que el servidor sigue encendido si una falla.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio y disponibilidad actualizados.\"}]"}$t$::jsonb,
  meta_title = $t$HPE ProLiant DL380 Gen11 Xeon 4510 64GB P81495-DM5$t$,
  meta_description = $t$Servidor HPE ProLiant DL380 Gen11 P81495-DM5: Xeon Silver 4510 de 12 núcleos, 64 GB, 2 SSD de 480 GB y 2 fuentes de 800 W. Cotízalo en NetPower IT.$t$,
  images = case when coalesce(array_length(images,1),0) = 0 then array[$t$https://uyqroiydexhdazxzrypd.supabase.co/storage/v1/object/public/product-images/hpe-proliant-dl380-gen11-5515-0.webp$t$] else images end,
  updated_at = now()
where sku = $t$P81495-DM5-0156$t$
  and length(coalesce(description,'')) < 50;

-- P81431-DM5-0154
update public.products set
  description = $t$<h2>HPE ProLiant DL365 Gen11 con AMD EPYC 9224 (P81431-DM5)</h2>
<p>El <strong>HPE ProLiant DL365 Gen11 P81431-DM5</strong> es un servidor de rack de 1U con procesador AMD EPYC, pensado para concentrar mucha capacidad de cómputo en poco espacio. Esta configuración para Latinoamérica trae un <strong>AMD EPYC 9224 de 24 núcleos</strong>, <strong>64 GB de memoria</strong> y <strong>dos SSD de 480 GB</strong>.</p>
<h2>Qué incluye esta configuración</h2>
<ul>
<li><strong>Procesador:</strong> 1 AMD EPYC 9224 de 24 núcleos a 2,5 GHz.</li>
<li><strong>Memoria:</strong> 64 GB (2 módulos de 32 GB, DDR5).</li>
<li><strong>Almacenamiento:</strong> 8 bahías SFF (2,5") con 2 SSD de 480 GB y controladora HPE MR408i-o.</li>
<li><strong>Red:</strong> 2 puertos 10 GbE BASE-T.</li>
<li><strong>Energía:</strong> 2 fuentes de 800 W.</li>
<li><strong>Gestión remota:</strong> HPE iLO 6.</li>
</ul>
<h2>Para qué sirve</h2>
<p>Con 24 núcleos en 1U, es una buena opción para virtualización, contenedores y aplicaciones que necesitan muchos hilos de procesamiento sin ocupar medio rack.</p>
<p>En NetPower IT lo cotizamos para empresas en toda Colombia. Escríbenos y te confirmamos disponibilidad, precio y tiempo de entrega.</p>$t$,
  short_description = $t$Servidor de rack 1U HPE ProLiant DL365 Gen11 P81431-DM5: AMD EPYC 9224 de 24 núcleos, 64 GB DDR5, 8 bahías SFF con 2 SSD de 480 GB, MR408i-o y 2 fuentes de 800 W.$t$,
  specs = $t${"Marca": "HPE", "Modelo": "ProLiant DL365 Gen11", "Número de parte": "P81431-DM5", "Procesador": "AMD EPYC 9224, 24 núcleos, 2,5 GHz (1 instalado)", "Memoria": "64 GB (2 x 32 GB DDR5)", "Bahías": "8 SFF (2,5\")", "Almacenamiento incluido": "2 SSD de 480 GB", "Controladora": "HPE MR408i-o", "Red": "2 puertos 10 GbE BASE-T", "Fuentes de poder": "2 x 800 W", "Formato": "Rack 1U", "Gestión": "HPE iLO 6", "Región": "Latinoamérica (LA)", "__faqs": "[{\"question\": \"¿En qué se diferencia del DL380 Gen11?\", \"answer\": \"El DL365 Gen11 ocupa 1U y usa procesadores AMD EPYC; el DL380 Gen11 ocupa 2U y usa Intel Xeon, con más espacio para discos y tarjetas.\"}, {\"question\": \"¿Cuántos discos puedo instalar?\", \"answer\": \"Tiene 8 bahías SFF de 2,5\\\". Vienen 2 SSD de 480 GB, así que quedan 6 libres.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio y disponibilidad actualizados.\"}]"}$t$::jsonb,
  meta_title = $t$HPE ProLiant DL365 Gen11 EPYC 9224 64GB P81431-DM5$t$,
  meta_description = $t$Servidor HPE ProLiant DL365 Gen11 P81431-DM5 de 1U: AMD EPYC 9224 de 24 núcleos, 64 GB y 2 SSD de 480 GB. Cotízalo en NetPower IT Colombia.$t$,
  images = case when coalesce(array_length(images,1),0) = 0 then array[$t$https://cdn.cs.1worldsync.com/9d/21/9d210b02-b1ab-4955-8322-9c71a59082bd.jpg$t$] else images end,
  updated_at = now()
where sku = $t$P81431-DM5-0154$t$
  and length(coalesce(description,'')) < 50;

-- GABI-0262
update public.products set
  description = $t$<h2>Gabinete de pared 60 x 35 cm de 5U</h2>
<p>Este <strong>gabinete de pared de 5U</strong> mide <strong>60 cm de ancho y 35 cm de fondo</strong> (medidas en orden ancho x profundidad x altura, como indica la referencia AXPXAL). Sus 5 unidades de rack equivalen a unos 22,2 cm de espacio útil para equipos, a razón de 4,445 cm por unidad.</p>
<h2>Para qué sirve</h2>
<p>Se fija a la pared, así que es ideal para oficinas, locales y cuartos técnicos pequeños donde no hay espacio en el piso. Sirve para organizar el switch, el patch panel, el router o el grabador de cámaras en un solo lugar.</p>
<h2>Cómo elegir el tamaño</h2>
<ul>
<li><strong>Altura (5U):</strong> suma las unidades de todos los equipos que vas a montar y deja espacio libre para crecer y ventilar.</li>
<li><strong>Fondo (35 cm):</strong> revisa que tus equipos más profundos (servidor, UPS o grabador) quepan con el cableado detrás.</li>
</ul>
<p>En NetPower IT te ayudamos a escoger el gabinete y sus accesorios (bandejas, organizadores y multitomas) para tu proyecto en Colombia. Escríbenos para cotizar.</p>$t$,
  short_description = $t$Gabinete de pared de 5U, 60 cm de ancho x 35 cm de fondo, para organizar equipos de red y comunicaciones. Se vende bajo cotización.$t$,
  specs = $t${"Tipo": "Gabinete de pared", "Unidades de rack": "5U", "Ancho": "60 cm", "Fondo": "35 cm", "Espacio útil aproximado": "22,2 cm (5 x 4,445 cm)", "__faqs": "[{\"question\": \"¿Qué significa 5U?\", \"answer\": \"Es la altura útil en unidades de rack. Una unidad (1U) mide 4,445 cm, así que 5U son unos 22,2 cm para equipos.\"}, {\"question\": \"¿En qué orden van las medidas de la referencia?\", \"answer\": \"AXPXAL: ancho x profundidad x altura. Este mide 60 cm de ancho, 35 cm de fondo y 5U de alto.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio, disponibilidad y accesorios compatibles.\"}]"}$t$::jsonb,
  meta_title = $t$Gabinete de pared 5U 60x35 cm | Netpower IT$t$,
  meta_description = $t$Gabinete de pared de 5U, 60 cm de ancho y 35 cm de fondo, para equipos de red y comunicaciones. Cotízalo en NetPower IT Colombia.$t$,
  updated_at = now()
where sku = $t$GABI-0262$t$
  and length(coalesce(description,'')) < 50;

-- GABI-0263
update public.products set
  description = $t$<h2>Gabinete de pared 60 x 50 cm de 6U</h2>
<p>Este <strong>gabinete de pared de 6U</strong> mide <strong>60 cm de ancho y 50 cm de fondo</strong> (medidas en orden ancho x profundidad x altura, como indica la referencia AXPXAL). Sus 6 unidades de rack equivalen a unos 26,7 cm de espacio útil para equipos, a razón de 4,445 cm por unidad.</p>
<h2>Para qué sirve</h2>
<p>Se fija a la pared, así que es ideal para oficinas, locales y cuartos técnicos pequeños donde no hay espacio en el piso. Sirve para organizar el switch, el patch panel, el router o el grabador de cámaras en un solo lugar.</p>
<h2>Cómo elegir el tamaño</h2>
<ul>
<li><strong>Altura (6U):</strong> suma las unidades de todos los equipos que vas a montar y deja espacio libre para crecer y ventilar.</li>
<li><strong>Fondo (50 cm):</strong> revisa que tus equipos más profundos (servidor, UPS o grabador) quepan con el cableado detrás.</li>
</ul>
<p>En NetPower IT te ayudamos a escoger el gabinete y sus accesorios (bandejas, organizadores y multitomas) para tu proyecto en Colombia. Escríbenos para cotizar.</p>$t$,
  short_description = $t$Gabinete de pared de 6U, 60 cm de ancho x 50 cm de fondo, para organizar equipos de red y comunicaciones. Se vende bajo cotización.$t$,
  specs = $t${"Tipo": "Gabinete de pared", "Unidades de rack": "6U", "Ancho": "60 cm", "Fondo": "50 cm", "Espacio útil aproximado": "26,7 cm (6 x 4,445 cm)", "__faqs": "[{\"question\": \"¿Qué significa 6U?\", \"answer\": \"Es la altura útil en unidades de rack. Una unidad (1U) mide 4,445 cm, así que 6U son unos 26,7 cm para equipos.\"}, {\"question\": \"¿En qué orden van las medidas de la referencia?\", \"answer\": \"AXPXAL: ancho x profundidad x altura. Este mide 60 cm de ancho, 50 cm de fondo y 6U de alto.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio, disponibilidad y accesorios compatibles.\"}]"}$t$::jsonb,
  meta_title = $t$Gabinete de pared 6U 60x50 cm | Netpower IT$t$,
  meta_description = $t$Gabinete de pared de 6U, 60 cm de ancho y 50 cm de fondo, para equipos de red y comunicaciones. Cotízalo en NetPower IT Colombia.$t$,
  updated_at = now()
where sku = $t$GABI-0263$t$
  and length(coalesce(description,'')) < 50;

-- GABI-0251
update public.products set
  description = $t$<h2>Gabinete de pared 60 x 50 cm de 9U</h2>
<p>Este <strong>gabinete de pared de 9U</strong> mide <strong>60 cm de ancho y 50 cm de fondo</strong> (medidas en orden ancho x profundidad x altura, como indica la referencia AXPXAL). Sus 9 unidades de rack equivalen a unos 40,0 cm de espacio útil para equipos, a razón de 4,445 cm por unidad.</p>
<h2>Para qué sirve</h2>
<p>Se fija a la pared, así que es ideal para oficinas, locales y cuartos técnicos pequeños donde no hay espacio en el piso. Sirve para organizar el switch, el patch panel, el router o el grabador de cámaras en un solo lugar.</p>
<h2>Cómo elegir el tamaño</h2>
<ul>
<li><strong>Altura (9U):</strong> suma las unidades de todos los equipos que vas a montar y deja espacio libre para crecer y ventilar.</li>
<li><strong>Fondo (50 cm):</strong> revisa que tus equipos más profundos (servidor, UPS o grabador) quepan con el cableado detrás.</li>
</ul>
<p>En NetPower IT te ayudamos a escoger el gabinete y sus accesorios (bandejas, organizadores y multitomas) para tu proyecto en Colombia. Escríbenos para cotizar.</p>$t$,
  short_description = $t$Gabinete de pared de 9U, 60 cm de ancho x 50 cm de fondo, para organizar equipos de red y comunicaciones. Se vende bajo cotización.$t$,
  specs = $t${"Tipo": "Gabinete de pared", "Unidades de rack": "9U", "Ancho": "60 cm", "Fondo": "50 cm", "Espacio útil aproximado": "40,0 cm (9 x 4,445 cm)", "__faqs": "[{\"question\": \"¿Qué significa 9U?\", \"answer\": \"Es la altura útil en unidades de rack. Una unidad (1U) mide 4,445 cm, así que 9U son unos 40,0 cm para equipos.\"}, {\"question\": \"¿En qué orden van las medidas de la referencia?\", \"answer\": \"AXPXAL: ancho x profundidad x altura. Este mide 60 cm de ancho, 50 cm de fondo y 9U de alto.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio, disponibilidad y accesorios compatibles.\"}]"}$t$::jsonb,
  meta_title = $t$Gabinete de pared 9U 60x50 cm | Netpower IT$t$,
  meta_description = $t$Gabinete de pared de 9U, 60 cm de ancho y 50 cm de fondo, para equipos de red y comunicaciones. Cotízalo en NetPower IT Colombia.$t$,
  updated_at = now()
where sku = $t$GABI-0251$t$
  and length(coalesce(description,'')) < 50;

-- GABI-0252
update public.products set
  description = $t$<h2>Gabinete de pared 60 x 50 cm de 11U</h2>
<p>Este <strong>gabinete de pared de 11U</strong> mide <strong>60 cm de ancho y 50 cm de fondo</strong> (medidas en orden ancho x profundidad x altura, como indica la referencia AXPXAL). Sus 11 unidades de rack equivalen a unos 48,9 cm de espacio útil para equipos, a razón de 4,445 cm por unidad.</p>
<h2>Para qué sirve</h2>
<p>Se fija a la pared, así que es ideal para oficinas, locales y cuartos técnicos pequeños donde no hay espacio en el piso. Sirve para organizar el switch, el patch panel, el router o el grabador de cámaras en un solo lugar.</p>
<h2>Cómo elegir el tamaño</h2>
<ul>
<li><strong>Altura (11U):</strong> suma las unidades de todos los equipos que vas a montar y deja espacio libre para crecer y ventilar.</li>
<li><strong>Fondo (50 cm):</strong> revisa que tus equipos más profundos (servidor, UPS o grabador) quepan con el cableado detrás.</li>
</ul>
<p>En NetPower IT te ayudamos a escoger el gabinete y sus accesorios (bandejas, organizadores y multitomas) para tu proyecto en Colombia. Escríbenos para cotizar.</p>$t$,
  short_description = $t$Gabinete de pared de 11U, 60 cm de ancho x 50 cm de fondo, para organizar equipos de red y comunicaciones. Se vende bajo cotización.$t$,
  specs = $t${"Tipo": "Gabinete de pared", "Unidades de rack": "11U", "Ancho": "60 cm", "Fondo": "50 cm", "Espacio útil aproximado": "48,9 cm (11 x 4,445 cm)", "__faqs": "[{\"question\": \"¿Qué significa 11U?\", \"answer\": \"Es la altura útil en unidades de rack. Una unidad (1U) mide 4,445 cm, así que 11U son unos 48,9 cm para equipos.\"}, {\"question\": \"¿En qué orden van las medidas de la referencia?\", \"answer\": \"AXPXAL: ancho x profundidad x altura. Este mide 60 cm de ancho, 50 cm de fondo y 11U de alto.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio, disponibilidad y accesorios compatibles.\"}]"}$t$::jsonb,
  meta_title = $t$Gabinete de pared 11U 60x50 cm | Netpower IT$t$,
  meta_description = $t$Gabinete de pared de 11U, 60 cm de ancho y 50 cm de fondo, para equipos de red y comunicaciones. Cotízalo en NetPower IT Colombia.$t$,
  updated_at = now()
where sku = $t$GABI-0252$t$
  and length(coalesce(description,'')) < 50;

-- X36X6U-0261
update public.products set
  description = $t$<h2>Rack de pared abierto 51 x 36 cm de 6U</h2>
<p>Este <strong>rack de pared abierto de 6U</strong> mide <strong>51 cm de ancho y 36 cm de fondo</strong> (medidas en orden ancho x profundidad x altura, como indica la referencia AXPXAL). Sus 6 unidades de rack equivalen a unos 26,7 cm de espacio útil para equipos, a razón de 4,445 cm por unidad.</p>
<h2>Para qué sirve</h2>
<p>Al ser abierto, deja los equipos a la vista y con buena ventilación, y facilita el cableado. Es útil en cuartos técnicos con acceso controlado, donde no hace falta puerta.</p>
<h2>Cómo elegir el tamaño</h2>
<ul>
<li><strong>Altura (6U):</strong> suma las unidades de todos los equipos que vas a montar y deja espacio libre para crecer y ventilar.</li>
<li><strong>Fondo (36 cm):</strong> revisa que tus equipos más profundos (servidor, UPS o grabador) quepan con el cableado detrás.</li>
</ul>
<p>En NetPower IT te ayudamos a escoger el gabinete y sus accesorios (bandejas, organizadores y multitomas) para tu proyecto en Colombia. Escríbenos para cotizar.</p>$t$,
  short_description = $t$Rack de pared abierto de 6U, 51 cm de ancho x 36 cm de fondo, para organizar equipos de red y comunicaciones. Se vende bajo cotización.$t$,
  specs = $t${"Tipo": "Rack de pared abierto", "Unidades de rack": "6U", "Ancho": "51 cm", "Fondo": "36 cm", "Espacio útil aproximado": "26,7 cm (6 x 4,445 cm)", "__faqs": "[{\"question\": \"¿Qué significa 6U?\", \"answer\": \"Es la altura útil en unidades de rack. Una unidad (1U) mide 4,445 cm, así que 6U son unos 26,7 cm para equipos.\"}, {\"question\": \"¿En qué orden van las medidas de la referencia?\", \"answer\": \"AXPXAL: ancho x profundidad x altura. Este mide 51 cm de ancho, 36 cm de fondo y 6U de alto.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio, disponibilidad y accesorios compatibles.\"}]"}$t$::jsonb,
  meta_title = $t$Rack de pared abierto 6U 51x36 cm | Netpower IT$t$,
  meta_description = $t$Rack de pared abierto de 6U, 51 cm de ancho y 36 cm de fondo, para equipos de red y comunicaciones. Cotízalo en NetPower IT Colombia.$t$,
  updated_at = now()
where sku = $t$X36X6U-0261$t$
  and length(coalesce(description,'')) < 50;

-- GABI-0270
update public.products set
  description = $t$<h2>Gabinete de piso 60 x 60 cm de 14U</h2>
<p>Este <strong>gabinete de piso de 14U</strong> mide <strong>60 cm de ancho y 60 cm de fondo</strong> (medidas en orden ancho x profundidad x altura, como indica la referencia AXPXAL). Sus 14 unidades de rack equivalen a unos 62,2 cm de espacio útil para equipos, a razón de 4,445 cm por unidad.</p>
<h2>Para qué sirve</h2>
<p>Va apoyado en el piso y es la base de un cuarto de comunicaciones o de servidores: concentra switches, patch panels, servidores, UPS de rack y bandejas en un mismo mueble.</p>
<h2>Cómo elegir el tamaño</h2>
<ul>
<li><strong>Altura (14U):</strong> suma las unidades de todos los equipos que vas a montar y deja espacio libre para crecer y ventilar.</li>
<li><strong>Fondo (60 cm):</strong> revisa que tus equipos más profundos (servidor, UPS o grabador) quepan con el cableado detrás.</li>
</ul>
<p>En NetPower IT te ayudamos a escoger el gabinete y sus accesorios (bandejas, organizadores y multitomas) para tu proyecto en Colombia. Escríbenos para cotizar.</p>$t$,
  short_description = $t$Gabinete de piso de 14U, 60 cm de ancho x 60 cm de fondo, para organizar equipos de red y comunicaciones. Se vende bajo cotización.$t$,
  specs = $t${"Tipo": "Gabinete de piso", "Unidades de rack": "14U", "Ancho": "60 cm", "Fondo": "60 cm", "Espacio útil aproximado": "62,2 cm (14 x 4,445 cm)", "__faqs": "[{\"question\": \"¿Qué significa 14U?\", \"answer\": \"Es la altura útil en unidades de rack. Una unidad (1U) mide 4,445 cm, así que 14U son unos 62,2 cm para equipos.\"}, {\"question\": \"¿En qué orden van las medidas de la referencia?\", \"answer\": \"AXPXAL: ancho x profundidad x altura. Este mide 60 cm de ancho, 60 cm de fondo y 14U de alto.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio, disponibilidad y accesorios compatibles.\"}]"}$t$::jsonb,
  meta_title = $t$Gabinete de piso 14U 60x60 cm | Netpower IT$t$,
  meta_description = $t$Gabinete de piso de 14U, 60 cm de ancho y 60 cm de fondo, para equipos de red y comunicaciones. Cotízalo en NetPower IT Colombia.$t$,
  updated_at = now()
where sku = $t$GABI-0270$t$
  and length(coalesce(description,'')) < 50;

-- GABI-0271
update public.products set
  description = $t$<h2>Gabinete de piso 60 x 60 cm de 20U</h2>
<p>Este <strong>gabinete de piso de 20U</strong> mide <strong>60 cm de ancho y 60 cm de fondo</strong> (medidas en orden ancho x profundidad x altura, como indica la referencia AXPXAL). Sus 20 unidades de rack equivalen a unos 88,9 cm de espacio útil para equipos, a razón de 4,445 cm por unidad.</p>
<h2>Para qué sirve</h2>
<p>Va apoyado en el piso y es la base de un cuarto de comunicaciones o de servidores: concentra switches, patch panels, servidores, UPS de rack y bandejas en un mismo mueble.</p>
<h2>Cómo elegir el tamaño</h2>
<ul>
<li><strong>Altura (20U):</strong> suma las unidades de todos los equipos que vas a montar y deja espacio libre para crecer y ventilar.</li>
<li><strong>Fondo (60 cm):</strong> revisa que tus equipos más profundos (servidor, UPS o grabador) quepan con el cableado detrás.</li>
</ul>
<p>En NetPower IT te ayudamos a escoger el gabinete y sus accesorios (bandejas, organizadores y multitomas) para tu proyecto en Colombia. Escríbenos para cotizar.</p>$t$,
  short_description = $t$Gabinete de piso de 20U, 60 cm de ancho x 60 cm de fondo, para organizar equipos de red y comunicaciones. Se vende bajo cotización.$t$,
  specs = $t${"Tipo": "Gabinete de piso", "Unidades de rack": "20U", "Ancho": "60 cm", "Fondo": "60 cm", "Espacio útil aproximado": "88,9 cm (20 x 4,445 cm)", "__faqs": "[{\"question\": \"¿Qué significa 20U?\", \"answer\": \"Es la altura útil en unidades de rack. Una unidad (1U) mide 4,445 cm, así que 20U son unos 88,9 cm para equipos.\"}, {\"question\": \"¿En qué orden van las medidas de la referencia?\", \"answer\": \"AXPXAL: ancho x profundidad x altura. Este mide 60 cm de ancho, 60 cm de fondo y 20U de alto.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio, disponibilidad y accesorios compatibles.\"}]"}$t$::jsonb,
  meta_title = $t$Gabinete de piso 20U 60x60 cm | Netpower IT$t$,
  meta_description = $t$Gabinete de piso de 20U, 60 cm de ancho y 60 cm de fondo, para equipos de red y comunicaciones. Cotízalo en NetPower IT Colombia.$t$,
  updated_at = now()
where sku = $t$GABI-0271$t$
  and length(coalesce(description,'')) < 50;

-- GABI-0272
update public.products set
  description = $t$<h2>Gabinete de piso 60 x 60 cm de 28U</h2>
<p>Este <strong>gabinete de piso de 28U</strong> mide <strong>60 cm de ancho y 60 cm de fondo</strong> (medidas en orden ancho x profundidad x altura, como indica la referencia AXPXAL). Sus 28 unidades de rack equivalen a unos 124,5 cm de espacio útil para equipos, a razón de 4,445 cm por unidad.</p>
<h2>Para qué sirve</h2>
<p>Va apoyado en el piso y es la base de un cuarto de comunicaciones o de servidores: concentra switches, patch panels, servidores, UPS de rack y bandejas en un mismo mueble.</p>
<h2>Cómo elegir el tamaño</h2>
<ul>
<li><strong>Altura (28U):</strong> suma las unidades de todos los equipos que vas a montar y deja espacio libre para crecer y ventilar.</li>
<li><strong>Fondo (60 cm):</strong> revisa que tus equipos más profundos (servidor, UPS o grabador) quepan con el cableado detrás.</li>
</ul>
<p>En NetPower IT te ayudamos a escoger el gabinete y sus accesorios (bandejas, organizadores y multitomas) para tu proyecto en Colombia. Escríbenos para cotizar.</p>$t$,
  short_description = $t$Gabinete de piso de 28U, 60 cm de ancho x 60 cm de fondo, para organizar equipos de red y comunicaciones. Se vende bajo cotización.$t$,
  specs = $t${"Tipo": "Gabinete de piso", "Unidades de rack": "28U", "Ancho": "60 cm", "Fondo": "60 cm", "Espacio útil aproximado": "124,5 cm (28 x 4,445 cm)", "__faqs": "[{\"question\": \"¿Qué significa 28U?\", \"answer\": \"Es la altura útil en unidades de rack. Una unidad (1U) mide 4,445 cm, así que 28U son unos 124,5 cm para equipos.\"}, {\"question\": \"¿En qué orden van las medidas de la referencia?\", \"answer\": \"AXPXAL: ancho x profundidad x altura. Este mide 60 cm de ancho, 60 cm de fondo y 28U de alto.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio, disponibilidad y accesorios compatibles.\"}]"}$t$::jsonb,
  meta_title = $t$Gabinete de piso 28U 60x60 cm | Netpower IT$t$,
  meta_description = $t$Gabinete de piso de 28U, 60 cm de ancho y 60 cm de fondo, para equipos de red y comunicaciones. Cotízalo en NetPower IT Colombia.$t$,
  updated_at = now()
where sku = $t$GABI-0272$t$
  and length(coalesce(description,'')) < 50;

-- GABI-0273
update public.products set
  description = $t$<h2>Gabinete de piso 60 x 60 cm de 34U</h2>
<p>Este <strong>gabinete de piso de 34U</strong> mide <strong>60 cm de ancho y 60 cm de fondo</strong> (medidas en orden ancho x profundidad x altura, como indica la referencia AXPXAL). Sus 34 unidades de rack equivalen a unos 151,1 cm de espacio útil para equipos, a razón de 4,445 cm por unidad.</p>
<h2>Para qué sirve</h2>
<p>Va apoyado en el piso y es la base de un cuarto de comunicaciones o de servidores: concentra switches, patch panels, servidores, UPS de rack y bandejas en un mismo mueble.</p>
<h2>Cómo elegir el tamaño</h2>
<ul>
<li><strong>Altura (34U):</strong> suma las unidades de todos los equipos que vas a montar y deja espacio libre para crecer y ventilar.</li>
<li><strong>Fondo (60 cm):</strong> revisa que tus equipos más profundos (servidor, UPS o grabador) quepan con el cableado detrás.</li>
</ul>
<p>En NetPower IT te ayudamos a escoger el gabinete y sus accesorios (bandejas, organizadores y multitomas) para tu proyecto en Colombia. Escríbenos para cotizar.</p>$t$,
  short_description = $t$Gabinete de piso de 34U, 60 cm de ancho x 60 cm de fondo, para organizar equipos de red y comunicaciones. Se vende bajo cotización.$t$,
  specs = $t${"Tipo": "Gabinete de piso", "Unidades de rack": "34U", "Ancho": "60 cm", "Fondo": "60 cm", "Espacio útil aproximado": "151,1 cm (34 x 4,445 cm)", "__faqs": "[{\"question\": \"¿Qué significa 34U?\", \"answer\": \"Es la altura útil en unidades de rack. Una unidad (1U) mide 4,445 cm, así que 34U son unos 151,1 cm para equipos.\"}, {\"question\": \"¿En qué orden van las medidas de la referencia?\", \"answer\": \"AXPXAL: ancho x profundidad x altura. Este mide 60 cm de ancho, 60 cm de fondo y 34U de alto.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio, disponibilidad y accesorios compatibles.\"}]"}$t$::jsonb,
  meta_title = $t$Gabinete de piso 34U 60x60 cm | Netpower IT$t$,
  meta_description = $t$Gabinete de piso de 34U, 60 cm de ancho y 60 cm de fondo, para equipos de red y comunicaciones. Cotízalo en NetPower IT Colombia.$t$,
  updated_at = now()
where sku = $t$GABI-0273$t$
  and length(coalesce(description,'')) < 50;

-- GABI-0274
update public.products set
  description = $t$<h2>Gabinete de piso 60 x 60 cm de 40U</h2>
<p>Este <strong>gabinete de piso de 40U</strong> mide <strong>60 cm de ancho y 60 cm de fondo</strong> (medidas en orden ancho x profundidad x altura, como indica la referencia AXPXAL). Sus 40 unidades de rack equivalen a unos 177,8 cm de espacio útil para equipos, a razón de 4,445 cm por unidad.</p>
<h2>Para qué sirve</h2>
<p>Va apoyado en el piso y es la base de un cuarto de comunicaciones o de servidores: concentra switches, patch panels, servidores, UPS de rack y bandejas en un mismo mueble.</p>
<h2>Cómo elegir el tamaño</h2>
<ul>
<li><strong>Altura (40U):</strong> suma las unidades de todos los equipos que vas a montar y deja espacio libre para crecer y ventilar.</li>
<li><strong>Fondo (60 cm):</strong> revisa que tus equipos más profundos (servidor, UPS o grabador) quepan con el cableado detrás.</li>
</ul>
<p>En NetPower IT te ayudamos a escoger el gabinete y sus accesorios (bandejas, organizadores y multitomas) para tu proyecto en Colombia. Escríbenos para cotizar.</p>$t$,
  short_description = $t$Gabinete de piso de 40U, 60 cm de ancho x 60 cm de fondo, para organizar equipos de red y comunicaciones. Se vende bajo cotización.$t$,
  specs = $t${"Tipo": "Gabinete de piso", "Unidades de rack": "40U", "Ancho": "60 cm", "Fondo": "60 cm", "Espacio útil aproximado": "177,8 cm (40 x 4,445 cm)", "__faqs": "[{\"question\": \"¿Qué significa 40U?\", \"answer\": \"Es la altura útil en unidades de rack. Una unidad (1U) mide 4,445 cm, así que 40U son unos 177,8 cm para equipos.\"}, {\"question\": \"¿En qué orden van las medidas de la referencia?\", \"answer\": \"AXPXAL: ancho x profundidad x altura. Este mide 60 cm de ancho, 60 cm de fondo y 40U de alto.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio, disponibilidad y accesorios compatibles.\"}]"}$t$::jsonb,
  meta_title = $t$Gabinete de piso 40U 60x60 cm | Netpower IT$t$,
  meta_description = $t$Gabinete de piso de 40U, 60 cm de ancho y 60 cm de fondo, para equipos de red y comunicaciones. Cotízalo en NetPower IT Colombia.$t$,
  updated_at = now()
where sku = $t$GABI-0274$t$
  and length(coalesce(description,'')) < 50;

-- GABI-0275
update public.products set
  description = $t$<h2>Gabinete de piso 60 x 60 cm de 45U</h2>
<p>Este <strong>gabinete de piso de 45U</strong> mide <strong>60 cm de ancho y 60 cm de fondo</strong> (medidas en orden ancho x profundidad x altura, como indica la referencia AXPXAL). Sus 45 unidades de rack equivalen a unos 200,0 cm de espacio útil para equipos, a razón de 4,445 cm por unidad.</p>
<h2>Para qué sirve</h2>
<p>Va apoyado en el piso y es la base de un cuarto de comunicaciones o de servidores: concentra switches, patch panels, servidores, UPS de rack y bandejas en un mismo mueble.</p>
<h2>Cómo elegir el tamaño</h2>
<ul>
<li><strong>Altura (45U):</strong> suma las unidades de todos los equipos que vas a montar y deja espacio libre para crecer y ventilar.</li>
<li><strong>Fondo (60 cm):</strong> revisa que tus equipos más profundos (servidor, UPS o grabador) quepan con el cableado detrás.</li>
</ul>
<p>En NetPower IT te ayudamos a escoger el gabinete y sus accesorios (bandejas, organizadores y multitomas) para tu proyecto en Colombia. Escríbenos para cotizar.</p>$t$,
  short_description = $t$Gabinete de piso de 45U, 60 cm de ancho x 60 cm de fondo, para organizar equipos de red y comunicaciones. Se vende bajo cotización.$t$,
  specs = $t${"Tipo": "Gabinete de piso", "Unidades de rack": "45U", "Ancho": "60 cm", "Fondo": "60 cm", "Espacio útil aproximado": "200,0 cm (45 x 4,445 cm)", "__faqs": "[{\"question\": \"¿Qué significa 45U?\", \"answer\": \"Es la altura útil en unidades de rack. Una unidad (1U) mide 4,445 cm, así que 45U son unos 200,0 cm para equipos.\"}, {\"question\": \"¿En qué orden van las medidas de la referencia?\", \"answer\": \"AXPXAL: ancho x profundidad x altura. Este mide 60 cm de ancho, 60 cm de fondo y 45U de alto.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio, disponibilidad y accesorios compatibles.\"}]"}$t$::jsonb,
  meta_title = $t$Gabinete de piso 45U 60x60 cm | Netpower IT$t$,
  meta_description = $t$Gabinete de piso de 45U, 60 cm de ancho y 60 cm de fondo, para equipos de red y comunicaciones. Cotízalo en NetPower IT Colombia.$t$,
  updated_at = now()
where sku = $t$GABI-0275$t$
  and length(coalesce(description,'')) < 50;

-- GABI-0268
update public.products set
  description = $t$<h2>Gabinete de piso 60 x 80 cm de 34U</h2>
<p>Este <strong>gabinete de piso de 34U</strong> mide <strong>60 cm de ancho y 80 cm de fondo</strong> (medidas en orden ancho x profundidad x altura, como indica la referencia AXPXAL). Sus 34 unidades de rack equivalen a unos 151,1 cm de espacio útil para equipos, a razón de 4,445 cm por unidad.</p>
<h2>Para qué sirve</h2>
<p>Va apoyado en el piso y es la base de un cuarto de comunicaciones o de servidores: concentra switches, patch panels, servidores, UPS de rack y bandejas en un mismo mueble.</p>
<h2>Cómo elegir el tamaño</h2>
<ul>
<li><strong>Altura (34U):</strong> suma las unidades de todos los equipos que vas a montar y deja espacio libre para crecer y ventilar.</li>
<li><strong>Fondo (80 cm):</strong> revisa que tus equipos más profundos (servidor, UPS o grabador) quepan con el cableado detrás.</li>
</ul>
<p>En NetPower IT te ayudamos a escoger el gabinete y sus accesorios (bandejas, organizadores y multitomas) para tu proyecto en Colombia. Escríbenos para cotizar.</p>$t$,
  short_description = $t$Gabinete de piso de 34U, 60 cm de ancho x 80 cm de fondo, para organizar equipos de red y comunicaciones. Se vende bajo cotización.$t$,
  specs = $t${"Tipo": "Gabinete de piso", "Unidades de rack": "34U", "Ancho": "60 cm", "Fondo": "80 cm", "Espacio útil aproximado": "151,1 cm (34 x 4,445 cm)", "__faqs": "[{\"question\": \"¿Qué significa 34U?\", \"answer\": \"Es la altura útil en unidades de rack. Una unidad (1U) mide 4,445 cm, así que 34U son unos 151,1 cm para equipos.\"}, {\"question\": \"¿En qué orden van las medidas de la referencia?\", \"answer\": \"AXPXAL: ancho x profundidad x altura. Este mide 60 cm de ancho, 80 cm de fondo y 34U de alto.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio, disponibilidad y accesorios compatibles.\"}]"}$t$::jsonb,
  meta_title = $t$Gabinete de piso 34U 60x80 cm | Netpower IT$t$,
  meta_description = $t$Gabinete de piso de 34U, 60 cm de ancho y 80 cm de fondo, para equipos de red y comunicaciones. Cotízalo en NetPower IT Colombia.$t$,
  updated_at = now()
where sku = $t$GABI-0268$t$
  and length(coalesce(description,'')) < 50;

-- GABI-0269
update public.products set
  description = $t$<h2>Gabinete de piso 60 x 80 cm de 45U</h2>
<p>Este <strong>gabinete de piso de 45U</strong> mide <strong>60 cm de ancho y 80 cm de fondo</strong> (medidas en orden ancho x profundidad x altura, como indica la referencia AXPXAL). Sus 45 unidades de rack equivalen a unos 200,0 cm de espacio útil para equipos, a razón de 4,445 cm por unidad.</p>
<h2>Para qué sirve</h2>
<p>Va apoyado en el piso y es la base de un cuarto de comunicaciones o de servidores: concentra switches, patch panels, servidores, UPS de rack y bandejas en un mismo mueble.</p>
<h2>Cómo elegir el tamaño</h2>
<ul>
<li><strong>Altura (45U):</strong> suma las unidades de todos los equipos que vas a montar y deja espacio libre para crecer y ventilar.</li>
<li><strong>Fondo (80 cm):</strong> revisa que tus equipos más profundos (servidor, UPS o grabador) quepan con el cableado detrás.</li>
</ul>
<p>En NetPower IT te ayudamos a escoger el gabinete y sus accesorios (bandejas, organizadores y multitomas) para tu proyecto en Colombia. Escríbenos para cotizar.</p>$t$,
  short_description = $t$Gabinete de piso de 45U, 60 cm de ancho x 80 cm de fondo, para organizar equipos de red y comunicaciones. Se vende bajo cotización.$t$,
  specs = $t${"Tipo": "Gabinete de piso", "Unidades de rack": "45U", "Ancho": "60 cm", "Fondo": "80 cm", "Espacio útil aproximado": "200,0 cm (45 x 4,445 cm)", "__faqs": "[{\"question\": \"¿Qué significa 45U?\", \"answer\": \"Es la altura útil en unidades de rack. Una unidad (1U) mide 4,445 cm, así que 45U son unos 200,0 cm para equipos.\"}, {\"question\": \"¿En qué orden van las medidas de la referencia?\", \"answer\": \"AXPXAL: ancho x profundidad x altura. Este mide 60 cm de ancho, 80 cm de fondo y 45U de alto.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio, disponibilidad y accesorios compatibles.\"}]"}$t$::jsonb,
  meta_title = $t$Gabinete de piso 45U 60x80 cm | Netpower IT$t$,
  meta_description = $t$Gabinete de piso de 45U, 60 cm de ancho y 80 cm de fondo, para equipos de red y comunicaciones. Cotízalo en NetPower IT Colombia.$t$,
  updated_at = now()
where sku = $t$GABI-0269$t$
  and length(coalesce(description,'')) < 50;

-- GABI-0266
update public.products set
  description = $t$<h2>Gabinete de piso 80 x 100 cm de 40U</h2>
<p>Este <strong>gabinete de piso de 40U</strong> mide <strong>80 cm de ancho y 100 cm de fondo</strong> (medidas en orden ancho x profundidad x altura, como indica la referencia AXPXAL). Sus 40 unidades de rack equivalen a unos 177,8 cm de espacio útil para equipos, a razón de 4,445 cm por unidad.</p>
<h2>Para qué sirve</h2>
<p>Va apoyado en el piso y es la base de un cuarto de comunicaciones o de servidores: concentra switches, patch panels, servidores, UPS de rack y bandejas en un mismo mueble.</p>
<h2>Cómo elegir el tamaño</h2>
<ul>
<li><strong>Altura (40U):</strong> suma las unidades de todos los equipos que vas a montar y deja espacio libre para crecer y ventilar.</li>
<li><strong>Fondo (100 cm):</strong> revisa que tus equipos más profundos (servidor, UPS o grabador) quepan con el cableado detrás.</li>
</ul>
<p>En NetPower IT te ayudamos a escoger el gabinete y sus accesorios (bandejas, organizadores y multitomas) para tu proyecto en Colombia. Escríbenos para cotizar.</p>$t$,
  short_description = $t$Gabinete de piso de 40U, 80 cm de ancho x 100 cm de fondo, para organizar equipos de red y comunicaciones. Se vende bajo cotización.$t$,
  specs = $t${"Tipo": "Gabinete de piso", "Unidades de rack": "40U", "Ancho": "80 cm", "Fondo": "100 cm", "Espacio útil aproximado": "177,8 cm (40 x 4,445 cm)", "__faqs": "[{\"question\": \"¿Qué significa 40U?\", \"answer\": \"Es la altura útil en unidades de rack. Una unidad (1U) mide 4,445 cm, así que 40U son unos 177,8 cm para equipos.\"}, {\"question\": \"¿En qué orden van las medidas de la referencia?\", \"answer\": \"AXPXAL: ancho x profundidad x altura. Este mide 80 cm de ancho, 100 cm de fondo y 40U de alto.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio, disponibilidad y accesorios compatibles.\"}]"}$t$::jsonb,
  meta_title = $t$Gabinete de piso 40U 80x100 cm | Netpower IT$t$,
  meta_description = $t$Gabinete de piso de 40U, 80 cm de ancho y 100 cm de fondo, para equipos de red y comunicaciones. Cotízalo en NetPower IT Colombia.$t$,
  updated_at = now()
where sku = $t$GABI-0266$t$
  and length(coalesce(description,'')) < 50;

-- GABI-0267
update public.products set
  description = $t$<h2>Gabinete de piso 80 x 100 cm de 45U</h2>
<p>Este <strong>gabinete de piso de 45U</strong> mide <strong>80 cm de ancho y 100 cm de fondo</strong> (medidas en orden ancho x profundidad x altura, como indica la referencia AXPXAL). Sus 45 unidades de rack equivalen a unos 200,0 cm de espacio útil para equipos, a razón de 4,445 cm por unidad.</p>
<h2>Para qué sirve</h2>
<p>Va apoyado en el piso y es la base de un cuarto de comunicaciones o de servidores: concentra switches, patch panels, servidores, UPS de rack y bandejas en un mismo mueble.</p>
<h2>Cómo elegir el tamaño</h2>
<ul>
<li><strong>Altura (45U):</strong> suma las unidades de todos los equipos que vas a montar y deja espacio libre para crecer y ventilar.</li>
<li><strong>Fondo (100 cm):</strong> revisa que tus equipos más profundos (servidor, UPS o grabador) quepan con el cableado detrás.</li>
</ul>
<p>En NetPower IT te ayudamos a escoger el gabinete y sus accesorios (bandejas, organizadores y multitomas) para tu proyecto en Colombia. Escríbenos para cotizar.</p>$t$,
  short_description = $t$Gabinete de piso de 45U, 80 cm de ancho x 100 cm de fondo, para organizar equipos de red y comunicaciones. Se vende bajo cotización.$t$,
  specs = $t${"Tipo": "Gabinete de piso", "Unidades de rack": "45U", "Ancho": "80 cm", "Fondo": "100 cm", "Espacio útil aproximado": "200,0 cm (45 x 4,445 cm)", "__faqs": "[{\"question\": \"¿Qué significa 45U?\", \"answer\": \"Es la altura útil en unidades de rack. Una unidad (1U) mide 4,445 cm, así que 45U son unos 200,0 cm para equipos.\"}, {\"question\": \"¿En qué orden van las medidas de la referencia?\", \"answer\": \"AXPXAL: ancho x profundidad x altura. Este mide 80 cm de ancho, 100 cm de fondo y 45U de alto.\"}, {\"question\": \"¿Cuánto cuesta?\", \"answer\": \"Se vende bajo cotización. Escríbenos y te enviamos precio, disponibilidad y accesorios compatibles.\"}]"}$t$::jsonb,
  meta_title = $t$Gabinete de piso 45U 80x100 cm | Netpower IT$t$,
  meta_description = $t$Gabinete de piso de 45U, 80 cm de ancho y 100 cm de fondo, para equipos de red y comunicaciones. Cotízalo en NetPower IT Colombia.$t$,
  updated_at = now()
where sku = $t$GABI-0267$t$
  and length(coalesce(description,'')) < 50;

-- DL365 estaba en Accesorios por error
update public.products set category = 'Servidores', updated_at = now()
where sku = 'P81431-DM5-0154' and category = 'Accesorios';

commit;
