-- Foto ilustrativa para los 15 gabinetes sin marca (21 dic 2026).
--
-- Por que: con la migracion 20261215170000 los gabinetes ya tienen descripcion
-- y SKU, pero sin foto siguen en noindex (src/lib/ficha-completa.ts y
-- fichaAnunciable() de scripts/prerender.mjs). No hay marca registrada, asi
-- que no hay foto de fabricante verificable. Se usa un dibujo propio por
-- medida (ancho x fondo x U), marcado "Imagen ilustrativa", servido desde
-- public/img/gabinetes/ del sitio. Solo pone la foto si la ficha no tiene
-- ninguna, para no pisar una foto real cargada despues desde el admin.
-- Mafe aprobo arrancar los pendientes de Netpower el 21 dic 2026.

begin;

update public.products p set
  images = array['https://netpowerit.co/img/gabinetes/' || p.slug || '.webp'],
  updated_at = now()
where p.sku in ('GABI-0262','GABI-0263','GABI-0251','GABI-0252','X36X6U-0261',
                'GABI-0270','GABI-0271','GABI-0272','GABI-0273','GABI-0274','GABI-0275',
                'GABI-0268','GABI-0269','GABI-0266','GABI-0267')
  and coalesce(array_length(p.images,1),0) = 0;

commit;
