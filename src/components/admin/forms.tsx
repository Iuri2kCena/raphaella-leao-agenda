'use client';
import { createContext, startTransition, useActionState, useContext, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Loader2 } from 'lucide-react';
import type { ActionResult } from '@/lib/errors';

type Action = (prev: ActionResult<unknown> | null, form: FormData) => Promise<ActionResult<unknown>>;

/** "Enviando…" do ActionForm (o envio não usa a prop `action` do <form>, então useFormStatus não enxerga). */
const FormPending = createContext(false);
function useFormPending() {
  const native = useFormStatus().pending;
  const ours = useContext(FormPending);
  return native || ours;
}

/**
 * Formulário que chama uma Server Action e mostra o resultado.
 * Envia pelo onSubmit (e não pela prop `action`) porque o React 19 limpa o formulário depois de
 * qualquer envio — inclusive quando o servidor devolve erro, o que apagava o que a pessoa digitou.
 * Aqui os campos só voltam ao valor salvo quando dá certo (mesmo comportamento de antes no sucesso).
 */
export function ActionForm({ action, children, className = '', resetOnSuccess = true, onSuccess, successMessage }: {
  action: Action;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  onSuccess?: () => void;
  successMessage?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  const [showOk, setShowOk] = useState(false);
  useEffect(() => {
    if (state?.ok) {
      if (resetOnSuccess) ref.current?.reset();
      onSuccess?.();
      setShowOk(true);
      const t = setTimeout(() => setShowOk(false), 3000);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return; // evita envio duplo
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
    const data = new FormData(e.currentTarget, submitter);
    startTransition(() => formAction(data));
  }
  return (
    <FormPending.Provider value={pending}>
    <form ref={ref} onSubmit={onSubmit} className={className} aria-busy={pending}>
      {children}
      {state && !state.ok && <p role="alert" className="mt-3 rounded-xl bg-blush/40 px-3 py-2 text-sm text-ink">{state.error}</p>}
      {showOk && state?.ok && (
        <p role="status" className="mt-3 rounded-xl bg-[#e6efe6] px-3 py-2 text-sm text-[#3f6b44]">{state.message ?? successMessage ?? 'Salvo.'}</p>
      )}
    </form>
    </FormPending.Provider>
  );
}

export function SubmitButton({ children, className = 'btn-primary', pendingText }: { children: React.ReactNode; className?: string; pendingText?: string }) {
  const pending = useFormPending();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending && <Loader2 className="size-4 animate-spin" />}
      {pending && pendingText ? pendingText : children}
    </button>
  );
}

/** Botão que pede confirmação em dois toques antes de enviar o formulário. */
export function ConfirmSubmit({ children, confirmText = 'Toque de novo para confirmar', className = 'btn-outline btn-sm' }: {
  children: React.ReactNode; confirmText?: string; className?: string;
}) {
  const [armed, setArmed] = useState(false);
  const pending = useFormPending();
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      type={armed ? 'submit' : 'button'}
      disabled={pending}
      onClick={(e) => {
        if (!armed) {
          e.preventDefault();
          setArmed(true);
        }
      }}
      className={`${className} ${armed ? '!border-rose-deep !bg-rose-deep !text-white' : ''}`}
    >
      {pending && <Loader2 className="size-3.5 animate-spin" />}
      {armed ? confirmText : children}
    </button>
  );
}
