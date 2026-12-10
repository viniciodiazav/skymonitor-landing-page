"use client";

import { FormEvent, useState } from "react";

const BUDGET_OPTIONS = [
  "Menos de $5,000 MXN",
  "$5,000 - $15,000 MXN",
  "$15,000 - $30,000 MXN",
  "Más de $30,000 MXN",
  "Aún no lo sé",
];

const inputClasses =
  "w-full rounded-lg border border-black/10 bg-white px-4 py-3 text-sm text-foreground placeholder:text-foreground/40 focus:border-primary focus:outline-none";

export default function QuoteForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [budget, setBudget] = useState(BUDGET_OPTIONS[0]);
  const [comments, setComments] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          budget,
          comments,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Ocurrió un error al enviar el formulario.");
      }

      setStatus("success");
    } catch (error: unknown) {
      setStatus("error");
      if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Error al enviar el mensaje. Intenta de nuevo.");
      }
    }
  };

  const handleReset = () => {
    setName("");
    setEmail("");
    setPhone("");
    setBudget(BUDGET_OPTIONS[0]);
    setComments("");
    setStatus("idle");
    setErrorMessage("");
  };

  if (status === "success") {
    return (
      <div className="py-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="mt-4 text-2xl font-bold text-foreground">¡Solicitud recibida!</h3>
        <p className="mx-auto mt-2 max-w-md text-foreground/70">
          Gracias por contactarnos, <span className="font-semibold text-foreground">{name}</span>. Hemos recibido los
          detalles de tu proyecto y nos pondremos en contacto contigo lo antes posible.
        </p>
        <div className="mt-8">
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-foreground/20 px-6 py-2.5 text-sm font-semibold text-foreground hover:bg-black/5"
          >
            Enviar otra cotización
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 text-left sm:grid-cols-2">
      <div className="sm:col-span-1">
        <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-foreground/80">
          Nombre
        </label>
        <input
          id="name"
          type="text"
          required
          disabled={status === "loading"}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Tu nombre"
          className={`${inputClasses} disabled:opacity-50`}
        />
      </div>
      <div className="sm:col-span-1">
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-foreground/80">
          Correo
        </label>
        <input
          id="email"
          type="email"
          required
          disabled={status === "loading"}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tucorreo@ejemplo.com"
          className={`${inputClasses} disabled:opacity-50`}
        />
      </div>
      <div className="sm:col-span-1">
        <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-foreground/80">
          Celular
        </label>
        <input
          id="phone"
          type="tel"
          required
          disabled={status === "loading"}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="10 dígitos"
          className={`${inputClasses} disabled:opacity-50`}
        />
      </div>
      <div className="sm:col-span-1">
        <label htmlFor="budget" className="mb-1.5 block text-sm font-medium text-foreground/80">
          Presupuesto
        </label>
        <select
          id="budget"
          value={budget}
          disabled={status === "loading"}
          onChange={(e) => setBudget(e.target.value)}
          className={`${inputClasses} disabled:opacity-50`}
        >
          {BUDGET_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="comments" className="mb-1.5 block text-sm font-medium text-foreground/80">
          Comentarios
        </label>
        <textarea
          id="comments"
          rows={4}
          disabled={status === "loading"}
          value={comments}
          onChange={(e) => setComments(e.target.value)}
          placeholder="Cuéntanos qué necesita tu negocio"
          className={`${inputClasses} resize-none disabled:opacity-50`}
        />
      </div>

      {status === "error" && (
        <div className="sm:col-span-2 rounded-lg bg-red-50 p-4 text-sm text-red-700 border border-red-200">
          <p className="font-medium">No se pudo enviar el mensaje:</p>
          <p className="mt-0.5">{errorMessage}</p>
        </div>
      )}

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={status === "loading"}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-primary/25 transition-all duration-200 hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
        >
          {status === "loading" && (
            <svg
              className="h-5 w-5 animate-spin text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8H4z"
              ></path>
            </svg>
          )}
          {status === "loading" ? "Enviando cotización..." : "Solicitar cotización"}
        </button>
      </div>
    </form>
  );
}
