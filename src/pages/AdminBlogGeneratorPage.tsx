import { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, Loader2, Sparkles, Save, Eye } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { generarConIA } from "@/lib/ia";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { sanitizeHtml } from "@/lib/sanitize";

const INDUSTRIAS = [
  { value: "infraestructura-ti", label: "Infraestructura TI / Data center" },
  { value: "ups-energia", label: "UPS / Energía y continuidad" },
  { value: "servidores", label: "Servidores y almacenamiento" },
  { value: "redes", label: "Redes y conectividad" },
  { value: "energia-solar", label: "Energía solar empresarial" },
  { value: "licenciamiento", label: "Licenciamiento y software" },
  { value: "ciberseguridad", label: "Ciberseguridad" },
  { value: "computo-corporativo", label: "Cómputo corporativo" },
];

const TIPOS = [
  { value: "rapido", label: "Post rápido (600-900 palabras)" },
  { value: "informativo", label: "Informativo (800-1200 palabras)" },
  { value: "autoridad", label: "Autoridad (1200-2000 palabras)" },
  { value: "guia", label: "Guía completa (2000-3500 palabras)" },
];

export default function AdminBlogGeneratorPage() {
  const [form, setForm] = useState({
    tema: "", keyword_principal: "",
    industria: "infraestructura-ti", tipo: "informativo",
    audiencia_objetivo: "", notas_adicionales: "",
  });
  const [generando, setGenerando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [blog, setBlog] = useState<any>(null);
  const [imagenPortada, setImagenPortada] = useState("");
  const [previewMode, setPreviewMode] = useState(false);

  const generar = async () => {
    if (!form.tema || !form.keyword_principal) {
      toast.error("Tema y keyword son obligatorios"); return;
    }
    setGenerando(true);
    try {
      const { data, error } = await generarConIA("generate-blog-post", form);
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setBlog(data);
      toast.success("Artículo generado");
    } catch (e: any) {
      toast.error("Error: " + e.message);
    } finally { setGenerando(false); }
  };

  const guardar = async (publicar: boolean) => {
    if (!blog) return;
    setGuardando(true);
    try {
      const payload = {
        slug: blog.slug, h1: blog.h1,
        keyword_principal: blog.keyword_principal,
        keywords_secundarias: blog.keywords_secundarias,
        industria: blog.industria, tipo: blog.tipo,
        frase_inicial: blog.frase_inicial,
        resumen_intro: blog.resumen_intro,
        contenido_html: blog.contenido_html,
        cierre_html: blog.cierre_html,
        meta_title: blog.meta_title,
        meta_description: blog.meta_description,
        imagen_portada: imagenPortada || null,
        imagen_alt: blog.imagen_alt,
        publicado: publicar,
        fecha_publicacion: publicar ? new Date().toISOString() : null,
      };
      const { error } = await (supabase.from("blogs" as any) as any).upsert(payload, { onConflict: "slug" });
      if (error) throw error;
      toast.success(publicar ? `Publicado en /blog/${blog.slug}` : "Borrador guardado");
    } catch (e: any) {
      toast.error("Error guardando: " + e.message);
    } finally { setGuardando(false); }
  };

  return (
    <>
      <Helmet><title>Admin · Generador de blogs — Netpower IT</title></Helmet>
      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <Link to="/admin" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-4">
          <ArrowLeft className="w-4 h-4" /> Volver al admin
        </Link>
        <h1 className="text-2xl md:text-3xl font-extrabold mb-2">Generador de blogs con IA</h1>
        <p className="text-muted-foreground mb-8">Optimizado para SEO B2B de tecnología empresarial</p>

        <Card className="p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Brief del artículo</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label>Tema *</Label>
              <Input value={form.tema} onChange={(e) => setForm({ ...form, tema: e.target.value })}
                placeholder="Cómo elegir un UPS online para un data center pyme" />
            </div>
            <div>
              <Label>Keyword principal *</Label>
              <Input value={form.keyword_principal} onChange={(e) => setForm({ ...form, keyword_principal: e.target.value })}
                placeholder="ups online para empresa" />
            </div>
            <div>
              <Label>Industria</Label>
              <select className="w-full border rounded px-3 py-2 bg-background h-10"
                value={form.industria} onChange={(e) => setForm({ ...form, industria: e.target.value })}>
                {INDUSTRIAS.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
              </select>
            </div>
            <div>
              <Label>Tipo de artículo</Label>
              <select className="w-full border rounded px-3 py-2 bg-background h-10"
                value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
                {TIPOS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <Label>Audiencia objetivo</Label>
              <Input value={form.audiencia_objetivo} onChange={(e) => setForm({ ...form, audiencia_objetivo: e.target.value })}
                placeholder="CIOs, gerentes de infraestructura" />
            </div>
            <div className="md:col-span-2">
              <Label>Notas adicionales</Label>
              <Textarea rows={3} value={form.notas_adicionales}
                onChange={(e) => setForm({ ...form, notas_adicionales: e.target.value })} />
            </div>
          </div>
          <Button onClick={generar} disabled={generando} className="mt-6" size="lg">
            {generando ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
            Generar con IA
          </Button>
        </Card>

        {blog && (
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Artículo generado</h2>
              <Button variant="outline" size="sm" onClick={() => setPreviewMode(!previewMode)}>
                <Eye className="w-4 h-4 mr-2" />{previewMode ? "Editar" : "Vista previa"}
              </Button>
            </div>

            {previewMode ? (
              <article className="prose prose-lg max-w-none">
                <h1>{blog.h1}</h1>
                <p className="lead text-xl"><strong>{blog.frase_inicial}</strong></p>
                <p>{blog.resumen_intro}</p>
                <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(blog.contenido_html) }} />
                <hr />
                <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(blog.cierre_html) }} />
              </article>
            ) : (
              <div className="space-y-4">
                <div><Label>Título ({blog.h1?.length || 0}/65)</Label>
                  <Input value={blog.h1} onChange={(e) => setBlog({ ...blog, h1: e.target.value })} /></div>
                <div><Label>Slug</Label>
                  <Input value={blog.slug} onChange={(e) => setBlog({ ...blog, slug: e.target.value })} /></div>
                <div><Label>Frase inicial</Label>
                  <Textarea rows={2} value={blog.frase_inicial}
                    onChange={(e) => setBlog({ ...blog, frase_inicial: e.target.value })} /></div>
                <div><Label>Resumen introductorio</Label>
                  <Textarea rows={4} value={blog.resumen_intro}
                    onChange={(e) => setBlog({ ...blog, resumen_intro: e.target.value })} /></div>
                <div><Label>Contenido HTML</Label>
                  <Textarea rows={15} className="font-mono text-xs" value={blog.contenido_html}
                    onChange={(e) => setBlog({ ...blog, contenido_html: e.target.value })} /></div>
                <div><Label>Cierre HTML</Label>
                  <Textarea rows={6} className="font-mono text-xs" value={blog.cierre_html}
                    onChange={(e) => setBlog({ ...blog, cierre_html: e.target.value })} /></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><Label>Meta title ({blog.meta_title?.length || 0}/60)</Label>
                    <Input value={blog.meta_title}
                      onChange={(e) => setBlog({ ...blog, meta_title: e.target.value })} /></div>
                  <div><Label>Meta description ({blog.meta_description?.length || 0}/160)</Label>
                    <Input value={blog.meta_description}
                      onChange={(e) => setBlog({ ...blog, meta_description: e.target.value })} /></div>
                </div>
                <div><Label>URL imagen portada</Label>
                  <Input value={imagenPortada} onChange={(e) => setImagenPortada(e.target.value)}
                    placeholder="https://..." /></div>
                <div><Label>Alt imagen</Label>
                  <Input value={blog.imagen_alt}
                    onChange={(e) => setBlog({ ...blog, imagen_alt: e.target.value })} /></div>
              </div>
            )}

            <div className="mt-6 pt-6 border-t flex flex-col sm:flex-row gap-3">
              <Button variant="outline" onClick={() => guardar(false)} disabled={guardando} size="lg" className="flex-1">
                {guardando ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Guardar borrador
              </Button>
              <Button onClick={() => guardar(true)} disabled={guardando} size="lg" className="flex-1">
                {guardando ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Publicar
              </Button>
            </div>
          </Card>
        )}
      </main>
    </>
  );
}
