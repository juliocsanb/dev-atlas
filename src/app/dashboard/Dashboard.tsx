"use client";

import { firebaseAuth } from "@/lib/firebaseConfig";
import { signOut } from "firebase/auth";
import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";

import {
  actualizarLenguaje,
  categoriasLenguaje,
  crearLenguaje,
  type Lenguaje,
} from "./lenguajes";

const emptyForm = { nombre: "", creador: "", anio: "", categoria: "" };

const columns = [
  "Lenguaje",
  "Creador",
  "Tipado / Paradigma",
  "Estado en API",
  "Año",
  "Acciones",
];
const container = "mx-auto w-full max-w-[1440px] px-margin-mobile md:px-margin";
const mono = "font-label-code text-label-code";
const field =
  "min-w-0 rounded-lg border border-outline-variant/40 bg-surface-container-lowest px-3 py-2 text-body-sm focus:border-primary focus:outline-none";
const primary =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-label-ui text-on-primary hover:bg-primary-fixed";

function Icon({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
      {name}
    </span>
  );
}

export default function Dashboard() {
  const [query, setQuery] = useState("");
  const [languages, setLanguages] = useState<Lenguaje[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [updatedAt, setUpdatedAt] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [editingId, setEditingId] = useState<string>();
  const [createForm, setCreateForm] = useState(emptyForm);
  const [editForm, setEditForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const isEditing = editingId !== undefined;
  const form = isEditing ? editForm : createForm;
  const setForm = isEditing ? setEditForm : setCreateForm;

  const visibleLanguages = languages.filter(({ nombre, creador, id, categoria }) =>
    [nombre, creador, id, categoria].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );

  useEffect(() => {
    const controller = new AbortController();

    async function obtenerLenguajes() {
      try {
        const response = await fetch("/api/lenguajes", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("No se pudo consultar el catálogo.");
        const data: Lenguaje[] = await response.json();
        if (controller.signal.aborted) return;
        setLanguages(data);
        setUpdatedAt(new Date().toLocaleTimeString());
      } catch {
        if (!controller.signal.aborted) {
          setLoadError("No se pudieron consultar los lenguajes.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void obtenerLenguajes();
    return () => controller.abort();
  }, [refresh]);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k" &&
        !drawer.current?.open
      ) {
        event.preventDefault();
        search.current?.focus();
      }
    }

    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  function openDrawer(language?: Lenguaje) {
    setEditingId(language?.id);
    if (language) {
      setEditForm({
        nombre: language.nombre,
        creador: language.creador ?? "",
        anio: String(language.anio ?? ""),
        categoria: language.categoria ?? "",
      });
    }
    setFormError("");
    setMessage("");
    drawer.current?.showModal();
  }

  function reloadLanguages() {
    setLoading(true);
    setLoadError("");
    setRefresh((value) => value + 1);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const nombre = form.nombre.trim();
    const creador = form.creador.trim();
    const anio = Number(form.anio);
    const categoria = form.categoria;
    if (!nombre || !creador || !Number.isSafeInteger(anio) || anio < 1) {
      setFormError("Ingresa un nombre, un creador y un año entero positivo.");
      return;
    }

    if (!categoriasLenguaje.includes(categoria)) {
      setFormError("Elige una categoría principal del catálogo.");
      return;
    }

    setFormError("");
    setSaving(true);
    try {
      const datos = { nombre, creador, anio, categoria };
      if (editingId === undefined) {
        await crearLenguaje(datos);
        setMessage("Lenguaje registrado correctamente.");
      } else {
        await actualizarLenguaje(editingId, datos);
        setMessage("Lenguaje actualizado correctamente.");
      }
      setForm(emptyForm);
      drawer.current?.close();
      reloadLanguages();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "No se pudo guardar el lenguaje.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    try {
      await signOut(firebaseAuth);
    } catch (error) {
      console.error("Error al cerrar sesion: ", error);
    }
  }

  return (
    <div className="flex min-h-screen flex-col font-body-md text-body-md">
      <header className="sticky top-0 z-40 border-b border-outline-variant/30 bg-surface-dim/80 backdrop-blur-md">
        <div
          className={`${container} flex h-16 items-center justify-between gap-2`}
        >
          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/"
              className="flex items-center gap-1 text-base font-semibold sm:gap-2 sm:text-headline-sm"
            >
              <span className="text-primary">
                <Icon name="terminal" />
              </span>{" "}
              DevAtlas
            </Link>
            <span
              className={`${mono} whitespace-nowrap rounded-lg border border-outline-variant/40 bg-surface-container px-1.5 py-0.5 text-[10px] text-secondary sm:px-2 sm:text-label-code`}
            >
              <span className="mr-1.5 inline-block size-1.5 animate-pulse rounded-full bg-secondary" />
              Admin Console
            </span>
          </div>
          <nav
            aria-label="Administración"
            className="hidden items-center gap-6 text-label-ui text-on-surface-variant lg:flex"
          >
            <a href="#dashboard">Dashboard</a>
            <a
              href="#languages"
              aria-current="location"
              className="border-b-2 border-primary pb-1 text-primary"
            >
              Gestión de Lenguajes
            </a>
            <a href="#metrics">Métricas de API</a>
          </nav>
          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-2 rounded-lg border border-outline-variant/20 bg-surface-container-low px-2 py-1 sm:flex">
              <span
                className={`${mono} rounded-lg bg-primary-container p-1.5 font-bold text-on-primary-container`}
              >
                DA
              </span>
              <div className="text-label-ui">
                <p>root@devatlas.io</p>
                <p className="font-label-code text-[10px] text-outline">
                  Superadmin · Demo
                </p>
              </div>
            </div>
            <button
              id="dashboard-logout"
              type="button"
              aria-label="Cerrar sesión"
              onClick={() => void handleLogout()}
              className="flex items-center gap-1.5 rounded-lg border border-outline-variant/30 px-2 py-1.5 text-label-ui text-on-surface-variant disabled:opacity-60 hover:cursor-pointer"
            >
              <Icon name="logout" />
              <span className="hidden sm:inline">Cerrar sesión</span>
            </button>
          </div>
        </div>
      </header>

      <main
        id="dashboard"
        className={`${container} flex flex-1 scroll-mt-16 flex-col gap-6 py-6`}
      >
        <div className="flex flex-col justify-between gap-4 border-b border-outline-variant/20 pb-6 md:flex-row md:items-end">
          <div>
            <p className={`${mono} text-outline`}>
              /dashboard / <span className="text-primary">languages</span>
            </p>
            <h1
              id="languages"
              className="mt-1 scroll-mt-20 text-headline-xl-mobile md:text-headline-xl"
            >
              Gestión de Lenguajes de Programación
            </h1>
            <p className="mt-1 text-on-surface-variant">
              Consulta el catálogo y abre el formulario de registro.
            </p>
          </div>
          <div>
            <button
              type="button"
              className={`${primary} whitespace-nowrap`}
              onClick={() => openDrawer()}
            >
              <Icon name="add" /> Nuevo Lenguaje
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl border border-outline-variant/20 bg-surface-container-low p-4 xl:flex-row xl:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-60">
              <span className="pointer-events-none absolute left-3 top-2 text-outline">
                <Icon name="search" />
              </span>
              <input
                ref={search}
                type="search"
                aria-label="Buscar lenguajes"
                placeholder="Buscar por nombre o creador..."
                className={`${field} w-full pl-9 pr-12`}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <kbd className="pointer-events-none absolute right-2 top-2.5 rounded bg-surface-container-high px-1.5 font-label-code text-[10px] text-outline">
                ⌘K
              </kbd>
            </div>
            <select
              aria-label="Estado"
              className={field}
              value="all"
              disabled
            >
              <option value="all">Estado: Todos</option>
              <option value="published">Publicado</option>
              <option value="draft">Borrador</option>
            </select>
            <select
              aria-label="Categoría"
              className={field}
              value="all"
              disabled
            >
              <option value="all">Categoría: Todas</option>
              <option value="web">Desarrollo Web</option>
              <option value="backend">Backend &amp; Sistemas</option>
              <option value="mobile">Móvil</option>
              <option value="data">Data Science / ML</option>
            </select>
          </div>
          <div
            className={`${mono} flex flex-wrap gap-2 border-t border-outline-variant/20 pt-2 xl:border-0 xl:pt-0`}
          >
            <span className="flex items-center gap-1.5 rounded border border-outline-variant/30 bg-surface-container px-2.5 py-1">
              <Icon name="dataset" /> {loading || loadError ? "—" : languages.length} Lenguajes totales
            </span>
            <span className="flex items-center gap-1.5 rounded border border-outline-variant/30 bg-surface-container px-2.5 py-1 text-tertiary">
              <Icon name="sync" /> {loading ? "Consultando API" : loadError ? "Error de consulta" : "Catálogo actualizado"}
            </span>
            <span className="flex items-center gap-1.5 rounded border border-outline-variant/30 bg-surface-container px-2.5 py-1 text-outline">
              <Icon name="schedule" /> Última actualización {updatedAt || "—"}
            </span>
          </div>
        </div>

        <section
          aria-label="Catálogo de lenguajes"
          className="overflow-hidden rounded-xl border border-outline-variant/30 bg-surface-container-lowest"
        >
          <div
            className="custom-scroll overflow-x-auto"
            tabIndex={0}
            role="region"
            aria-label="Tabla de lenguajes con desplazamiento horizontal"
          >
            <table className="w-full min-w-[850px] text-left text-body-sm">
              <thead className="border-b border-outline-variant/30 bg-surface-container-low">
                <tr>
                  {columns.map((column) => (
                    <th
                      scope="col"
                      key={column}
                      className={`${mono} px-4 py-3 uppercase text-outline last:text-right`}
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {!loading && !loadError && visibleLanguages.map((language) => (
                  <tr
                    key={language.id}
                    className="hover:bg-surface-container/60"
                  >
                    <th scope="row" className="px-4 py-3.5 font-normal">
                      <div className="flex items-center gap-2">
                        <span
                          style={{ color: "#818CF8" }}
                          className="grid size-8 shrink-0 place-items-center rounded-lg border border-current/40 bg-surface-container-high font-label-code font-bold"
                        >
                          {language.nombre?.slice(0, 2).toUpperCase() || "—"}
                        </span>
                        <div>
                          <strong className="block">{language.nombre}</strong>
                          <span className="font-label-code text-[11px] text-outline">
                            ID: {language.id} · {language.categoria || "Sin categoría"}
                          </span>
                        </div>
                      </div>
                    </th>
                    <td className="px-4 py-3.5">
                      <span className="rounded border border-outline-variant/30 bg-surface-container-high px-2 py-0.5 text-xs">
                        {language.creador ?? "—"}
                      </span>
                    </td>
                    <td
                      className={`${mono} px-4 py-3.5 text-on-surface-variant`}
                    >
                      —
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`${mono} inline-flex items-center gap-1.5 rounded-full border border-current/30 px-2 py-0.5 bg-outline-variant/30 text-outline`}
                      >
                        <span className="size-1.5 rounded-full bg-current" />
                        Sin estado
                      </span>
                    </td>
                    <td className={`${mono} px-4 py-3.5`}>
                      {language.anio ?? "—"}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          disabled
                          aria-label="Ver en producción"
                          className="p-1.5 text-outline opacity-60"
                        >
                          <Icon name="open_in_new" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Editar ${language.nombre}`}
                          className="rounded p-1.5 text-secondary hover:bg-surface-container-high"
                          onClick={() => openDrawer(language)}
                        >
                          <Icon name="edit" />
                        </button>
                        <button
                          type="button"
                          disabled
                          aria-label="Eliminar"
                          className="p-1.5 text-error opacity-60"
                        >
                          <Icon name="delete" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {(loading || loadError || visibleLanguages.length === 0) && (
                  <tr>
                    <td colSpan={columns.length} className="p-4 text-outline">
                      {loading ? (
                        <span role="status">Cargando lenguajes…</span>
                      ) : loadError ? (
                        <>
                          <span role="alert">{loadError}</span>{" "}
                          <button type="button" className={primary} onClick={reloadLanguages}>
                            Reintentar
                          </button>
                        </>
                      ) : languages.length === 0 ? (
                        "La colección de lenguajes está vacía."
                      ) : (
                        "No se encontraron lenguajes para la búsqueda."
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div
            className={`${mono} flex flex-col items-center justify-between gap-2 border-t border-outline-variant/20 bg-surface-container-low px-4 py-3 text-outline sm:flex-row`}
          >
            <span>
              Mostrando{" "}
              <strong className="text-on-surface">
                {loading || loadError ? "—" : visibleLanguages.length}
              </strong>{" "}
              de {loading || loadError ? "—" : languages.length} registros
            </span>
            <div
              aria-label="Paginación de muestra"
              className="flex flex-wrap justify-center gap-2"
            >
              {["Anterior", "1", "2", "3", "Siguiente"].map((label) => (
                <button
                  type="button"
                  key={label}
                  disabled
                  aria-current={label === "1" ? "page" : undefined}
                  className="rounded border border-outline-variant/30 bg-surface-container px-2 py-1 opacity-50 aria-[current=page]:text-primary aria-[current=page]:opacity-100"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </section>
        {message && (
          <p role="status" className="text-body-sm text-tertiary">
            {message}
          </p>
        )}
      </main>

      <dialog
        ref={drawer}
        onCancel={(event) => {
          if (saving) event.preventDefault();
        }}
        aria-labelledby="drawer-title"
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-2xl border-l border-outline-variant/40 bg-surface-container-lowest text-on-surface shadow-2xl backdrop:bg-surface-dim/80 backdrop:backdrop-blur-sm open:flex open:flex-col"
      >
        <div className="flex items-center justify-between gap-2 border-b border-outline-variant/30 bg-surface-container-low p-4">
          <div>
            <p className={`${mono} text-primary`}>
              {isEditing ? "PUT /api/lenguajes/[id]" : "POST /api/lenguajes"}
            </p>
            <h2 id="drawer-title" className="text-headline-md">
              {isEditing ? "Editar Lenguaje" : "Crear Nuevo Lenguaje"}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Cerrar formulario"
            className="p-2 text-outline hover:text-on-surface"
            disabled={saving}
            onClick={() => drawer.current?.close()}
          >
            <Icon name="close" />
          </button>
        </div>
        <form
          id="language-form"
          className="custom-scroll flex-1 space-y-4 overflow-y-auto p-4 text-body-sm sm:p-6"
          onSubmit={handleSubmit}
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-1.5 sm:col-span-2">
              Nombre del lenguaje
              <input
                required
                className={field}
                value={form.nombre}
                readOnly={saving}
                onChange={(event) => setForm({ ...form, nombre: event.target.value })}
                placeholder="Ej: TypeScript, Rust, Kotlin..."
              />
            </label>
            <label className="grid gap-1.5">
              Año de creación
              <input
                className={field}
                type="number"
                required
                min={1}
                step={1}
                value={form.anio}
                readOnly={saving}
                onChange={(event) => setForm({ ...form, anio: event.target.value })}
                placeholder="Ej: 1995"
              />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5">
              Categoría principal
              <select
                className={field}
                required
                disabled={saving}
                value={form.categoria}
                onChange={(event) => setForm({ ...form, categoria: event.target.value })}
              >
                <option value="" disabled>Sin categoría</option>
                {categoriasLenguaje.map((categoria) => (
                  <option key={categoria} value={categoria}>{categoria}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5">
              Creador
              <input
                className={field}
                required
                value={form.creador}
                readOnly={saving}
                onChange={(event) => setForm({ ...form, creador: event.target.value })}
                placeholder="Ej: James Gosling"
              />
            </label>
          </div>
          <label className="grid gap-1.5">
            Descripción concisa
            <textarea
              className={field}
              rows={3}
              disabled
              placeholder="Sin campo en el catálogo"
            />
          </label>
          <fieldset className="rounded-lg border border-outline-variant/40 bg-surface-container p-3">
            <legend>Casos de uso clave</legend>
            <div className={`${mono} flex flex-wrap gap-2`}>
              <span className="text-outline">Sin campo en el catálogo</span>
            </div>
          </fieldset>
          <div className="grid gap-4 md:grid-cols-2">
            <fieldset className="grid gap-2 rounded-lg border border-outline-variant/30 p-3">
              <legend className="text-tertiary">Ventajas (Pros)</legend>
              <input
                aria-label="Primera ventaja"
                className={field}
                disabled
                placeholder="Sin campo en el catálogo"
              />
              <input
                aria-label="Segunda ventaja"
                className={field}
                disabled
                placeholder="Sin campo en el catálogo"
              />
            </fieldset>
            <fieldset className="grid gap-2 rounded-lg border border-outline-variant/30 p-3">
              <legend className="text-error">Desventajas (Contras)</legend>
              <input
                aria-label="Primera desventaja"
                className={field}
                disabled
                placeholder="Sin campo en el catálogo"
              />
              <input
                aria-label="Segunda desventaja"
                className={field}
                disabled
                placeholder="Sin campo en el catálogo"
              />
            </fieldset>
          </div>
          <div className="rounded-xl border-2 border-dashed border-outline-variant/40 bg-surface-container/50 p-4 text-center">
            <span className="text-primary">
              <Icon name="cloud_upload" />
            </span>
            <p>Logotipo / Isotipo del Lenguaje</p>
            <p className={`${mono} text-outline`}>
              Sin campo en el catálogo
            </p>
          </div>
          {formError && <p role="alert" className="text-error">{formError}</p>}
        </form>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant/30 bg-surface-container-low p-4">
          <p className={`${mono} text-outline`}>Colección lenguajes</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-lg border border-outline-variant/40 px-4 py-2 text-label-ui"
              disabled={saving}
              onClick={() => drawer.current?.close()}
            >
              Cancelar
            </button>
            <button form="language-form" type="submit" className={primary} disabled={saving}>
              <Icon name="save" /> {saving ? "Guardando…" : isEditing ? "Actualizar" : "Guardar"}
            </button>
          </div>
        </div>
      </dialog>

      <footer
        id="metrics"
        className="border-t border-outline-variant/20 bg-surface-container-lowest"
      >
        <div
          className={`${container} flex flex-wrap items-center justify-between gap-4 py-space-xl`}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-headline-sm">DevAtlas</span>
            <span className="text-body-sm text-on-surface-variant">
              © 2025 DevAtlas. Built for deterministic developer ergonomics.
            </span>
          </div>
          <div
            className={`${mono} flex flex-wrap items-center gap-2 rounded border border-outline-variant/30 bg-surface-container-high/60 px-3 py-1`}
          >
            <span className="size-2 animate-pulse rounded-full bg-tertiary" />
            <span className="text-tertiary">API REST · /api/lenguajes</span>
            <span className="text-outline">{loading ? "Cargando" : loadError ? "Error" : "Consulta completada"}</span>
          </div>
          <div
            className={`${mono} flex flex-wrap gap-4 text-on-surface-variant`}
          >
            {[
              "Documentación",
              "Comunidad",
              "Roadmap",
              "API",
              "GitHub",
              "Términos y Privacidad",
            ].map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
