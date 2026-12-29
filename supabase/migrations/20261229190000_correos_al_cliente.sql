-- Correos al cliente sobre su pedido: "recibimos tu pedido" (automático) y
-- "confirmamos tu pedido" (lo envía a mano un administrador desde Pedidos).
-- Se aplica a mano en la base viva. Se puede volver a correr sin daño.
--
-- Cómo funciona:
--   1. La base anota el correo en `correos_pedido` con un código de un solo uso
--      y le avisa al servicio (servicios/wompi-estado, api/correo) con pg_net.
--   2. El servicio cambia ese código por los datos del pedido, arma el correo
--      con un texto fijo, lo envía y anota el resultado.
-- El servicio no acepta direcciones ni textos: sin un código vigente no envía.
--
-- Nace APAGADO. Para prenderlo o apagarlo, sin publicar nada:
--   update correos_config set activo = true,  desde = now();
--   update correos_config set activo = false;

create extension if not exists pg_net with schema extensions;

-- ── 1. Tablas ────────────────────────────────────────────────────────────────

create table if not exists public.correos_config (
  id     boolean primary key default true check (id),
  activo boolean     not null default false,
  desde  timestamptz not null default now(),   -- los pedidos anteriores no reciben el automático
  url    text        not null check (url like 'https://%')
);
insert into public.correos_config (url) values ('https://wompi-estado.vercel.app/api/correo')
on conflict (id) do nothing;

create table if not exists public.correos_pedido (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  tipo        text not null check (tipo in ('recibido', 'confirmado')),
  para        text not null,
  -- omitido: se pasó de los topes contra abuso; un administrador puede enviarlo.
  estado      text not null default 'pendiente' check (estado in ('pendiente', 'enviando', 'enviado', 'fallo', 'omitido')),
  token       uuid not null unique default gen_random_uuid(),
  error       text,
  pedido_por  uuid,                             -- vacío = automático
  creado      timestamptz not null default now(),
  actualizado timestamptz not null default now(),
  unique (order_id, tipo)                       -- nunca dos veces el mismo correo
);

alter table public.correos_config enable row level security;
alter table public.correos_pedido enable row level security;
revoke all on public.correos_config, public.correos_pedido from anon, authenticated;
-- El código (token) no lo ve nadie, tampoco los administradores.
grant select (id, order_id, tipo, para, estado, error, creado, actualizado) on public.correos_pedido to authenticated;
drop policy if exists "Admins ven correos" on public.correos_pedido;
create policy "Admins ven correos" on public.correos_pedido for select to authenticated using (public.is_admin());

-- ── 2. Anotar el correo y avisarle al servicio (uso interno) ─────────────────

create or replace function public.correo_encolar(_pedido public.orders, _tipo text, _por uuid)
returns text language plpgsql security definer set search_path to 'public' as $$
declare
  v_conf   correos_config%rowtype;
  v_para   text := lower(trim(_pedido.customer_email));
  v_estado text := 'pendiente';
  v_token  uuid;
begin
  select * into v_conf from correos_config;
  if not found or not v_conf.activo then return 'apagado'; end if;

  -- Una sola dirección y nada más.
  if v_para !~ '^[a-z0-9._%+-]{1,64}@([a-z0-9-]{1,63}\.)+[a-z]{2,24}$' then return 'correo_invalido'; end if;

  if _por is null then
    if _pedido.created_at < v_conf.desde then return 'anterior'; end if;
    -- La referencia de un pedido manual la manda el navegador: solo la nuestra.
    if _pedido.reference !~ '^ORD-[0-9]{10,16}$' then return 'referencia_invalida'; end if;
    -- Topes: cualquiera puede crear un pedido con el correo de otra persona.
    if (select count(*) from correos_pedido where para = v_para and tipo = 'recibido' and creado > now() - interval '24 hours') >= 3
       or (select count(*) from correos_pedido where tipo = 'recibido' and creado > now() - interval '24 hours') >= 60 then
      v_estado := 'omitido';
    end if;
  end if;

  insert into correos_pedido as c (order_id, tipo, para, estado, pedido_por)
  values (_pedido.id, _tipo, v_para, v_estado, _por)
  on conflict (order_id, tipo) do update
    set estado = 'pendiente', para = excluded.para, token = gen_random_uuid(),
        error = null, pedido_por = excluded.pedido_por, actualizado = now()
    -- Repetir solo lo puede un administrador, y solo si no salió.
    where excluded.pedido_por is not null
      and (c.estado in ('fallo', 'omitido')
           or (c.estado in ('pendiente', 'enviando') and c.actualizado < now() - interval '3 minutes'))
  returning token into v_token;

  if v_token is null then return 'ya_estaba'; end if;
  if v_estado = 'omitido' then return v_estado; end if;

  perform net.http_post(
    url := v_conf.url,
    body := jsonb_build_object('token', v_token),
    headers := '{"Content-Type": "application/json"}'::jsonb,
    timeout_milliseconds := 30000
  );
  return 'pendiente';
end $$;
revoke all on function public.correo_encolar(public.orders, text, uuid) from public, anon, authenticated;

-- ── 3. Acuse automático ──────────────────────────────────────────────────────

-- Transferencias: al crear el pedido. Wompi: cuando el pago queda registrado
-- (el pedido nace antes de pagar, y muchos no terminan).
create or replace function public.orders_acuse()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  -- Un fallo del correo nunca puede tumbar una compra.
  begin
    perform correo_encolar(new, 'recibido', null);
  exception when others then
    raise warning 'orders_acuse: %', sqlerrm;
  end;
  return null;
end $$;
revoke all on function public.orders_acuse() from public, anon, authenticated;

drop trigger if exists trg_orders_acuse_nuevo on public.orders;
create trigger trg_orders_acuse_nuevo after insert on public.orders
for each row when (new.status in ('pending_verification', 'completed'))
execute function public.orders_acuse();

drop trigger if exists trg_orders_acuse_pagado on public.orders;
create trigger trg_orders_acuse_pagado after update of status on public.orders
for each row when (new.status = 'completed' and old.status = 'pending')
execute function public.orders_acuse();

-- Wompi, al volver a la tienda: así sale al instante aunque el pago se registre
-- después. No devuelve nada, y solo le escribe al correo que está en el pedido.
create or replace function public.pedir_acuse(_reference text)
returns void language plpgsql security definer set search_path to 'public' as $$
declare v_pedido orders%rowtype;
begin
  select * into v_pedido from orders
  where reference = _reference and payment_method = 'wompi'
    and status in ('pending', 'completed') and created_at > now() - interval '24 hours';
  if found then perform correo_encolar(v_pedido, 'recibido', null); end if;
exception when others then
  raise warning 'pedir_acuse: %', sqlerrm;
end $$;
revoke all on function public.pedir_acuse(text) from public;
grant execute on function public.pedir_acuse(text) to anon, authenticated;

-- ── 4. Botón de Pedidos (solo administradores) ───────────────────────────────

create or replace function public.enviar_correo_pedido(_order_id uuid, _tipo text)
returns text language plpgsql security definer set search_path to 'public' as $$
declare v_pedido orders%rowtype;
begin
  if auth.uid() is null or not coalesce(is_admin(), false) then
    raise exception 'Solo un administrador puede enviar este correo' using errcode = '42501';
  end if;
  if _tipo is null or _tipo not in ('recibido', 'confirmado') then raise exception 'tipo invalido'; end if;
  select * into v_pedido from orders where id = _order_id;
  if not found then return 'no_existe'; end if;
  if _tipo = 'confirmado' and v_pedido.status not in ('completed', 'paid') then return 'sin_pago'; end if;
  if _tipo = 'recibido' and v_pedido.status in ('cancelled', 'failed') then return 'cancelado'; end if;
  return correo_encolar(v_pedido, _tipo, auth.uid());
end $$;
revoke all on function public.enviar_correo_pedido(uuid, text) from public, anon;
grant execute on function public.enviar_correo_pedido(uuid, text) to authenticated;

-- ── 5. Lo que usa el servicio de correo ──────────────────────────────────────

-- Cambia el código por los datos del correo. Sirve una sola vez.
create or replace function public.correo_tomar(_token uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  v_correo correos_pedido%rowtype;
  v_pedido orders%rowtype;
  v_nombre text;
  v_items  jsonb;
begin
  update correos_pedido set estado = 'enviando', actualizado = now()
  where token = _token and estado = 'pendiente' and actualizado > now() - interval '15 minutes'
  returning * into v_correo;
  if not found then return null; end if;

  select * into v_pedido from orders where id = v_correo.order_id;

  -- Solo el primer nombre y solo letras: es texto que escribió quien compró.
  v_nombre := split_part(trim(v_pedido.customer_name), ' ', 1);
  if v_nombre !~ '^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ''-]{2,20}$' or v_pedido.shipping_address->>'idType' = 'NIT' then
    v_nombre := '';
  end if;

  -- En el automático, el nombre del producto sale del catálogo y no del pedido.
  select coalesce(jsonb_agg(jsonb_build_object(
           'nombre', coalesce(p.name, case when v_correo.tipo = 'confirmado' then i->>'name' end, 'Producto'),
           'cantidad', i->'quantity') order by n), '[]'::jsonb)
    into v_items
  from jsonb_array_elements(v_pedido.items) with ordinality x(i, n)
  left join products p on p.id::text = i->>'productId'
  where n <= 60;

  return jsonb_build_object(
    'tipo', v_correo.tipo,
    'para', v_correo.para,
    'nombre', v_nombre,
    'referencia', v_pedido.reference,
    'items', v_items,
    'total', v_pedido.total,
    'envio_estado', v_pedido.shipping_status,
    'envio_costo', v_pedido.shipping_cost,
    'digital', coalesce(v_pedido.shipping_detail->>'estado' = 'digital', false)
  ) || case when v_correo.tipo = 'confirmado' then jsonb_build_object(
    'recibe', v_pedido.shipping_address->>'recipient_name',
    'direccion', v_pedido.shipping_address->>'address',
    'ciudad', coalesce(v_pedido.shipping_address->>'city', v_pedido.customer_city),
    'departamento', v_pedido.shipping_address->>'department'
  ) else '{}'::jsonb end;
end $$;

create or replace function public.correo_resultado(_token uuid, _enviado boolean, _error text default null)
returns void language sql security definer set search_path to 'public' as $$
  update correos_pedido
  set estado = case when _enviado then 'enviado' else 'fallo' end,
      error = case when _enviado then null else left(_error, 300) end, actualizado = now()
  where token = _token and estado = 'enviando'
$$;

revoke all on function public.correo_tomar(uuid), public.correo_resultado(uuid, boolean, text) from public;
grant execute on function public.correo_tomar(uuid), public.correo_resultado(uuid, boolean, text) to anon;
