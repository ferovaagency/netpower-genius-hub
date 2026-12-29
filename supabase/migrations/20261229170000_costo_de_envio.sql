-- Costo de envío en la compra.
-- YA APLICADO a mano en la base viva el 2026-12-29 (no está en drizzle/migrations).
-- Se puede volver a correr sin daño.
--
-- TODO lo que se puede cambiar está en dos tablas:
--   envio_tarifas  porcentaje y mínimo por tipo de producto
--   envio_zonas    cuánto se multiplica según el destino (Bogotá = 0, gratis)
-- La web y el servidor usan la misma función (cotizar_envio), así que un cambio
-- en esas tablas vale de inmediato en los dos lados, sin publicar nada.
--
-- Por qué el envío viaja como un "producto" oculto de $1.000:
-- create-wompi-checkout recalcula el total con los precios de `products` y
-- rechaza la compra si no coincide. Esa función solo se despliega desde el chat
-- de Lovable, así que no se toca: el checkout manda una línea más (el producto
-- oculto, tantas veces como miles de pesos cueste el envío) y el total cuadra.
-- El trigger trg_orders_envio saca esa línea del pedido y deja el valor en
-- orders.shipping_cost.

-- ── 1. Tablas ────────────────────────────────────────────────────────────────

create table if not exists public.envio_tarifas (
  id          text primary key,
  orden       integer not null,           -- gana la primera regla que coincida
  grupo       text    not null,
  patron      text    not null,           -- expresión sobre el nombre, en minúsculas y sin tildes
  porcentaje  numeric not null default 0 check (porcentaje >= 0 and porcentaje <= 100),
  minimo      integer not null default 0 check (minimo >= 0),
  modo        text    not null default 'calcular' check (modo in ('calcular', 'cotizar', 'digital')),
  nota        text
);

create table if not exists public.envio_zonas (
  id     text primary key,
  nombre text    not null,
  factor numeric not null check (factor >= 0),  -- 0 = gratis
  modo   text    not null default 'calcular' check (modo in ('calcular', 'cotizar'))
);

-- ciudad = '' es la regla general del departamento. Textos normalizados.
create table if not exists public.envio_destinos (
  departamento text not null,
  ciudad       text not null default '',
  zona         text not null references public.envio_zonas(id),
  primary key (departamento, ciudad)
);

alter table public.envio_tarifas  enable row level security;
alter table public.envio_zonas    enable row level security;
alter table public.envio_destinos enable row level security;

do $$
declare t text;
begin
  foreach t in array array['envio_tarifas', 'envio_zonas', 'envio_destinos'] loop
    execute format('drop policy if exists "Lectura publica" on public.%I', t);
    execute format('create policy "Lectura publica" on public.%I for select to anon, authenticated using (true)', t);
    execute format('drop policy if exists "Admins editan" on public.%I', t);
    execute format('create policy "Admins editan" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- ── 2. Porcentajes y mínimos ─────────────────────────────────────────────────

insert into public.envio_tarifas (id, orden, grupo, patron, porcentaje, minimo, modo, nota) values
  ('digital',        10, 'Licencias digitales',
     'licencia|office 365|microsoft 365|antivirus|kaspersky|\mesd\M', 0, 0, 'digital', 'Se entregan por correo'),
  ('camion',         20, 'Equipos que van en camión',
     'gabinete piso|datacenter|\m(hv33|ea99)\d+|rm-hp|zeus2|trifasic|transformador.*\m(15|20|30|40|60|80|100) ?kva|^chasis.*(10-20|30) ?kva|panel solar.*\m([3-9]\d\d) ?w',
     0, 0, 'cotizar', 'UPS de 15 kVA o más, bancos grandes, gabinetes de piso, transformadores de 15 kVA o más y paneles de 300 W o más'),
  ('bobinas',        30, 'Bobinas de cable de 305 m', '305 ?m', 5, 35000, 'calcular', '12 a 18 kg'),
  ('transformadores',40, 'Transformadores hasta 10 kVA', 'transformador', 5, 35000, 'calcular', 'Peso estimado'),
  ('servidores',     50, 'Servidores', 'servidor|proliant|thinksystem|poweredge', 3, 120000, 'calcular', 'Peso estimado, unos 30 kg con caja'),
  ('baterias_chicas',60, 'Baterías hasta 12 Ah',
     '^bateria.*(\m6v|12v[- ]?(1\.2|2\.3|4|4\.5|5|7|7\.5|9|12) ?ah)', 10, 22000, 'calcular', null),
  ('baterias',       70, 'Baterías desde 18 Ah y bancos pequeños',
     '^(bateria (gel|sellada|solar|powest)|banco|chasis|kit de baterias)', 8, 32000, 'calcular', 'Una de 100 Ah pesa 29 kg'),
  ('gabinetes_pared',80, 'Gabinetes de pared', '^gabinete', 35, 90000, 'calcular', 'Caja grande: se cobra por volumen'),
  ('bandejas',       90, 'Bandejas y ventilación de rack',
     '^bandeja|ventilacion|organizador vertical|\mpdu\M', 10, 28000, 'calcular', null),
  ('monitores',     100, 'Monitores', '^monitor', 9, 35000, 'calcular', null),
  ('paneles',       110, 'Paneles solares pequeños', 'panel solar', 12, 35000, 'calcular', 'Hasta 200 W'),
  ('equipos',       120, 'Inversores, variadores, impresoras y parlantes',
     'inversor|vfd|controlador|impresora|multifuncional|proyector|escaner|parlante|timon|estacion de energia|power station',
     4, 32000, 'calcular', null),
  ('acc_ups',       130, 'Accesorios',
     'snmp|cable|sensor|\mkit\M|mini ups|protector|supresor|multitoma|power strip', 6, 18000, 'calcular', null),
  ('reguladores',   140, 'Reguladores de voltaje', 'regulador', 7, 22000, 'calcular', null),
  ('ups_online_3000',150,'UPS online de 1 a 10 kVA', 'micronet3000', 4, 45000, 'calcular', 'Interactiva, pero pesa como una online'),
  ('ups_interactiva',160,'UPS interactivas hasta 2.400 VA',
     '\mups\M.*(interactiva|easy bv|\mbvx?\d|\mbx\d|r-upr|r-smart|\m(nt|sl|bt|fx|ht)-\d)|\m(bvx?|bx)\d+.*ups', 7, 32000, 'calcular', '5 a 11 kg'),
  ('ups_online',    170, 'UPS online de 1 a 10 kVA', '\mups\M', 4, 45000, 'calcular', '10 kg la de 1 kVA, 108 kg la de 6 kVA'),
  ('accesorios',    999, 'Accesorios', '.', 6, 18000, 'calcular', 'Todo lo demás. Si una unidad vale más de $5.000.000, se cotiza')
on conflict (id) do nothing;

insert into public.envio_zonas (id, nombre, factor, modo) values
  ('bogota',    'Bogotá',                                0,   'calcular'),
  ('principal', 'Ciudades principales',                  1,   'calcular'),
  ('municipio', 'Costa Caribe, fronteras y municipios',  1.4, 'calcular'),
  ('apartada',  'Destinos apartados',                    1,   'cotizar')
on conflict (id) do nothing;

insert into public.envio_destinos (departamento, zona) values
  ('bogota', 'bogota'),
  ('cundinamarca', 'principal'),
  ('antioquia', 'municipio'), ('arauca', 'municipio'), ('atlantico', 'municipio'),
  ('bolivar', 'municipio'), ('boyaca', 'municipio'), ('caldas', 'municipio'),
  ('caqueta', 'municipio'), ('casanare', 'municipio'), ('cauca', 'municipio'),
  ('cesar', 'municipio'), ('cordoba', 'municipio'), ('huila', 'municipio'),
  ('la guajira', 'municipio'), ('magdalena', 'municipio'), ('meta', 'municipio'),
  ('narino', 'municipio'), ('norte de santander', 'municipio'), ('putumayo', 'municipio'),
  ('quindio', 'municipio'), ('risaralda', 'municipio'), ('santander', 'municipio'),
  ('sucre', 'municipio'), ('tolima', 'municipio'), ('valle del cauca', 'municipio'),
  ('amazonas', 'apartada'), ('choco', 'apartada'), ('guainia', 'apartada'),
  ('guaviare', 'apartada'), ('san andres y providencia', 'apartada'),
  ('vaupes', 'apartada'), ('vichada', 'apartada')
on conflict do nothing;

insert into public.envio_destinos (departamento, ciudad, zona)
select d, c, 'principal' from (values
  ('antioquia', array['medellin','bello','itagui','envigado','sabaneta','la estrella','copacabana','caldas','girardota','barbosa','rionegro']),
  ('boyaca', array['tunja','duitama','sogamoso']),
  ('caldas', array['manizales','villamaria']),
  ('cauca', array['popayan']),
  ('huila', array['neiva']),
  ('meta', array['villavicencio']),
  ('quindio', array['armenia','calarca']),
  ('risaralda', array['pereira','dosquebradas']),
  ('santander', array['bucaramanga','floridablanca','giron','piedecuesta']),
  ('tolima', array['ibague']),
  ('valle del cauca', array['cali','palmira','yumbo','jamundi','buga','tulua'])
) v(d, cs), unnest(cs) c
on conflict do nothing;

-- ── 3. Cálculo ───────────────────────────────────────────────────────────────

create or replace function public.envio_normalizar(_t text)
returns text language sql immutable set search_path to 'public' as $$
  select trim(regexp_replace(
    translate(lower(coalesce(_t, '')), 'áéíóúüñàèìòù.,', 'aeiouunaeiou  '), '\s+', ' ', 'g'))
$$;

create or replace function public.envio_zona(_departamento text, _ciudad text)
returns text language sql stable set search_path to 'public' as $$
  with e as (
    select envio_normalizar(_departamento) as d,
           regexp_replace(envio_normalizar(_ciudad), '^santiago de ', '') as c
  )
  select case
    when d like 'bogota%' then 'bogota'
    -- Hay quien pone Bogotá con Cundinamarca; con otro departamento no cuenta.
    when c ~ '^(santafe de )?bogota\M' and (d = 'cundinamarca' or not exists (select 1 from envio_destinos x where x.departamento = e.d)) then 'bogota'
    else coalesce(
      -- "medellin" y también "medellin antioquia"
      (select zona from envio_destinos x
        where x.departamento = e.d and x.ciudad <> '' and (e.c = x.ciudad or e.c like x.ciudad || ' %')
        order by length(x.ciudad) desc limit 1),
      (select zona from envio_destinos x where x.departamento = e.d and x.ciudad = ''),
      'apartada')
  end from e
$$;

-- _items: [{"productId": "...", "quantity": 1}, ...]
-- Devuelve {estado, costo, zona, zona_nombre, grupos}
--   estado: gratis | digital | calculado | cotizar
create or replace function public.cotizar_envio(_items jsonb, _departamento text, _ciudad text)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare
  v_oculto  constant uuid := '00000000-0000-4000-8000-000000001000';
  v_zona    envio_zonas%rowtype;
  v_suma    numeric;
  v_minimo  numeric;
  v_cotizar boolean;
  v_fisicos integer;
  v_total   integer;
  v_pedidos integer;
  v_grupos  jsonb;
  v_costo   numeric;
begin
  if jsonb_typeof(_items) is distinct from 'array' or jsonb_array_length(_items) = 0
     or jsonb_array_length(_items) > 200 then
    raise exception 'items invalidos';
  end if;

  select * into v_zona from envio_zonas where id = envio_zona(_departamento, _ciudad);

  with pedido as (
    select i->>'productId' as pid,
           sum(greatest(1, least(1000, floor((i->>'quantity')::numeric)))) as cantidad
    from jsonb_array_elements(_items) i
    where i->>'productId' is distinct from v_oculto::text
    group by 1
  ), lineas as (
    select p.id, coalesce(p.sale_price, p.price, 0) as precio, e.cantidad, t.*
    from pedido e
    join products p on p.id::text = e.pid
    cross join lateral (
      select r.id as regla, r.grupo, r.porcentaje, r.minimo,
             case when r.id = 'accesorios' and coalesce(p.sale_price, p.price, 0) > 5000000
                  then 'cotizar' else r.modo end as modo
      from envio_tarifas r
      where envio_normalizar_nombre(p.name) ~ r.patron
         or (r.modo = 'digital' and p.category = 'Licencias')
         or (r.id = 'servidores' and p.category = 'Servidores')
      order by r.orden limit 1
    ) t
  )
  select coalesce(sum(precio * cantidad * porcentaje / 100), 0),
         coalesce(max(minimo), 0),
         coalesce(bool_or(modo = 'cotizar'), false),
         count(*) filter (where modo <> 'digital'),
         count(*),
         (select count(*) from pedido),
         coalesce(jsonb_agg(distinct grupo), '[]'::jsonb)
    into v_suma, v_minimo, v_cotizar, v_fisicos, v_total, v_pedidos, v_grupos
  from lineas;

  if v_total > 0 and v_fisicos = 0 and v_total = v_pedidos then
    return jsonb_build_object('estado', 'digital', 'costo', 0, 'zona', v_zona.id, 'zona_nombre', v_zona.nombre, 'grupos', v_grupos);
  end if;

  if v_zona.factor = 0 then
    return jsonb_build_object('estado', 'gratis', 'costo', 0, 'zona', v_zona.id, 'zona_nombre', v_zona.nombre, 'grupos', v_grupos);
  end if;

  -- Al alza, en miles de pesos.
  v_costo := ceil(greatest(v_suma, v_minimo) * v_zona.factor / 1000) * 1000;

  -- Más de $1.000.000 de envío ya es una carga para cotizar (y es el tope de la línea oculta).
  if v_cotizar or v_zona.modo = 'cotizar' or v_total <> v_pedidos or v_costo > 1000000 then
    return jsonb_build_object('estado', 'cotizar', 'costo', 0, 'zona', v_zona.id, 'zona_nombre', v_zona.nombre, 'grupos', v_grupos);
  end if;

  return jsonb_build_object('estado', 'calculado', 'costo', v_costo, 'zona', v_zona.id, 'zona_nombre', v_zona.nombre, 'grupos', v_grupos);
end $$;

-- El nombre conserva puntos y comas (7.5AH), a diferencia de los destinos.
create or replace function public.envio_normalizar_nombre(_t text)
returns text language sql immutable set search_path to 'public' as $$
  select trim(regexp_replace(
    translate(lower(coalesce(_t, '')), 'áéíóúüñàèìòù', 'aeiouunaeiou'), '\s+', ' ', 'g'))
$$;

revoke all on function public.cotizar_envio(jsonb, text, text) from public;
grant execute on function public.cotizar_envio(jsonb, text, text) to anon, authenticated, service_role;

-- ── 4. Producto oculto que lleva el envío a Wompi ────────────────────────────

insert into public.products (id, slug, name, price, stock, active, category, short_description)
values ('00000000-0000-4000-8000-000000001000', 'envio-uso-interno',
        'Envío (uso interno del checkout, no editar)', 1000, 0, false, null,
        'Lleva el costo del envío a Wompi: una unidad son $1.000. No se muestra en la tienda.')
on conflict (id) do nothing;

create or replace function public.proteger_producto_envio()
returns trigger language plpgsql set search_path to 'public' as $$
begin
  if old.id <> '00000000-0000-4000-8000-000000001000' then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;
  if tg_op = 'DELETE' then return null; end if; -- no se borra
  new.price := 1000;
  new.sale_price := null;
  new.active := false;
  return new;
end $$;

drop trigger if exists proteger_producto_envio on public.products;
create trigger proteger_producto_envio before update or delete on public.products
for each row execute function public.proteger_producto_envio();

-- ── 5. El pedido guarda el envío por separado ────────────────────────────────

alter table public.orders add column if not exists shipping_cost   numeric;
alter table public.orders add column if not exists shipping_status text;
alter table public.orders add column if not exists shipping_detail jsonb;

comment on column public.orders.shipping_cost is 'Envío cobrado al cliente, ya incluido en total';
comment on column public.orders.shipping_status is 'gratis | pagado | por_cobrar (se debía cobrar y no llegó) | por_cotizar';

create or replace function public.orders_envio()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare
  v_oculto  constant text := '00000000-0000-4000-8000-000000001000';
  v_cobrado numeric;
  v_items   jsonb;
  v_calc    jsonb;
begin
  -- Un fallo aquí nunca puede tumbar una compra: el pedido entra tal cual llegó.
  begin
    select coalesce(sum(1000 * (i->>'quantity')::numeric) filter (where i->>'productId' = v_oculto), 0),
           coalesce(jsonb_agg(i order by n) filter (where i->>'productId' is distinct from v_oculto), '[]'::jsonb)
      into v_cobrado, v_items
    from jsonb_array_elements(new.items) with ordinality x(i, n);

    v_calc := cotizar_envio(v_items, new.shipping_address->>'department', new.shipping_address->>'city');

    new.items         := v_items;
    new.shipping_cost := v_cobrado;
    new.subtotal      := coalesce(new.subtotal, new.total - v_cobrado + coalesce(new.discount_amount, 0));
    new.customer_city := coalesce(new.customer_city, new.shipping_address->>'city');
    new.shipping_detail := v_calc || jsonb_build_object('cobrado', v_cobrado);
    new.shipping_status := case
      when v_calc->>'estado' = 'cotizar' then 'por_cotizar'
      when v_cobrado < (v_calc->>'costo')::numeric then 'por_cobrar'
      when v_cobrado = 0 then 'gratis'
      else 'pagado'
    end;
  exception when others then
    raise warning 'orders_envio: %', sqlerrm;
  end;
  return new;
end $$;

drop trigger if exists trg_orders_envio on public.orders;
create trigger trg_orders_envio before insert on public.orders
for each row execute function public.orders_envio();
