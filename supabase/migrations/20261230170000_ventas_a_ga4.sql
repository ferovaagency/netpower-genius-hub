-- Ventas confirmadas hacia Google Analytics (GA4): pedidos pagados de la web y
-- ventas de WhatsApp marcadas en el admin.
-- Se aplica a mano en la base viva. Se puede volver a correr sin daño.
--
-- Cómo funciona (mismo camino de los correos al cliente):
--   1. Al pagarse un pedido, o al marcar una venta de WhatsApp con su valor, la
--      base la anota en `ventas_ga4` y le avisa al servicio (api/ga4-venta).
--   2. El servicio cambia el código de un solo uso por los datos de la venta y
--      la manda a GA4 como `purchase`.
-- A GA4 no va ningún dato de la persona: ni nombre, ni correo, ni teléfono.
-- GA4 acepta ventas de hasta 72 horas; lo que espere más queda sin enviar.

-- ── 1. Tablas ────────────────────────────────────────────────────────────────

-- La visita de GA4 que hizo el pedido. La escribe el navegador al comprar.
create table if not exists public.medicion_pedidos (
  reference text primary key check (reference ~ '^ORD-[0-9]{10,16}$'),
  ga_cid    text check (ga_cid ~ '^[0-9]{1,12}\.[0-9]{1,12}$'),
  ga_sid    text check (ga_sid ~ '^[0-9]{6,12}$'),
  canal     text check (length(canal) <= 40),
  creado    timestamptz not null default now()
);
alter table public.medicion_pedidos enable row level security;
revoke all on public.medicion_pedidos from anon, authenticated;
grant insert (reference, ga_cid, ga_sid, canal) on public.medicion_pedidos to anon, authenticated;
drop policy if exists "Cualquiera anota su visita" on public.medicion_pedidos;
create policy "Cualquiera anota su visita" on public.medicion_pedidos for insert to anon, authenticated with check (true);

create table if not exists public.ventas_ga4 (
  id          uuid primary key default gen_random_uuid(),
  tipo        text not null check (tipo in ('web', 'whatsapp')),
  fila        uuid not null,                    -- orders.id o whatsapp_clicks.id
  referencia  text not null unique,             -- nunca dos veces la misma venta
  estado      text not null default 'pendiente' check (estado in ('pendiente', 'enviando', 'enviado', 'fallo')),
  intentos    int  not null default 0,
  token       uuid not null unique default gen_random_uuid(),
  error       text,
  creado      timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
alter table public.ventas_ga4 enable row level security;
revoke all on public.ventas_ga4 from anon, authenticated;
grant select (id, tipo, fila, referencia, estado, intentos, error, creado, actualizado) on public.ventas_ga4 to authenticated;
drop policy if exists "Admins ven ventas medidas" on public.ventas_ga4;
create policy "Admins ven ventas medidas" on public.ventas_ga4 for select to authenticated using (public.is_admin());

-- ── 2. Anotar y avisar ───────────────────────────────────────────────────────

create or replace function public.venta_ga4_avisar(_token uuid)
returns void language sql security definer set search_path to 'public' as $$
  select net.http_post(
    url := 'https://wompi-estado.vercel.app/api/ga4-venta',
    body := jsonb_build_object('token', _token),
    headers := '{"Content-Type": "application/json"}'::jsonb,
    timeout_milliseconds := 30000
  );
$$;
revoke all on function public.venta_ga4_avisar(uuid) from public, anon, authenticated;

create or replace function public.venta_ga4_anotar()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare v_token uuid;
begin
  -- La medición nunca puede tumbar un pedido ni el trabajo del admin.
  begin
    insert into ventas_ga4 (tipo, fila, referencia)
    values (case tg_table_name when 'orders' then 'web' else 'whatsapp' end, new.id,
            case tg_table_name when 'orders' then to_jsonb(new)->>'reference' else to_jsonb(new)->>'ref_code' end)
    on conflict (referencia) do nothing
    returning token into v_token;
    if v_token is not null then perform venta_ga4_avisar(v_token); end if;
  exception when others then
    raise warning 'venta_ga4_anotar: %', sqlerrm;
  end;
  return null;
end $$;
revoke all on function public.venta_ga4_anotar() from public, anon, authenticated;

drop trigger if exists trg_orders_venta_ga4 on public.orders;
create trigger trg_orders_venta_ga4 after update of status on public.orders
for each row when (new.status in ('completed', 'paid') and old.status not in ('completed', 'paid', 'shipped', 'delivered'))
execute function public.venta_ga4_anotar();

-- Solo la primera vez que la venta queda cerrada con valor.
drop trigger if exists trg_wa_clicks_venta_ga4 on public.whatsapp_clicks;
create trigger trg_wa_clicks_venta_ga4 after update on public.whatsapp_clicks
for each row when (new.vendio is true and coalesce(new.valor_venta, 0) > 0
                   and (old.vendio is not true or coalesce(old.valor_venta, 0) = 0))
execute function public.venta_ga4_anotar();

-- Lo que quedó pendiente se reintenta cuando un administrador abre el panel.
create or replace function public.ventas_ga4_reintentar()
returns int language plpgsql security definer set search_path to 'public' as $$
declare v_token uuid; v_n int := 0;
begin
  if auth.uid() is null or not coalesce(is_admin(), false) then return 0; end if;
  for v_token in
    update ventas_ga4 set actualizado = now()
    where id in (select id from ventas_ga4
                 where estado = 'pendiente' and intentos < 5
                   and actualizado < now() - interval '2 minutes' and creado > now() - interval '71 hours'
                 order by creado limit 20)
    returning token
  loop
    perform venta_ga4_avisar(v_token);
    v_n := v_n + 1;
  end loop;
  return v_n;
end $$;
revoke all on function public.ventas_ga4_reintentar() from public, anon;
grant execute on function public.ventas_ga4_reintentar() to authenticated;

-- ── 3. Lo que usa el servicio ────────────────────────────────────────────────

-- Cambia el código por los datos de la venta. Sirve una sola vez por envío.
create or replace function public.venta_ga4_tomar(_token uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  v ventas_ga4%rowtype;
  o orders%rowtype;
  w whatsapp_clicks%rowtype;
  m medicion_pedidos%rowtype;
begin
  update ventas_ga4 set estado = 'enviando', intentos = intentos + 1, actualizado = now()
  where token = _token and estado = 'pendiente' and creado > now() - interval '71 hours'
  returning * into v;
  if not found then return null; end if;

  if v.tipo = 'web' then
    select * into o from orders where id = v.fila;
    select * into m from medicion_pedidos where reference = v.referencia;
    return jsonb_build_object(
      'referencia', v.referencia, 'cuando', v.creado, 'canal_venta', 'web',
      'origen', coalesce(m.canal, 'Sin dato'), 'metodo', o.payment_method,
      'valor', coalesce(nullif(o.subtotal, 0), o.total - coalesce(o.shipping_cost, 0)),
      'envio', o.shipping_cost,
      'cid', m.ga_cid,
      -- GA4 solo une la venta a la visita dentro de sus primeras 24 horas.
      'sid', case when m.creado > now() - interval '24 hours' then m.ga_sid end,
      'items', (select coalesce(jsonb_agg(jsonb_build_object(
                  'id', coalesce(nullif(trim(p.sku), ''), p.id::text), 'nombre', p.name,
                  'precio', i->'unitPrice', 'cantidad', i->'quantity') order by n), '[]'::jsonb)
                from jsonb_array_elements(o.items) with ordinality x(i, n)
                join products p on p.id::text = i->>'productId'
                where coalesce(i->>'sku', '') <> 'ENVIO' and n <= 50));
  end if;

  select * into w from whatsapp_clicks where id = v.fila;
  return jsonb_build_object(
    'referencia', v.referencia, 'cuando', v.creado, 'canal_venta', 'whatsapp',
    'origen', coalesce(w.canal, 'Sin dato'), 'metodo', 'whatsapp', 'valor', w.valor_venta,
    'cid', w.atribucion->>'ga_cid',
    'sid', case when w.created_at > now() - interval '24 hours' then w.atribucion->>'ga_sid' end,
    'items', case when w.origen <> 'carga_manual' and w.product_name is not null
                  then jsonb_build_array(jsonb_build_object(
                    'id', coalesce(nullif(trim(w.product_sku), ''), w.product_name), 'nombre', w.product_name,
                    'precio', w.valor_venta, 'cantidad', 1))
                  else '[]'::jsonb end);
end $$;

create or replace function public.venta_ga4_resultado(_token uuid, _enviado boolean, _error text default null)
returns void language sql security definer set search_path to 'public' as $$
  update ventas_ga4
  set estado = case when _enviado then 'enviado' when intentos >= 5 then 'fallo' else 'pendiente' end,
      error = case when _enviado then null else left(_error, 300) end, actualizado = now()
  where token = _token and estado = 'enviando'
$$;

revoke all on function public.venta_ga4_tomar(uuid), public.venta_ga4_resultado(uuid, boolean, text) from public;
grant execute on function public.venta_ga4_tomar(uuid), public.venta_ga4_resultado(uuid, boolean, text) to anon;
